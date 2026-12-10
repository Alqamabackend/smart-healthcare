
const express = require("express");
const router = express.Router();

const aiController = require("../controllers/aiController");
const authMiddleware = require("../middleware/authMiddleware");

router.post(
  "/summarize-symptoms",
  authMiddleware,
  aiController.summarizePatientSymptoms
);

router.post(
  "/chat",
  authMiddleware,
  aiController.chatWithAI
);
router.get(
  "/history",
  authMiddleware,
  aiController.getChatHistory
);
router.delete(
  "/history",
  authMiddleware,
  aiController.clearChatHistory
);

module.exports = router;
