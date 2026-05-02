const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const productId = "cmoa5dzbb0006pvqfq76mwv6e";
  const userId = "cmoa5dz6d0003pvqfa9zf6ftu";

  const reviews = [
    {
      productId,
      userId,
      rating: 5,
      comment: "Amazing product please buy! Click here for the best deal ever! aaaaa",
      isFake: true,
      trustScore: 0.1
    },
    {
      productId,
      userId,
      rating: 5,
      comment: "Amazing amazing amazing product! Click here 100% legit",
      isFake: true,
      trustScore: 0.2
    }
  ];

  for (const review of reviews) {
    await prisma.review.create({ data: review });
  }

  console.log("Inserted 2 fake reviews successfully.");
}

main().catch(console.error).finally(() => prisma.$disconnect());
