"use client";

import { useState } from "react";
import { User, Mail, Shield, Calendar, Award, Star, Settings } from "lucide-react";
import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import SecurityAuditModal from "./SecurityAuditModal";
import styles from "./profile.module.css";

interface ProfileClientProps {
  user: {
    name: string | null;
    email: string | null;
    role: string;
    joinDate: string;
    ordersCount: number;
    reviewsCount: number;
  };
}

export default function ProfileClient({ user }: ProfileClientProps) {
  const [showAudit, setShowAudit] = useState(false);

  return (
    <div className={styles.profileWrapper}>
      <div className="container">
        <div className={styles.profileHeader}>
          <div className={styles.avatarWrapper}>
            <div className={styles.avatar}>
               {user.name ? user.name.charAt(0) : "U"}
            </div>
            <div className={styles.badge} title="Platinum Member">
              <Star size={14} fill="currentColor" />
            </div>
          </div>
          <div className={styles.headerInfo}>
            <h1>{user.name || "Elite User"}</h1>
            <p className={styles.memberSince}>Neural Identity Verified • Member since {user.joinDate}</p>
          </div>
          <Link href="/dashboard" className="btn btn-outline" style={{ marginLeft: "auto" }}>
             <Settings size={18} /> Account Settings
          </Link>
        </div>

        <div className={styles.profileGrid}>
          <div className={`${styles.statsCard} glass`}>
            <div className={styles.stat}>
              <Award size={24} className={styles.statIcon} />
              <div>
                <span className={styles.statValue}>{user.ordersCount}</span>
                <span className={styles.statLabel}>Orders Placed</span>
              </div>
            </div>
            <div className={styles.stat}>
              <Star size={24} className={styles.statIcon} />
              <div>
                <span className={styles.statValue}>{user.reviewsCount}</span>
                <span className={styles.statLabel}>Reviews Given</span>
              </div>
            </div>
          </div>

          <div className={`${styles.detailsCard} card`}>
            <h3>Identity Details</h3>
            <div className={styles.detailList}>
              <div className={styles.detailItem}>
                <Mail size={18} />
                <div>
                  <label>Primary Email</label>
                  <span>{user.email}</span>
                </div>
              </div>
              <div className={styles.detailItem}>
                <Shield size={18} />
                <div>
                  <label>Security Role</label>
                  <span>{user.role} Authorization</span>
                </div>
              </div>
              <div className={styles.detailItem}>
                <Calendar size={18} />
                <div>
                  <label>Registration Date</label>
                  <span>{user.joinDate}</span>
                </div>
              </div>
            </div>
          </div>

          <div className={`${styles.actionCard} glass`}>
            <h3>Account Intelligence</h3>
            <p>Your account is <b>98% secure</b> with Neural 2FA active.</p>
            <div className={styles.actionButtons}>
               <Link href="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
               <button className="btn btn-outline" onClick={() => setShowAudit(true)}>Security Audit</button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showAudit && <SecurityAuditModal onClose={() => setShowAudit(false)} />}
      </AnimatePresence>
    </div>
  );
}
