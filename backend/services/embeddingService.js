
let extractor = null;

const getExtractor = async () => {
  if (!extractor) {
    const { pipeline } = await import("@xenova/transformers");

    extractor = await pipeline(
      "feature-extraction",
      "Xenova/all-MiniLM-L6-v2"
    );
  }

  return extractor;
};

const generateEmbedding = async (text) => {
  if (!text || typeof text !== "string") {
    throw new Error("Valid text is required for embedding");
  }

  const model = await getExtractor();

  const output = await model(text, {
    pooling: "mean",
    normalize: true
  });

  return Array.from(output.data);
};

module.exports = {
  generateEmbedding
};
