const axios = require("axios");

const CEDA_BASE_URL = "https://api.ceda.ashoka.edu.in/v1";

const getCommodities = async () => {
  const apiKey = process.env.CEDA_API_KEY;

  if (!apiKey) {
    throw new Error("CEDA_API_KEY is missing");
  }

  try {
    const response = await axios.get(
      `${CEDA_BASE_URL}/agmarknet/commodities`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
        timeout: 10000,
      }
    );

    const output = response.data?.output;

    if (
      !output ||
      typeof output !== "object" ||
      output.type !== "success" ||
      !Array.isArray(output.data)
    ) {
      throw new Error("CEDA API returned an invalid commodities response");
    }

    const commodities = output.data
      .filter(
        (record) =>
          record &&
          typeof record === "object" &&
          record.commodity_id != null &&
          typeof record.commodity_name === "string"
      )
      .map((record) => ({
        id: record.commodity_id,
        name: record.commodity_name,
      }));

    return { commodities };
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const message =
        error.response.data?.message ||
        error.response.data?.error ||
        "CEDA API request failed";

      throw new Error(`CEDA API HTTP error ${status}: ${message}`);
    }

    if (error.code === "ECONNABORTED") {
      throw new Error("CEDA API request timed out");
    }

    if (error.request) {
      throw new Error("CEDA API network error");
    }

    throw error;
  }
};

const getGeographies = async () => {
  const apiKey = process.env.CEDA_API_KEY;

  if (!apiKey) {
    throw new Error("CEDA_API_KEY is missing");
  }

  try {
    const response = await axios.get(
      `${CEDA_BASE_URL}/agmarknet/geographies`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
        timeout: 10000,
      }
    );

    const output = response.data?.output;

    if (
      !output ||
      typeof output !== "object" ||
      output.type !== "success" ||
      !Array.isArray(output.data)
    ) {
      throw new Error("CEDA API returned an invalid geographies response");
    }

    const states = new Map();

    for (const record of output.data) {
      if (
        !record ||
        typeof record !== "object" ||
        record.census_state_id == null ||
        typeof record.census_state_name !== "string" ||
        record.census_district_id == null ||
        typeof record.census_district_name !== "string"
      ) {
        continue;
      }

      if (!states.has(record.census_state_id)) {
        states.set(record.census_state_id, {
          state_id: record.census_state_id,
          state_name: record.census_state_name,
          districts: [],
        });
      }

      const state = states.get(record.census_state_id);
      const districtExists = state.districts.some(
        (district) => district.district_id === record.census_district_id
      );

      if (!districtExists) {
        state.districts.push({
          district_id: record.census_district_id,
          district_name: record.census_district_name,
        });
      }
    }

    return { geographies: Array.from(states.values()) };
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const message =
        error.response.data?.message ||
        error.response.data?.error ||
        "CEDA API request failed";

      throw new Error(`CEDA API HTTP error ${status}: ${message}`);
    }

    if (error.code === "ECONNABORTED") {
      throw new Error("CEDA API request timed out");
    }

    if (error.request) {
      throw new Error("CEDA API network error");
    }

    throw error;
  }
};

const getMarkets = async ({ commodity_id, state_id, district_id, indicator }) => {
  const missingFields = [
    ["commodity_id", commodity_id],
    ["state_id", state_id],
    ["district_id", district_id],
    ["indicator", indicator],
  ].filter(([, value]) => value == null || value === "");

  if (missingFields.length > 0) {
    throw new Error(
      `Missing required fields: ${missingFields.map(([name]) => name).join(", ")}`
    );
  }

  if (
    !Number.isInteger(commodity_id) ||
    !Number.isInteger(state_id) ||
    !Number.isInteger(district_id)
  ) {
    throw new Error("commodity_id, state_id, and district_id must be integers");
  }

  if (!["price", "quantity"].includes(indicator)) {
    throw new Error('indicator must be either "price" or "quantity"');
  }

  const apiKey = process.env.CEDA_API_KEY;

  if (!apiKey) {
    throw new Error("CEDA_API_KEY is missing");
  }

  try {
    const response = await axios.post(
      `${CEDA_BASE_URL}/agmarknet/markets`,
      { commodity_id, state_id, district_id, indicator },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    return response.data;
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const message =
        error.response.data?.message ||
        error.response.data?.error ||
        "CEDA API request failed";

      throw new Error(`CEDA API HTTP error ${status}: ${message}`);
    }

    if (error.code === "ECONNABORTED") {
      throw new Error("CEDA API request timed out");
    }

    if (error.request) {
      throw new Error("CEDA API network error");
    }

    throw error;
  }
};

const getPrices = async ({
  commodity_id,
  state_id,
  district_id,
  market_id,
  from_date,
  to_date,
}) => {
  const apiKey = process.env.CEDA_API_KEY;

  if (!apiKey) {
    throw new Error("CEDA_API_KEY is missing");
  }

  const body = {
    commodity_id,
    state_id,
    from_date,
    to_date,
  };

  if (district_id !== undefined) {
    body.district_id = district_id;
  }

  if (market_id !== undefined) {
    body.market_id = market_id;
  }

  try {
    const response = await axios.post(
      `${CEDA_BASE_URL}/agmarknet/prices`,
      body,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 30000,
      }
    );

    return response.data;
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const message =
        error.response.data?.message ||
        error.response.data?.error ||
        "CEDA API request failed";

      throw new Error(`CEDA API HTTP error ${status}: ${message}`);
    }

    if (error.code === "ECONNABORTED") {
      throw new Error("CEDA API request timed out");
    }

    if (error.request) {
      throw new Error("CEDA API network error");
    }

    throw error;
  }
};

module.exports = { getCommodities, getGeographies, getMarkets, getPrices };
