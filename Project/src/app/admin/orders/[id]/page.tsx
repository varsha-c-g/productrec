import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { Package, User, MapPin, CreditCard, Calendar, ArrowLeft, CheckCircle2, Truck, AlertCircle, XCircle } from "lucide-react";
import Link from "next/link";
import styles from "../../admin.module.css";
import OrderStatusManager from "@/app/admin/orders/[id]/OrderStatusManager";

interface OrderPageProps {
  params: { id: string };
}

export default async function AdminOrderDetailPage({ params }: OrderPageProps) {
  const { id } = await params;
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/dashboard");
  }

  const order = await prisma.order.findUnique({
    where: { id: id },
    include: {
      user: true,
      orderItems: {
        include: {
          product: true,
        },
      },
    },
  });

  if (!order) {
    notFound();
  }

  const statusIcons: Record<string, any> = {
    PENDING: <AlertCircle size={20} className="text-warning" />,
    PAID: <CheckCircle2 size={20} className="text-success" />,
    SHIPPED: <Truck size={20} className="text-info" />,
    DELIVERED: <CheckCircle2 size={20} style={{ color: "#10b981" }} />,
    CANCELLED: <XCircle size={20} style={{ color: "#ef4444" }} />,
  };

  return (
    <>
      <div className={styles.header}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Link href="/admin/orders" className="btn btn-outline" style={{ padding: "0.5rem" }}>
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1>Order #{order.id.slice(-8).toUpperCase()}</h1>
            <p className="text-muted">Placed on {new Date(order.createdAt).toLocaleString()}</p>
          </div>
        </div>
        <div className={styles.headerActions}>
           <div className={`${styles.statusBadge} ${styles[order.status.toLowerCase()]}`}>
             {statusIcons[order.status]} {order.status}
           </div>
        </div>
      </div>

      <div className={styles.dashboardGrid}>
        <div className={styles.mainDetailSection}>
          <div className={`${styles.tableCard} card`} style={{ padding: "1.5rem" }}>
            <h2 style={{ marginBottom: "1.5rem", fontSize: "1.25rem" }}>Order Items</h2>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th style={{ textAlign: "right" }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {order.orderItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                        <img 
                          src={item.product.image || "/placeholder.png"} 
                          alt={item.product.name} 
                          style={{ width: "40px", height: "40px", borderRadius: "8px", objectFit: "cover" }}
                        />
                        <div>
                          <div style={{ fontWeight: 600 }}>{item.product.name}</div>
                          <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{item.product.brand}</div>
                        </div>
                      </div>
                    </td>
                    <td>${item.price.toFixed(2)}</td>
                    <td>{item.quantity}</td>
                    <td style={{ textAlign: "right", fontWeight: 600 }}>${(item.price * item.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={3} style={{ textAlign: "right", paddingTop: "1.5rem", color: "var(--text-muted)" }}>Subtotal</td>
                  <td style={{ textAlign: "right", paddingTop: "1.5rem" }}>${order.total.toFixed(2)}</td>
                </tr>
                <tr>
                  <td colSpan={3} style={{ textAlign: "right", fontWeight: 700, fontSize: "1.2rem" }}>Order Total</td>
                  <td style={{ textAlign: "right", fontWeight: 700, fontSize: "1.2rem", color: "var(--primary)" }}>${order.total.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div style={{ marginTop: "2rem" }}>
            <OrderStatusManager orderId={order.id} currentStatus={order.status} />
          </div>
        </div>

        <div className={styles.sidebarSection}>
          <div className={`${styles.statCard} glass`} style={{ flexDirection: "column", alignItems: "flex-start", gap: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "var(--primary)" }}>
              <User size={20} />
              <h3 style={{ fontSize: "1.1rem", margin: 0 }}>Customer Details</h3>
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: "1rem" }}>{order.user.name || "Customer"}</div>
              <div style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>{order.user.email}</div>
            </div>
            <div style={{ fontSize: "0.85rem", background: "rgba(255,255,255,0.05)", padding: "0.75rem", borderRadius: "8px", width: "100%" }}>
              <div style={{ marginBottom: "0.25rem", color: "var(--text-muted)" }}>Customer since</div>
              <div>{new Date(order.user.createdAt).toLocaleDateString()}</div>
            </div>
          </div>

          <div className={`${styles.statCard} glass`} style={{ flexDirection: "column", alignItems: "flex-start", gap: "1rem", marginTop: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "var(--secondary)" }}>
              <MapPin size={20} />
              <h3 style={{ fontSize: "1.1rem", margin: 0 }}>Shipping Information</h3>
            </div>
            <div style={{ fontSize: "0.9rem", lineHeight: "1.5" }}>
              123 Tech Avenue, Suite 404<br />
              Innovation Park, Bangalore<br />
              Karnataka - 560001<br />
              India
            </div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontStyle: "italic" }}>
              * Standard 2-day delivery
            </div>
          </div>

          <div className={`${styles.statCard} glass`} style={{ flexDirection: "column", alignItems: "flex-start", gap: "1rem", marginTop: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "#10b981" }}>
              <CreditCard size={20} />
              <h3 style={{ fontSize: "1.1rem", margin: 0 }}>Payment Information</h3>
            </div>
            <div style={{ fontSize: "0.9rem" }}>
              <div>Method: <strong>Credit Card (Stripe)</strong></div>
              <div>Transaction ID: <strong>TXN_{order.id.slice(0, 10).toUpperCase()}</strong></div>
            </div>
            <span className={styles.statusBadge} style={{ background: "rgba(16, 185, 129, 0.1)", color: "#10b981" }}>
              Payment Verified
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
