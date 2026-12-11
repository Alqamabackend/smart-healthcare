
const { Worker } = require("bullmq");
const redisConnection = require("../config/redis");
const prisma = require("../config/db");

const {
  sendAppointmentConfirmationEmail,
  sendAppointmentCancellationEmail
} = require("../services/emailService");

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

    if (
      job.name !== "appointment-booked" &&
      job.name !== "appointment-cancelled"
    ) {
      throw new Error("Unknown notification job type");
    }

    const appointment = await prisma.appointment.findUnique({
      where: {
        id: Number(appointmentId)
      },
      include: {
        patient: true,
        doctor: {
          include: {
            user: true
          }
        }
      }
    });

    if (!appointment) {
      throw new Error("Appointment not found");
    }

    // Prevent duplicate notification processing
    const existingNotification = await prisma.notification.findFirst({
      where: {
        appointmentId: Number(appointmentId),
        type: job.name
      }
    });

    if (existingNotification) {
      console.log("Duplicate Notification Detected. Skipping Job:", job.id);
      return;
    }

    const emailData = {
      patientEmail: appointment.patient.email,
      patientName: appointment.patient.name,
      doctorName: appointment.doctor.user.name,
      appointmentDate: appointmentDate || appointment.appointmentDate
    };

    // Booking Confirmation Email
    if (job.name === "appointment-booked") {
      console.log("Sending Appointment Confirmation Email");

      await sendAppointmentConfirmationEmail(emailData);
    }

    // Cancellation Confirmation Email
    if (job.name === "appointment-cancelled") {
      console.log("Sending Appointment Cancellation Email");

      await sendAppointmentCancellationEmail(emailData);
    }

    // Save notification history
    await prisma.notification.create({
      data: {
        appointmentId: Number(appointmentId),
        patientId: Number(patientId),
        doctorId: Number(doctorId),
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
