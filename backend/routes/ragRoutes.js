
const express = require("express");
const router = express.Router();

const { chatWithAI } = require("../controllers/ragController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/chat", authMiddleware, chatWithAI);

module.exports = router;
