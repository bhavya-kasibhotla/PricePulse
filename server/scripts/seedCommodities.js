
require("dotenv").config();

const mongoose = require("mongoose");
const Commodity = require("../models/Commodity");

const commodities = [
  { commodity_id: 1, name: "Wheat" },
  { commodity_id: 2, name: "Paddy(Dhan)(Common)" },
  { commodity_id: 3, name: "Rice" },
  { commodity_id: 4, name: "Maize" },
  { commodity_id: 5, name: "Jowar(Sorghum)" },
  { commodity_id: 6, name: "Bengal Gram(Gram)(Whole)" },
];

const seedCommodities = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const operations = commodities.map((item) => ({
      updateOne: {
        filter: { commodity_id: item.commodity_id },
        update: { $set: { name: item.name } },
        upsert: true,
      },
    }));

    await Commodity.bulkWrite(operations);

    console.log(`${commodities.length} commodities saved successfully.`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedCommodities();
