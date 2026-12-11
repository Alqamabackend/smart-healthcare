
const prisma = require("../config/db");

const getDashboardStats = async (req, res) => {
  try {
    const totalPatients = await prisma.user.count({
      where: { role: "PATIENT" }
    });

    const totalDoctors = await prisma.doctor.count();
    const totalAppointments = await prisma.appointment.count();

    const bookedAppointments = await prisma.appointment.count({
      where: { status: "BOOKED" }
    });

    const completedAppointments = await prisma.appointment.count({
      where: { status: "COMPLETED" }
    });

    const cancelledAppointments = await prisma.appointment.count({
      where: { status: "CANCELLED" }
    });

    res.status(200).json({
      success: true,
      stats: {
        totalPatients,
        totalDoctors,
        totalAppointments,
        bookedAppointments,
        completedAppointments,
        cancelledAppointments
      }
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

const deleteDoctor = async (req, res) => {
  try {
    const doctorId = parseInt(req.params.id);

    if (isNaN(doctorId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID"
      });
    }

    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId }
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found"
      });
    }

    const appointments = await prisma.appointment.count({
      where: { doctorId }
    });

    if (appointments > 0) {
      return res.status(409).json({
        success: false,
        message: "Doctor has appointments. Cannot delete."
      });
    }

    await prisma.doctor.delete({
      where: { id: doctorId }
    });

    return res.status(200).json({
      success: true,
      message: "Doctor deleted successfully"
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// Activate or deactivate doctor
const updateDoctorStatus = async (req, res) => {
  try {
    const doctorId = parseInt(req.params.id);
    const { isActive } = req.body || {};

    if (isNaN(doctorId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID"
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false"
      });
    }

    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId }
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found"
      });
    }

    const updatedDoctor = await prisma.doctor.update({
      where: { id: doctorId },
      data: { isActive }
    });

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Doctor activated successfully"
        : "Doctor deactivated successfully",
      doctor: updatedDoctor
    });
  } catch (error) {
    console.error("Update Doctor Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

const getAllAppointments = async (req, res) => {
  try {
    const appointments = await prisma.appointment.findMany({
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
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
        createdAt: "desc"
      }
    });

    return res.status(200).json({
      success: true,
      total: appointments.length,
      appointments
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

const updateAppointmentStatus = async (req, res) => {
  try {
    const appointmentId = parseInt(req.params.id);
    const { status } = req.body || {};

    if (isNaN(appointmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID"
      });
    }

    if (!["CANCELLED", "COMPLETED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status"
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

    if (appointment.status !== "BOOKED") {
      return res.status(400).json({
        success: false,
        message: "Only booked appointments can be updated"
      });
    }

    const updatedAppointment = await prisma.appointment.update({
      where: { id: appointmentId },
      data: { status }
    });

    return res.status(200).json({
      success: true,
      message: "Appointment status updated successfully",
      appointment: updatedAppointment
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

const getAllPatients = async (req, res) => {
  try {
    const patients = await prisma.user.findMany({
      where: { role: "PATIENT" },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return res.status(200).json({
      success: true,
      total: patients.length,
      patients
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

const getAllDoctors = async (req, res) => {
  try {
    const doctors = await prisma.doctor.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return res.status(200).json({
      success: true,
      total: doctors.length,
      doctors
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

module.exports = {
  getDashboardStats,
  deleteDoctor,
  updateDoctorStatus,
  getAllAppointments,
  updateAppointmentStatus,
  getAllPatients,
  getAllDoctors
};
