
const {
  summarizeSymptoms,
  askHealthAssistant,
} = require("../services/aiService");

const prisma = require("../config/db");

// Basic emergency red-flag keyword detection
const detectEmergency = (text) => {
  const emergencyPatterns = [
    /\bchest pain\b/i,
    /\bsevere chest pain\b/i,
    /\btrouble breathing\b/i,
    /\bdifficulty breathing\b/i,
    /\bshortness of breath\b/i,
    /\bcan't breathe\b/i,
    /\bsevere bleeding\b/i,
    /\buncontrolled bleeding\b/i,
    /\bunconscious\b/i,
    /\bpassed out\b/i,
    /\bseizure\b/i,
    /\bface drooping\b/i,
    /\bslurred speech\b/i,
    /\bsudden weakness\b/i,
    /\bopen fracture\b/i,
    /\bbone sticking out\b/i,
    /\bfingers? (are )?numb\b/i,
    /\bnumbness in (my )?(hand|finger|fingers)\b/i,
    /\btingling in (my )?(hand|finger|fingers)\b/i,
    /\bcold fingers\b/i,
    /\bblue fingers\b/i,
    /\bpale fingers\b/i,
    /\bhand is turning blue\b/i,
    /\bsevere pain\b/i,
    /\bdeformed hand\b/i,
  ];

  return emergencyPatterns.some((pattern) => pattern.test(text));
};

// Generate patient symptom summary
const summarizePatientSymptoms = async (req, res) => {
  try {
    const { symptoms } = req.body || {};

    if (!symptoms || typeof symptoms !== "string" || !symptoms.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide patient symptoms",
      });
    }

    if (symptoms.length > 3000) {
      return res.status(400).json({
        success: false,
        message: "Symptoms text must be under 3000 characters",
      });
    }

    if (req.user.role !== "PATIENT") {
      return res.status(403).json({
        success: false,
        message: "Only patients can submit symptoms",
      });
    }

    const summary = await summarizeSymptoms(symptoms.trim());

    return res.status(200).json({
      success: true,
      message: "AI symptom summary generated successfully",
      summary,
    });
  } catch (error) {
    console.error("AI Summary Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to generate AI summary",
    });
  }
};

// Chat with AI Health Assistant
const chatWithAI = async (req, res) => {
  try {
    const { question } = req.body || {};

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter your health question",
      });
    }

    if (question.length > 3000) {
      return res.status(400).json({
        success: false,
        message: "Question must be under 3000 characters",
      });
    }

    if (req.user.role !== "PATIENT") {
      return res.status(403).json({
        success: false,
        message: "Only patients can use the health assistant",
      });
    }

    const cleanedQuestion = question.trim();

    console.log("CALLING AI SERVICE...");

    const aiAnswer = await askHealthAssistant(cleanedQuestion);

    const emergencyDetected = detectEmergency(cleanedQuestion);

    let answer = aiAnswer;

    if (emergencyDetected) {
      const emergencyWarning =
        "⚠️ **URGENT MEDICAL WARNING**\n\n" +
        "Your message may describe a medical emergency. Please seek urgent medical care now or contact your local emergency service. Do not rely on this AI assistant for emergency diagnosis or treatment.\n\n" +
        "If you have a hand fracture with numb, cold, pale, or blue fingers, an open wound, or severe worsening pain, go to an emergency department immediately.\n\n";

      answer = emergencyWarning + aiAnswer;
    }

    await prisma.chatMessage.createMany({
      data: [
        {
          userId: req.user.id,
          role: "USER",
          content: cleanedQuestion,
        },
        {
          userId: req.user.id,
          role: "AI",
          content: answer,
        },
      ],
    });

    return res.status(200).json({
      success: true,
      message: "AI response generated successfully",
      answer,
      emergencyDetected,
    });
  } catch (error) {
    console.error("AI Chat Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "AI assistant failed to respond",
    });
  }
};

// Get chat history
const getChatHistory = async (req, res) => {
  try {
    const history = await prisma.chatMessage.findMany({
      where: {
        userId: req.user.id,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    console.error("Chat History Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch chat history",
    });
  }
};

// Clear chat history
const clearChatHistory = async (req, res) => {
  try {
    await prisma.chatMessage.deleteMany({
      where: {
        userId: req.user.id,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Chat history cleared successfully",
    });
  } catch (error) {
    console.error("Clear Chat History Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to clear chat history",
    });
  }
};

module.exports = {
  summarizePatientSymptoms,
  chatWithAI,
  getChatHistory,
  clearChatHistory,
};
