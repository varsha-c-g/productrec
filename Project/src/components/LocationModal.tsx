"use client";

import { useState } from "react";
import { X, MapPin, Search, Navigation, Loader2 } from "lucide-react";
import styles from "./Navbar.module.css";

interface LocationModalProps {
  onClose: () => void;
  onSelect: (location: string) => void;
}

export default function LocationModal({ onClose, onSelect }: LocationModalProps) {
  const [address, setAddress] = useState("");
  const [isDetecting, setIsDetecting] = useState(false);

  const handleConfirm = () => {
    onSelect(address || "Selected Location");
    onClose();
  };

  const handleDetectLocation = () => {
    setIsDetecting(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setAddress(`Current Location (${position.coords.latitude.toFixed(2)}, ${position.coords.longitude.toFixed(2)})`);
          setIsDetecting(false);
        },
        (error) => {
          console.error("Geolocation error:", error);
          setAddress("New Delhi, India (Default)");
          setIsDetecting(false);
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
      setIsDetecting(false);
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={`${styles.locationModal} glass`} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <MapPin className="text-secondary" size={20} />
            <h2>Select Delivery Location</h2>
          </div>
          <button onClick={onClose} className={styles.closeBtn}><X size={20} /></button>
        </div>

        <div className={styles.modalBody}>
          <div className={styles.searchBox}>
            <Search size={18} className={styles.searchIcon} />
            <input 
              type="text" 
              placeholder="Enter your area or street name..." 
              className={styles.mapInput}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className={styles.mapContainer}>
            <iframe
              width="100%"
              height="250"
              style={{ border: 0, borderRadius: "12px" }}
              loading="lazy"
              allowFullScreen
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14932252.753303!2d72.784462!3d23.953569!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30635c0661d94ad1%3A0x24204760a9d86574!2sIndia!5e0!3m2!1sen!2sin!4v1713864100000!5m2!1sen!2sin"
            ></iframe>
          </div>

          <div className={styles.currentLocation}>
            <button 
              className={styles.detectBtn} 
              onClick={handleDetectLocation}
              disabled={isDetecting}
            >
              {isDetecting ? (
                <><Loader2 size={16} className="animate-spin" /> Detecting...</>
              ) : (
                <><Navigation size={16} /> Detect My Location</>
              )}
            </button>
          </div>
        </div>

        <div className={styles.modalFooter}>
          <button className="btn btn-outline" style={{ width: "100%" }} onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" style={{ width: "100%" }} onClick={handleConfirm}>Confirm Location</button>
        </div>
      </div>
    </div>
  );
}
