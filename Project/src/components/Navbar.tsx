"use client";

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShoppingCart, Search, User, Menu, X, Brain, Package, Settings as SettingsIcon, LogOut, Heart, MapPin, HelpCircle, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from 'framer-motion';
import styles from './Navbar.module.css';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useEffect, useState } from 'react';
import { useSession, signOut } from "next-auth/react";
import LocationModal from './LocationModal';

export default function Navbar() {
  const [mounted, setMounted] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('New York, USA');
  
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  
  const cartItems = useCartStore((state) => state.items);
  const wishlistItems = useWishlistStore((state) => state.items);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const wishlistCount = wishlistItems.length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/catalog?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const navLinks = [
    { name: 'Catalog', href: '/catalog' },
    { name: 'Deals', href: '/deals' },
    { name: 'Track Order', href: '/track-order' },
    { name: 'AI Insights', href: '/ai-dashboard', icon: <Brain size={16} /> },
    { name: 'AI Recommendations', href: '/recommendations', icon: <Sparkles size={16} /> },
  ];

  if (session?.user?.email === "admin@electrostore.com") {
    navLinks.push({ name: 'Admin', href: '/admin' });
  }

  return (
    <header className={`${styles.header} ${mounted ? styles.mounted : ''}`}>
      <div className={`container ${styles.navContainer}`}>
        <div className={styles.leftSection}>
          <Link href="/" className={styles.logo}>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className={styles.logoInner}
            >
              <div className={styles.logoIcon}>E</div>
              <span className={styles.logoText}>Electro<span className="text-gradient">Store</span></span>
            </motion.div>
          </Link>

          <nav className={styles.desktopNav}>
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href} 
                className={`${styles.link} ${pathname === link.href ? styles.activeLink : ''}`}
              >
                <div className={styles.linkContent}>
                  {link.icon}
                  <span>{link.name}</span>
                </div>
                {pathname === link.href && (
                  <motion.div 
                    layoutId="activeNav" 
                    className={styles.activeIndicator}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            ))}
          </nav>
        </div>

        <div className={styles.rightSection}>
          <div className={styles.searchWrapper}>
            <form onSubmit={handleSearch} className={styles.searchForm}>
              <Search size={18} className={styles.searchIcon} />
              <input 
                type="text" 
                placeholder="Search premium tech..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={styles.searchInput}
              />
            </form>
          </div>

          <div className={styles.actionGroup}>
            <div className={styles.locationPulse}>
               <button 
                className={styles.locationBtn} 
                onClick={() => setIsLocationModalOpen(true)}
               >
                  <MapPin size={16} />
                  <span>{location}</span>
               </button>
            </div>

            <Link href="/wishlist" className={styles.iconBtn} aria-label="Wishlist">
              <Heart size={20} className={wishlistCount > 0 ? styles.heartActive : ''} />
              {mounted && wishlistCount > 0 && (
                <span className={styles.badge}>{wishlistCount}</span>
              )}
            </Link>

            <Link href="/cart" className={styles.iconBtn} aria-label="Cart">
              <ShoppingCart size={20} />
              {mounted && cartCount > 0 && (
                <span className={styles.badge}>{cartCount}</span>
              )}
            </Link>

            {session ? (
              <div className={styles.userHub}>
                <button className={styles.avatarBtn}>
                  <div className={styles.avatarInner}>
                    {session.user?.name?.charAt(0) || 'U'}
                  </div>
                  <div className={styles.onlineStatus} />
                </button>
                
                <div className={styles.userDropdown}>
                  <div className={styles.dropdownHeader}>
                    <div className={styles.headerAvatar}>
                      {session.user?.name?.charAt(0) || 'U'}
                    </div>
                    <div className={styles.headerMeta}>
                      <strong>{session.user?.name || 'Neural User'}</strong>
                      <span>{session.user?.email}</span>
                    </div>
                  </div>
                  <div className={styles.dropdownBody}>
                    <Link href="/profile" className={styles.dropdownLink}>
                      <User size={16} /> <span>Identity Profile</span>
                    </Link>
                    <Link href="/dashboard" className={styles.dropdownLink}>
                      <Package size={16} /> <span>My Orders</span>
                    </Link>
                    <Link href="/settings" className={styles.dropdownLink}>
                      <SettingsIcon size={16} /> <span>Account Settings</span>
                    </Link>
                    <div className={styles.divider} />
                    <button 
                      onClick={() => {
                        useCartStore.getState().clearCart();
                        useWishlistStore.getState().clearWishlist();
                        signOut({ callbackUrl: '/' });
                      }} 
                      className={styles.logoutBtn}
                    >
                      <LogOut size={16} /> <span>Disconnect Session</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link href="/login" className={styles.loginBtn}>
                Sign In
              </Link>
            )}

            <button 
              className={styles.mobileToggle} 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isLocationModalOpen && (
          <LocationModal 
            onClose={() => setIsLocationModalOpen(false)} 
            onSelect={(newLoc) => setLocation(newLoc)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            className={styles.mobileMenu}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <div className="container">
              {navLinks.map((link) => (
                <Link 
                  key={link.href} 
                  href={link.href} 
                  className={styles.mobileLink}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              <div className={styles.divider} />
              <Link href="/help" className={styles.mobileLink} onClick={() => setIsMobileMenuOpen(false)}>
                <HelpCircle size={18} /> Help & Support
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
