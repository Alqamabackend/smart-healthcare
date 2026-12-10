
const { io } = require("socket.io-client");

const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwicm9sZSI6IlBBVElFTlQiLCJpYXQiOjE3OTY4ODk0ODksImV4cCI6MTc5Njk3NTg4OX0.bFMalCUtJDDu91PnKNt6ZuRgy__I6G8KCEyfBxS78l4";

const socket = io("http://localhost:5000", {
    auth: {
        token
    }
});

socket.on("connect", () => {
    console.log("Patient Socket Connected!");
    console.log("Socket ID:", socket.id);
});

socket.on("appointment-status-updated", (data) => {
    console.log("Appointment Status Update Received!");
    console.log(data);
});

socket.on("connect_error", (error) => {
    console.log("Socket Connection Failed:", error.message);
});
