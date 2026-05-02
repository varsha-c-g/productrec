"use client";

import { useState, useEffect } from "react";
import { Truck, ChevronRight, Package, MapPin, CheckCircle2, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./track.module.css";
import TrackingModal from "@/components/TrackingModal";

export default function TrackOrderClient({ orders }: { orders: any[] }) {
  const [mounted, setMounted] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className={styles.loadingPlaceholder}>Syncing tracking data...</div>;

  return (
    <div className={styles.clientContainer}>
      <div className={styles.ordersList}>
        {orders.map((order) => (
          <div 
            key={order.id} 
            className={`${styles.orderStrip} card`}
            onClick={() => setSelectedOrder(order)}
          >
            <div className={styles.stripLeft}>
              <div className={styles.statusIcon}>
                {order.status === "SHIPPED" ? <Truck size={20} /> : <Package size={20} />}
              </div>
              <div className={styles.stripInfo}>
                <span className={styles.orderId}>#IND-{order.id.slice(-8).toUpperCase()}</span>
                <span className={styles.itemCount}>{order.orderItems.length} Items • ₹{order.total.toLocaleString()}</span>
              </div>
            </div>
            
            <div className={styles.stripCenter}>
              <div className={styles.progressTrack}>
                 <div className={`${styles.dot} ${styles.active}`} />
                 <div className={`${styles.line} ${order.status === 'SHIPPED' ? styles.active : ''}`} />
                 <div className={`${styles.dot} ${order.status === 'SHIPPED' ? styles.active : ''}`} />
              </div>
              <span className={styles.statusText}>{order.status}</span>
            </div>

            <button className={styles.trackBtn}>
              Track <ChevronRight size={16} />
            </button>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {selectedOrder && (
          <TrackingModal 
            orderId={selectedOrder.id} 
            status={selectedOrder.status} 
            onClose={() => setSelectedOrder(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
