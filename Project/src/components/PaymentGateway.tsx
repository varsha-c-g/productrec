"use client";

import { useState, useEffect } from "react";
import { ShieldCheck, Loader2, Smartphone, CheckCircle2, Lock, ArrowRight, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./PaymentGateway.module.css";

interface PaymentGatewayProps {
  amount: number;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function PaymentGateway({ amount, onSuccess, onCancel }: PaymentGatewayProps) {
  const [step, setStep] = useState<"PROCESSING" | "VERIFICATION" | "SUCCESS">("PROCESSING");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Simulate initial network connection to bank
    const timer = setTimeout(() => {
      setStep("VERIFICATION");
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  const handleVerify = () => {
    setLoading(true);
    // Simulate bank verification delay
    setTimeout(() => {
      if (otp === "1234" || otp === "4321") {
        setStep("SUCCESS");
        setTimeout(() => {
          onSuccess();
        }, 2000);
      } else {
        alert("Invalid Demo OTP. Use 1234.");
        setLoading(false);
      }
    }, 2000);
  };

  return (
    <div className={styles.overlay}>
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={styles.modal}
      >
        <div className={styles.header}>
          <div className={styles.bankInfo}>
            <div className={styles.bankLogo}>ES</div>
            <div>
              <h3>ElectroPay Secure</h3>
              <span>Merchant: ElectroStore India</span>
            </div>
          </div>
          <button onClick={onCancel} className={styles.closeBtn}><X size={20} /></button>
        </div>

        <div className={styles.amountBanner}>
          <span className={styles.label}>Transaction Amount</span>
          <span className={styles.value}>₹{amount.toLocaleString()}</span>
        </div>

        <div className={styles.body}>
          <AnimatePresence mode="wait">
            {step === "PROCESSING" && (
              <motion.div 
                key="processing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={styles.stepContent}
              >
                <div className={styles.loaderWrapper}>
                  <div className={styles.neuralRing}></div>
                  <Loader2 size={40} className={styles.spinner} />
                </div>
                <h4>Connecting to Secure Bank Server...</h4>
                <p>Please do not refresh or close this window.</p>
                <div className={styles.securityBadge}>
                  <Lock size={12} /> 256-bit SSL Encrypted
                </div>
              </motion.div>
            )}

            {step === "VERIFICATION" && (
              <motion.div 
                key="verification"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                className={styles.stepContent}
              >
                <div className={styles.iconBox}>
                  <Smartphone size={32} className={styles.phoneIcon} />
                </div>
                <h4>Verify Transaction</h4>
                <p>A demo OTP has been sent to your registered mobile number ending in **42.</p>
                
                <div className={styles.otpGroup}>
                  <input 
                    type="password" 
                    placeholder="Enter Demo OTP (1234)" 
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={4}
                    className={styles.otpInput}
                  />
                  <button 
                    onClick={handleVerify} 
                    disabled={loading || otp.length < 4}
                    className={styles.verifyBtn}
                  >
                    {loading ? <Loader2 className={styles.spin} /> : <>Verify & Pay <ArrowRight size={18} /></>}
                  </button>
                </div>
                
                <span className={styles.resend}>Resend OTP in 24s</span>
              </motion.div>
            )}

            {step === "SUCCESS" && (
              <motion.div 
                key="success"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={styles.stepContent}
              >
                <div className={styles.successRing}>
                  <CheckCircle2 size={64} className={styles.checkIcon} />
                </div>
                <h4>Payment Successful!</h4>
                <p>Auth Code: {Math.random().toString(36).substring(7).toUpperCase()}</p>
                <div className={styles.processingOrder}>
                  Finalizing your order...
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className={styles.footer}>
          <ShieldCheck size={16} /> Verified by VISA | MasterCard SecureCode
        </div>
      </motion.div>
    </div>
  );
}
