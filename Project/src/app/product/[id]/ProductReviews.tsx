"use client";

import { useState, useEffect } from "react";
import { Star, MessageSquare, ShieldCheck, AlertTriangle, Loader2, User } from "lucide-react";
import { useSession } from "next-auth/react";
import styles from "./product.module.css";
import { motion, AnimatePresence } from "framer-motion";

export default function ProductReviews({ productId }: { productId: string }) {
  const { data: session } = useSession();
  const [reviews, setReviews] = useState<any[]>([]);
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const fetchReviews = async () => {
    try {
      const res = await fetch(`/api/reviews?productId=${productId}`);
      const data = await res.json();
      if (res.ok) {
        setReviews(data.reviews);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, comment }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(true);
        setMsg(data.isFake ? data.message : "Review posted successfully!");
        setComment("");
        setRating(5);
        fetchReviews();
        setTimeout(() => {
          setSuccess(false);
          setMsg("");
        }, 6000);
      } else {
        setError(data.error || "Something went wrong");
      }
    } catch (err) {
      setError("Failed to post review");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.reviewsSection}>
      <div className={styles.reviewsHeader}>
        <div className={styles.headerTitle}>
          <MessageSquare size={24} className={styles.headerIcon} />
          <h2>Customer Reviews</h2>
        </div>
        <p className={styles.reviewSummary}>
          {reviews.length} reviews for this product
        </p>
      </div>

      <div className={styles.reviewsGrid}>
        {/* Review Form */}
        <div className={styles.reviewFormCard}>
          <h3>Write a Review</h3>
          {!session ? (
            <div className={styles.loginPrompt}>
              <p>Please log in to share your experience with this product.</p>
              <a href="/login" className="btn btn-primary btn-sm">Log In</a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.reviewForm}>
              <div className={styles.starInputGroup}>
                <label>Your Rating</label>
                <div className={styles.starPicker}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={star <= (hover || rating) ? styles.starActive : styles.starInactive}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHover(star)}
                      onMouseLeave={() => setHover(0)}
                    >
                      <Star size={24} fill={star <= (hover || rating) ? "currentColor" : "none"} />
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="comment">Your Comment</label>
                <textarea
                  id="comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="What did you think of this product? Mention quality, delivery, etc."
                  required
                />
              </div>

              <AnimatePresence>
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }} 
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={styles.errorMessage}
                  >
                    <AlertTriangle size={16} /> {error}
                  </motion.div>
                )}
                {success && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }} 
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={msg.includes("suspicious") ? styles.errorMessage : styles.successMessage}
                  >
                    <ShieldCheck size={16} /> {msg}
                  </motion.div>
                )}
              </AnimatePresence>

              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={loading}
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : "Post Review"}
              </button>
            </form>
          )}
        </div>

        {/* Reviews List */}
        <div className={styles.reviewsList}>
          {fetching ? (
            <div className={styles.reviewsLoading}>
              <Loader2 size={32} className="animate-spin" />
              <p>Loading reviews...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className={styles.emptyReviews}>
              <MessageSquare size={48} />
              <p>No reviews yet. Be the first to review this product!</p>
            </div>
          ) : (
            reviews.map((review) => (
              <motion.div 
                key={review.id} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={styles.reviewCard}
              >
                <div className={styles.reviewAuthor}>
                  <div className={styles.authorAvatar}>
                    {review.user.image ? (
                      <img src={review.user.image} alt={review.user.name} />
                    ) : (
                      <User size={20} />
                    )}
                  </div>
                  <div className={styles.authorInfo}>
                    <strong>{review.user.name}</strong>
                    <span>{new Date(review.createdAt).toLocaleDateString()}</span>
                  </div>
                  {review.isFake && (
                    <div className={styles.fakeBadge}>
                      <AlertTriangle size={14} /> Suspicious Account
                    </div>
                  )}
                  {review.trustScore > 0.8 && !review.isFake && (
                    <div className={styles.verifiedBadge}>
                      <ShieldCheck size={14} /> Verified Buyer
                    </div>
                  )}
                </div>
                <div className={styles.reviewRating}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star 
                      key={star} 
                      size={14} 
                      fill={star <= review.rating ? "#fbbf24" : "none"}
                      className={star <= review.rating ? styles.starFilled : styles.starEmpty}
                    />
                  ))}
                </div>
                <p className={styles.reviewComment}>{review.comment}</p>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
