
const prisma = require("../config/db");
const { generateEmbedding } = require("./embeddingService");

const addKnowledge = async (title, content) => {
  try {
    const embedding = await generateEmbedding(content);

    const vectorString = `[${embedding.join(",")}]`;

    const result = await prisma.$queryRaw`
      INSERT INTO "KnowledgeBase"
      (title, content, embedding)
      VALUES (
        ${title},
        ${content},
        ${vectorString}::vector
      )
      RETURNING id, title, content;
    `;

    return result[0];

  } catch (error) {
    console.error("Knowledge Insert Error:", error.message);
    throw error;
  }
};


const searchKnowledge = async (question) => {
  const embedding = await generateEmbedding(question);

  const vectorString = `[${embedding.join(",")}]`;

  const results = await prisma.$queryRaw`
    SELECT
      id,
      title,
      content,
      embedding <=> ${vectorString}::vector AS distance
    FROM "KnowledgeBase"
    ORDER BY embedding <=> ${vectorString}::vector
    LIMIT 3;
  `;

  return results;
};


module.exports = {
  addKnowledge,searchKnowledge
};
