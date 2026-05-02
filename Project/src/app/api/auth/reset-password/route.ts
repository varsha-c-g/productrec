import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { email, password, token } = await req.json();

    if (!email || !password || !token) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    // 1. Verify the token first (Raw Query as fallback)
    const result: any[] = await (prisma as any).$queryRaw`SELECT * FROM VerificationToken WHERE email = ${email} AND token = ${token}`;

    if (!result || result.length === 0) {
      return NextResponse.json({ error: "Invalid or expired verification code" }, { status: 400 });
    }

    const verificationToken = result[0];
    if (new Date() > new Date(verificationToken.expires)) {
      await (prisma as any).$executeRaw`DELETE FROM VerificationToken WHERE id = ${verificationToken.id}`;
      return NextResponse.json({ error: "Verification code has expired" }, { status: 400 });
    }

    // 2. Hash the new password
    const hashedPassword = await bcrypt.hash(password, 12);

    // 3. Update the user
    await prisma.user.update({
      where: { email },
      data: { password: hashedPassword }
    });

    // 4. Cleanup
    await (prisma as any).$executeRaw`DELETE FROM VerificationToken WHERE id = ${verificationToken.id}`;

    return NextResponse.json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    console.error("Password Reset Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
