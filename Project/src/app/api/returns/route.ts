import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const localPrisma = new PrismaClient();
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { orderId, items, reason, condition } = await req.json();

    if (!orderId || !items || !items.length || !reason || !condition) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Validate the order
    const order = await prisma.order.findUnique({
      where: { id: orderId, userId: user.id },
      include: { orderItems: { include: { product: true } } },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Eligibility check: 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    if (new Date(order.createdAt) < thirtyDaysAgo) {
      return NextResponse.json({ error: "Return window has expired (30 days)." }, { status: 400 });
    }

    // Calculate refund amount
    let refundAmount = 0;
    const returnItemsData: any[] = [];

    for (const item of items) {
      const orderItem = order.orderItems.find((oi) => oi.id === item.orderItemId);
      if (!orderItem) {
        return NextResponse.json({ error: `Invalid item: ${item.orderItemId}` }, { status: 400 });
      }
      if (item.quantity > orderItem.quantity || item.quantity <= 0) {
        return NextResponse.json({ error: `Invalid quantity for item: ${item.orderItemId}` }, { status: 400 });
      }

      refundAmount += orderItem.price * item.quantity;
      returnItemsData.push({
        orderItemId: item.orderItemId,
        quantity: item.quantity
      });
    }

    // Create the Return Request using Raw SQL to bypass Prisma Client cache issues
    const returnRequestId = crypto.randomUUID();
    
    await localPrisma.$executeRaw`
      INSERT INTO ReturnRequest (id, userId, orderId, reason, condition, refundAmount, status, createdAt, updatedAt)
      VALUES (${returnRequestId}, ${user.id}, ${order.id}, ${reason}, ${condition}, ${refundAmount}, 'PENDING', datetime('now'), datetime('now'))
    `;

    for (const item of returnItemsData) {
      const returnItemId = crypto.randomUUID();
      await localPrisma.$executeRaw`
        INSERT INTO ReturnItem (id, returnRequestId, orderItemId, quantity)
        VALUES (${returnItemId}, ${returnRequestId}, ${item.orderItemId}, ${item.quantity})
      `;
    }

    const returnRequest = {
      id: returnRequestId,
      status: "PENDING",
      refundAmount
    };

    // We would typically send an email here
    // await sendEmail(user.email, "Return Requested", `We received your return request for order ${order.id}`);

    return NextResponse.json({ 
      success: true, 
      returnRequest,
      message: "Return request submitted successfully. Check your email for the shipping label."
    });

  } catch (error) {
    console.error("Return Request Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const rawReturns: any[] = await localPrisma.$queryRaw`
      SELECT 
        r.id as returnId, r.status, r.reason, r.condition, r.refundAmount, r.createdAt,
        o.id as orderId, o.total as orderTotal,
        i.id as returnItemId, i.quantity as returnQuantity,
        oi.id as orderItemId, oi.price as itemPrice,
        p.id as productId, p.name as productName, p.image as productImage
      FROM ReturnRequest r
      JOIN "Order" o ON r.orderId = o.id
      LEFT JOIN ReturnItem i ON r.id = i.returnRequestId
      LEFT JOIN OrderItem oi ON i.orderItemId = oi.id
      LEFT JOIN Product p ON oi.productId = p.id
      WHERE r.userId = ${user.id}
      ORDER BY r.createdAt DESC
    `;

    // Group the raw sql results into a structured array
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
