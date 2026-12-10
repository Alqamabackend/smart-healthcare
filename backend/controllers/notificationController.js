const prisma = require("../config/db");
const notificationQueue = require("../queues/notificationQueue");

// Patient Notification History
const getMyNotifications = async (req, res) => {
  try {
    if (req.user.role !== "PATIENT") {
      return res.status(403).json({
        message: "Only patients can view notification history"
      });
    }

    const notifications = await prisma.notification.findMany({
      where: {
        patientId: req.user.id
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    res.status(200).json({
      message: "Notification history fetched successfully",
      count: notifications.length,
      notifications
    });
  } catch (error) {
    console.error("Notification History Error:", error);

    res.status(500).json({
      message: "Failed to fetch notification history"
    });
  }
};

// Admin Queue Monitoring
const getQueueStatus = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        message: "Only admin can view queue status"
      });
    }

    const counts = await notificationQueue.getJobCounts(
      "waiting",
      "active",
      "completed",
      "failed",
      "delayed"
    );

    res.status(200).json({
      message: "Notification queue status fetched successfully",
      queue: counts
    });
  } catch (error) {
    console.error("Queue Status Error:", error);

    res.status(500).json({
      message: "Failed to fetch queue status"
    });
  }
};

module.exports = {
  getMyNotifications,
  getQueueStatus
};