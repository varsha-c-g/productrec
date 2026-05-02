"use client";

import { useState, useEffect } from "react";
import { CheckCircle, XCircle } from "lucide-react";
import styles from "../admin.module.css";

export default function AdminReturns() {
  const [returns, setReturns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    fetchReturns();
  }, []);

  const fetchReturns = async () => {
    try {
      const res = await fetch("/api/admin/returns");
      const data = await res.json();
      if (data.returns) setReturns(data.returns);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    setProcessingId(id);
    try {
      const res = await fetch(`/api/admin/returns/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        await fetchReturns();
      } else {
        alert("Failed to update status");
      }
    } catch (err) {
      alert("Network error");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <>
      <div className={styles.header}>
        <div>
          <h1>Return Management</h1>
          <p className="text-muted">Process customer returns and inventory restocking.</p>
        </div>
      </div>

      <div className={`${styles.tableCard} card`} style={{ marginTop: "2rem" }}>
        {loading ? (
          <div style={{ padding: "3rem", textAlign: "center" }}>Loading returns...</div>
        ) : returns.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center" }}>No return requests found.</div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Reason / Condition</th>
                <th>Refund Amt</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {returns.map((req) => (
                <tr key={req.id}>
                  <td className={styles.orderIdCell}>#{req.id.slice(-6).toUpperCase()}</td>
                  <td>
                    <strong>{req.user.name}</strong><br/>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{req.user.email}</span>
                  </td>
                  <td>
                    {req.items.map((item: any) => (
                      <div key={item.id} style={{ fontSize: "0.85rem" }}>
                        {item.quantity}x {item.orderItem.product.name}
                      </div>
                    ))}
                  </td>
                  <td>
                    <span className="badge" style={{ marginBottom: "0.25rem" }}>{req.condition}</span><br/>
                    <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{req.reason}</span>
                  </td>
                  <td>₹{req.refundAmount.toLocaleString()}</td>
                  <td>
                     <span className={`${styles.statusBadge} ${styles[req.status.toLowerCase()] || ''}`}>
                        {req.status}
                     </span>
                  </td>
                  <td>
                    {req.status === "PENDING" && (
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button 
                          className="btn btn-primary" 
                          style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }}
                          onClick={() => handleUpdateStatus(req.id, "APPROVED")}
                          disabled={processingId === req.id}
                        >
                          <CheckCircle size={14} />
                        </button>
                        <button 
                          className="btn btn-outline" 
                          style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem", borderColor: "var(--danger)", color: "var(--danger)" }}
                          onClick={() => handleUpdateStatus(req.id, "REJECTED")}
                          disabled={processingId === req.id}
                        >
                          <XCircle size={14} />
                        </button>
                      </div>
                    )}
                    {req.status === "APPROVED" && (
                      <button 
                        className="btn btn-outline" 
                        style={{ padding: "0.25rem 0.5rem", fontSize: "0.8rem" }}
                        onClick={() => handleUpdateStatus(req.id, "REFUNDED")}
                        disabled={processingId === req.id}
                      >
                        Mark Refunded
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
