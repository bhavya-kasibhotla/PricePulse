const express = require("express");
const { getAnalytics } = require("../controllers/priceAnalyticsController");

const router = express.Router();

router.get("/", getAnalytics);

module.exports = router;