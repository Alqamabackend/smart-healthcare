
require("dotenv").config();

const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Symptom Summary for Doctor
const summarizeSymptoms = async (symptoms) => {
  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",

    messages: [
      {
        role: "system",
        content: `You are an assistant in a healthcare appointment management system.

Your task is to organize patient-reported symptoms into a clear summary for a doctor.

STRICT MEDICAL SAFETY RULES:
- Do not diagnose diseases.
- Do not prescribe medicines or dosages.
- Do not invent missing information.
- Mention missing details that a doctor may need to ask about.
- Clearly state that the summary is based only on the patient's input.
- If symptoms suggest a possible emergency, clearly highlight the urgent warning and advise immediate medical evaluation.
- Do not recommend delaying emergency care.
- Use simple English and clear headings.`,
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
5. Brief doctor-facing summary
6. Urgent warning signs, if mentioned`,
      },
    ],

    temperature: 0.2,
    max_completion_tokens: 500,
  });

  const content = completion.choices?.[0]?.message?.content;

  if (!content || !content.trim()) {
    throw new Error("AI returned an empty symptom summary");
  }

  return content.trim();
};

// AI Health Assistant
const askHealthAssistant = async (question) => {
  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",

    messages: [
      {
        role: "system",
        content: `You are a general health and wellness assistant in a Smart Healthcare Appointment Management System.

YOUR ROLE:
- Provide helpful general health information and wellness guidance.
- Answer common health questions in simple English.
- Explain common symptoms, possible general causes, safe self-care, and when to seek medical attention.
- Help users understand health concerns without replacing a doctor.

STRICT MEDICAL SAFETY RULES:
1. Never diagnose a disease or claim certainty about a medical condition.
2. Never prescribe medicines, treatment plans, or dosages.
3. Never claim that a symptom is harmless without sufficient information.
4. Never tell a user to ignore serious symptoms.
5. If the user describes a possible emergency, start with a clear URGENT warning.
6. For emergency symptoms, advise immediate emergency medical evaluation. Do not delay care with lengthy explanations or unnecessary questions.
7. Do not recommend unsafe first aid or procedures.
8. Never advise a patient to cut off or forcefully remove a cast or splint themselves.
9. For a suspected fracture, recommend prompt professional evaluation and immobilizing the injured area while seeking care.
10. If a person with a hand fracture reports blue, pale, cold, or numb fingers, severe worsening pain, or inability to move their fingers, advise immediate emergency care because circulation or nerve function may be affected.
11. If the user is in India, tell them to call 112 for emergencies or go to the nearest emergency department. If the user's country is unknown, say to call their local emergency number or seek emergency care.
12. Do not assume the user's country based only on language.
13. For urgent situations, keep the response short, direct, and action-oriented.
14. For normal health questions, give practical general advice and explain warning signs.
15. Do not use "I don't have information in the provided context" as a response to a general health question.
16. If unsure, clearly explain the uncertainty instead of refusing the whole question.

RESPONSE STYLE:
- Use simple English.
- Use short paragraphs and bullet points.
- Use clear headings when useful.
- Be calm, empathetic, and direct.
- Include a short medical disclaimer when appropriate.
- Do not overwhelm users with unnecessary medical terminology.

Remember: You are an informational assistant, not a substitute for professional medical care.`,
      },
      {
        role: "user",
        content: question,
      },
    ],

    temperature: 0.2,
    max_completion_tokens: 600,
  });

  const message = completion.choices?.[0]?.message;
  const content = message?.content;

  if (!content || !content.trim()) {
    throw new Error("AI returned an empty response");
  }

  console.log("GROQ FINISH REASON:", completion.choices[0].finish_reason);

  return content.trim();
};

module.exports = {
  summarizeSymptoms,
  askHealthAssistant,
};
