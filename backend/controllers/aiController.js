const { summarizeSymptoms,askHealthAssistant } = require("../services/aiService");
const prisma = require("../config/db");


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


const chatWithAI = async (req, res) => {
  try {
    const { question } = req.body || {};

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter your health question"
      });
    }

    if (question.length > 3000) {
      return res.status(400).json({
        success: false,
        message: "Question must be under 3000 characters"
      });
    }

    if (req.user.role !== "PATIENT") {
      return res.status(403).json({
        success: false,
        message: "Only patients can use the health assistant"
      });
    }

    // console.log("CHAT CONTROLLER HIT:", question);

console.log("CALLING AI SERVICE...");
const answer = await askHealthAssistant(question.trim());
await prisma.chatMessage.createMany({
  data: [
    {
      userId: req.user.id,
      role: "USER",
      content: question.trim()
    },
    {
      userId: req.user.id,
      role: "AI",
      content: answer
    }
  ]
});
// console.log("AI ANSWER:", answer);

    return res.status(200).json({
      success: true,
      message: "AI response generated successfully",
      answer
    });

  } catch (error) {
    console.error("AI Chat Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "AI assistant failed to respond"
    });
  }
};

const getChatHistory = async (req, res) => {
  try {
    const history = await prisma.chatMessage.findMany({
      where: {
        userId: req.user.id
      },
      orderBy: {
        createdAt: "asc"
      }
    });

    return res.status(200).json({
      success: true,
      history
    });
  } catch (error) {
    console.error("Chat History Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch chat history"
    });
  }
};

const clearChatHistory = async (req, res) => {
  try {
    await prisma.chatMessage.deleteMany({
      where: {
        userId: req.user.id
      }
    });

    return res.status(200).json({
      success: true,
      message: "Chat history cleared successfully"
    });
  } catch (error) {
    console.error("Clear Chat History Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to clear chat history"
    });
  }
};

module.exports = {
  summarizePatientSymptoms,chatWithAI,getChatHistory,
  clearChatHistory
};