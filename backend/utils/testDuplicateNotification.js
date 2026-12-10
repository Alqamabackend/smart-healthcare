
require("dotenv").config();

const prisma = require("../config/db");
const notificationQueue = require("../queues/notificationQueue");

const testDuplicateNotification = async () => {
  try {
    // Get latest completed booking notification
    const notification = await prisma.notification.findFirst({
      where: {
        type: "appointment-booked"
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    if (!notification) {
      console.log("No booking notification found in database");
      return;
    }

    console.log("Existing Appointment ID:", notification.appointmentId);

    // Add same notification again
    const job = await notificationQueue.add(
      "appointment-booked",
      {
        appointmentId: notification.appointmentId,
        patientId: notification.patientId,
        doctorId: notification.doctorId,
        appointmentDate: new Date().toISOString(),
        message: notification.message
      },
      {
        jobId: `duplicate-test-${notification.appointmentId}-${Date.now()}`,
        attempts: 1
      }
    );

    console.log("Duplicate Test Job Added:", job.id);

  } catch (error) {
    console.error("Duplicate Test Failed:", error.message);
  } finally {
    await notificationQueue.close();
    await prisma.$disconnect();
  }
};

testDuplicateNotification();
