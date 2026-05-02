import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

const handler = NextAuth(authOptions);

export async function GET(req: any, context: any) {
  console.log(`[Neural Auth] GET ${req.url}`);
  return handler(req, context);
}

export async function POST(req: any, context: any) {
  console.log(`[Neural Auth] POST ${req.url}`);
  return handler(req, context);
}
