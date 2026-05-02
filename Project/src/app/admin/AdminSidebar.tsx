"use client";

import { useState, useEffect } from "react";
import { 
  LayoutDashboard, Users, Package, ShoppingCart, 
  Activity, Brain, BarChart3, ChevronLeft, ChevronRight,
  LogOut, ShieldAlert, Plus
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./admin.module.css";

export default function AdminSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--sidebar-width", 
      isCollapsed ? "80px" : "280px"
    );
  }, [isCollapsed]);

  const menuItems = [
    { href: "/admin", label: "Overview", icon: <LayoutDashboard size={20} /> },
    { href: "/admin/products", label: "Products", icon: <Package size={20} /> },
    { href: "/admin/orders", label: "Orders", icon: <ShoppingCart size={20} /> },
    { href: "/admin/users", label: "Customers", icon: <Users size={20} /> },
    { href: "/admin/returns", label: "Returns", icon: <ShieldAlert size={20} /> },
    { href: "/admin/data", label: "Data Intel", icon: <BarChart3 size={20} /> },
    { href: "/admin/ai-analytics", label: "Neural Hub", icon: <Brain size={20} /> },
  ];

  return (
    <motion.aside 
      initial={false}
      animate={{ width: isCollapsed ? "80px" : "280px" }}
      className={styles.sidebar}
    >
      <div className={styles.adminBrand}>
        <div className={styles.brandIconWrapper}>
          <Activity className={styles.brandIcon} />
        </div>
        <AnimatePresence mode="wait">
          {!isCollapsed && (
            <motion.span 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              style={{ fontWeight: 800, letterSpacing: "1px" }}
            >
              ELECTRO<span style={{ color: "var(--primary)" }}>CORE</span>
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <button 
        className={styles.collapseToggle}
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      <nav className={styles.navMenu}>
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.href} 
              href={item.href} 
              className={`${styles.navLink} ${isActive ? styles.active : ""}`}
              title={isCollapsed ? item.label : ""}
            >
              <div className={styles.linkIcon}>{item.icon}</div>
              <AnimatePresence mode="wait">
                {!isCollapsed && (
                  <motion.span 
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -5 }}
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>

      <div className={styles.sidebarFooter}>
        <AnimatePresence mode="wait">
          {!isCollapsed ? (
             <motion.div key="full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
               <Link href="/admin/products?new=true" className="btn btn-primary" style={{ width: "100%", gap: "0.5rem" }}>
                 <Plus size={18} /> Add Product
               </Link>
             </motion.div>
          ) : (
             <motion.div key="mini" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
               <Link href="/admin/products?new=true" className="btn btn-primary" style={{ width: "100%", padding: "0.5rem", borderRadius: "8px", justifyContent: "center" }}>
                 <Plus size={18} />
               </Link>
             </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.aside>
  );
}
