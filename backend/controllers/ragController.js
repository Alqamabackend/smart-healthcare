
const { askHealthcareAI } = require("../services/ragService");

const chatWithAI = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Question is required"
      });
    }

    if (question.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Question cannot exceed 2000 characters"
      });
    }

    const answer = await askHealthcareAI(question.trim());

    return res.status(200).json({
      success: true,
      question: question.trim(),
      answer
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "AI chatbot failed to generate response"
    });
  }
};

module.exports = {
  chatWithAI
};
