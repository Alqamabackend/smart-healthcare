
const notificationQueue = require("../queues/notificationQueue");

const testQueue = async () => {
  try {
    const job = await notificationQueue.add("appointment-booked", {
      patientName: "Demo Patient",
      doctorName: "Demo Doctor",
      appointmentDate: "2026-12-15",
      message: "Your appointment has been booked successfully.",
    });

    console.log("Notification Job Added:", job.id);
  } catch (error) {
    console.error("Queue Test Failed:", error.message);
  } finally {
    await notificationQueue.close();
  }
};

testQueue();
