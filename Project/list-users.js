const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const users = await prisma.user.findMany({
      select: { email: true, role: true }
    });
    console.log("Users currently in the database:");
    users.forEach(u => console.log(`- ${u.email} [${u.role}]`));
  } catch (error) {
    console.error("Error listing users:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
