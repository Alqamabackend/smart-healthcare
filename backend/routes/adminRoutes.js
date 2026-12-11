
const express = require("express");
const router = express.Router();

const adminController = require("../controllers/adminController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Admin Dashboard
router.get(
  "/dashboard",
  authMiddleware,
  adminMiddleware,
  adminController.getDashboardStats
);

// Doctor Management
router.get(
  "/doctors",
  authMiddleware,
  adminMiddleware,
  adminController.getAllDoctors
);

router.delete(
  "/doctors/:id",
  authMiddleware,
  adminMiddleware,
  adminController.deleteDoctor
);

// Activate / Deactivate Doctor
router.patch(
  "/doctors/:id/status",
  authMiddleware,
  adminMiddleware,
  adminController.updateDoctorStatus
);

// Appointment Management
router.get(
  "/appointments",
  authMiddleware,
  adminMiddleware,
  adminController.getAllAppointments
);

router.patch(
  "/appointments/:id/status",
  authMiddleware,
  adminMiddleware,
  adminController.updateAppointmentStatus
);

// Patient Management
router.get(
  "/patients",
  authMiddleware,
  adminMiddleware,
  adminController.getAllPatients
);

module.exports = router;
