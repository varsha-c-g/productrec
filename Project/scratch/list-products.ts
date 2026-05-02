import { prisma } from "../src/lib/prisma";

async function listProducts() {
  const products = await prisma.product.findMany({
    select: { id: true, name: true, price: true }
  });
  console.log(JSON.stringify(products, null, 2));
}

listProducts();
