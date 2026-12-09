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

  return completion.choices[0].message.content;
};

module.exports = {
  summarizeSymptoms
};