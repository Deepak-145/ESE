const express = require("express");
const { analyze } = require("../controllers/aiController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();
router.post("/analyze", protect, analyze);

module.exports = router;
