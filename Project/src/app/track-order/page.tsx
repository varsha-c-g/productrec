import { getTrackableOrders } from "@/actions/order";
import { Truck, Package, Search, ChevronRight, MapPin, Clock } from "lucide-react";
import Link from "next/link";
import styles from "./track.module.css";
import TrackOrderClient from "./TrackOrderClient";
import OrderSearch from "./OrderSearch";

export default async function TrackOrderPage() {
  const { orders, success } = await getTrackableOrders();

  return (
    <div className={styles.trackPageWrapper}>
      <div className="container">
        <div className={styles.header}>
          <div className={styles.iconCircle}>
            <Truck size={32} />
          </div>
          <h1>Neural Tracking Center</h1>
          <p>Instant tracking for your elite electronics.</p>
        </div>

        <div className={styles.searchSection}>
           <OrderSearch />
        </div>

        <div className={styles.mainLayout}>
          <div className={styles.trackingContainer}>
            <div className={styles.sectionHeader}>
               <Package size={18} />
               <h2>Your Active Shipments</h2>
            </div>
            
            {!success || orders.length === 0 ? (
              <div className={`${styles.emptyState} card`}>
                <p>No active shipments detected in your primary profile.</p>
                <span className={styles.hint}>Use the search above to track by Order ID</span>
              </div>
            ) : (
              <TrackOrderClient orders={orders} />
            )}
          </div>

          <aside className={styles.supportSide}>
            <div className={`${styles.infoCard} glass`}>
              <h3>Logistics Support</h3>
              <p>Direct line to our neural logistics fleet. Available 24/7 for shipping inquiries.</p>
              <button className="btn btn-outline" style={{ width: "100%", marginTop: "1rem" }}>
                Chat with Dispatch
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
