import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { email, token } = await req.json();

    if (!email || !token) {
      return NextResponse.json({ error: "Email and code are required" }, { status: 400 });
    }

    // Use Raw Query to fetch the token
    const result: any[] = await (prisma as any).$queryRaw`SELECT * FROM VerificationToken WHERE email = ${email} AND token = ${token}`;

    if (!result || result.length === 0) {
      return NextResponse.json({ error: "Invalid verification code" }, { status: 400 });
    }

    const verificationToken = result[0];

    // Check expiration
    if (new Date() > new Date(verificationToken.expires)) {
      await (prisma as any).$executeRaw`DELETE FROM VerificationToken WHERE id = ${verificationToken.id}`;
      return NextResponse.json({ error: "Code has expired" }, { status: 400 });
    }

    // Success! Delete the token after use
    await (prisma as any).$executeRaw`DELETE FROM VerificationToken WHERE id = ${verificationToken.id}`;

    return NextResponse.json({ success: true, message: "Identity verified" });
  } catch (error) {
    console.error("OTP Verify Error:", error);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
