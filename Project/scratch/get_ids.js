const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const products = await prisma.product.findMany({ take: 1 });
  const users = await prisma.user.findMany({ take: 1 });
  console.log(JSON.stringify({ product: products[0], user: users[0] }));
}

main().catch(console.error).finally(() => prisma.$disconnect());
