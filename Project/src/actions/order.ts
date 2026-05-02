"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { logActivity } from "@/lib/user-activity";

export async function createOrder(items: { productId: string; quantity: number; price: number }[], total: number) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    // If not logged in, we could throw an error or handle guest orders
    // For this mock, we'll assign it to the 'user@electrostore.com' mock user if guest
    const defaultUser = await prisma.user.findUnique({
      where: { email: "user@electrostore.com" }
    });
    
    if (!defaultUser) {
      throw new Error("No user found");
    }
    
    const order = await prisma.order.create({
      data: {
        userId: defaultUser.id,
        total: total,
        status: "PAID",
        orderItems: {
          create: items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price
          }))
        }
      }
    });

    // Log purchase activity for all items
    for (const item of items) {
      await logActivity("PURCHASE", item.productId, { quantity: item.quantity, price: item.price });
    }

    return { success: true, orderId: order.id };
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  });

  if (!user) throw new Error("User not found");

  const order = await prisma.order.create({
    data: {
      userId: user.id,
      total: total,
      status: "PAID",
      orderItems: {
        create: items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price
        }))
      }
    }
  });

  // Log purchase activity for all items
  for (const item of items) {
    await logActivity("PURCHASE", item.productId, { quantity: item.quantity, price: item.price });
  }

  return { success: true, orderId: order.id };
}
export async function getTrackableOrders() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return { success: false, orders: [] };

  const orders = await prisma.order.findMany({
    where: {
      user: { email: session.user.email },
      status: { notIn: ["CANCELLED", "DELIVERED"] }
    },
    include: {
      orderItems: {
        include: { product: true }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  return { success: true, orders };
}
