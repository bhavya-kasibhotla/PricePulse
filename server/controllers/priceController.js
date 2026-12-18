
const Price = require("../models/Price");

const { getPrices } = require("../services/cedaService");

const {
  persistCedaPrices,
} = require("../services/priceStorageService");

// Validate YYYY-MM-DD dates
const isValidDate = (value) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

// Validate integer arrays
const isIntegerArray = (value) =>
  Array.isArray(value) &&
  value.every((item) => Number.isInteger(item));

// POST: Fetch prices from CEDA and save them in MongoDB
const getPriceList = async (req, res) => {
  const {
    commodity_id,
    state_id,
    district_id,
    market_id,
    from_date,
    to_date,
  } = req.body || {};

  if (
    commodity_id == null ||
    state_id == null ||
    from_date == null ||
    to_date == null
  ) {
    return res.status(400).json({
      success: false,
      message:
        "Missing required fields: commodity_id, state_id, from_date, to_date",
    });
  }

  if (
    !Number.isInteger(commodity_id) ||
    !Number.isInteger(state_id)
  ) {
    return res.status(400).json({
      success: false,
      message: "commodity_id and state_id must be integers",
    });
  }

  if (!isValidDate(from_date) || !isValidDate(to_date)) {
    return res.status(400).json({
      success: false,
      message: "from_date and to_date must use valid YYYY-MM-DD dates",
    });
  }

  if (from_date > to_date) {
    return res.status(400).json({
      success: false,
      message: "from_date cannot be after to_date",
    });
  }

  if (
    district_id !== undefined &&
    !isIntegerArray(district_id)
  ) {
    return res.status(400).json({
      success: false,
      message: "district_id must be an array of integers",
    });
  }

  if (
    market_id !== undefined &&
    !isIntegerArray(market_id)
  ) {
    return res.status(400).json({
      success: false,
      message: "market_id must be an array of integers",
    });
  }

  try {
    const request = {
      commodity_id,
      state_id,
      district_id,
      market_id,
      from_date,
      to_date,
    };

    const data = await getPrices(request);

    const persistence = await persistCedaPrices(data, request);

    return res.status(200).json({
      ...data,
      persistence,
    });
  } catch (error) {
    const message = error.message || "Failed to fetch prices";

    if (message.includes("CEDA_API_KEY is missing")) {
      return res.status(500).json({
        success: false,
        message: "CEDA API is not configured",
      });
    }

    if (message.includes("HTTP error 401")) {
      return res.status(401).json({
        success: false,
        message: "CEDA authentication failed",
      });
    }

    if (message.includes("HTTP error 429")) {
      return res.status(429).json({
        success: false,
        message: "CEDA API rate limit exceeded",
      });
    }

    if (message.includes("timed out")) {
      return res.status(504).json({
        success: false,
        message,
      });
    }

    if (message.includes("network error")) {
      return res.status(503).json({
        success: false,
        message,
      });
    }

    console.error("Price retrieval/persistence error:", message);

    return res.status(502).json({
      success: false,
      message,
    });
  }
};

// GET: Retrieve saved prices from MongoDB
const getSavedPrices = async (req, res) => {
  try {
    const {
      commodity_id,
      state_id,
      district_id,
      market_id,
      from_date,
      to_date,
      page = "1",
      limit = "20",
    } = req.query;

    // Validate pagination
    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !/^[1-9]\d*$/.test(String(page)) ||
      !/^[1-9]\d*$/.test(String(limit)) ||
      !Number.isSafeInteger(pageNumber) ||
      !Number.isSafeInteger(limitNumber) ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Page must be positive and limit must be between 1 and 100",
      });
    }

    const filter = {};

    // Validate numeric filters
    const numericFilters = {
      commodity_id: commodity_id,
      state_id: state_id,
      district_id: district_id,
      market_id: market_id,
    };

    for (const [key, value] of Object.entries(numericFilters)) {
      if (value !== undefined) {
        if (
          !/^-?\d+$/.test(value) ||
          !Number.isSafeInteger(Number(value))
        ) {
          return res.status(400).json({
            success: false,
            message: `${key} must be an integer`,
          });
        }

        filter[key] = Number(value);
      }
    }

    // Validate date filters
    if (from_date !== undefined && !isValidDate(from_date)) {
      return res.status(400).json({
        success: false,
        message: "from_date must be a valid YYYY-MM-DD date",
      });
    }

    if (to_date !== undefined && !isValidDate(to_date)) {
      return res.status(400).json({
        success: false,
        message: "to_date must be a valid YYYY-MM-DD date",
      });
    }

    if (
      from_date !== undefined &&
      to_date !== undefined &&
      from_date > to_date
    ) {
      return res.status(400).json({
        success: false,
        message: "from_date cannot be after to_date",
      });
    }

    // Build date range filter
    if (from_date !== undefined || to_date !== undefined) {
      filter.date = {};

      if (from_date !== undefined) {
        filter.date.$gte = new Date(
          `${from_date}T00:00:00.000Z`
        );
      }

      if (to_date !== undefined) {
        filter.date.$lte = new Date(
          `${to_date}T23:59:59.999Z`
        );
      }
    }

    const skip = (pageNumber - 1) * limitNumber;

    // Fetch records and count in parallel
    const [prices, totalRecords] = await Promise.all([
      Price.find(filter)
        .sort({ date: -1, _id: -1 })
        .skip(skip)
        .limit(limitNumber)
        .lean(),

      Price.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Saved prices retrieved successfully",
      data: prices,
      pagination: {
        currentPage: pageNumber,
        pageSize: limitNumber,
        totalRecords,
        totalPages: Math.ceil(totalRecords / limitNumber),
      },
    });
  } catch (error) {
    console.error("Saved price retrieval error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve saved prices",
    });
  }
};

module.exports = {
  getPriceList,
  getSavedPrices,
};
