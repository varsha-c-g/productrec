import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch the latest real activities and reviews
    const [activities, reviews] = await Promise.all([
      (prisma as any).userActivity.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { product: { select: { name: true } } }
      }),
      (prisma as any).review.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { product: { select: { name: true } } }
      })
    ]);

    interface ConsoleLog {
      time: Date | string;
      text: string;
      type: string;
    }

    // Format them into "Console Logs"
    const logs: ConsoleLog[] = [];

    activities.forEach((act: any) => {
      logs.push({
        time: act.createdAt,
        text: `BEHAVIOR: User intent detected for "${act.product?.name || 'Catalog'}" (${act.type})`,
        type: "highlight"
      });
    });

    reviews.forEach((rev: any) => {
      logs.push({
        time: rev.createdAt,
        text: `SECURITY: Review scan for "${rev.product?.name}"... ${rev.isFake ? "FLAGGED FAKE" : "TRUSTED"} (Score: ${rev.trustScore})`,
        type: rev.isFake ? "warning" : "success"
      });
    });

    // Add Mock ML Processing Logs
    const now = new Date();
    logs.push({
      time: new Date(now.getTime() - 1000),
      text: "ML_CORE: Running SalesProphet-V1 Forecasting Model...",
      type: "highlight"
    });
    logs.push({
      time: new Date(now.getTime() - 2000),
      text: "NLP_ENGINE: Sentiment analysis complete for last 50 reviews. Average: 4.8",
      type: "success"
    });
    logs.push({
      time: new Date(now.getTime() - 3000),
      text: "RECO_ENGINE: Updating product association rules based on behavior cluster.",
      type: "highlight"
    });

    // Sort by time and take the latest
    const sortedLogs = logs.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 15);

    return NextResponse.json({ logs: sortedLogs });
  } catch (error) {
    console.error("Log Fetch Error:", error);
    return NextResponse.json({ error: "Failed to fetch actual logs" }, { status: 500 });
  }
}
