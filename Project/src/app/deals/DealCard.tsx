"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./deals.module.css";

export default function DealCard({ product, discount, originalPrice }: { product: any, discount: number, originalPrice: number }) {
  const [imgSrc, setImgSrc] = useState(product.image || "/images/placeholder.png");

  const handleError = () => {
    setImgSrc("/images/placeholder.png");
  };

  return (
    <div className={`${styles.dealCard} card`}>
      <div className={styles.discountBadge}>-{discount}%</div>
      <div className={styles.imageWrapper}>
        <img 
          src={imgSrc} 
          alt={product.name} 
          onError={handleError}
          className={styles.dealImage}
        />
      </div>
      <div className={styles.content}>
        <span className={styles.brand}>{product.brand}</span>
        <h3 className={styles.name}>
          <Link href={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <div className={styles.priceRow}>
          <span className={styles.newPrice}>₹{product.price.toLocaleString()}</span>
          <span className={styles.oldPrice}>₹{originalPrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
        </div>
        <Link href={`/product/${product.id}`} className="btn btn-primary" style={{ width: "100%", marginTop: "1rem" }}>
          Claim Neural Deal
        </Link>
      </div>
    </div>
  );
}
