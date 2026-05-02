"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Brain, Monitor, Smartphone, Headphones, Cpu } from "lucide-react";
import styles from "./page.module.css";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

export default function HomeClient({ recommendedProducts }: { recommendedProducts: any[] }) {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={`container ${styles.heroContainer}`}>
          <motion.div 
            className={styles.heroContent}
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className={styles.title}>
              Next-Gen Tech, <br />
              <span className="text-gradient">AI Recommended.</span>
            </h1>
            <p className={styles.subtitle}>
              Discover the latest laptops, smartphones, and gadgets tailored perfectly to your needs with our Explainable AI engine.
            </p>
            <div className={styles.heroBtns}>
              <Link href="/catalog" className="btn btn-primary">
                Shop Now <ArrowRight size={18} className={styles.btnIcon} />
              </Link>
              <Link href="/deals" className="btn btn-outline">
                View Deals
              </Link>
            </div>
          </motion.div>
          <motion.div 
            className={styles.heroVisual}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            <div className={styles.glowCircle}></div>
            <motion.div 
              className={`${styles.glassCard} glass`}
              whileHover={{ y: -10, rotate: 1 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className={styles.aiBadge}>AI Match: 98%</div>
              <img src="https://article.images.consumerreports.org/image/upload/t_article_tout/v1776886920/prod/content/dam/CRO-images-2026/Electronics/CR-Electronics-InlineHero-Snartphones-0426" alt="Tech setup" className={styles.heroImage} />
              <div className={styles.explainableBox}>
                <strong>Why this?</strong> Because you frequently search for high-performance creative setups.
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className={styles.aiRecommendations}>
        <div className="container">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={styles.aiRecContent}
          >
            <div className={styles.aiRecHeader}>
              <Brain className={styles.brainIcon} size={32} />
              <h2 className="section-title" style={{ textAlign: "left", marginBottom: 0 }}>
                AI Recommendations <span className="text-muted" style={{ fontSize: "1rem", fontWeight: "normal" }}>— Matches for your profile</span>
              </h2>
            </div>
            
            <div className={styles.recGrid}>
              {recommendedProducts.map((item) => (
                <div key={item.id} className={`${styles.recCard} glass`}>
                  <div className={styles.recBadge}>98% Match</div>
                  <img src={item.image || "/placeholder.png"} alt={item.name} style={{ height: "180px", objectFit: "cover", borderRadius: "12px" }} />
                  <div className={styles.recInfo}>
                    <h4>{item.name}</h4>
                    <div className={styles.recMeta}>
                      <span>{item.category?.name || "Tech"}</span>
                      <strong>${item.price.toFixed(2)}</strong>
                    </div>
                    <Link href={`/catalog?q=${encodeURIComponent(item.name)}`} className={styles.recLink}>
                      View Analysis <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className={styles.categories}>
        <div className="container">
          <motion.h2 
            className="section-title"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Shop by Category
          </motion.h2>
          <motion.div 
            className={styles.categoryGrid}
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {[
              { name: "Laptops", href: "laptops", icon: <Monitor size={32} /> },
              { name: "Smartphones", href: "smartphones", icon: <Smartphone size={32} /> },
              { name: "Audio", href: "audio", icon: <Headphones size={32} /> },
              { name: "Components", href: "components", icon: <Cpu size={32} /> },
            ].map((cat) => (
              <motion.div key={cat.name} variants={itemVariants}>
                <Link href={`/catalog?category=${cat.href}`} className={`${styles.catCard} card`}>
                  <div className={styles.iconWrapper}>{cat.icon}</div>
                  <h3>{cat.name}</h3>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
