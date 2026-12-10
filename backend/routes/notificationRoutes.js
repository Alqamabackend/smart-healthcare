const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getMyNotifications,
  getQueueStatus
} = require("../controllers/notificationController");

router.get("/my", authMiddleware, getMyNotifications);

// Admin Queue Monitoring
router.get("/queue-status", authMiddleware, getQueueStatus);

module.exports = router;