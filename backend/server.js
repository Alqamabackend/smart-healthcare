const express = require("express");
const cors = require("cors");
require("dotenv").config();

const http = require("http");
const { Server } = require("socket.io");

const prisma = require("./config/db");

const app = express();
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

app.set("io", io);


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const authRoutes = require("./routes/authRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const adminRoutes = require("./routes/adminRoutes");
const aiRoutes = require("./routes/aiRoutes");
const ragRoutes = require("./routes/ragRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/ai", ragRoutes);
app.use("/api/notifications", notificationRoutes);


const jwt = require("jsonwebtoken");
io.use((socket, next) => {
    try {
        const token = socket.handshake.auth.token;

        if (!token) {
            return next(new Error("Authentication token required"));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        socket.user = {
            id: decoded.id,
            role: decoded.role
        };

        next();
    } catch (error) {
        next(new Error("Invalid authentication token"));
    }
});

io.on("connection", (socket) => {
    console.log("Authenticated User Connected:", socket.user.id);

    if (socket.user.role === "PATIENT") {
        socket.join(`patient-${socket.user.id}`);
    } else if (socket.user.role === "DOCTOR") {
        socket.join(`doctor-${socket.user.id}`);
    }

    console.log("User Joined Private Room");

    socket.on("disconnect", () => {
        console.log("User Disconnected:", socket.id);
    });
});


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
// 404 Route Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error("Global Error:", err.message);

    res.status(err.status || 500).json({
        success: false,
        message: err.status ? err.message : "Internal Server Error"
    });
});

// Start server
const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});