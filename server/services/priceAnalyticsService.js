
const Price = require("../models/Price");

const getPriceAnalytics = async (filters) => {
  const match = {};

  if (filters.commodity_id) {
    match.commodity_id = Number(filters.commodity_id);
  }

  if (filters.state_id !== undefined) {
    match.state_id = Number(filters.state_id);
  }

  if (filters.from_date || filters.to_date) {
    match.date = {};

    if (filters.from_date) {
      match.date.$gte = new Date(`${filters.from_date}T00:00:00.000Z`);
    }

    if (filters.to_date) {
      match.date.$lte = new Date(`${filters.to_date}T23:59:59.999Z`);
    }
  }

  const records = await Price.find(match)
    .sort({ date: 1 })
    .select("date modal_price min_price max_price")
    .lean();

  if (!records.length) {
    return {
      totalRecords: 0,
      message: "No price records found",
    };
  }

  const prices = records.map((record) => record.modal_price);

  const average =
    prices.reduce((sum, price) => sum + price, 0) / prices.length;

  const firstPrice = prices[0];
  const lastPrice = prices[prices.length - 1];

  const change = lastPrice - firstPrice;

  const percentageChange =
    firstPrice === 0 ? 0 : (change / firstPrice) * 100;

  let trend = "Stable";

  if (percentageChange > 1) trend = "Increasing";
  if (percentageChange < -1) trend = "Decreasing";

  return {
    totalRecords: records.length,
    averageModalPrice: Number(average.toFixed(2)),
    highestModalPrice: Math.max(...prices),
    lowestModalPrice: Math.min(...prices),
    firstPrice,
    lastPrice,
    priceChange: Number(change.toFixed(2)),
    percentageChange: Number(percentageChange.toFixed(2)),
    trend,
    history: records,
  };
};

module.exports = { getPriceAnalytics };
