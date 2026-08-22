const express = require("express");
const { getStats, getAnalytics, getCategories } = require("../controllers/dashboardController");

const router = express.Router();

router.get("/stats", getStats);
router.get("/analytics", getAnalytics);
router.get("/categories", getCategories);

module.exports = router;
