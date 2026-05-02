"use client";

import { X, Truck, Package, CheckCircle, MapPin, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import styles from "./TrackingModal.module.css";

interface TrackingModalProps {
  orderId: string;
  status: string;
  onClose: () => void;
}

export default function TrackingModal({ orderId, status, onClose }: TrackingModalProps) {
  // Mock tracking steps based on status
  const steps = [
    { label: "Order Placed", date: "22 April, 10:30 AM", completed: true },
    { label: "Processing", date: "22 April, 02:15 PM", completed: status !== "PENDING" },
    { label: "Shipped", date: "23 April, 09:00 AM", completed: status === "SHIPPED" || status === "DELIVERED" },
    { label: "Out for Delivery", date: "Pending", completed: status === "DELIVERED" },
  ];

  return (
    <div className={styles.overlay} onClick={onClose}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className={`${styles.modal} glass`}
        onClick={e => e.stopPropagation()}
      >
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <Truck className={styles.icon} />
            <div>
              <h3>Track Order #{orderId.slice(-8).toUpperCase()}</h3>
              <p>Estimated Delivery: <strong>25 April, 2026</strong></p>
            </div>
          </div>
          <button onClick={onClose} className={styles.closeBtn}><X size={20} /></button>
        </div>

        <div className={styles.body}>
          <div className={styles.trackingTimeline}>
            {steps.map((step, index) => (
              <div key={index} className={`${styles.step} ${step.completed ? styles.completed : ""}`}>
                <div className={styles.stepIndicator}>
                  {step.completed ? <CheckCircle size={16} /> : <div className={styles.dot} />}
                  {index !== steps.length - 1 && <div className={styles.line} />}
                </div>
                <div className={styles.stepContent}>
                  <h4>{step.label}</h4>
                  <span>{step.date}</span>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.deliveryMap}>
            <div className={styles.mapPlaceholder}>
               <MapPin size={32} className={styles.mapPin} />
               <div className={styles.mapPulse}></div>
               <span>Package is currently in <b>Mumbai Hub</b></span>
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <div className={styles.carrierInfo}>
            <Package size={18} />
            <span>Carrier: <b>ElectroExpress India</b></span>
          </div>
          <button className="btn btn-primary" onClick={onClose}>Got it</button>
        </div>
      </motion.div>
    </div>
  );
}
