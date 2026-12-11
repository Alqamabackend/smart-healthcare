
const prisma = require("../config/db");

const createDoctorProfile = async (req, res) => {
  try {
    const { specialization, experience, consultationFee, bio } = req.body || {};

    if (
      typeof specialization !== "string" ||
      !specialization.trim() ||
      specialization.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Specialization must be a valid string under 100 characters"
      });
    }

    const experienceNumber = Number(experience);
    const feeNumber = Number(consultationFee);

    if (
      experience === "" ||
      !Number.isInteger(experienceNumber) ||
      experienceNumber < 0 ||
      experienceNumber > 60
    ) {
      return res.status(400).json({
        success: false,
        message: "Experience must be a valid number between 0 and 60"
      });
    }

    if (
      consultationFee === "" ||
      !Number.isFinite(feeNumber) ||
      feeNumber < 0 ||
      feeNumber > 1000000
    ) {
      return res.status(400).json({
        success: false,
        message: "Consultation fee must be between 0 and 1000000"
      });
    }

    if (bio && (typeof bio !== "string" || bio.length > 1000)) {
      return res.status(400).json({
        success: false,
        message: "Bio must be a string under 1000 characters"
      });
    }

    if (req.user.role !== "DOCTOR") {
      return res.status(403).json({
        success: false,
        message: "Only doctors can create doctor profiles"
      });
    }

    const existingProfile = await prisma.doctor.findUnique({
      where: { userId: req.user.id }
    });

    if (existingProfile) {
      return res.status(409).json({
        success: false,
        message: "Doctor profile already exists"
      });
    }

    const doctor = await prisma.doctor.create({
      data: {
        userId: req.user.id,
        specialization: specialization.trim(),
        experience: experienceNumber,
        consultationFee: feeNumber,
        bio: bio?.trim() || null
      }
    });

    res.status(201).json({
      success: true,
      message: "Doctor profile created successfully",
      doctor
    });
  } catch (error) {
    console.error("Doctor Profile Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Get active doctors only (Patient Dashboard)
const getAllDoctors = async (req, res) => {
  try {
    const doctors = await prisma.doctor.findMany({
      where: {
        isActive: true
      },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors
    });
  } catch (error) {
    console.error("Get Doctors Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Search active doctors only
const searchDoctors = async (req, res) => {
  try {
    const { specialization } = req.query;

    if (!specialization) {
      return res.status(400).json({
        success: false,
        message: "Specialization is required"
      });
    }

    const doctors = await prisma.doctor.findMany({
      where: {
        isActive: true,
        specialization: {
          contains: specialization,
          mode: "insensitive"
        }
      },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      count: doctors.length,
      doctors
    });
  } catch (error) {
    console.error("Search Doctors Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

module.exports = {
  createDoctorProfile,
  getAllDoctors,
  searchDoctors
};
