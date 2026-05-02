"use client";

import { useEffect, useState } from "react";
import { Sparkles, Brain, Loader2 } from "lucide-react";
import ProductCard from "@/app/catalog/ProductCard";
import styles from "./recommendations.module.css";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function RecommendationsPage() {
  const { data: session, status } = useSession();
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      setLoading(false);
      return;
    }

    if (status === "authenticated") {
      fetchRecommendations();
    }
  }, [status]);

  const fetchRecommendations = async () => {
    try {
      const res = await fetch("/api/recommendations");
      if (res.ok) {
        const data = await res.json();
        setRecommendations(data.recommendations || []);
      } else {
        setError("Failed to load recommendations.");
      }
    } catch (err) {
      setError("An error occurred while fetching recommendations.");
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className={styles.recommendationsPage}>
        <div className={styles.loadingContainer}>
          <Loader2 size={48} className={styles.pulse} />
          <h2>Analyzing Your Preferences...</h2>
          <p>Our Neural Engine is finding the best products for you.</p>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className={styles.recommendationsPage}>
        <div className={styles.header}>
          <div className="container">
            <div className={styles.titleGroup}>
              <Sparkles size={32} className={styles.mainIcon} />
              <h1 className="section-title">Personalized Recommendations</h1>
            </div>
            <p className={styles.subtitle}>
              Sign in to let our Neural Engine analyze your preferences and suggest the perfect gear.
            </p>
            <div style={{ marginTop: "2rem" }}>
              <Link href="/login" className="btn btn-primary">Sign In to Continue</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.recommendationsPage}>
      <div className={styles.header}>
        <div className="container">
          <div className={styles.titleGroup}>
            <Sparkles size={32} className={styles.mainIcon} />
            <h1 className="section-title" style={{ marginBottom: "0" }}>
              Neural Recommendations
            </h1>
          </div>
          <p className={styles.subtitle}>
            Curated specifically for {session?.user?.name || "you"} based on your search history and purchases.
          </p>
        </div>
      </div>

      <div className="container">
        {error ? (
          <div className={styles.noResults}>{error}</div>
        ) : recommendations.length === 0 ? (
          <div className={styles.noResults}>
            <h3>No specific recommendations yet.</h3>
            <p style={{ marginTop: "1rem" }}>Start browsing and searching to train your AI profile!</p>
            <Link href="/catalog" className="btn btn-outline" style={{ marginTop: "1rem" }}>Browse Catalog</Link>
          </div>
        ) : (
          <div className={styles.productGrid}>
            {recommendations.map((item) => (
              <div key={item.id} style={{ display: "flex", flexDirection: "column" }}>
                <ProductCard product={{...item, brand: item.brand || item.category, inventory: 50, description: item.name}} />
                <div className={styles.reasonBadge}>
                  <Brain size={16} style={{ flexShrink: 0, marginTop: "2px" }} />
                  <span>{item.reason}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
