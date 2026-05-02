"use client";

import { useState, useEffect, useRef } from "react";
import styles from "../admin.module.css";

interface Log {
  time: string;
  text: string;
  type: "highlight" | "success" | "warning" | "default";
}

export default function NeuralConsole() {
  const [logs, setLogs] = useState<Log[]>([]);
  const bodyRef = useRef<HTMLDivElement>(null);

  const fetchLogs = async () => {
    try {
      const res = await fetch("/api/admin/ai-logs");
      const data = await res.json();
      if (data.logs) {
        setLogs(data.logs);
      }
    } catch (error) {
      console.error("Failed to fetch real logs", error);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className={`${styles.terminalCard} glass`}>
      <div className={styles.terminalHeader}>
        <div className={styles.terminalDots}>
          <span></span><span></span><span></span>
        </div>
        <span className={styles.terminalTitle}>neural_engine_v4.real_logs</span>
      </div>
      <div className={styles.terminalBody} ref={bodyRef} style={{ overflowY: "auto" }}>
        {logs.map((log, i) => (
          <div key={i} className={styles.logLine}>
             <span className={styles.logTime}>[{new Date(log.time).toLocaleTimeString()}]</span> 
             <span className={
               log.type === "highlight" ? styles.logHighlight : 
               log.type === "success" ? styles.logSuccess : 
               log.type === "warning" ? styles.logWarning : ""
             }>
               {log.text}
             </span>
          </div>
        ))}
        {logs.length === 0 && (
          <div className={styles.logLine}>
            <span className={styles.logTime}>[{new Date().toLocaleTimeString()}]</span> Waiting for neural activity...
          </div>
        )}
      </div>
    </div>
  );
}
