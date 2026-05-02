"use client";

import { motion } from "framer-motion";
import styles from "./BackgroundBlobs.module.css";

export default function BackgroundBlobs() {
  return (
    <div className={styles.container}>
      <motion.div 
        className={`${styles.blob} ${styles.blob1}`}
        animate={{
          x: [0, 100, -50, 0],
          y: [0, -100, 50, 0],
          scale: [1, 1.2, 0.8, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear"
        }}
      />
      <motion.div 
        className={`${styles.blob} ${styles.blob2}`}
        animate={{
          x: [0, -150, 100, 0],
          y: [0, 120, -80, 0],
          scale: [1, 1.3, 0.9, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "linear"
        }}
      />
      <motion.div 
        className={`${styles.blob} ${styles.blob3}`}
        animate={{
          x: [0, 80, -120, 0],
          y: [0, 150, 50, 0],
          scale: [1, 1.1, 1.2, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "linear"
        }}
      />
    </div>
  );
}
