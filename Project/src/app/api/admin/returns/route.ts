import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.email !== "admin@electrostore.com") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rawReturns: any[] = await (prisma as any).$queryRaw`
      SELECT 
        r.id as returnId, r.status, r.reason, r.condition, r.refundAmount, r.createdAt,
        u.id as userId, u.name as userName, u.email as userEmail,
        o.id as orderId, o.total as orderTotal,
        i.id as returnItemId, i.quantity as returnQuantity,
        oi.id as orderItemId, oi.price as itemPrice,
        p.id as productId, p.name as productName, p.image as productImage
      FROM ReturnRequest r
      JOIN User u ON r.userId = u.id
      JOIN "Order" o ON r.orderId = o.id
      LEFT JOIN ReturnItem i ON r.id = i.returnRequestId
      LEFT JOIN OrderItem oi ON i.orderItemId = oi.id
      LEFT JOIN Product p ON oi.productId = p.id
      ORDER BY r.createdAt DESC
    `;

    const returnsMap = new Map();
    for (const row of rawReturns) {
      if (!returnsMap.has(row.returnId)) {
        returnsMap.set(row.returnId, {
          id: row.returnId,
          status: row.status,
          reason: row.reason,
          condition: row.condition,
          refundAmount: row.refundAmount,
          createdAt: row.createdAt,
          user: { id: row.userId, name: row.userName, email: row.userEmail },
          order: { id: row.orderId, total: row.orderTotal },
          items: []
        });
      }
      if (row.returnItemId) {
        returnsMap.get(row.returnId).items.push({
          id: row.returnItemId,
          quantity: row.returnQuantity,
          orderItem: {
            id: row.orderItemId,
            price: row.itemPrice,
            product: {
              id: row.productId,
              name: row.productName,
              image: row.productImage
            }
          }
        });
      }
    }

    const returns = Array.from(returnsMap.values());
    return NextResponse.json({ returns });
  } catch (error) {
    console.error("Fetch Returns Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
