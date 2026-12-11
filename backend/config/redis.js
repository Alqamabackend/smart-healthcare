
const Redis = require("ioredis");

const redisConnection = new Redis(
  process.env.REDIS_URL || "redis://127.0.0.1:6379",
  {
    maxRetriesPerRequest: null,
  }
);

redisConnection.on("connect", () => {
  console.log("Redis Connected Successfully!");
});

redisConnection.on("error", (error) => {
  console.error("Redis Connection Error:", error.message);
});

module.exports = redisConnection;
