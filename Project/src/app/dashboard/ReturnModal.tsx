"use client";

import { useState } from "react";
import { X, Package, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import styles from "./dashboard.module.css";
import { useRouter } from "next/navigation";

export default function ReturnModal({ order, onClose }: { order: any, onClose: () => void }) {
  const [selectedItems, setSelectedItems] = useState<Record<string, number>>({});
  const [reason, setReason] = useState("");
  const [condition, setCondition] = useState("UNOPENED");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  // Check 30 days window
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const isEligible = new Date(order.createdAt) >= thirtyDaysAgo;

  const handleItemSelect = (orderItemId: string, maxQuantity: number) => {
    setSelectedItems(prev => {
      const current = prev[orderItemId] || 0;
      if (current >= maxQuantity) {
        const next = { ...prev };
        delete next[orderItemId];
        return next;
      }
      return { ...prev, [orderItemId]: current + 1 };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const itemsToReturn = Object.entries(selectedItems).map(([orderItemId, quantity]) => ({
      orderItemId,
      quantity
    }));

    if (itemsToReturn.length === 0) {
      setError("Please select at least one item to return.");
      return;
    }

    if (!reason.trim()) {
      setError("Please provide a reason for the return.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/returns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          items: itemsToReturn,
          reason,
          condition
        })
      });

      const data = await res.json();

      if (!res.ok) {
        console.error("Submission failed:", data);
        setError(data.error || "Failed to submit return request.");
      } else {
        setSuccess(true);
        setTimeout(() => {
          onClose();
          router.refresh();
        }, 2000);
      }
    } catch (err) {
      console.error("Network error:", err);
      setError("A network error occurred. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <motion.div 
        className={styles.modalContent} 
        style={{ maxWidth: "600px", background: "var(--card-bg)" }}
        onClick={e => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
      >
        <button className={styles.closeBtn} onClick={onClose}><X size={20} /></button>
        
        <div style={{ marginBottom: "2rem", textAlign: "center" }}>
          <Package size={48} className="text-primary" style={{ margin: "0 auto 1rem" }} />
          <h2>Initiate Return</h2>
          <p style={{ color: "var(--text-muted)" }}>Order #IND-{order.id.slice(-8).toUpperCase()}</p>
        </div>

        {!isEligible ? (
          <div className="alert alert-error" style={{ marginBottom: "2rem" }}>
            Return window expired. Orders can only be returned within 30 days of purchase.
          </div>
        ) : success ? (
          <div style={{ textAlign: "center", padding: "2rem 0" }}>
            <CheckCircle2 size={64} style={{ color: "var(--success)", margin: "0 auto 1rem" }} />
            <h3>Return Request Submitted!</h3>
            <p style={{ color: "var(--text-muted)", marginTop: "1rem" }}>
              We've emailed you the return label and instructions. 
              Once we receive the item(s), your refund will be processed within 3-5 business days.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && <div className="alert alert-error" style={{ marginBottom: "1rem" }}>{error}</div>}

            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>Select Items to Return</label>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {order.orderItems.map((item: any) => (
                  <div 
                    key={item.id} 
                    style={{ 
                      display: "flex", alignItems: "center", justifyContent: "space-between", 
                      padding: "1rem", border: "1px solid var(--card-border)", borderRadius: "8px",
                      cursor: "pointer", background: selectedItems[item.id] ? "rgba(59, 130, 246, 0.1)" : "transparent"
                    }}
                    onClick={() => handleItemSelect(item.id, item.quantity)}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <img src={item.product.image} alt={item.product.name} style={{ width: "40px", height: "40px", objectFit: "cover", borderRadius: "4px" }} />
                      <div>
                        <strong>{item.product.name}</strong>
                        <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>₹{item.price.toLocaleString()} x {item.quantity}</div>
                      </div>
                    </div>
                    <div>
                      {selectedItems[item.id] ? (
                        <span className="badge" style={{ background: "var(--primary)", color: "white" }}>
                          Returning {selectedItems[item.id]}
                        </span>
                      ) : (
                        <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Select</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <label htmlFor="condition" style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>Item Condition</label>
              <select 
                id="condition" 
                className="input" 
                value={condition} 
                onChange={(e) => setCondition(e.target.value)}
                required
              >
                <option value="UNOPENED">Unopened (Original Packaging)</option>
                <option value="OPENED_GOOD">Opened (Like New)</option>
                <option value="DEFECTIVE">Defective / Damaged</option>
                <option value="INCORRECT">Wrong Item Received</option>
              </select>
            </div>

            <div style={{ marginBottom: "2rem" }}>
              <label htmlFor="reason" style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>Reason for Return</label>
              <textarea 
                id="reason" 
                className="input" 
                style={{ minHeight: "100px", resize: "vertical" }}
                placeholder="Please tell us why you are returning these items..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
              {loading ? <Loader2 className="animate-spin" size={18} /> : "Submit Return Request"}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
