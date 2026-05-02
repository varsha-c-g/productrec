import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmailOTP } from "@/lib/mail";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 minutes

    // Use Raw Query to bypass Prisma Client sync issues
    // We try to delete any existing token for this email first, then insert
    await (prisma as any).$executeRaw`DELETE FROM VerificationToken WHERE email = ${email}`;
    await (prisma as any).$executeRaw`INSERT INTO VerificationToken (id, email, token, expires) VALUES (${Math.random().toString(36).substr(2, 9)}, ${email}, ${otp}, ${expires})`;

    // Send the actual email
    await sendEmailOTP(email, otp);

    return NextResponse.json({ 
      success: true, 
      message: "Verification code sent to your email." 
    });
  } catch (error) {
    console.error("OTP Send Error:", error);
    return NextResponse.json({ error: "Failed to send verification code" }, { status: 500 });
  }
}
