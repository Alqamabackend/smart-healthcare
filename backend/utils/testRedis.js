
const redisConnection = require("../config/redis");

const testRedis = async () => {
  try {
    await redisConnection.set("healthcare:test", "Redis Working");

    const result = await redisConnection.get("healthcare:test");

    console.log("Redis Test Result:", result);
  } catch (error) {
    console.error("Redis Test Failed:", error.message);
  } finally {
    await redisConnection.quit();
  }
};

testRedis();
