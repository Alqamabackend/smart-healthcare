
require("dotenv").config();

const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const summarizeSymptoms = async (symptoms) => {
  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",

    messages: [
      {
        role: "system",
        content: `You are an assistant in a healthcare appointment management system.
Your task is to organize patient-reported symptoms into a clear summary for a doctor.
Do not diagnose diseases, prescribe medicines, or invent missing information.
Mention missing details that a doctor may need to ask about.
Clearly state that the summary is based only on the patient's input.`
      },
      {
        role: "user",
        content: `Summarize these patient-reported symptoms:

${symptoms}

Provide:
1. Reported symptoms
2. Duration (if mentioned)
3. Other details (if mentioned)
4. Missing information to clarify
5. Brief doctor-facing summary`
      }
    ],

    temperature: 0.2,
    max_completion_tokens: 500
  });

  const content = completion.choices?.[0]?.message?.content;

if (!content || !content.trim()) {
  throw new Error("AI returned an empty symptom summary");
}

return content.trim();
};

const askHealthAssistant = async (question) => {
  // console.log("AI QUESTION:", question);

  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",

    messages: [
      {
        role: "system",
        content: `You are a general health and wellness assistant.

You have general medical and wellness knowledge. Answer user questions directly using your own knowledge.

Do not depend on any external context or uploaded documents to answer general questions.

Examples:
- If asked how to improve sleep, give practical sleep hygiene tips.
- If asked about dehydration, explain common symptoms and general hydration advice.
- If asked about sinus symptoms, explain common symptoms and safe general self-care.

Always try to provide a useful answer to a normal health question.

Use simple English and short bullet points.
Do not diagnose diseases or prescribe medicines.
Mention warning signs and when to consult a healthcare professional.
Never respond with "I don't have information in the provided context" to a general health question.
If unsure, say what you are unsure about instead of refusing the whole question.`
      },
      {
        role: "user",
        content: question
      }
    ],

    temperature: 0.3,
    max_completion_tokens: 500
  });

  const message = completion.choices?.[0]?.message;
const content = message?.content;

if (!content || !content.trim()) {
  throw new Error("AI returned an empty response");
}

  console.log("GROQ FINISH REASON:", completion.choices[0].finish_reason);
  // console.log("AI RESPONSE:", message);

  return content.trim();
};

module.exports = {
  summarizeSymptoms,
  askHealthAssistant
};
