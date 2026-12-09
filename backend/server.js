const express = require("express");
const cors = require("cors");
require("dotenv").config();

const prisma = require("./config/db");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors());
app.use(express.json());

const authRoutes = require("./routes/authRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const adminRoutes = require("./routes/adminRoutes");
const aiRoutes = require("./routes/aiRoutes");
const ragRoutes = require("./routes/ragRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/ai", ragRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Smart Healthcare API is running");
});

// Database test
app.get("/test-db", async (req, res) => {
    try {
        const count = await prisma.user.count();

        res.status(200).json({
            message: "Database connected successfully",
            totalUsers: count
        });
    } catch (error) {
        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});