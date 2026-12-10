
const { Worker } = require("bullmq");
const redisConnection = require("../config/redis");
const prisma = require("../config/db");

const notificationWorker = new Worker(
  "notificationQueue",
  async (job) => {
    console.log("Processing Job:", job.id);
    console.log("Job Type:", job.name);

    const {
      appointmentId,
      patientId,
      doctorId,
      appointmentDate,
      message
    } = job.data;

    if (!appointmentId || !patientId || !doctorId) {
      throw new Error("Invalid notification job data");
    }

    if (job.name === "appointment-booked") {
      console.log("New Appointment Booking Notification");
    } else if (job.name === "appointment-cancelled") {
      console.log("Appointment Cancellation Notification");
    } else {
      throw new Error("Unknown notification job type");
    }

    console.log("Appointment ID:", appointmentId);
    console.log("Patient ID:", patientId);
    console.log("Doctor ID:", doctorId);
    console.log("Appointment Date:", appointmentDate);
    console.log("Message:", message);
    // throw new Error("Temporary notification failure test");
        await prisma.notification.create({
        data: {
            appointmentId,
            patientId,
            doctorId,
            type: job.name,
            message,
            status: "COMPLETED",
            processedAt: new Date()
        }
        });

        console.log("Notification History Saved to Database!");
    console.log("Notification Processed Successfully!");
  },
  {
    connection: redisConnection,
    concurrency: 5
  }
);

notificationWorker.on("completed", (job) => {
  console.log(`Job ${job.id} Completed`);
});

notificationWorker.on("failed", (job, error) => {
  console.error(
    `Job ${job?.id} Failed. Attempt: ${job?.attemptsMade}`,
    error.message
  );
});

notificationWorker.on("error", (error) => {
  console.error("Worker Error:", error.message);
});

console.log("Notification Worker Started...");
