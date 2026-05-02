"use client";

import { useState } from "react";
import { useCartStore } from "@/store/cartStore";
import { Product } from "@prisma/client";
import { ShoppingCart, Check } from "lucide-react";

export default function AddToCartButton({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <button 
      className={`btn ${added ? "btn-accent" : "btn-primary"}`}
      style={{ 
        padding: "0.5rem 1rem", 
        backgroundColor: added ? "var(--accent)" : "var(--primary)",
        transition: "all 0.3s ease"
      }} 
      aria-label="Add to cart"
      onClick={handleAdd}
      disabled={product.inventory === 0}
    >
      {added ? <Check size={18} /> : <ShoppingCart size={18} />}
    </button>
  );
}
