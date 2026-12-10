require("dotenv").config();
const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

async function test() {
  const completion = await groq.chat.completions.create({
    model: "qwen/qwen3.8-27b",
    messages: [
      {
        role: "user",
        content: "How can I improve my sleep? Give 5 practical tips in simple English."
      }
    ],
    temperature: 0.7,
    max_tokens: 300
  });

  console.log("AI ANSWER:", completion.choices[0].message.content);
}

test().catch(console.error);