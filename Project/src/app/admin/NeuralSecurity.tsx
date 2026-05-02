"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, Zap, Lock, Eye } from "lucide-react";
import styles from "./admin.module.css";

export default function NeuralSecurity() {
  const [events, setEvents] = useState<any[]>([]);
  const [stats, setStats] = useState({ threats: 0, identities: 0 });
  const [activeNodes, setActiveNodes] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/ai-data");
      const data = await res.json();
      if (data.events) {
        setEvents(data.events);
        setStats(data.stats);
      }
    } catch (err) {
      console.error("AI Data Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const dataInterval = setInterval(fetchData, 10000); // Update every 10s
    
    const nodeInterval = setInterval(() => {
      setActiveNodes(Array.from({ length: 8 }, () => Math.floor(Math.random() * 24)));
    }, 2000);

    return () => {
      clearInterval(dataInterval);
      clearInterval(nodeInterval);
    };
  }, []);

  return (
    <div className={`${styles.securityPanel} glass`}>
      <div className={styles.sectionHeader}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
           <ShieldCheck size={20} style={{ color: "var(--secondary)" }} />
           <h2>Neural AI Defense</h2>
        </div>
        <span className={styles.statusBadge} style={{ background: "rgba(16, 185, 129, 0.1)", color: "#10b981" }}>Live Identity Protection</span>
      </div>

      <div className={styles.neuralGrid}>
        <div className={styles.heatmap}>
          {Array.from({ length: 24 }).map((_, i) => (
            <div 
              key={i} 
              className={`${styles.heatNode} ${activeNodes.includes(i) ? styles.activeNode : ""}`}
              style={{ transitionDelay: `${i * 20}ms` }}
            />
          ))}
          <div className={styles.heatmapOverlay}>
            <div className={styles.scanningLine}></div>
            <Zap size={24} className={styles.heatmapIcon} />
            <span style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "1px" }}>REAL-TIME ANALYSIS</span>
          </div>
        </div>

        <div className={styles.defenseLog}>
          {loading ? (
            <p className="text-muted" style={{ padding: "1rem" }}>Syncing neural data...</p>
          ) : events.length > 0 ? (
            events.map(event => (
              <div key={event.id} className={styles.logItem}>
                <div className={styles.logMeta}>
                  <span className={styles.logType} data-type={event.type}>{event.type}</span>
                  <span className={styles.logTime}>{event.time}</span>
                </div>
                <p className={styles.logMsg}>{event.msg}</p>
              </div>
            ))
          ) : (
            <p className="text-muted">No security events recorded.</p>
          )}
        </div>
      </div>

      <div className={styles.securityStats}>
        <div className={styles.secStat}>
          <Lock size={14} />
          <span>Threats Prevented: <strong>{stats.threats.toLocaleString()}</strong></span>
        </div>
        <div className={styles.secStat}>
          <Eye size={14} />
          <span>Active Identity Pool: <strong>{stats.identities.toLocaleString()}</strong></span>
        </div>
      </div>
    </div>
  );
}
