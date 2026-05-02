import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Search, Eye, Filter, Download } from "lucide-react";
import Link from "next/link";
import styles from "../admin.module.css";

export default async function AdminOrdersPage() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/dashboard");
  }

  const orders = await prisma.order.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <div className={styles.header}>
        <div>
          <h1>Order Management</h1>
          <p className="text-muted">Process and track all customer transactions</p>
        </div>
        <button className="btn btn-outline" style={{ gap: "0.5rem" }}>
          <Download size={18} /> Export CSV
        </button>
      </div>

      <div className={`${styles.tableCard} card`}>
        <div className={styles.tableActions} style={{ padding: "1.5rem", borderBottom: "1px solid var(--card-border)", display: "flex", gap: "1rem" }}>
           <div style={{ position: "relative", flex: 1 }}>
              <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
              <input type="text" placeholder="Search orders..." className="form-input" style={{ paddingLeft: "40px", marginBottom: 0 }} />
           </div>
           <button className="btn btn-outline" style={{ gap: "0.5rem" }}>
              <Filter size={18} /> Filter
           </button>
        </div>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td className={styles.orderIdCell}>#{order.id.slice(-8).toUpperCase()}</td>
                <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                <td>
                  <div>
                    <div style={{ fontWeight: 600 }}>{order.user.name || "Customer"}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{order.user.email}</div>
                  </div>
                </td>
                <td>${order.total.toFixed(2)}</td>
                <td>
                  <span className={`${styles.statusBadge} ${styles[order.status.toLowerCase()]}`}>
                    {order.status}
                  </span>
                </td>
                <td>
                  <Link href={`/admin/orders/${order.id}`} className="btn btn-outline" style={{ padding: "0.4rem", display: "inline-flex" }}>
                    <Eye size={16} />
                  </Link>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "3rem" }}>
                  No orders have been placed yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
