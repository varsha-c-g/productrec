import { NextResponse } from "next/server";
import { logActivity } from "@/lib/user-activity";

export async function POST(req: Request) {
  try {
    const { type, productId, metadata } = await req.json();
    
    if (!type) {
      return NextResponse.json({ error: "Activity type is required" }, { status: 400 });
    }

    await logActivity(type, productId, metadata);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("API Activity Log Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
