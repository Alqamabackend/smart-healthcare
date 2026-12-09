
require("dotenv").config();

const Groq = require("groq-sdk");
const { searchKnowledge } = require("./knowledgeBaseService");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const askHealthcareAI = async (question) => {
  try {
    // Step 1: Search relevant knowledge from database
    const knowledge = await searchKnowledge(question);

    // Step 2: Prepare context
    const context = knowledge
      .map((item) => `${item.title}: ${item.content}`)
      .join("\n\n");

    // Step 3: Ask Groq AI using retrieved context
    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content: `You are a healthcare information assistant.
Answer using the provided knowledge context.
If the answer is not available in the context, clearly say you don't have that information.
Do not diagnose diseases or prescribe medicines.
For emergencies, advise contacting emergency medical services.`
        },
        {
          role: "user",
          content: `Knowledge Context:
${context}

Question:
${question}`
        }
      ],
      temperature: 0.2,
      max_completion_tokens: 500
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error("RAG AI Error:", error.message);
    throw error;
  }
};

module.exports = {
  askHealthcareAI
};
