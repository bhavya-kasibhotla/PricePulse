const { getMarkets } = require("../services/cedaService");

const getMarketList = async (req, res) => {
  const { commodity_id, state_id, district_id, indicator } = req.body || {};

  try {
    const data = await getMarkets({
      commodity_id,
      state_id,
      district_id,
      indicator,
    });
    return res.status(200).json(data);
  } catch (error) {
    const message = error.message || "Failed to fetch markets";

    if (
      message.startsWith("Missing required fields") ||
      message.startsWith("commodity_id") ||
      message.startsWith("indicator")
    ) {
      return res.status(400).json({
        success: false,
        message,
      });
    }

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

    return res.status(502).json({
      success: false,
      message,
    });
  }
};

module.exports = { getMarketList };
