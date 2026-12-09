const { summarizeSymptoms } = require("../services/aiService");

const summarizePatientSymptoms = async (req, res) => {
  try {
    const { symptoms } = req.body || {};

    if (!symptoms || typeof symptoms !== "string" || !symptoms.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide patient symptoms"
      });
    }

    if (symptoms.length > 3000) {
      return res.status(400).json({
        success: false,
        message: "Symptoms text must be under 3000 characters"
      });
    }

    if (req.user.role !== "PATIENT") {
      return res.status(403).json({
        success: false,
        message: "Only patients can submit symptoms"
      });
    }

    const summary = await summarizeSymptoms(symptoms.trim());

    return res.status(200).json({
      success: true,
      message: "AI symptom summary generated successfully",
      summary
    });

  } catch (error) {
    console.error("AI Summary Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to generate AI summary"
    });
  }
};

module.exports = {
  summarizePatientSymptoms
};