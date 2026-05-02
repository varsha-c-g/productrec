"use client";

import { useState } from "react";
import { Settings as SettingsIcon, Bell, Brain, Loader2, CheckCircle2, User as UserIcon } from "lucide-react";
import { motion } from "framer-motion";
import styles from "./settings.module.css";

interface SettingsClientProps {
  user: {
    id: string;
    name: string | null;
    email: string | null;
    aiAccuracy: number | null;
    useHistory: boolean | null;
    emailNotif: boolean | null;
    smsNotif: boolean | null;
    aiNotif: boolean | null;
  };
}

export default function SettingsClient({ user }: SettingsClientProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");

  const [settings, setSettings] = useState({
    name: user.name || "",
    aiAccuracy: user.aiAccuracy ?? 85,
    useHistory: !!user.useHistory,
    emailNotif: !!user.emailNotif,
    smsNotif: !!user.smsNotif,
    aiNotif: !!user.aiNotif,
  });

  const handleSaveSettings = async () => {
    setIsSaving(true);
    setSaveStatus("idle");
    try {
      const response = await fetch("/api/user/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        setSaveStatus("success");
        setTimeout(() => setSaveStatus("idle"), 3000);
      } else {
        setSaveStatus("error");
      }
    } catch (error) {
      setSaveStatus("error");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={styles.settingsWrapper}>
      <div className="container">
        <div className={styles.header}>
          <div className={styles.iconCircle}>
            <SettingsIcon size={32} />
          </div>
          <h1>Account Intelligence</h1>
          <p>Optimize your neural store experience and identity settings.</p>
        </div>

        <div className={styles.mainGrid}>
          <div className={styles.settingsContent}>
            <section className={`${styles.section} card`}>
              <div className={styles.sectionHeader}>
                <UserIcon size={20} />
                <h2>Neural Identity</h2>
              </div>
              <div className={styles.grid}>
                <div className={styles.inputGroup}>
                  <label>Full Name</label>
                  <input 
                    className="input" 
                    value={settings.name} 
                    onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label>Primary Email</label>
                  <input className="input" value={user.email || ""} disabled style={{ opacity: 0.6 }} />
                </div>
              </div>
            </section>

            <section className={`${styles.section} card`}>
              <div className={styles.sectionHeader}>
                <Brain size={20} />
                <h2>AI Personalization</h2>
              </div>
              <div className={styles.personalization}>
                <div className={styles.rangeBox}>
                  <label>Recommendation Precision: <strong>{settings.aiAccuracy}%</strong></label>
                  <input 
                    type="range" 
                    min="50" 
                    max="100" 
                    value={settings.aiAccuracy} 
                    onChange={(e) => setSettings({ ...settings, aiAccuracy: parseInt(e.target.value) })}
                    className={styles.rangeInput}
                  />
                  <p className={styles.helpText}>Higher precision requires more processing power but yields better tech matches.</p>
                </div>
                <div className={styles.checkboxItem}>
                  <input 
                    type="checkbox" 
                    id="ai-history" 
                    checked={settings.useHistory} 
                    onChange={(e) => setSettings({ ...settings, useHistory: e.target.checked })}
                  />
                  <label htmlFor="ai-history">Allow neural engine to analyze purchase history</label>
                </div>
              </div>
            </section>

            <section className={`${styles.section} card`}>
              <div className={styles.sectionHeader}>
                <Bell size={20} />
                <h2>Transmission Alerts</h2>
              </div>
              <div className={styles.checkboxGrid}>
                <div className={styles.checkboxItem}>
                  <input 
                    type="checkbox" 
                    id="email-notif" 
                    checked={settings.emailNotif} 
                    onChange={(e) => setSettings({ ...settings, emailNotif: e.target.checked })}
                  />
                  <label htmlFor="email-notif">Email Transmissions</label>
                </div>
                <div className={styles.checkboxItem}>
                  <input 
                    type="checkbox" 
                    id="sms-notif" 
                    checked={settings.smsNotif} 
                    onChange={(e) => setSettings({ ...settings, smsNotif: e.target.checked })}
                  />
                  <label htmlFor="sms-notif">SMS Emergency Alerts</label>
                </div>
                <div className={styles.checkboxItem}>
                  <input 
                    type="checkbox" 
                    id="ai-notif" 
                    checked={settings.aiNotif} 
                    onChange={(e) => setSettings({ ...settings, aiNotif: e.target.checked })}
                  />
                  <label htmlFor="ai-notif">Neural Deal Notifications</label>
                </div>
              </div>
            </section>

            <div className={styles.actions}>
               <button 
                 className="btn btn-primary" 
                 onClick={handleSaveSettings}
                 disabled={isSaving}
               >
                 {isSaving ? <Loader2 className="animate-spin" /> : "Commit All Changes"}
               </button>
               {saveStatus === "success" && (
                 <motion.span 
                   initial={{ opacity: 0, x: 10 }}
                   animate={{ opacity: 1, x: 0 }}
                   className={styles.successMsg}
                 >
                   <CheckCircle2 size={16} /> Identity updated successfully
                 </motion.span>
               )}
            </div>
          </div>

          <aside className={styles.sidebar}>
             <div className={`${styles.infoCard} glass`}>
                <h3>Security Integrity</h3>
                <p>Your identity is protected by end-to-end neural encryption.</p>
                <div className={styles.securityScore}>
                   <div className={styles.scoreCircle}>98</div>
                   <span>Trust Score</span>
                </div>
             </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
