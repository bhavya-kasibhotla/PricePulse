const express = require("express");
const { getGeographyList } = require("../controllers/geographyController");

const router = express.Router();

router.get("/", getGeographyList);

module.exports = router;
