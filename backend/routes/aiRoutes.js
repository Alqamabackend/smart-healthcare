const express = require("express");
const router = express.Router();

const aiController = require("../controllers/aiController");
const authMiddleware = require("../middleware/authMiddleware");

router.post(
  "/summarize-symptoms",
  authMiddleware,
  aiController.summarizePatientSymptoms
);

module.exports = router;