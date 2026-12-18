const prisma = require("../config/db");
const { summarizeSymptoms } = require("../services/aiService");
const notificationQueue = require("../queues/notificationQueue");

// Book Appointment
const bookAppointment = async (req, res) => {
  try {
    const { doctorId, appointmentDate, symptoms } = req.body;

    if (!doctorId || !appointmentDate) {
      return res.status(400).json({
        message: "Doctor ID and appointment date are required"
      });
    }

    if (req.user.role !== "PATIENT") {
      return res.status(403).json({
        message: "Only patients can book appointments"
      });
    }

    if (
      symptoms !== undefined &&
      (typeof symptoms !== "string" || !symptoms.trim())
    ) {
      return res.status(400).json({
        message: "Symptoms must be a non-empty string"
      });
    }

    if (symptoms && symptoms.length > 3000) {
      return res.status(400).json({
        message: "Symptoms text must be under 3000 characters"
      });
    }


    // Parse appointment date safely using India timezone
    const rawAppointmentDate = String(appointmentDate);

    const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(
      rawAppointmentDate
    );

    const date = new Date(
      hasTimezone
        ? rawAppointmentDate
        : `${rawAppointmentDate}+05:30`
    );

    if (isNaN(date.getTime()) || date <= new Date()) {
      return res.status(400).json({
        message: "Please provide a valid future appointment date"
      });
    }

    // Extract appointment date and time in Asia/Kolkata
    const indiaDateParts = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(date);

    const getPart = (type) =>
      indiaDateParts.find((part) => part.type === type)?.value;

    const day = getPart("weekday");
    const hour = Number(getPart("hour"));
    const minute = Number(getPart("minute"));

    // Sunday is not allowed
    if (day === "Sun") {
      return res.status(400).json({
        message: "Appointments are not available on Sunday"
      });
    }

    // Appointment timing: 9 AM to 5 PM
    if (hour < 9 || hour > 16 || (hour === 16 && minute > 30)) {
      return res.status(400).json({
        message: "Appointment time must be between 9 AM and 5 PM"
      });
    }

    // Only 30-minute slots are allowed
    if (minute !== 0 && minute !== 30) {
      return res.status(400).json({
        message: "Appointments are available only in 30-minute slots"
      });
    }

    if (date.getSeconds() !== 0 || date.getMilliseconds() !== 0) {
      return res.status(400).json({
        message: "Invalid appointment time"
      });
    }


    const doctor = await prisma.doctor.findUnique({
      where: {
        id: Number(doctorId)
      }
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    // Prevent new bookings for deactivated doctors
    if (!doctor.isActive) {
      return res.status(403).json({
        success: false,
        message: "This doctor is currently unavailable for new appointments"
      });
    }

    const existingAppointment = await prisma.appointment.findFirst({
      where: {
        doctorId: Number(doctorId),
        appointmentDate: date,
        status: "BOOKED"
      }
    });

    if (existingAppointment) {
      return res.status(409).json({
        message: "Doctor already has an appointment at this time"
      });
    }

    // Generate AI summary if symptoms are provided
    let aiSummary = null;
    let patientSymptoms = null;

    if (symptoms) {
      patientSymptoms = symptoms.trim();
      aiSummary = await summarizeSymptoms(patientSymptoms);
    }

    // Save appointment with symptoms and AI summary
    const appointment = await prisma.appointment.create({
      data: {
        patientId: req.user.id,
        doctorId: Number(doctorId),
        appointmentDate: date,
        patientSymptoms,
        aiSummary
      },
          include: {
        patient: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

// Send appointment booking event to n8n
// This runs independently so n8n failure won't affect booking.


const n8nWebhookUrl =
  process.env.N8N_WEBHOOK_URL ||
  "http://n8n:5678/webhook/appointment-booked";

fetch(n8nWebhookUrl, {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    event: "appointment.booked",
    appointmentId: appointment.id,
    patientId: appointment.patientId,
    patientName: appointment.patient.name,
    patientEmail: appointment.patient.email,
    doctorId: appointment.doctorId,
    appointmentDate: appointment.appointmentDate,
    status: appointment.status
  })
})
  .then((response) => {
    if (!response.ok) {
      console.error("n8n webhook failed:", response.status);
    } else {
      console.log("n8n appointment webhook triggered successfully");
    }
  })
  .catch((error) => {
    console.error("n8n webhook error:", error.message);
  });


    // Add background notification job with duplicate prevention
    try {
      await notificationQueue.add(
        "appointment-booked",
        {
          appointmentId: appointment.id,
          patientId: req.user.id,
          doctorId: Number(doctorId),
          appointmentDate: date.toISOString(),
          message: "Your appointment has been booked successfully."
        },
        {
          jobId: `appointment-booked-${appointment.id}`,
          attempts: 3,
          backoff: {
            type: "exponential",
            delay: 2000
          },
          removeOnComplete: true,
          removeOnFail: false
        }
      );

      console.log("Notification job added to queue");
    } catch (queueError) {
      console.error("Notification queue failed:", queueError.message);
    }

    // Send real-time appointment event to doctor
    const io = req.app.get("io");

    io.to(`doctor-${doctor.userId}`).emit("new-appointment", {
      appointmentId: appointment.id,
      doctorId: doctor.id,
      patientId: req.user.id,
      appointmentDate: date.toISOString(),
      message: "A new appointment has been booked"
    });

    console.log("Real-time appointment event sent to doctor");

    return res.status(201).json({
      message: "Appointment booked successfully",
      appointment
    });

  } catch (error) {
    console.error("Book Appointment Error:", error.message);

    // PostgreSQL unique constraint violation
    if (error.code === "P2002" || error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Doctor already has an appointment at this time"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Get Patient Appointments
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await prisma.appointment.findMany({
      where: {
        patientId: req.user.id
      },
      include: {
        doctor: {
          include: {
            user: {
              select: {
                name: true,
                email: true
              }
            }
          }
        }
      },
      orderBy: {
        appointmentDate: "asc"
      }
    });

    return res.status(200).json({
      message: "Appointments fetched successfully",
      appointments
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// Cancel Patient Appointment
const cancelAppointment = async (req, res) => {
  try {
    const appointmentId = Number(req.params.id);

    const appointment = await prisma.appointment.findUnique({
      where: {
        id: appointmentId
      }
    });

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found"
      });
    }

    if (appointment.patientId !== req.user.id) {
      return res.status(403).json({
        message: "You cannot cancel someone else's appointment"
      });
    }

    if (appointment.status === "CANCELLED") {
      return res.status(400).json({
        message: "Appointment is already cancelled"
      });
    }

    const updatedAppointment = await prisma.appointment.update({
      where: {
        id: appointmentId
      },
      data: {
        status: "CANCELLED"
      }
    });

    try {
      await notificationQueue.add(
        "appointment-cancelled",
        {
          appointmentId: updatedAppointment.id,
          patientId: req.user.id,
          doctorId: updatedAppointment.doctorId,
          appointmentDate: updatedAppointment.appointmentDate.toISOString(),
          message: "Your appointment has been cancelled successfully."
        },
        {
          attempts: 3,
          backoff: {
            type: "exponential",
            delay: 2000
          },
          removeOnComplete: true,
          removeOnFail: false
        }
      );

      console.log("Cancellation notification job added");
    } catch (queueError) {
      console.error("Cancellation queue failed:", queueError.message);
    }
      // Send real-time cancellation event to doctor
const io = req.app.get("io");

const doctor = await prisma.doctor.findUnique({
  where: {
    id: updatedAppointment.doctorId
  }
});

if (doctor) {
  io.to(`doctor-${doctor.userId}`).emit("appointment-cancelled", {
    appointmentId: updatedAppointment.id,
    patientId: req.user.id,
    doctorId: doctor.id,
    status: updatedAppointment.status,
    message: "A patient has cancelled their appointment"
  });

  console.log("Real-time cancellation event sent to doctor");
}
    return res.status(200).json({
      message: "Appointment cancelled successfully",
      appointment: updatedAppointment
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// Get Doctor Appointments
const getDoctorAppointments = async (req, res) => {
  try {
    if (req.user.role !== "DOCTOR") {
      return res.status(403).json({
        success: false,
        message: "Only doctors can access doctor appointments"
      });
    }

    const doctor = await prisma.doctor.findUnique({
      where: {
        userId: req.user.id
      }
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found"
      });
    }

    const appointments = await prisma.appointment.findMany({
      where: {
        doctorId: doctor.id
      },
      include: {
        patient: {
          select: {
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        appointmentDate: "asc"
      }
    });

    return res.status(200).json({
      success: true,
      message: "Doctor appointments fetched successfully",
      appointments
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Update Doctor Appointment Status
const updateAppointmentStatus = async (req, res) => {
  try {
    const appointmentId = Number(req.params.id);

    if (req.user.role !== "DOCTOR") {
      return res.status(403).json({
        success: false,
        message: "Only doctors can update appointment status"
      });
    }

    const { status } = req.body || {};
    const allowedStatuses = ["COMPLETED", "CANCELLED"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid appointment status"
      });
    }

    const doctor = await prisma.doctor.findUnique({
      where: {
        userId: req.user.id
      }
    });

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor profile not found"
      });
    }

    const appointment = await prisma.appointment.findUnique({
      where: {
        id: appointmentId
      }
    });

    if (!appointment || appointment.doctorId !== doctor.id) {
      return res.status(404).json({
        message: "Appointment not found"
      });
    }

    if (appointment.status !== "BOOKED") {
      return res.status(400).json({
        message: "Only booked appointments can be updated"
      });
    }

    const updatedAppointment = await prisma.appointment.update({
      where: {
        id: appointmentId
      },
      data: {
        status
      }
    });

    // Send real-time status update to patient
    const io = req.app.get("io");

    io.to(`patient-${appointment.patientId}`).emit(
      "appointment-status-updated",
      {
        appointmentId: updatedAppointment.id,
        patientId: appointment.patientId,
        doctorId: doctor.id,
        status: updatedAppointment.status,
        message: `Your appointment status has been updated to ${status}`
      }
    );

    console.log("Real-time appointment status event sent to patient");

    return res.status(200).json({
      message: "Appointment status updated successfully",
      appointment: updatedAppointment
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

// Delete Single Appointment

const deleteAppointment = async (req, res) => {
  try {
    const appointmentId = Number(req.params.id);

    if (!Number.isInteger(appointmentId) || appointmentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID"
      });
    }

    if (req.user.role !== "PATIENT") {
      return res.status(403).json({
        success: false,
        message: "Only patients can delete their appointments"
      });
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId }
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found"
      });
    }

    if (appointment.patientId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete someone else's appointment"
      });
    }

    if (appointment.status === "BOOKED") {
      return res.status(400).json({
        success: false,
        message: "Booked appointments cannot be deleted. Please cancel first."
      });
    }

    if (!["COMPLETED", "CANCELLED"].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: "This appointment cannot be deleted"
      });
    }

    // Delete linked notifications first, then appointment
    await prisma.$transaction(async (tx) => {
      await tx.notification.deleteMany({
        where: {
          appointmentId: appointmentId
        }
      });

      await tx.appointment.delete({
        where: {
          id: appointmentId
        }
      });
    });

    return res.status(200).json({
      success: true,
      message: "Appointment deleted successfully"
    });

  } catch (error) {
    console.error("Delete Appointment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};



// Clear Patient Appointment History

const clearAppointmentHistory = async (req, res) => {
  try {
    if (req.user.role !== "PATIENT") {
      return res.status(403).json({
        success: false,
        message: "Only patients can clear their appointment history"
      });
    }

    const appointments = await prisma.appointment.findMany({
      where: {
        patientId: req.user.id,
        status: {
          in: ["COMPLETED", "CANCELLED"]
        }
      },
      select: {
        id: true
      }
    });

    const appointmentIds = appointments.map((appointment) => appointment.id);

    const result = await prisma.$transaction(async (tx) => {
      if (appointmentIds.length > 0) {
        await tx.notification.deleteMany({
          where: {
            appointmentId: {
              in: appointmentIds
            }
          }
        });
      }

      return await tx.appointment.deleteMany({
        where: {
          id: {
            in: appointmentIds
          },
          patientId: req.user.id,
          status: {
            in: ["COMPLETED", "CANCELLED"]
          }
        }
      });
    });

    return res.status(200).json({
      success: true,
      message: "Appointment history cleared successfully",
      deletedCount: result.count
    });

  } catch (error) {
    console.error("Clear Appointment History Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


module.exports = {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  getDoctorAppointments,
  updateAppointmentStatus,
  deleteAppointment,
  clearAppointmentHistory
};
