import { prisma } from "@/lib/prisma";
import HomeClient from "./HomeClient";

export const dynamic = "force-dynamic";

export default async function Home() {
  const recommendedProducts = await prisma.product.findMany({
    take: 3,
    include: { category: true }
  });

  return <HomeClient recommendedProducts={recommendedProducts} />;
}
