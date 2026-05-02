"use client";

import { motion } from "framer-motion";
import styles from "./admin.module.css";

export default function AdminWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.main 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={styles.mainContent}
    >
      <div style={{ position: "relative", zIndex: 1 }}>
        {children}
      </div>
    </motion.main>
  );
}
