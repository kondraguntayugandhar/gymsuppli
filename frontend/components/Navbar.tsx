'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShoppingBag,
  Heart,
  Search,
  User,
  Sun,
  Moon,
  Menu,
  X,
  Dumbbell,
  ChevronDown,
  UserCheck,
  Sparkles,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import CartDrawer from './CartDrawer';
import SearchModal from './SearchModal';

export default function Navbar() {
  const pathname = usePathname();
  const { itemCount, setIsCartOpen } = useCart();
  const { wishlistCount } = useWishlist();
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Shop All', href: '/category/all' },
    { name: 'Creatine', href: '/category/creatine' },
    { name: 'Fish Oil', href: '/category/fish-oil' },
    { name: 'Whey Protein', href: '/category/whey-protein' },
    { name: 'Pre-Workout', href: '/category/pre-workout' },
  ];

  return (
    <>
      {/* Main Navbar Header Container */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-surface/90 border-b border-border transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          
          {/* 1. Left: Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-primary to-emerald-500 p-0.5 shadow-lg shadow-brand-primary/20 group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-surface rounded-[10px] flex items-center justify-center">
                <Dumbbell className="w-5 h-5 text-brand-primary group-hover:rotate-12 transition-transform" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tight text-text-primary flex items-center">
                GYM<span className="text-brand-primary">SUPPLI</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-text-secondary -mt-1">
                Elite Nutrition
              </span>
            </div>
          </Link>

          {/* 2. Center: Primary Catalog Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    isActive
                      ? 'text-brand-primary bg-brand-primary/10 border border-brand-primary/20 shadow-sm'
                      : 'text-text-secondary hover:text-text-primary hover:bg-background'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* 3. Right: Action Controls (Search -> Theme -> Wishlist -> Cart -> Sign In / Profile) */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Search Trigger */}
            <button
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search products"
              className="p-2.5 rounded-xl text-text-secondary hover:text-text-primary hover:bg-background border border-transparent hover:border-border transition-all flex items-center gap-2"
            >
              <Search className="w-5 h-5 text-text-secondary" />
              <span className="hidden xl:inline text-xs text-text-secondary font-medium pr-1">Search...</span>
            </button>

            {/* Light / Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle light or dark theme"
              className="p-2.5 rounded-xl text-text-secondary hover:text-text-primary hover:bg-background border border-transparent hover:border-border transition-all"
              title="Toggle Theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-amber-500" />
              ) : (
                <Moon className="w-5 h-5 text-indigo-500" />
              )}
            </button>

            {/* Wishlist Link */}
            <button
              onClick={() => {
                if (!isAuthenticated) {
                  window.location.href = '/login?redirect=/wishlist';
                } else {
                  window.location.href = '/wishlist';
                }
              }}
              className="p-2.5 rounded-xl text-text-secondary hover:text-text-primary hover:bg-background border border-transparent hover:border-border transition-all relative"
              aria-label="Wishlist"
              title="My Wishlist"
            >
              <Heart className="w-5 h-5" />
              {isAuthenticated && wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[11px] font-black rounded-full flex items-center justify-center shadow-md animate-pulse">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Trigger */}
            <button
              onClick={() => {
                if (!isAuthenticated) {
                  window.location.href = '/login?redirect=/cart';
                } else {
                  setIsCartOpen(true);
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-brand-primary/10 text-brand-primary border border-brand-primary/30 hover:bg-brand-primary/20 hover:scale-105 transition-all relative flex items-center gap-2 shadow-sm"
              aria-label="Open Cart"
            >
              <ShoppingBag className="w-4 h-4 text-brand-primary" />
              <span className="hidden sm:inline font-black text-xs">Cart</span>
              {isAuthenticated && itemCount > 0 && (
                <span className="w-5 h-5 bg-brand-primary text-surface text-[11px] font-black rounded-full flex items-center justify-center shadow-md">
                  {itemCount}
                </span>
              )}
            </button>

            {/* User Account / Sign In */}
            <div className="relative">
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-background border border-border transition-all"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-primary to-emerald-500 text-surface font-black text-xs flex items-center justify-center shadow-md">
                      {user?.name.charAt(0)}
                    </div>
                    <ChevronDown className="w-4 h-4 text-text-secondary" />
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-surface border border-border rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                      <div className="px-3 py-2 border-b border-border mb-1">
                        <p className="text-xs font-bold text-text-primary truncate">{user?.name}</p>
                        <p className="text-[11px] text-text-secondary truncate">{user?.email}</p>
                      </div>
                      <Link
                        href="/account/orders"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-background"
                      >
                        <UserCheck className="w-4 h-4 text-brand-primary" /> My Profile & Orders
                      </Link>
                      <Link
                        href="/account/addresses"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="block px-3 py-2 rounded-xl text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-background"
                      >
                        Saved Addresses
                      </Link>
                      <Link
                        href="/account/reviews"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="block px-3 py-2 rounded-xl text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-background"
                      >
                        My Reviews
                      </Link>
                      <button
                        onClick={() => {
                          logout();
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-rose-500 hover:bg-rose-500/10 mt-1"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  className="px-3.5 py-2 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-surface font-black transition-all flex items-center gap-1.5 shadow-md shadow-brand-primary/20"
                >
                  <User className="w-4 h-4 text-surface" />
                  <span className="hidden sm:inline text-xs font-black">Sign In</span>
                </Link>
              )}
            </div>

            {/* Mobile Navigation Drawer Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2.5 rounded-xl text-text-secondary hover:text-text-primary hover:bg-background"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

          </div>

        </div>

        {/* Mobile Navigation Menu Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-border bg-surface px-4 py-4 space-y-2 animate-in slide-in-from-top-5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-sm font-medium text-text-secondary hover:text-brand-primary hover:bg-background"
              >
                {link.name}
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* Cart Drawer */}
      <CartDrawer />

      {/* Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
