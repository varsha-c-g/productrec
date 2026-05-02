import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { LayoutDashboard, Users, Package, ShoppingCart, Activity, Brain, TrendingUp, AlertTriangle, ArrowUpRight, Plus, BarChart3 } from "lucide-react";
import { Order, User, Product } from "@prisma/client";
import styles from "./admin.module.css";
import Link from "next/link";
import NeuralSecurity from "./NeuralSecurity";

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/dashboard");
  }

  const [usersCount, productsCount, ordersCount, totalRevenue, lowStockProducts] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
    prisma.order.count(),
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: "PAID" },
    }),
    prisma.product.findMany({
      where: { inventory: { lt: 10 } },
      take: 3
    })
  ]);

  const recentOrders = await prisma.order.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    include: { user: true },
  });

  return (
    <>
      <div className={styles.header}>
        <div>
          <h1>Command Center</h1>
          <p className="text-muted">Intelligence-driven business overview</p>
        </div>
        <div className={styles.headerActions}>
          <span className={styles.systemStatus}>
            <span className={styles.pulse}></span> AI Engine Active
          </span>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <div className={`${styles.statCard} glass`}>
          <div className={styles.statIconWrapper} style={{ backgroundColor: "rgba(59, 130, 246, 0.1)", color: "#3b82f6" }}>
            <ShoppingCart size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total Orders</span>
            <span className={styles.statValue}>{ordersCount}</span>
            <span className={styles.statTrend}><TrendingUp size={12} /> +12%</span>
          </div>
        </div>

        <div className={`${styles.statCard} glass`}>
          <div className={styles.statIconWrapper} style={{ backgroundColor: "rgba(16, 185, 129, 0.1)", color: "#10b981" }}>
            <Activity size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total Revenue</span>
            <span className={styles.statValue}>${(totalRevenue._sum.total || 0).toFixed(2)}</span>
            <span className={styles.statTrend} style={{ color: "#10b981" }}><TrendingUp size={12} /> +8%</span>
          </div>
        </div>

        <div className={`${styles.statCard} glass`}>
          <div className={styles.statIconWrapper} style={{ backgroundColor: "rgba(139, 92, 246, 0.1)", color: "#8b5cf6" }}>
            <Brain size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>AI Accuracy</span>
            <span className={styles.statValue}>94.2%</span>
            <span className={styles.statTrend} style={{ color: "#8b5cf6" }}>Optimized</span>
          </div>
        </div>

        <div className={`${styles.statCard} glass`}>
          <div className={styles.statIconWrapper} style={{ backgroundColor: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }}>
            <Users size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Active Users</span>
            <span className={styles.statValue}>{usersCount}</span>
            <span className={styles.statTrend} style={{ color: "#f59e0b" }}>Real-time</span>
          </div>
        </div>
      </div>

      <div className={styles.dashboardGrid}>
        <NeuralSecurity />
        
        <div className={styles.recentSection}>
          <div className={styles.sectionHeader}>
            <h2>Recent Activity</h2>
            <Link href="/admin/orders" className={styles.viewAll}>
              View All <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className={`${styles.tableCard} card`}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order: Order & { user: User }) => (
                  <tr key={order.id}>
                    <td className={styles.orderIdCell}>#{order.id.slice(-6).toUpperCase()}</td>
                    <td>{order.user.name || order.user.email}</td>
                    <td>${order.total.toFixed(2)}</td>
                    <td>
                      <span className={`${styles.statusBadge} ${styles[order.status.toLowerCase()]}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className={styles.alertsSection}>
          <div className={styles.sectionHeader}>
            <h2>System Alerts</h2>
          </div>
          <div className={styles.alertsList}>
            {lowStockProducts.map((p: Product) => (
              <div key={p.id} className={`${styles.alertItem} glass`}>
                <AlertTriangle size={20} className={styles.alertIcon} />
                <div className={styles.alertText}>
                  <h4>Critical Stock: {p.name}</h4>
                  <p>Only {p.inventory} units left in warehouse.</p>
                </div>
              </div>
            ))}
            <div className={`${styles.aiInsightsItem} glass`}>
              <Brain size={20} style={{ color: "var(--secondary)" }} />
              <div className={styles.alertText}>
                <h4>AI Insight</h4>
                <p>Prediction: "Nexus Smart Hub" demand will rise by 30% next week.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
