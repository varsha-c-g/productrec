"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, ShoppingBag, ArrowRight } from "lucide-react";
import styles from "./product.module.css";

interface RelatedProduct {
  id: string;
  name: string;
  price: number;
  image: string;
  brand: string;
  reason: string;
}

export default function RelatedProducts({ productId }: { productId: string }) {
  const [related, setRelated] = useState<RelatedProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRelated() {
      try {
        const res = await fetch(`/api/products/${productId}/related`);
        const data = await res.json();
        if (data.related) setRelated(data.related);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchRelated();
  }, [productId]);

  if (loading) return <div className={styles.relatedLoading}>Analyzing neural companions...</div>;
  if (related.length === 0) return null;

  return (
    <section className={styles.relatedSection}>
      <div className={styles.relatedHeader}>
        <div className={styles.relatedTitleGroup}>
          <Sparkles className={styles.relatedIcon} />
          <h2>Frequently Bought Together</h2>
        </div>
        <p>Our AI recommends these companions to enhance your experience.</p>
      </div>

      <div className={styles.relatedGrid}>
        {related.map((item) => (
          <Link href={`/product/${item.id}`} key={item.id} className={`${styles.relatedCard} glass`}>
            <div className={styles.relatedImageWrapper}>
              <img src={item.image} alt={item.name} />
              <div className={styles.relatedBadge}>
                <ShoppingBag size={12} /> Add to setup
              </div>
            </div>
            <div className={styles.relatedContent}>
              <span className={styles.relatedReason}>{item.reason}</span>
              <h4 className={styles.relatedName}>{item.name}</h4>
              <div className={styles.relatedFooter}>
                <span className={styles.relatedPrice}>₹{item.price.toLocaleString()}</span>
                <ArrowRight size={16} className={styles.relatedArrow} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
