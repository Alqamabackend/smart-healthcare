const prisma = require("../config/db");

async function testConnection() {
  try {
    await prisma.$connect();

    const result = await prisma.$queryRaw`SELECT 1`;

    console.log("PostgreSQL Connected Successfully!");
    console.log(result);
  } catch (error) {
    console.log("Database Connection Failed:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();