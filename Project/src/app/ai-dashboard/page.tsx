import React from "react";
import { Brain, History, Target, TrendingUp, Info } from "lucide-react";
import styles from "./ai.module.css";
import Link from "next/link";

interface RecommendationFactor {
  id: number;
  factor: string;
  weight: string;
  description: string;
  impact: string;
  icon: React.ReactNode;
}

export default function AIDashboard() {
  const recommendationLogic: RecommendationFactor[] = [
    {
      id: 1,
      factor: "Browsing History",
      weight: "45%",
      description: "Analysis of your last 5 viewed items in 'Laptops'.",
      impact: "High",
      icon: <History size={24} />
    },
    {
      id: 2,
      factor: "Brand Affinity",
      weight: "30%",
      description: "Based on your 3 previous purchases of Apple products.",
      impact: "Medium",
      icon: <Target size={24} />
    },
    {
      id: 3,
      factor: "Category Trending",
      weight: "15%",
      description: "Global increase in interest for 'Noise Cancelling Headphones'.",
      impact: "Low",
      icon: <TrendingUp size={24} />
    },
    {
      id: 4,
      factor: "Price Sensitivity",
      weight: "10%",
      description: "Preference detected for products in the $1000 - $2500 range.",
      impact: "Low",
      icon: <Brain size={24} />
    }
  ];

  return (
    <div className="container" style={{ padding: "4rem 0" }}>
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <Brain size={40} className={styles.mainIcon} />
          <h1 className="section-title" style={{ textAlign: "left", marginBottom: "0.5rem" }}>
            Explainable AI Transparency Dashboard
          </h1>
        </div>
        <p className={styles.subtitle}>
          We believe you should know exactly why we recommend specific products. 
          Our AI analyzes your patterns to find the best gear for your lifestyle.
        </p>
      </div>

      <div className={styles.grid}>
        <div className={styles.mainSection}>
          <div className={`${styles.overviewCard} card`}>
            <h2>Current Recommendation Profile</h2>
            <p>Your unique profile is updated in real-time based on your activity.</p>
            
            <div className={styles.logicList}>
              {recommendationLogic.map((item: RecommendationFactor) => (
                <div key={item.id} className={styles.logicItem}>
                  <div className={styles.logicIcon}>{item.icon}</div>
                  <div className={styles.logicContent}>
                    <div className={styles.logicHeader}>
                      <h3>{item.factor}</h3>
                      <span className={styles.weightBadge}>{item.weight} Weight</span>
                    </div>
                    <p>{item.description}</p>
                    <div className={styles.impactRow}>
                      <span>Impact: <strong className={styles[item.impact.toLowerCase()]}>{item.impact}</strong></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className={styles.sidebar}>
          <div className={`${styles.infoCard} card`}>
            <div className={styles.infoTitle}>
              <Info size={20} />
              <h3>How it works</h3>
            </div>
            <p>
              Our "Explainable AI" system uses a weighted multi-factor model. Unlike "black-box" systems, we expose the primary drivers behind each suggestion.
            </p>
            <ul className={styles.infoList}>
              <li>Privacy-first local analysis</li>
              <li>No third-party data sharing</li>
              <li>Transparent logic weighting</li>
            </ul>
            <button className="btn btn-outline" style={{ width: "100%", marginTop: "1rem" }}>
              Reset My AI Profile
            </button>
          </div>

          <div className={`${styles.ctaCard} glass`}>
            <h3>Ready to see it in action?</h3>
            <p>Browse our catalog and look for the ✨ AI Insight badge on product pages.</p>
            <Link href="/catalog" className="btn btn-primary" style={{ width: "100%", marginTop: "1rem" }}>
              Shop Now
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
