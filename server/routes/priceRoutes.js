const express = require("express");
const {
  getPriceList,
  getSavedPrices,
} = require("../controllers/priceController");

const router = express.Router();

router.get("/", getSavedPrices);
router.post("/", getPriceList);

module.exports = router;