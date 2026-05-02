import { prisma } from "../src/lib/prisma";

async function fixGooglePhone() {
  await (prisma as any).product.updateMany({
    where: { name: { contains: "Google phone" } },
    data: { price: 899.99 }
  });
  console.log("✅ Google Phone price normalized to $899.99");
}

fixGooglePhone();
