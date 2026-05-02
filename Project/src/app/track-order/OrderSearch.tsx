"use client";

import { useState } from "react";
import { Search, Loader2, ArrowRight } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import styles from "./track.module.css";
import TrackingModal from "@/components/TrackingModal";

export default function OrderSearch() {
  const [orderId, setOrderId] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId) return;
    
    setIsSearching(true);
    // Simulate lookup
    setTimeout(() => {
      setIsSearching(false);
      setShowResult(true);
    }, 1000);
  };

  return (
    <div className={styles.searchWrapper}>
      <form onSubmit={handleSearch} className={styles.searchForm}>
        <div className={styles.inputBox}>
          <Search className={styles.searchIcon} />
          <input 
            type="text" 
            placeholder="Enter Order ID (e.g. #IND-123456)" 
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            className={styles.idInput}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={isSearching} style={{ minWidth: "120px" }}>
          {isSearching ? <Loader2 className="animate-spin" size={18} /> : "Track Now"}
        </button>
      </form>

      <AnimatePresence>
        {showResult && (
          <TrackingModal 
            orderId={orderId} 
            status="SHIPPED" 
            onClose={() => setShowResult(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
