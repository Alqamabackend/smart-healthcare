const { searchKnowledge } = require("../services/knowledgeBaseService");

const testSearch = async () => {
  try {
    const results = await searchKnowledge(
      "What are hospital appointment timings?"
    );

    console.log("Relevant Knowledge Found:");
    console.log(results);
  } catch (error) {
    console.error("Search Error:", error.message);
  }
};

testSearch();