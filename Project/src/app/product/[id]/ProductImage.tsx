"use client";

import { useState } from "react";
import styles from "./product.module.css";

export default function ProductImage({ src, alt }: { src: string | null; alt: string }) {
  const [imgSrc, setImgSrc] = useState(src || "/images/placeholder.png");
  const [loading, setLoading] = useState(true);

  const handleError = () => {
    setImgSrc("/images/placeholder.png");
    setLoading(false);
  };

  const handleLoad = () => {
    setLoading(false);
  };

  return (
    <div className={styles.imageInner}>
      <img 
        src={imgSrc} 
        alt={alt} 
        className={`${styles.mainImage} ${loading ? styles.loading : styles.loaded}`}
        onError={handleError}
        onLoad={handleLoad}
      />
    </div>
  );
}
