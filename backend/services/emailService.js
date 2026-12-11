
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Booking Confirmation Email
const sendAppointmentConfirmationEmail = async ({
  patientEmail,
  patientName,
  doctorName,
  appointmentDate
}) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: patientEmail,
      subject: "Appointment Booking Confirmation",

      text: `Hello ${patientName},

Your appointment has been successfully booked.

Doctor: ${doctorName}
Appointment Date: ${new Date(appointmentDate).toLocaleString("en-IN")}

Thank you for using Smart Healthcare.`
    });

    console.log("Appointment Confirmation Email Sent:", patientEmail);
  } catch (error) {
    console.error("Email Sending Failed:", error.message);
    throw error;
  }
};

// Appointment Cancellation Email
const sendAppointmentCancellationEmail = async ({
  patientEmail,
  patientName,
  doctorName,
  appointmentDate
}) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: patientEmail,
      subject: "Appointment Cancellation Confirmation",

      text: `Hello ${patientName},

Your appointment has been successfully cancelled.

Doctor: ${doctorName}
Appointment Date: ${new Date(appointmentDate).toLocaleString("en-IN")}

If you wish to consult again, please book a new appointment through Smart Healthcare.

Thank you.`
    });

    console.log("Appointment Cancellation Email Sent:", patientEmail);
  } catch (error) {
    console.error("Cancellation Email Sending Failed:", error.message);
    throw error;
  }
};

module.exports = {
  sendAppointmentConfirmationEmail,
  sendAppointmentCancellationEmail
};
