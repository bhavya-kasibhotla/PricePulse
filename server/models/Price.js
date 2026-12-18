const mongoose = require("mongoose");

const priceSchema = new mongoose.Schema(
  {
    commodity_id: {
      type: Number,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    min_price: {
      type: Number,
      required: true,
      min: 0,
    },
    max_price: {
      type: Number,
      required: true,
      min: 0,
    },
    modal_price: {
      type: Number,
      required: true,
      min: 0,
    },
    state_id: {
      type: Number,
      default: null,
    },
    district_id: {
      type: Number,
      default: null,
    },
    market_id: {
      type: Number,
      default: null,
    },
    data_scope: {
      type: String,
      required: true,
      enum: ["national", "state", "district", "market"],
    },
  },
  {
    timestamps: true,
  }
);

priceSchema.pre("validate", function () {
  const { min_price, modal_price, max_price } = this;

  if (![min_price, modal_price, max_price].every(Number.isFinite)) {
    return;
  }

  if (min_price > modal_price) {
    this.invalidate("min_price", "min_price must not exceed modal_price");
  }

  if (modal_price > max_price) {
    this.invalidate("modal_price", "modal_price must not exceed max_price");
  }

  if (min_price > max_price) {
    this.invalidate("max_price", "min_price must not exceed max_price");
  }
});

priceSchema.index(
  {
    commodity_id: 1,
    date: 1,
    data_scope: 1,
    state_id: 1,
    district_id: 1,
    market_id: 1,
  },
  { unique: true }
);

module.exports =
  mongoose.models.Price || mongoose.model("Price", priceSchema);
