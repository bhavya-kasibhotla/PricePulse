
const Commodity = require("../models/Commodity");
const { getCommodities } = require("../services/cedaService");

// Load commodities from MongoDB without calling CEDA
const getCommodityList = async (req, res) => {
  try {
    const commodities = await Commodity.find()
      .select("commodity_id name -_id")
      .sort({ name: 1 })
      .lean();

    if (commodities.length === 0) {
      return res.status(503).json({
        success: false,
        message: "No locally cached commodities found. Please populate the commodity database.",
      });
    }

    return res.status(200).json({
      commodities: commodities.map((item) => ({
        id: item.commodity_id,
        name: item.name,
      })),
    });
  } catch (error) {
    console.error("Commodity database error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load commodities from database",
    });
  }
};

// Manually synchronize commodities from CEDA when API access is available
const syncCommodities = async (req, res) => {
  try {
    const data = await getCommodities();

    const operations = data.commodities.map((item) => ({
      updateOne: {
        filter: { commodity_id: item.id },
        update: {
          $set: { name: item.name },
        },
        upsert: true,
      },
    }));

    if (operations.length > 0) {
      await Commodity.bulkWrite(operations);
    }

    return res.status(200).json({
      success: true,
      message: "Commodities synchronized successfully",
      count: operations.length,
    });
  } catch (error) {
    console.error("Commodity sync error:", error.message);

    return res.status(502).json({
      success: false,
      message: error.message || "Unable to synchronize commodities",
    });
  }
};

module.exports = { getCommodityList, syncCommodities };
