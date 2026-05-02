import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { BarChart3, MousePointer2, ShoppingBag, Star, LayoutDashboard, Package, ShoppingCart, Users, Activity, Brain, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import styles from "../admin.module.css";

export default async function DataCollectionPage() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Aggregate Data
  const [
    totalViews,
    totalClicks,
    totalPurchases,
    totalReviews,
    recentActivities
  ] = await Promise.all([
    (prisma as any).userActivity.count({ where: { type: "VIEW" } }),
    (prisma as any).userActivity.count({ where: { type: "ADD_TO_CART" } }),
    (prisma as any).userActivity.count({ where: { type: "PURCHASE" } }),
    (prisma as any).review.count(),
    (prisma as any).userActivity.findMany({
      take: 15,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } }, product: { select: { name: true } } }
    })
  ]);

  const conversionRate = totalViews > 0 ? ((totalPurchases / totalViews) * 100).toFixed(1) : "0";

  return (
    <>
      <div className={styles.header}>
        <div>
          <h1>Behavioral Intelligence</h1>
          <p className="text-muted">Analyzing user lifecycle and conversion funnels in real-time</p>
        </div>
        <div className={styles.systemStatus}>
          <span className={styles.pulse}></span> Intelligence Stream Active
        </div>
      </div>

      <div className={styles.statsGrid}>
        <div className={`${styles.statCard} glass`}>
          <div className={styles.statIconWrapper} style={{ backgroundColor: "rgba(59, 130, 246, 0.1)", color: "#3b82f6" }}>
            <MousePointer2 size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total Views</span>
            <span className={styles.statValue}>{totalViews.toLocaleString()}</span>
            <span className={styles.statTrend}><ArrowUpRight size={12} /> Lifecycle Stage 1</span>
          </div>
        </div>

        <div className={`${styles.statCard} glass`}>
          <div className={styles.statIconWrapper} style={{ backgroundColor: "rgba(16, 185, 129, 0.1)", color: "#10b981" }}>
            <ShoppingBag size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Purchases</span>
            <span className={styles.statValue}>{totalPurchases.toLocaleString()}</span>
            <span className={styles.statTrend} style={{ color: "#10b981" }}>Rate: {conversionRate}%</span>
          </div>
        </div>

        <div className={`${styles.statCard} glass`}>
          <div className={styles.statIconWrapper} style={{ backgroundColor: "rgba(139, 92, 246, 0.1)", color: "#8b5cf6" }}>
            <Star size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Ratings</span>
            <span className={styles.statValue}>{totalReviews.toLocaleString()}</span>
            <span className={styles.statTrend} style={{ color: "#8b5cf6" }}>Sentiment Pool</span>
          </div>
        </div>

        <div className={`${styles.statCard} glass`}>
          <div className={styles.statIconWrapper} style={{ backgroundColor: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }}>
            <Activity size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Intent Clicks</span>
            <span className={styles.statValue}>{totalClicks.toLocaleString()}</span>
            <span className={styles.statTrend} style={{ color: "#f59e0b" }}>Interest Signal</span>
          </div>
        </div>
      </div>

      <div className={styles.dashboardGrid} style={{ gridTemplateColumns: "1fr" }}>
        <div className={`${styles.recentSection} card`}>
           <div className={styles.sectionHeader}>
             <h2>Global User Activity Feed</h2>
             <div className={styles.viewAll}>Monitoring Live Stream</div>
           </div>
           <div className={styles.tableCard} style={{ background: "rgba(15, 23, 42, 0.4)", borderRadius: "12px", border: "1px solid var(--card-border)" }}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th style={{ paddingLeft: "1.5rem" }}>User Identity</th>
                    <th>Behavior Type</th>
                    <th>Context / Product</th>
                    <th style={{ paddingRight: "1.5rem" }}>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivities.map((act: any) => (
                    <tr key={act.id}>
                      <td style={{ paddingLeft: "1.5rem" }}>
                        <div style={{ display: "flex", flexDirection: "column" }}>
                          <strong>{act.user.name || "Anonymous User"}</strong>
                          <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{act.user.email}</span>
                        </div>
                      </td>
                      <td>
                        <span className={styles.statusBadge} style={{ 
                          background: act.type === "PURCHASE" ? "rgba(16, 185, 129, 0.15)" : 
                                     act.type === "ADD_TO_CART" ? "rgba(59, 130, 246, 0.15)" : 
                                     act.type === "VIEW" ? "rgba(139, 92, 246, 0.1)" :
                                     "rgba(255, 255, 255, 0.05)",
                          color: act.type === "PURCHASE" ? "#10b981" : 
                                 act.type === "ADD_TO_CART" ? "#3b82f6" : 
                                 act.type === "VIEW" ? "#8b5cf6" :
                                 "var(--text-muted)"
                        }}>
                          {act.type}
                        </span>
                      </td>
                      <td>{act.product?.name || "Marketplace Browse"}</td>
                      <td style={{ paddingRight: "1.5rem", color: "var(--text-muted)", fontSize: "0.8rem" }}>
                        {new Date(act.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                  {recentActivities.length === 0 && (
                    <tr>
                      <td colSpan={4} style={{ textAlign: "center", padding: "3rem", color: "var(--text-muted)" }}>
                        No activity data collected yet. Start browsing to generate data!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
           </div>
        </div>
      </div>
    </>
  );
}
