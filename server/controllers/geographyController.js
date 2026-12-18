const { getGeographies } = require("../services/cedaService");

const getGeographyList = async (req, res) => {
  try {
    const data = await getGeographies();
    return res.status(200).json(data);
  } catch (error) {
    const message = error.message || "Failed to fetch geographies";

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

module.exports = { getGeographyList };
