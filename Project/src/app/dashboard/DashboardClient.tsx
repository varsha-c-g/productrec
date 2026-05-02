"use client";

import { useState, useEffect } from "react";
import { Package, MapPin, Settings, User as UserIcon, Bell, ChevronRight, Truck, Brain, Loader2, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./dashboard.module.css";
import LogoutButton from "./logout-button";
import { useSearchParams } from "next/navigation";
import { Order, OrderItem, Product } from "@prisma/client";
import Link from "next/link";
import TrackingModal from "@/components/TrackingModal";
import ReturnModal from "@/app/dashboard/ReturnModal";
import { cancelOrder } from "@/actions/cancel-order";

// Dashboard component definition

interface DashboardClientProps {
  user: {
    id: string;
    name: string | null;
    email: string | null;
    aiAccuracy: number | null;
    useHistory: boolean | null;
    emailNotif: boolean | null;
    smsNotif: boolean | null;
    aiNotif: boolean | null;
    orders: (Order & { orderItems: (OrderItem & { product: Product })[] })[];
    activities: (any & { product: Product | null })[];
    reviews: { trustScore: number }[];
  };
}

export default function DashboardClient({ user }: DashboardClientProps) {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "orders");
  const [filter, setFilter] = useState(searchParams.get("filter") || "all");
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
  const [mounted, setMounted] = useState(false);
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  const [returnOrder, setReturnOrder] = useState<any>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  const fetchRecommendations = async () => {
    setIsAiLoading(true);
    try {
      const res = await fetch("/api/recommendations");
      const data = await res.json();
      if (data.recommendations) setRecommendations(data.recommendations);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "ai" && recommendations.length === 0) {
      fetchRecommendations();
    }
  }, [activeTab]);



  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm("Are you sure you want to cancel this delivery? This action cannot be undone.")) return;
    
    setCancellingId(orderId);
    try {
      const res = await cancelOrder(orderId);
      if (!res.success) alert(res.error);
    } catch (err) {
      alert("Failed to cancel order. Please try again.");
    } finally {
      setCancellingId(null);
    }
  };

  const tabs = [
    { id: "orders", label: "My Orders", icon: <Package size={18} /> },
    { id: "ai", label: "AI Insights", icon: <Brain size={18} /> },
    { id: "privacy", label: "Privacy & Data", icon: <ShieldCheck size={18} /> },
    { id: "addresses", label: "Addresses", icon: <MapPin size={18} /> },
  ];

  return (
    <div className={styles.dashboardWrapper}>
      <aside className={styles.sidebar}>
        <div className={styles.userInfo}>
          <div className={styles.avatar}>
            {user.name ? user.name.charAt(0) : "U"}
          </div>
          <div>
            <h3>{user.name || "User"}</h3>
            <p>{user.email}</p>
          </div>
        </div>

        <nav className={styles.navMenu}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`${styles.navLink} ${activeTab === tab.id ? styles.active : ""}`}
            >
              {tab.icon} {tab.label}
              {activeTab === tab.id && (
                <motion.div layoutId="activeTab" className={styles.activePill} />
              )}
            </button>
          ))}
          <LogoutButton />
        </nav>
      </aside>

      <main className={styles.mainContent}>
        <div className={styles.topStatsRow}>
          <div className={`${styles.miniStatCard} glass`}>
            <span className={styles.miniStatLabel}>ElectroPoints</span>
            <span className={styles.miniStatValue}>1,250</span>
          </div>
          <div className={`${styles.miniStatCard} glass`}>
            <span className={styles.miniStatLabel}>Tier</span>
            <span className={styles.miniStatValue} style={{ color: "var(--secondary)" }}>Platinum</span>
          </div>
          <div className={`${styles.miniStatCard} glass`}>
            <span className={styles.miniStatLabel}>Rewards Balance</span>
            <span className={styles.miniStatValue}>₹2,500</span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "orders" && (
            <motion.div
              key="orders"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className={styles.header}>
                <h1 className="section-title" style={{ textAlign: "left", marginBottom: "1rem" }}>
                  Order History
                </h1>
                <div className={styles.filterBar}>
                   <button className={`${styles.filterBtn} ${filter === 'all' ? styles.activeFilter : ''}`} onClick={() => setFilter('all')}>All Orders</button>
                   <button className={`${styles.filterBtn} ${filter === 'tracking' ? styles.activeFilter : ''}`} onClick={() => setFilter('tracking')}>Trackable Only</button>
                </div>
              </div>

              {user.orders.length === 0 ? (
                <div className={styles.emptyState}>
                  <Package size={48} />
                  <h2>No orders yet</h2>
                  <p>Your future gadgets will appear here!</p>
                </div>
              ) : (
                <div className={styles.ordersList}>
                  {user.orders
                    .filter(o => filter === 'tracking' ? (o.status !== "CANCELLED" && o.status !== "DELIVERED") : true)
                    .map((order: Order & { orderItems: (OrderItem & { product: Product })[] }) => (
                    <div key={order.id} className={`${styles.orderCard} card`}>
                      <div className={styles.orderHeader}>
                        <div className={styles.orderMeta}>
                          <span className={styles.orderId}>#IND-{order.id.slice(-8).toUpperCase()}</span>
                          <span className={styles.orderDate}>
                            {mounted ? new Date(order.createdAt).toLocaleDateString() : ""}
                          </span>
                        </div>
                        <div className={styles.orderStatus}>
                          <span className={`${styles.statusBadge} ${styles[order.status.toLowerCase()]}`}>
                            {order.status}
                          </span>
                        </div>
                      </div>

                      <div className={styles.orderItems}>
                        {order.orderItems.map((item: OrderItem & { product: Product }) => (
                          <div key={item.id} className={styles.orderItem}>
                            <img src={item.product.image || ""} alt={item.product.name} />
                            <div className={styles.itemInfo}>
                              <h4>{item.product.name}</h4>
                              <p>₹{item.price.toLocaleString()} x {item.quantity}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className={styles.orderFooter}>
                        <div className={styles.total}>
                          Total: <strong>₹{order.total.toLocaleString()}</strong>
                        </div>
                        <div className={styles.orderActions}>
                          {order.status !== "CANCELLED" && order.status !== "DELIVERED" && (
                            <>
                              <button 
                                className={styles.cancelBtn} 
                                onClick={() => handleCancelOrder(order.id)}
                                disabled={cancellingId === order.id}
                              >
                                {cancellingId === order.id ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
                                Cancel Delivery
                              </button>
                              <button 
                                className="btn btn-outline" 
                                style={{ padding: "0.5rem 1rem", fontSize: "0.8rem" }}
                                onClick={() => setTrackingOrder(order)}
                              >
                                <Truck size={14} style={{ marginRight: "0.5rem" }} /> Track Package
                              </button>
                            </>
                          )}
                          {order.status === "DELIVERED" && (
                             <>
                               <button className="btn btn-outline" style={{ padding: "0.5rem 1rem", fontSize: "0.8rem" }} disabled>
                                 <CheckCircle2 size={14} style={{ marginRight: "0.5rem" }} /> Delivered
                               </button>
                               <button 
                                 className="btn btn-outline" 
                                 style={{ padding: "0.5rem 1rem", fontSize: "0.8rem", borderColor: "var(--danger)", color: "var(--danger)" }}
                                 onClick={() => setReturnOrder(order)}
                               >
                                 Return Items
                               </button>
                             </>
                          )}
                          {order.status !== "DELIVERED" && order.status !== "CANCELLED" && (
                              <button 
                                 className="btn btn-outline" 
                                 style={{ padding: "0.5rem 1rem", fontSize: "0.8rem" }}
                                 onClick={() => setReturnOrder(order)}
                               >
                                 Return Items
                               </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "privacy" && (
            <motion.div
              key="privacy"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className={styles.header}>
                <h1 className="section-title" style={{ textAlign: "left", marginBottom: "0.5rem" }}>
                  Privacy & Neural Data
                </h1>
                <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>
                  Transparency is core to ElectroStore. Here is how our AI perceives your activity.
                </p>
              </div>

              <div className={styles.privacyGrid}>
                 <div className={`${styles.trustCard} glass`}>
                    <div className={styles.trustHeader}>
                      <ShieldCheck size={24} color="#10b981" />
                      <h4>Identity Trust Score</h4>
                    </div>
                    <div className={styles.scoreCircle}>
                      <span className={styles.scoreValue}>
                        {user.reviews.length > 0 
                          ? (user.reviews.reduce((acc, r) => acc + r.trustScore, 0) / user.reviews.length * 100).toFixed(0)
                          : "100"}%
                      </span>
                    </div>
                    <p className={styles.trustDesc}>
                      Based on your review history and interaction patterns. A high score grants you "Verified Buyer" status.
                    </p>
                 </div>

                 <div className={`${styles.dataSettingsCard} card`}>
                    <h4>Neural Data Preferences</h4>
                    <div className={styles.settingItem}>
                      <div>
                        <strong>Behavioral History</strong>
                        <p>Allow AI to use your browsing history to improve recommendations.</p>
                      </div>
                      <input type="checkbox" checked={user.useHistory || false} readOnly />
                    </div>
                    <div className={styles.settingItem}>
                      <div>
                        <strong>Real-time Personalization</strong>
                        <p>Enable dynamic store layouts based on your current interests.</p>
                      </div>
                      <input type="checkbox" checked={true} readOnly />
                    </div>
                    <p className={styles.note}>* To change these, please visit your account settings.</p>
                 </div>
              </div>

              <div className={styles.historySection}>
                 <h3>Recently Viewed by You</h3>
                 <div className={styles.historyGrid}>
                    {user.activities.map((act: any) => (
                      act.product && (
                        <Link href={`/product/${act.product.id}`} key={act.id} className={`${styles.historyItem} glass`}>
                          <img src={act.product.image || ""} alt={act.product.name} />
                          <div className={styles.historyInfo}>
                            <strong>{act.product.name}</strong>
                            <span>{new Date(act.createdAt).toLocaleDateString()}</span>
                          </div>
                        </Link>
                      )
                    ))}
                    {user.activities.length === 0 && (
                      <p className={styles.emptyMsg}>Your browsing history is clean. Start exploring!</p>
                    )}
                 </div>
              </div>
            </motion.div>
          )}

          {activeTab === "ai" && (
            <motion.div
              key="ai"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className={styles.header}>
                <h1 className="section-title" style={{ textAlign: "left", marginBottom: "0.5rem" }}>
                  AI Personal Insights
                </h1>
                <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>
                  Our neural engine analyzed your <b>{user.orders.length} orders</b> to find these matches.
                </p>
              </div>

              {isAiLoading ? (
                <div className={styles.loadingAi}>
                  <Loader2 className="animate-spin" size={32} />
                  <span>Analyzing your tech DNA...</span>
                </div>
              ) : (
                <div className={styles.aiInsightsGrid}>
                  {recommendations.length > 0 ? (
                    recommendations.map(rec => (
                      <div key={rec.id} className={`${styles.aiMatchCard} glass`}>
                        <div className={styles.aiMatchHeader}>
                          <div className={styles.aiIconBox}>✨</div>
                          <div>
                            <h4>{rec.category} Recommendation</h4>
                            <p>{rec.match}% Match • {rec.reason}</p>
                          </div>
                        </div>
                        <Link href={`/product/${rec.id}`} className={styles.aiProductPreview}>
                          <img src={rec.image || ""} alt={rec.name} />
                          <div>
                            <strong>{rec.name}</strong>
                            <span>₹{rec.price.toLocaleString()}</span>
                          </div>
                        </Link>
                      </div>
                    ))
                  ) : (
                    <div className={styles.emptyState}>
                      <Brain size={48} />
                      <h2>Not enough data</h2>
                      <p>Buy some gadgets first so our AI can learn your style!</p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "addresses" && (
            <motion.div
              key="addresses"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={styles.placeholderSection}
            >
              <h1 className="section-title" style={{ textAlign: "left" }}>Saved Addresses</h1>
              <div className={`${styles.addressCard} card`}>
                <MapPin size={24} />
                <div>
                  <h4>Primary Residence</h4>
                  <p>123 Tech Lane, Bangalore, KA 560001</p>
                </div>
              </div>
              <button className="btn btn-primary" style={{ marginTop: "1rem" }}>Add New Address</button>
            </motion.div>
          )}


        </AnimatePresence>
      </main>

      <AnimatePresence>
        {trackingOrder && (
          <TrackingModal 
            orderId={trackingOrder.id} 
            status={trackingOrder.status} 
            onClose={() => setTrackingOrder(null)} 
          />
        )}
        {returnOrder && (
          <ReturnModal 
            order={returnOrder} 
            onClose={() => setReturnOrder(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
