
const mongoose = require("mongoose");

const commoditySchema = new mongoose.Schema(
  {
    commodity_id: {
      type: Number,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Commodity ||
  mongoose.model("Commodity", commoditySchema);
