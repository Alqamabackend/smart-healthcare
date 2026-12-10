require("dotenv").config();

const notificationQueue = require("../queues/notificationQueue");

const testQueue = async () => {
  try {
    const job = await notificationQueue.add(
      "appointment-booked",
      {
        patientName: "Demo Patient",
        doctorName: "Demo Doctor",
        message: "Retry testing notification"
      },
      {
        jobId: `retry-test-${Date.now()}`,
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 2000
        },
        removeOnComplete: true,
        removeOnFail: false
      }
    );

    console.log("Retry Test Job Added:", job.id);
  } catch (error) {
    console.error("Queue Test Failed:", error.message);
  } finally {
    await notificationQueue.close();
  }
};

testQueue();