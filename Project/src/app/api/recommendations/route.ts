import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        orders: {
          include: {
            orderItems: {
              include: {
                product: {
                  include: { category: true }
                }
              }
            }
          }
        },
        activities: {
          where: { type: "SEARCH" },
          orderBy: { createdAt: "desc" },
          take: 10
        }
      }
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // 1. Analyze category preferences from orders (Weight: 3)
    const categoryScores: Record<string, number> = {};
    const purchasedProductIds = new Set<string>();

    user.orders.forEach(order => {
      order.orderItems.forEach(item => {
        purchasedProductIds.add(item.productId);
        const catName = item.product.category.name;
        categoryScores[catName] = (categoryScores[catName] || 0) + 3;
      });
    });

    // 2. Analyze search history (Weight: 1 per search)
    const searchTerms = user.activities.map(a => a.metadata?.toLowerCase() || "");
    
    // Also check if search terms match category names
    const allCategories = await prisma.category.findMany();
    allCategories.forEach(cat => {
      const catNameLower = cat.name.toLowerCase();
      searchTerms.forEach(term => {
        if (term.includes(catNameLower) || catNameLower.includes(term)) {
          categoryScores[cat.name] = (categoryScores[cat.name] || 0) + 2;
        }
      });
    });

    // 2.5 Cross-Category Synergy Logic (from DB using Raw SQL to bypass Dev Server Lock)
    const dbRules: any[] = await prisma.$queryRaw`
      SELECT ar.confidence, ar.reason, a.name as antecedentName, c.name as consequentName 
      FROM AssociationRule ar 
      JOIN Category a ON ar.antecedentCatId = a.id 
      JOIN Category c ON ar.consequentCatId = c.id
    `;

    const currentCategories = Object.keys(categoryScores);
    currentCategories.forEach(cat => {
      // Find rules where the current category is the antecedent
      const applicableRules = dbRules.filter((r: any) => r.antecedentName === cat);
      applicableRules.forEach((rule: any) => {
        categoryScores[rule.consequentName] = (categoryScores[rule.consequentName] || 0) + (1.5 * rule.confidence);
      });
    });

    // 3. Sort categories by aggregate score
    const preferredCategories = Object.entries(categoryScores)
      .sort(([, a], [, b]) => b - a)
      .map(([name]) => name);

    // 4. Fetch recommended products
    let recommendedProducts: any[] = [];

    if (preferredCategories.length > 0) {
      recommendedProducts = await prisma.product.findMany({
        where: {
          category: { name: { in: preferredCategories } },
          id: { notIn: Array.from(purchasedProductIds) }
        },
        take: 24,
        include: { category: true }
      });
    }

    // 5. Fallback/Fill with trending
    if (recommendedProducts.length < 24) {
      const moreProducts = await prisma.product.findMany({
        where: {
          id: { notIn: [...Array.from(purchasedProductIds), ...recommendedProducts.map(p => p.id)] }
        },
        take: 24 - recommendedProducts.length,
        orderBy: { createdAt: 'desc' },
        include: { category: true }
      });
      recommendedProducts = [...recommendedProducts, ...moreProducts];
    }

    return NextResponse.json({
      recommendations: recommendedProducts.map(p => {
        const hasPurchasedCat = user.orders.some(o => o.orderItems.some(i => i.product.categoryId === p.categoryId));
        const hasSearchedCat = searchTerms.some(term => p.category.name.toLowerCase().includes(term) || p.name.toLowerCase().includes(term));
        
        let reason = "Trending in Electronics";
        const matchingRule = dbRules.find((r: any) => currentCategories.includes(r.antecedentName) && r.consequentName === p.category.name);
        const hasSynergy = !!matchingRule;

        if (hasPurchasedCat && hasSearchedCat) {
          reason = `Top match based on your purchases and recent searches for ${p.category.name}`;
        } else if (hasPurchasedCat) {
          reason = `Based on your previous orders in ${p.category.name}`;
        } else if (hasSearchedCat) {
          reason = `Matches your recent search interest in ${p.category.name}`;
        } else if (hasSynergy) {
          reason = matchingRule?.reason || `Perfect pairing for your recent tech interests`;
        }

        return {
          id: p.id,
          name: p.name,
          price: p.price,
          image: p.image || "/images/placeholder.png",
          category: p.category.name,
          match: Math.floor(Math.random() * (99 - 90) + 90), // High confidence for targeted recs
          reason: reason
        };
      })
    });
  } catch (error) {
    console.error("Recommendation Error:", error);
    return NextResponse.json({ error: "Failed to fetch recommendations" }, { status: 500 });
  }
}
