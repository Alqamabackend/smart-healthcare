const { summarizeSymptoms } = require("../services/aiService");

async function testAI() {
  try {
    const symptoms =
      "I have fever, headache and sore throat for two days.";

    const summary = await summarizeSymptoms(symptoms);

    console.log("\nAI Symptom Summary:\n");
    console.log(summary);
  } catch (error) {
    console.error("AI Test Failed:", error.message);
  }
}

testAI();