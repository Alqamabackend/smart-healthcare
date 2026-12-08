const express = require("express");
const router = express.Router();

const { registerUser , loginUser} = require("../controllers/authController");

const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/register", registerUser);
router.post("/login", loginUser);

router.get("/me", authMiddleware, authController.getMe);

module.exports = router;