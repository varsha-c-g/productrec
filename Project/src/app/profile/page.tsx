import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import ProfileClient from "./ProfileClient";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email as string },
    include: {
      orders: true,
      reviews: true
    }
  });

  if (!user) {
    redirect("/login");
  }

  const joinDate = user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }) : "Recent";

  return (
    <ProfileClient 
      user={{
        name: user.name,
        email: user.email,
        role: user.role,
        joinDate: joinDate,
        ordersCount: user.orders?.length || 0,
        reviewsCount: user.reviews?.length || 0
      }} 
    />
  );
}
