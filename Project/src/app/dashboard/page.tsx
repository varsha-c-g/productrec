import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user?.email || "" },
    include: {
      orders: {
        orderBy: { createdAt: "desc" },
        include: { orderItems: { include: { product: true } } },
      },
      activities: {
        where: { type: "VIEW" },
        take: 10,
        orderBy: { createdAt: "desc" },
        include: { product: true }
      },
      reviews: {
        select: { trustScore: true }
      }
    },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="container" style={{ paddingTop: "2rem" }}>
      <DashboardClient user={user} />
    </div>
  );
}
