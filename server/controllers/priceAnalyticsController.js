
const {
  getPriceAnalytics,
} = require("../services/priceAnalyticsService");

const getAnalytics = async (req, res) => {
  try {
    const {
      commodity_id,
      state_id,
      from_date,
      to_date,
    } = req.query;

    if (
      commodity_id !== undefined &&
      (!/^\d+$/.test(commodity_id) ||
        !Number.isSafeInteger(Number(commodity_id)))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid commodity_id",
      });
    }

    if (
      state_id !== undefined &&
      (!/^\d+$/.test(state_id) ||
        !Number.isSafeInteger(Number(state_id)))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid state_id",
      });
    }

    const isValidDate = (value) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

      const [year, month, day] = value.split("-").map(Number);
      const date = new Date(Date.UTC(year, month - 1, day));

      return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
      );
    };

    if (
      (from_date && !isValidDate(from_date)) ||
      (to_date && !isValidDate(to_date))
    ) {
      return res.status(400).json({
        success: false,
        message: "Dates must use valid YYYY-MM-DD format",
      });
    }

    if (from_date && to_date && from_date > to_date) {
      return res.status(400).json({
        success: false,
        message: "from_date cannot be after to_date",
      });
    }

    const data = await getPriceAnalytics(req.query);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Analytics error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to calculate price analytics",
    });
  }
};

module.exports = { getAnalytics };
