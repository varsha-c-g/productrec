"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Product } from "@prisma/client";
import { useCartStore } from "@/store/cartStore";
import { ShoppingCart, Heart } from "lucide-react";
import { useWishlistStore } from "@/store/wishlistStore";
import styles from "./product.module.css";

export default function AddToCartForm({ product }: { product: Product }) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
  const { toggleItem, isInWishlist } = useWishlistStore();

  const handleDecrease = () => setQuantity((prev) => Math.max(1, prev - 1));
  const handleIncrease = () => setQuantity((prev) => Math.min(product.inventory, prev + 1));

  const handleAddToCart = async () => {
    addItem(product, quantity);
    setAdded(true);
    
    // Log activity
    fetch("/api/activity", {
      method: "POST",
      body: JSON.stringify({ type: "ADD_TO_CART", productId: product.id, metadata: { quantity } })
    });

    setTimeout(() => setAdded(false), 2000);
  };

  const handleToggleWishlist = () => {
    const wasFavorite = isInWishlist(product.id);
    toggleItem(product);
    
    // Log activity
    fetch("/api/activity", {
      method: "POST",
      body: JSON.stringify({ 
        type: wasFavorite ? "REMOVE_WISHLIST" : "ADD_WISHLIST", 
        productId: product.id 
      })
    });
  };

  const handleBuyNow = async () => {
    addItem(product, quantity);
    
    // Log activity
    fetch("/api/activity", {
      method: "POST",
      body: JSON.stringify({ type: "BUY_NOW_CLICK", productId: product.id, metadata: { quantity } })
    });

    router.push("/checkout");
  };

  const isFavorite = isInWishlist(product.id);

  return (
    <div className={styles.actions}>
      <div className={styles.quantitySelector}>
        <button onClick={handleDecrease} aria-label="Decrease quantity" disabled={quantity <= 1}>-</button>
        <span>{quantity}</span>
        <button onClick={handleIncrease} aria-label="Increase quantity" disabled={quantity >= product.inventory}>+</button>
      </div>
      <button 
        className={`btn btn-primary ${styles.addToCartBtn}`} 
        onClick={handleAddToCart}
        disabled={product.inventory === 0 || added}
        style={{ 
          backgroundColor: added ? "var(--accent)" : "var(--primary)",
          borderColor: added ? "var(--accent)" : "var(--primary)"
        }}
      >
        {added ? "Added to Cart!" : <><ShoppingCart size={20} /> Add to Cart</>}
      </button>

      <button 
        className={`btn btn-secondary ${styles.buyNowBtn}`} 
        onClick={handleBuyNow}
        disabled={product.inventory === 0}
      >
        Buy Now
      </button>
      <button 
        className={`btn btn-outline ${styles.wishlistBtn}`} 
        onClick={handleToggleWishlist}
        aria-label={isFavorite ? "Remove from wishlist" : "Add to wishlist"}
      >
        <Heart size={20} fill={isFavorite ? "var(--primary)" : "none"} color={isFavorite ? "var(--primary)" : "currentColor"} />
      </button>
    </div>
  );
}
