import { prisma } from "./prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth";

/**
 * Logs user behavior for AI data collection and analytics.
 * @param type - The type of activity (e.g., 'VIEW', 'CLICK', 'PURCHASE', 'SEARCH')
 * @param productId - Optional product ID associated with the activity
 * @param metadata - Optional additional data
 */
export async function logActivity(type: string, productId?: string, metadata?: any) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return;

    // Use a direct query to avoid Prisma Client locks in dev if possible, 
    // but for now, we'll use the standard prisma client since it's a create op.
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true }
    });

    if (!user) return;

    await (prisma as any).userActivity.create({
      data: {
        userId: user.id,
        productId: productId || null,
        type: type,
        metadata: metadata ? JSON.stringify(metadata) : null,
        createdAt: new Date()
      }
    });
  } catch (error) {
    // We don't want to crash the app if logging fails
    console.error("Activity Logging Error:", error);
  }
}
