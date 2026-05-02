"use client";

import { useCartStore, CartItem } from "@/store/cartStore";
import Link from "next/link";
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import styles from "./cart.module.css";
import { useEffect, useState } from "react";

export default function CartPage() {
  const [mounted, setMounted] = useState(false);
  const { items, removeItem, updateQuantity, getTotal, clearCart } = useCartStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="container" style={{ padding: "4rem 0" }}>Syncing cart...</div>;

  const total = getTotal();
  const shipping = total > 500 ? 0 : 15;
  const tax = total * 0.08;
  const finalTotal = total + shipping + tax;

  return (
    <div className="container" style={{ padding: "4rem 0" }}>
      <h1 className="section-title" style={{ textAlign: "left", marginBottom: "2rem" }}>
        Your Shopping Cart
      </h1>

      {items.length === 0 ? (
        <div className={styles.emptyCart}>
          <ShoppingBag size={64} className={styles.emptyIcon} />
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added any products to your cart yet.</p>
          <Link href="/catalog" className="btn btn-primary" style={{ marginTop: "1.5rem" }}>
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className={styles.cartLayout}>
          <div className={styles.cartItems}>
            <div className={styles.tableHeader}>
              <div className={styles.colProduct}>Product</div>
              <div className={styles.colPrice}>Price</div>
              <div className={styles.colQuantity}>Quantity</div>
              <div className={styles.colTotal}>Total</div>
              <div className={styles.colAction}></div>
            </div>

            <div className={styles.itemsList}>
              {items.map((item: CartItem) => (
                <div key={item.product.id} className={styles.cartRow}>
                  <div className={styles.colProduct}>
                    <img 
                      src={item.product.image || "/images/placeholder.png"} 
                      alt={item.product.name} 
                      className={styles.productImage}
                    />
                    <div className={styles.productDetails}>
                      <span className={styles.brand}>{item.product.brand}</span>
                      <Link href={`/product/${item.product.id}`} className={styles.productName}>
                        {item.product.name}
                      </Link>
                    </div>
                  </div>
                  <div className={styles.colPrice}>
                    ${item.product.price.toLocaleString()}
                  </div>
                  <div className={styles.colQuantity}>
                    <div className={styles.quantitySelector}>
                      <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)}>+</button>
                    </div>
                  </div>
                  <div className={styles.colTotal}>
                    ${(item.product.price * item.quantity).toLocaleString()}
                  </div>
                  <div className={styles.colAction}>
                    <button 
                      className={styles.removeBtn} 
                      onClick={() => removeItem(item.product.id)}
                      aria-label="Remove item"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.cartActions}>
              <button className="btn btn-outline" onClick={clearCart}>
                Clear Cart
              </button>
              <Link href="/catalog" className="btn btn-outline">
                Continue Shopping
              </Link>
            </div>
          </div>

          <div className={styles.cartSummary}>
            <div className={`${styles.summaryCard} card`}>
              <h3>Order Summary</h3>
              <div className={styles.summaryRow}>
                <span>Subtotal</span>
                <span>${total.toLocaleString()}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Shipping</span>
                <span>{shipping === 0 ? "Free" : `$${shipping.toLocaleString()}`}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Tax (8%)</span>
                <span>${tax.toLocaleString()}</span>
              </div>
              <div className={styles.summaryDivider}></div>
              <div className={`${styles.summaryRow} ${styles.summaryTotal}`}>
                <span>Total</span>
                <span>
                  ${finalTotal.toLocaleString()}
                </span>
              </div>

              <Link href="/checkout" className={`btn btn-primary ${styles.checkoutBtn}`}>
                Proceed to Checkout <ArrowRight size={18} style={{ marginLeft: "0.5rem" }} />
              </Link>

              <div className={styles.secureCheckout}>
                Secure Payments Enabled
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
