const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error("Please provide an email: node promote.js user@example.com");
    process.exit(1);
  }

  try {
    const user = await prisma.user.update({
      where: { email },
      data: { role: 'ADMIN' },
    });
    console.log(`Successfully promoted ${user.email} to ADMIN`);
  } catch (error) {
    console.error("User not found or error occurred:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
