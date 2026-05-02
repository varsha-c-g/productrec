const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const reviews = await prisma.review.findMany({
    where: { productId: "cmoa5dzbb0006pvqfq76mwv6e" },
    include: { user: { select: { name: true } } }
  });
  console.log(JSON.stringify(reviews, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
