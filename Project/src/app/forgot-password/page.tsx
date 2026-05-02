"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Mail, Key, Loader2, ArrowLeft } from "lucide-react";
import styles from "../login/login.module.css";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1); // 1: Email, 2: Verification, 3: Success
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (res.ok) {
        setStep(2);
        setMessage("Verification code sent to your email.");
      } else {
        setError(data.error || "Failed to send code.");
      }
    } catch (err) {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token, password: newPassword }),
      });

      const data = await res.json();
      if (res.ok) {
        setStep(3);
      } else {
        setError(data.error || "Reset failed.");
      }
    } catch (err) {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={`${styles.authCard} card`}>
        <Link href="/login" className={styles.backBtn}>
          <ArrowLeft size={16} /> Back to Login
        </Link>

        {step === 1 && (
          <>
            <h1 className={styles.title}>Reset Password</h1>
            <p className={styles.subtitle}>Enter your email to receive a recovery code</p>
            {error && <div className={styles.errorBox}>{error}</div>}
            <form onSubmit={handleSendOTP} className={styles.form}>
              <div className={styles.inputGroup}>
                <label>Email Address</label>
                <input
                  type="email"
                  className="input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                />
              </div>
              <button type="submit" className={`btn btn-primary ${styles.submitBtn}`} disabled={loading}>
                {loading ? <Loader2 className="animate-spin" size={18} /> : "Send Recovery Code"}
              </button>
            </form>
          </>
        )}

        {step === 2 && (
          <>
            <div className={styles.iconHeader}>
              <ShieldCheck size={48} className={styles.shieldIcon} />
            </div>
            <h1 className={styles.title}>Confirm Reset</h1>
            <p className={styles.subtitle}>We've sent a 6-digit code to <strong>{email}</strong></p>
            {error && <div className={styles.errorBox}>{error}</div>}
            <form onSubmit={handleResetPassword} className={styles.form}>
              <div className={styles.inputGroup}>
                <label>Verification Code</label>
                <input
                  type="text"
                  maxLength={6}
                  className={styles.otpInput}
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  required
                  placeholder="000000"
                />
              </div>
              <div className={styles.inputGroup}>
                <label>New Password</label>
                <input
                  type="password"
                  className="input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                />
              </div>
              <button type="submit" className={`btn btn-primary ${styles.submitBtn}`} disabled={loading}>
                {loading ? <Loader2 className="animate-spin" size={18} /> : "Reset Password"}
              </button>
            </form>
          </>
        )}

        {step === 3 && (
          <div style={{ textAlign: "center", padding: "2rem 0" }}>
            <div className={styles.iconHeader}>
              <Key size={48} style={{ color: "#10b981" }} />
            </div>
            <h1 className={styles.title}>Password Reset!</h1>
            <p className={styles.subtitle}>Your password has been updated successfully.</p>
            <Link href="/login" className="btn btn-primary" style={{ width: "100%", marginTop: "1rem" }}>
              Sign In Now
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
