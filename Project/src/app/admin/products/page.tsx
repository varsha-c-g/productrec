import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import styles from "../admin.module.css";
import ProductList from "./ProductList";

export default async function AdminProductsPage() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/dashboard");
  }

  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" }
  });

  return (
    <>
      <div className={styles.header} style={{ marginBottom: "2rem" }}>
        <div>
          <h1>Product Inventory</h1>
          <p className="text-muted">Manage your store's tech catalog</p>
        </div>
      </div>
      <ProductList initialProducts={products} categories={categories} />
    </>
  );
}
