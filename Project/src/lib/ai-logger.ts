import { prisma } from "./prisma";

export async function logAIEvent(type: string, message: string, userId?: string, productId?: string) {
  try {
    await (prisma as any).userActivity.create({
      data: {
        userId: userId || "SYSTEM_AI",
        productId: productId || null,
        type: type, // e.g., "AI_BLOCK", "AI_SCAN", "AI_TRUST_ALERT"
        metadata: JSON.stringify({ message, timestamp: new Date().toISOString() })
      }
    });
  } catch (error) {
    console.error("Failed to log AI event:", error);
  }
}

export async function getRecentAIEvents(limit = 10) {
  try {
    const activities = await (prisma as any).userActivity.findMany({
      where: {
        type: {
          startsWith: "AI_"
        }
      },
      orderBy: { createdAt: "desc" },
      take: limit
    });

    return activities.map((a: any) => ({
      id: a.id,
      type: a.type.replace("AI_", ""),
      msg: JSON.parse(a.metadata || "{}").message || "System activity detected",
      time: formatTimeAgo(new Date(a.createdAt))
    }));
  } catch (error) {
    return [];
  }
}

function formatTimeAgo(date: Date) {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}
