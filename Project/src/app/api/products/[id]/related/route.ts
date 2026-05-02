import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const COMPLEMENTARY_MAP: Record<string, string[]> = {
  'Laptops': ['Accessories', 'Gaming', 'Audio'],
  'Smartphones': ['Accessories', 'Audio'],
  'Cameras': ['Accessories', 'Memory Cards'],
  'Gaming': ['Audio', 'Accessories'],
  'Smart Home': ['Accessories'],
};

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: { category: true }
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const categoryName = product.category.name;
    const complementaryCategories = COMPLEMENTARY_MAP[categoryName] || ['Accessories'];

    // Find products in complementary categories
    const relatedProducts = await prisma.product.findMany({
      where: {
        category: { name: { in: complementaryCategories } },
        id: { not: id }
      },
      take: 4,
      include: { category: true }
    });

    // Fallback to same category if no complementary found
    let finalProducts = relatedProducts;
    if (relatedProducts.length < 2) {
      const sameCategory = await prisma.product.findMany({
        where: {
          categoryId: product.categoryId,
          id: { not: id }
        },
        take: 4 - relatedProducts.length,
        include: { category: true }
      });
      finalProducts = [...relatedProducts, ...sameCategory];
    }

    return NextResponse.json({
      related: finalProducts.map(p => ({
        id: p.id,
        name: p.name,
        price: p.price,
        image: p.image || "/images/placeholder.png",
        brand: p.brand,
        category: p.category.name,
        reason: complementaryCategories.includes(p.category.name) 
          ? `Perfect companion for your ${product.name}`
          : `Similar to ${product.name}`
      }))
    });
  } catch (error) {
    console.error("Related Products Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
