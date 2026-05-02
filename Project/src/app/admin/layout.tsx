import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import AdminSidebar from "@/app/admin/AdminSidebar";
import NeuralBackground from "@/app/admin/NeuralBackground";
import styles from "./admin.module.css";
import AdminWrapper from "@/app/admin/AdminWrapper";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className={styles.adminLayout}>
      <NeuralBackground />
      <AdminSidebar />
      <AdminWrapper>
        {children}
      </AdminWrapper>
    </div>
  );
}
