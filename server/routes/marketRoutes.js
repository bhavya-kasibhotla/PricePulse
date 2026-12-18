const express = require("express");
const { getMarketList } = require("../controllers/marketController");

const router = express.Router();

router.post("/", getMarketList);

module.exports = router;
