const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const userId = "cmoa5dz6d0003pvqfa9zf6ftu";
  const productId = "cmoa5dzbb0006pvqfq76mwv6e";

  const events = [
    {
      userId,
      productId,
      type: "AI_BLOCK",
      metadata: JSON.stringify({ message: `Fake review attempt blocked for product ${productId}`, timestamp: new Date().toISOString() })
    },
    {
      userId,
      productId,
      type: "AI_BLOCK",
      metadata: JSON.stringify({ message: `Fake review attempt blocked for product ${productId}`, timestamp: new Date().toISOString() })
    }
  ];

  for (const event of events) {
    await prisma.userActivity.create({ data: event });
  }

  console.log("Logged 2 AI fake review detection events.");
}

main().catch(console.error).finally(() => prisma.$disconnect());
