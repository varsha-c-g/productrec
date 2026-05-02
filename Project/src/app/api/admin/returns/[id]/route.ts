import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.email !== "admin@electrostore.com") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const { status } = await req.json();

    if (!["APPROVED", "REJECTED", "REFUNDED"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const rawReq: any[] = await prisma.$queryRaw`
      SELECT id, status FROM ReturnRequest WHERE id = ${id}
    `;

    if (!rawReq || rawReq.length === 0) {
      return NextResponse.json({ error: "Return request not found" }, { status: 404 });
    }

    const currentReq = rawReq[0];

    await prisma.$executeRaw`
      UPDATE ReturnRequest SET status = ${status}, updatedAt = datetime('now') WHERE id = ${id}
    `;

    // If approved/refunded, restock inventory
    if (status === "REFUNDED" || status === "APPROVED") {
      if (currentReq.status === "PENDING" && status === "APPROVED") {
        const rawItems: any[] = await prisma.$queryRaw`
          SELECT i.quantity, oi.productId 
          FROM ReturnItem i
          JOIN OrderItem oi ON i.orderItemId = oi.id
          WHERE i.returnRequestId = ${id}
        `;

        for (const item of rawItems) {
          await prisma.$executeRaw`
            UPDATE Product SET inventory = inventory + ${item.quantity} WHERE id = ${item.productId}
          `;
        }
      }
    }

    // Email notification logic would go here
    return NextResponse.json({ success: true, message: `Status updated to ${status}` });
  } catch (error) {
    console.error("Admin Return Update Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}


