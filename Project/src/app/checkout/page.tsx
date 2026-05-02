"use client";

import { useCartStore, CartItem } from "@/store/cartStore";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, CreditCard, MapPin, Truck, Loader2 } from "lucide-react";
import Link from "next/link";
import { createOrder } from "@/actions/order";
import styles from "./checkout.module.css";
import PaymentGateway from "@/components/PaymentGateway";

export default function CheckoutPage() {
  const [mounted, setMounted] = useState(false);
  const { items, getTotal, clearCart } = useCartStore();
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="container" style={{ padding: "4rem 0" }}>Syncing checkout...</div>;

  const total = getTotal();
  const shipping = total > 5000 ? 0 : 499; // Free over ₹5000
  const tax = total * 0.18; // 18% GST
  const finalTotal = total + shipping + tax;

  const handlePlaceOrder = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    if (paymentMethod === 'card' && !showPaymentModal) {
      setShowPaymentModal(true);
      return;
    }

    setIsProcessing(true);
    
    try {
      const orderItems = items.map((i: CartItem) => ({
        productId: i.product.id,
        quantity: i.quantity,
        price: i.product.price
      }));
      
      await createOrder(orderItems, finalTotal);
      setStep(3); // Success step
      clearCart();
    } catch (error) {
      console.error("Failed to place order:", error);
    } finally {
      setIsProcessing(false);
      setShowPaymentModal(false);
    }
  };

  if (items.length === 0 && step !== 3) {
    return (
      <div className="container" style={{ padding: "6rem 2rem", textAlign: "center" }}>
        <h2>Your cart is empty</h2>
        <p style={{ color: "var(--text-muted)", margin: "1rem 0 2rem" }}>
          You need items in your cart to proceed to checkout.
        </p>
        <Link href="/catalog" className="btn btn-primary">
          Back to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "4rem 0" }}>
      <div className={styles.checkoutLayout}>
        
        {step === 3 ? (
          <div className={styles.successMessage}>
            <CheckCircle size={80} className={styles.successIcon} />
            <h1>Order Placed Successfully!</h1>
            <p>Thank you for shopping at ElectroStore. Your order has been received and is currently being processed.</p>
            <div className={styles.orderNumber}>
              Order ID: #IND-{Math.floor(Math.random() * 1000000)}
            </div>
            <Link href="/dashboard" className="btn btn-primary" style={{ marginTop: "2rem" }}>
              View My Orders
            </Link>
          </div>
        ) : (
          <>
            <div className={styles.checkoutForm}>
              <div className={styles.stepsIndicator}>
                <div className={`${styles.step} ${step >= 1 ? styles.activeStep : ""}`}>
                  <div className={styles.stepNum}>1</div>
                  <span>Shipping</span>
                </div>
                <div className={styles.stepLine}></div>
                <div className={`${styles.step} ${step >= 2 ? styles.activeStep : ""}`}>
                  <div className={styles.stepNum}>2</div>
                  <span>Payment</span>
                </div>
              </div>

              {step === 1 && (
                <form className={`${styles.formCard} card`} onSubmit={(e) => { e.preventDefault(); setStep(2); }}>
                  <div className={styles.formHeader}>
                    <MapPin size={24} className={styles.headerIcon} />
                    <h2>Shipping Address</h2>
                  </div>
                  
                  <div className={styles.formGrid}>
                    <div className={styles.inputGroup} style={{ gridColumn: "1 / -1" }}>
                      <label>Full Name</label>
                      <input type="text" className="input" required placeholder="Varsha G" />
                    </div>
                    <div className={styles.inputGroup} style={{ gridColumn: "1 / -1" }}>
                      <label>Address Line 1</label>
                      <input type="text" className="input" required placeholder="Flat No 402, Sunshine Apts" />
                    </div>
                    <div className={styles.inputGroup}>
                      <label>City</label>
                      <input type="text" className="input" required placeholder="Bangalore" />
                    </div>
                    <div className={styles.inputGroup}>
                      <label>Zip Code</label>
                      <input type="text" className="input" required placeholder="560001" />
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "2rem" }}>
                    Continue to Payment
                  </button>
                </form>
              )}

              {step === 2 && (
                <form className={`${styles.formCard} card`} onSubmit={handlePlaceOrder}>
                  <div className={styles.formHeader}>
                    <CreditCard size={24} className={styles.headerIcon} />
                    <h2>Payment Details</h2>
                  </div>
                  
                  <div className={styles.paymentMethods}>
                    <div 
                      className={`${styles.paymentMethod} ${paymentMethod === 'card' ? styles.activeMethod : ""}`}
                      onClick={() => setPaymentMethod('card')}
                    >
                      <input type="radio" checked={paymentMethod === 'card'} readOnly />
                      <span>Credit/Debit Card</span>
                    </div>
                    <div 
                      className={`${styles.paymentMethod} ${paymentMethod === 'cod' ? styles.activeMethod : ""}`}
                      onClick={() => setPaymentMethod('cod')}
                    >
                      <input type="radio" checked={paymentMethod === 'cod'} readOnly />
                      <span>Cash on Delivery (COD)</span>
                    </div>
                  </div>

                  {paymentMethod === 'card' ? (
                    <div className={styles.formGrid}>
                      <div className={styles.inputGroup} style={{ gridColumn: "1 / -1" }}>
                        <label>Card Number</label>
                        <input type="text" className="input" required placeholder="0000 0000 0000 0000" />
                      </div>
                      <div className={styles.inputGroup}>
                        <label>Expiry Date</label>
                        <input type="text" className="input" required placeholder="MM/YY" />
                      </div>
                      <div className={styles.inputGroup}>
                        <label>CVC</label>
                        <input type="text" className="input" required placeholder="123" />
                      </div>
                    </div>
                  ) : (
                    <div className={styles.codMessage}>
                      <div className={styles.codIconWrapper}>
                         <Truck size={32} />
                      </div>
                      <p>You will pay <strong>₹{finalTotal.toLocaleString()}</strong> in cash when your order is delivered to your doorstep.</p>
                    </div>
                  )}

                  <div style={{ display: "flex", gap: "1rem", marginTop: "2rem" }}>
                    <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setStep(1)} disabled={isProcessing}>
                      Back
                    </button>
                    <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={isProcessing}>
                      {isProcessing ? "Processing..." : `Place Order (₹${finalTotal.toLocaleString()})`}
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className={styles.orderSummary}>
              <div className={`${styles.summaryCard} card`}>
                <h3 className={styles.summaryTitle}>Order Summary</h3>
                
                <div className={styles.summaryItems}>
                  {items.map((item: CartItem) => (
                    <div key={item.product.id} className={styles.summaryItemRow}>
                      <div className={styles.itemInfo}>
                        <span className={styles.itemName}>{item.product.name}</span>
                        <span className={styles.itemQty}>x{item.quantity}</span>
                      </div>
                      <span className={styles.itemPrice}>₹{(item.product.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                <div className={styles.summaryTotals}>
                  <div className={styles.summaryRow}>
                    <span>Subtotal</span>
                    <span>₹{total.toLocaleString()}</span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span>Shipping</span>
                    <span>{shipping === 0 ? "Free" : `₹${shipping.toLocaleString()}`}</span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span>GST (18%)</span>
                    <span>₹{tax.toLocaleString()}</span>
                  </div>
                  <div className={styles.summaryDivider}></div>
                  <div className={`${styles.summaryRow} ${styles.summaryTotalFinal}`}>
                    <span>Total</span>
                    <span>₹{finalTotal.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {showPaymentModal && (
        <PaymentGateway 
          amount={finalTotal} 
          onSuccess={() => handlePlaceOrder()} 
          onCancel={() => setShowPaymentModal(false)} 
        />
      )}
    </div>
  );
}
