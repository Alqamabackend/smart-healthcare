
const { askHealthcareAI } = require("../services/ragService");

const testRAG = async () => {
  try {
    const answer = await askHealthcareAI(
      "What are the hospital appointment timings?"
    );

    console.log("\nAI Answer:");
    console.log(answer);
  } catch (error) {
    console.error("Test Failed:", error.message);
  }
};

testRAG();
