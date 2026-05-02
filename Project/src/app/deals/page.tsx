import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Tag, Zap, Clock } from "lucide-react";
import { Product } from "@prisma/client";
import styles from "./deals.module.css";

import DealCard from "./DealCard";

export default async function DealsPage() {
  // Fetch products that will be shown as "Deals"
  const products = await prisma.product.findMany({
    take: 6,
    orderBy: { price: "desc" },
  });

  return (
    <div className="container" style={{ padding: "4rem 0" }}>
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <Tag size={32} className={styles.icon} />
          <h1 className="section-title" style={{ textAlign: "left", marginBottom: "0.5rem" }}>
            Neural Flash Deals
          </h1>
        </div>
        <p className={styles.subtitle}>
          Exclusive limited-time offers synchronized with your tech profile.
        </p>
      </div>

      <div className={styles.timerCard}>
        <Clock size={20} />
        <span>Next neural drop in: <strong>04h 32m 15s</strong></span>
      </div>

      <div className={styles.dealsGrid}>
        {products.map((product: Product) => {
          // Deterministic discount based on ID to keep it stable
          const discount = (product.id.charCodeAt(0) % 15) + 15;
          const originalPrice = product.price / (1 - discount / 100);
          
          return (
            <DealCard 
              key={product.id} 
              product={product} 
              discount={discount} 
              originalPrice={originalPrice} 
            />
          );
        })}
      </div>
    </div>
  );
}
