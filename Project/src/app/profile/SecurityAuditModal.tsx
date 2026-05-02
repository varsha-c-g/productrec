"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, ShieldCheck, Lock, Fingerprint, Globe, ShieldAlert, CheckCircle2, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import styles from "./SecurityAudit.module.css";

export default function SecurityAuditModal({ onClose }: { onClose: () => void }) {
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setScanning(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  const auditSteps = [
    { label: "Neural Identity Verification", status: "Verified", icon: <Fingerprint size={18} />, pass: true },
    { label: "End-to-End Encryption", status: "Active (AES-256)", icon: <Lock size={18} />, pass: true },
    { label: "Session Integrity Check", status: "Secure", icon: <Globe size={18} />, pass: true },
    { label: "Two-Factor Authorization", status: "Enabled", icon: <ShieldCheck size={18} />, pass: true },
  ];

  return (
    <div className={styles.overlay} onClick={onClose}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className={`${styles.modal} glass`}
        onClick={e => e.stopPropagation()}
      >
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <ShieldCheck className={styles.mainIcon} />
            <div>
              <h3>Neural Security Audit</h3>
              <p>Real-time identity & session integrity scan.</p>
            </div>
          </div>
          <button onClick={onClose} className={styles.closeBtn}><X size={20} /></button>
        </div>

        <div className={styles.body}>
          {scanning ? (
            <div className={styles.scanningView}>
              <div className={styles.scanAnimation}>
                <div className={styles.scannerLine}></div>
                <ShieldCheck size={64} className={styles.scanIcon} />
              </div>
              <p>Analyzing neural patterns and session signatures...</p>
              <div className={styles.loadingDots}>
                <Loader2 size={16} className="animate-spin" />
                <span>Scanning Identity Blobs</span>
              </div>
            </div>
          ) : (
            <div className={styles.resultsView}>
              <div className={styles.scoreHeader}>
                <div className={styles.scoreCircle}>
                  <span className={styles.scoreValue}>98</span>
                  <span className={styles.scoreLabel}>Security Score</span>
                </div>
                <div className={styles.scoreText}>
                  <h4>Identity Protected</h4>
                  <p>Your account meets the <b>Elite-Tier</b> security standards.</p>
                </div>
              </div>

              <div className={styles.auditList}>
                {auditSteps.map((step, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={styles.auditItem}
                  >
                    <div className={styles.itemIcon}>{step.icon}</div>
                    <div className={styles.itemInfo}>
                      <span className={styles.itemLabel}>{step.label}</span>
                      <span className={styles.itemStatus}>{step.status}</span>
                    </div>
                    <CheckCircle2 size={18} className={styles.passIcon} />
                  </motion.div>
                ))}
              </div>

              <div className={styles.securityTip}>
                <ShieldAlert size={18} />
                <p>Last login from <b>Bangalore, India</b> matched your verified neural profile.</p>
              </div>
            </div>
          )}
        </div>

        <div className={styles.footer}>
          {!scanning && <button className="btn btn-primary" onClick={onClose} style={{ width: "100%" }}>Dismiss Audit</button>}
        </div>
      </motion.div>
    </div>
  );
}
