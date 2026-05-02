import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const body = await req.json();
    const { type, productId, metadata } = body;

    // We allow anonymous tracking if no session, but userId will be null
    // In a real app, we might use a session ID or fingerprint
    if (!session?.user?.email && !body.anonymous) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    let userId = null;
    if (session?.user?.email) {
      const user = await prisma.user.findUnique({ where: { email: session.user.email } });
      userId = user?.id;
    }

    if (!userId) {
       // Optional: Handle anonymous tracking logic here
       return NextResponse.json({ success: true, message: "Anonymous event ignored for now" });
    }

    await (prisma as any).userActivity.create({
      data: {
        userId,
        productId,
        type,
        metadata: metadata ? JSON.stringify(metadata) : null,
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Tracking Error:", error);
    return NextResponse.json({ error: "Failed to track activity" }, { status: 500 });
  }
}
