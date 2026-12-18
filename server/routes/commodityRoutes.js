
const express = require("express");

const {
  getCommodityList,
  syncCommodities,
} = require("../controllers/commodityController");

const router = express.Router();

router.get("/", getCommodityList);
router.post("/sync", syncCommodities);

module.exports = router;
