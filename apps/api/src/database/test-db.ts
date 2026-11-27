import { prisma } from "./prisma.js";

async function main() {
  try {
    await prisma.$connect();

    const users = await prisma.user.findMany();

    console.log("✅ Database connection successful");
    console.log(`Users found: ${users.length}`);
  } catch (error) {
    console.error("❌ Database connection failed");
    console.error(error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();