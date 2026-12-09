
const { addKnowledge } = require("../services/knowledgeBaseService");

async function testKnowledgeBase() {
  try {
    const result = await addKnowledge(
      "Appointment Booking FAQ",
      "Patients can book appointments with available doctors through the hospital appointment management system. Appointments are available from Monday to Saturday between 9 AM and 5 PM."
    );

    console.log("Knowledge Added Successfully!");
    console.log(result);

  } catch (error) {
    console.error("Knowledge Test Failed:", error.message);
  }
}

testKnowledgeBase();
