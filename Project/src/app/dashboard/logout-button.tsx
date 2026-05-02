"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import styles from "./dashboard.module.css";

export default function LogoutButton() {
  return (
    <button onClick={() => signOut({ callbackUrl: "/" })} className={styles.navLink} style={{ border: "none", background: "transparent", width: "100%", textAlign: "left", cursor: "pointer", color: "#ef4444" }}>
      <LogOut size={18} /> Sign Out
    </button>
  );
}
