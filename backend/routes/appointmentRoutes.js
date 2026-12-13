
const express = require("express");
const router = express.Router();

const appointmentController = require("../controllers/appointmentController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/book", authMiddleware, appointmentController.bookAppointment);
router.get("/my", authMiddleware, appointmentController.getMyAppointments);
router.patch("/:id/cancel", authMiddleware, appointmentController.cancelAppointment);
router.get("/doctor/my", authMiddleware, appointmentController.getDoctorAppointments);
router.patch("/:id/status", authMiddleware, appointmentController.updateAppointmentStatus);
router.delete("/clear-history", authMiddleware, appointmentController.clearAppointmentHistory);
router.delete("/:id", authMiddleware, appointmentController.deleteAppointment);


module.exports = router;
