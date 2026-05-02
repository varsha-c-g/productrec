"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Brain } from "lucide-react";
import AddToCartButton from "./AddToCartButton";
import styles from "./catalog.module.css";

export default function ProductCard({ product }: { product: any }) {
  const [imgSrc, setImgSrc] = useState(product.image || "/images/placeholder.png");

  const handleError = () => {
    setImgSrc("/images/placeholder.png");
  };

  return (
    <div className={`${styles.productCard} card`}>
      <div className={styles.imageContainer}>
        <img 
          src={imgSrc} 
          alt={product.name} 
          className={styles.productImage}
          onError={handleError}
        />
        {product.inventory < 20 && (
          <span className={styles.badge}>Low Stock</span>
        )}
      </div>
      <div className={styles.productInfo}>
        <div className={styles.productMeta}>
          <span className={styles.brand}>{product.brand}</span>
          <div className={styles.aiBadge}>
            <Brain size={12} />
            {/* Stable match based on ID string to avoid hydration error */}
            {((product.id.charCodeAt(0) + product.id.charCodeAt(1)) % 15 + 85)}% Match
          </div>
        </div>
        <div className={styles.priceRow}>
          <span className={styles.price}>${product.price.toLocaleString()}</span>
        </div>
        <h3 className={styles.productTitle}>
          <Link href={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <p className={styles.productDesc}>
          {product.description.substring(0, 60)}...
        </p>
        <div className={styles.productActions}>
          <Link href={`/product/${product.id}`} className="btn btn-outline" style={{ flex: 1, padding: "0.5rem", textAlign: "center", fontSize: "0.9rem" }}>
            View Details
          </Link>
          <AddToCartButton product={product} />
        </div>
      </div>
    </div>
  );
}
