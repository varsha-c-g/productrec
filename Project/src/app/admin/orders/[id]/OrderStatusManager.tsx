"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, CheckCircle, Truck, Package, XCircle } from "lucide-react";
import styles from "../../admin.module.css";

interface OrderStatusManagerProps {
  orderId: string;
  currentStatus: string;
}

export default function OrderStatusManager({ orderId, currentStatus }: OrderStatusManagerProps) {
  const [status, setStatus] = useState(currentStatus);
  const [isUpdating, setIsUpdating] = useState(false);
  const router = useRouter();

  const statuses = [
    { value: "PENDING", label: "Pending", icon: <Package size={16} />, color: "#f59e0b" },
    { value: "PAID", label: "Paid", icon: <CheckCircle size={16} />, color: "#10b981" },
    { value: "SHIPPED", label: "Shipped", icon: <Truck size={16} />, color: "#3b82f6" },
    { value: "DELIVERED", label: "Delivered", icon: <CheckCircle size={16} />, color: "#10b981" },
    { value: "CANCELLED", label: "Cancelled", icon: <XCircle size={16} />, color: "#ef4444" },
  ];

  const handleUpdateStatus = async (newStatus: string) => {
    if (newStatus === status) return;
    
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setStatus(newStatus);
        router.refresh();
      } else {
        alert("Failed to update status");
      }
    } catch (error) {
      console.error("Error updating status:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className={`${styles.tableCard} card`} style={{ padding: "1.5rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1.25rem", margin: 0 }}>Workflow Management</h2>
        {isUpdating && <RefreshCw size={18} className="animate-spin" style={{ color: "var(--primary)" }} />}
      </div>
      
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
        {statuses.map((s) => (
          <button
            key={s.value}
            onClick={() => handleUpdateStatus(s.value)}
            disabled={isUpdating}
            className={`btn ${status === s.value ? "" : "btn-outline"}`}
            style={{ 
              gap: "0.5rem",
              borderColor: status === s.value ? s.color : "var(--card-border)",
              backgroundColor: status === s.value ? `${s.color}20` : "transparent",
              color: status === s.value ? s.color : "var(--text-muted)",
              padding: "0.75rem 1.25rem",
              flex: "1 1 150px"
            }}
          >
            {s.icon} {s.label}
          </button>
        ))}
      </div>

      <div style={{ marginTop: "1.5rem", padding: "1rem", borderRadius: "8px", background: "rgba(59, 130, 246, 0.05)", border: "1px solid rgba(59, 130, 246, 0.1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem", color: "var(--primary)", fontWeight: 600 }}>
          <RefreshCw size={14} /> Neural Dispatch Engine
        </div>
        <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", margin: "0.5rem 0 0 0" }}>
          Updating status will automatically trigger customer notifications and update tracking logs in real-time.
        </p>
      </div>
    </div>
  );
}
