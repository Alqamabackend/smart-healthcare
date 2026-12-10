const { Queue } = require("bullmq");
const redisConnection = require("../config/redis");

const notificationQueue = new Queue("notificationQueue", {
  connection: redisConnection,

  defaultJobOptions: {
    attempts: 3,

    backoff: {
      type: "exponential",
      delay: 2000
    }
  }
});

module.exports = notificationQueue;