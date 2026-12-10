
const prisma = require("../config/db");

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

module.exports = { getMyNotifications };
