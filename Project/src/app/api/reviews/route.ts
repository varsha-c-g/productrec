import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { analyzeReview } from "@/lib/ai-security";
import { PrismaClient } from "@prisma/client";
import { logAIEvent } from "@/lib/ai-logger";

const localPrisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { productId, rating, comment } = body;

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // AI Fake Review Analysis
    const { isFake, trustScore } = analyzeReview(comment, rating);

    if (isFake) {
      await logAIEvent("AI_BLOCK", `Fake review attempt blocked for product ${productId}`, user.id, productId);
    }

    const review = await (localPrisma.review as any).create({
      data: {
        userId: user.id,
        productId,
        rating: parseInt(rating),
        comment,
        isFake,
        trustScore
      }
    });

    return NextResponse.json({ 
      success: true, 
      review,
      isFake,
      message: isFake 
        ? "Review submitted, but our AI detected suspicious patterns. It will be reviewed by an administrator." 
        : "Review posted successfully!",
      aiAnalysis: { isFake, trustScore }
    });
  } catch (error) {
    console.error("Review Error:", error);
    return NextResponse.json({ error: "Failed to post review" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId");

  if (!productId) {
    return NextResponse.json({ error: "Product ID required" }, { status: 400 });
  }

  const reviews = await (localPrisma.review as any).findMany({
    where: { 
      productId
    },
    include: { user: { select: { name: true, image: true } } },
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json({ reviews });
}
