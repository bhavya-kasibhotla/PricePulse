
const Price = require("../models/Price");

const normalizeDateToUtcMidnight = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid price date: ${value}`);
  }

  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate()
    )
  );
};

const deriveDataScope = ({ state_id, district_id, market_id }) => {
  if (state_id === 0) return "national";
  if (market_id?.length) return "market";
  if (district_id?.length) return "district";
  if (state_id != null) return "state";

  throw new Error("Unable to determine price data scope");
};

const persistCedaPrices = async (response, request) => {
  const records = response?.output?.data;

  if (
    response?.output?.type !== "success" ||
    !Array.isArray(records)
  ) {
    throw new Error("Unexpected CEDA price response structure");
  }

  if (records.length === 0) {
    return { received: 0, inserted: 0, updated: 0 };
  }

  const scope = deriveDataScope(request);

  const documents = records.map((record) => {
    const {
      commodity_id,
      date,
      min_price,
      max_price,
      modal_price,
      census_state_id,
      census_district_id,
      market_id,
    } = record;

    if (!Number.isInteger(commodity_id)) {
      throw new Error("Invalid commodity_id in CEDA response");
    }

    const prices = [min_price, modal_price, max_price];

    if (
      !prices.every(
        (price) =>
          typeof price === "number" &&
          Number.isFinite(price) &&
          price >= 0
      )
    ) {
      throw new Error("Invalid or missing price values");
    }

    if (
      min_price > modal_price ||
      modal_price > max_price
    ) {
      throw new Error("Invalid min/modal/max price relationship");
    }

    const normalizedDate = normalizeDateToUtcMidnight(date);

    let stateId = null;
    let districtId = null;
    let marketId = null;

    if (scope !== "national") {
      stateId = census_state_id ?? request.state_id ?? null;
      districtId =
        census_district_id ??
        (request.district_id?.length === 1
          ? request.district_id[0]
          : null);

      marketId =
        market_id ??
        (request.market_id?.length === 1
          ? request.market_id[0]
          : null);

      if (
        (scope === "state" && stateId == null) ||
        (scope === "district" && districtId == null) ||
        (scope === "market" &&
          (districtId == null || marketId == null))
      ) {
        throw new Error(
          "Insufficient geography information to safely save price"
        );
      }
    }

    return {
      commodity_id,
      date: normalizedDate,
      min_price,
      max_price,
      modal_price,
      data_scope: scope,
      state_id: stateId,
      district_id: districtId,
      market_id: marketId,
    };
  });

  const filters = documents.map((record) => ({
    commodity_id: record.commodity_id,
    date: record.date,
    data_scope: record.data_scope,
    state_id: record.state_id,
    district_id: record.district_id,
    market_id: record.market_id,
  }));

  const existingRecords = await Price.find({
    $or: filters,
  }).lean();

  const existingMap = new Map(
    existingRecords.map((record) => [
      [
        record.commodity_id,
        record.date.toISOString(),
        record.data_scope,
        record.state_id,
        record.district_id,
        record.market_id,
      ].join("|"),
      record,
    ])
  );

  const getKey = (record) =>
    [
      record.commodity_id,
      record.date.toISOString(),
      record.data_scope,
      record.state_id,
      record.district_id,
      record.market_id,
    ].join("|");

  const bulkOps = [];
  let inserted = 0;
  let updated = 0;

  for (const record of documents) {
    const existing = existingMap.get(getKey(record));

    if (!existing) {
      inserted++;
      bulkOps.push({
        updateOne: {
          filter: {
            commodity_id: record.commodity_id,
            date: record.date,
            data_scope: record.data_scope,
            state_id: record.state_id,
            district_id: record.district_id,
            market_id: record.market_id,
          },
          update: { $set: record },
          upsert: true,
        },
      });
      continue;
    }

    const changed =
      existing.min_price !== record.min_price ||
      existing.max_price !== record.max_price ||
      existing.modal_price !== record.modal_price;

    if (changed) {
      updated++;
      bulkOps.push({
        updateOne: {
          filter: {
            commodity_id: record.commodity_id,
            date: record.date,
            data_scope: record.data_scope,
            state_id: record.state_id,
            district_id: record.district_id,
            market_id: record.market_id,
          },
          update: { $set: record },
        },
      });
    }
  }

  if (bulkOps.length > 0) {
    await Price.bulkWrite(bulkOps, { ordered: true });
  }

  return {
    received: records.length,
    inserted,
    updated,
    unchanged: records.length - inserted - updated,
  };
};

module.exports = {
  persistCedaPrices,
  normalizeDateToUtcMidnight,
};
