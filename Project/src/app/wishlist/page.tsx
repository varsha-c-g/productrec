"use client";

import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";
import Link from "next/link";
import { Trash2, ShoppingCart, Heart, ArrowRight } from "lucide-react";
import { Product } from "@prisma/client";
import styles from "./wishlist.module.css";
import { useEffect, useState } from "react";

export default function WishlistPage() {
  const [mounted, setMounted] = useState(false);
  const { items, removeItem } = useWishlistStore();
  const addItemToCart = useCartStore((state) => state.addItem);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="container" style={{ padding: "4rem 0" }}>Loading wishlist...</div>;

  return (
    <div className="container" style={{ padding: "4rem 0" }}>
      <h1 className="section-title" style={{ textAlign: "left", marginBottom: "2rem" }}>
        My Wishlist
      </h1>

      {items.length === 0 ? (
        <div className={styles.emptyWishlist}>
          <Heart size={64} className={styles.emptyIcon} />
          <h2>Your wishlist is empty</h2>
          <p>Save products you love for later. They will appear here!</p>
          <Link href="/catalog" className="btn btn-primary" style={{ marginTop: "1.5rem" }}>
            Explore Products
          </Link>
        </div>
      ) : (
        <div className={styles.wishlistGrid}>
          {items.map((product: Product) => (
            <div key={product.id} className={`${styles.productCard} card`}>
              <div className={styles.imageContainer}>
                <img 
                  src={product.image || "https://via.placeholder.com/300"} 
                  alt={product.name} 
                  className={styles.productImage}
                />
                <button 
                  className={styles.removeBtn} 
                  onClick={() => removeItem(product.id)}
                  aria-label="Remove from wishlist"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              <div className={styles.productInfo}>
                <span className={styles.brand}>{product.brand}</span>
                <h3 className={styles.productTitle}>
                  <Link href={`/product/${product.id}`}>{product.name}</Link>
                </h3>
                <span className={styles.price}>${product.price.toFixed(2)}</span>
                
                <div className={styles.actions}>
                  <button 
                    className="btn btn-primary" 
                    style={{ flex: 1, gap: "0.5rem" }}
                    onClick={() => addItemToCart(product)}
                  >
                    <ShoppingCart size={18} /> Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
