
const { generateEmbedding } = require("../services/embeddingService");

async function testEmbedding() {
  try {
    const text = "Hospital appointment booking and doctor consultation.";

    const embedding = await generateEmbedding(text);

    console.log("Embedding generated successfully!");
    console.log("Vector dimensions:", embedding.length);
    console.log("First 10 values:", embedding.slice(0, 10));

  } catch (error) {
    console.error("Embedding Test Failed:", error);
  }
}

testEmbedding();
