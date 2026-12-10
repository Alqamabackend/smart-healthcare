
const { io } = require("socket.io-client");

const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Miwicm9sZSI6IkRPQ1RPUiIsImlhdCI6MTc5Njg5MjUyMCwiZXhwIjoxNzk2OTc4OTIwfQ.7hM4BolZft6QvZ8hKiQM-37aQ4KgZh_JBWfw02CDjzg";

const socket = io("http://localhost:5000", {
    auth: {
        token
    }
});

socket.on("connect", () => {
    console.log("Doctor Socket Connected!");
    console.log("Socket ID:", socket.id);
});

socket.on("new-appointment", (data) => {
    console.log("New Appointment Event Received!");
    console.log(data);
});

socket.on("connect_error", (error) => {
    console.log("Socket Connection Failed:", error.message);
});
