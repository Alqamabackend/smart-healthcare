
const express = require("express");
const router = express.Router();

const adminController = require("../controllers/adminController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

router.get(
  "/dashboard",
  authMiddleware,
  adminMiddleware,
  adminController.getDashboardStats
);
router.delete(
  "/doctors/:id",
  authMiddleware,
  adminMiddleware,
  adminController.deleteDoctor
);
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

router.get(
  "/patients",
  authMiddleware,
  adminMiddleware,
  adminController.getAllPatients
);

router.get(
  "/doctors",
  authMiddleware,
  adminMiddleware,
  adminController.getAllDoctors
);

module.exports = router;
