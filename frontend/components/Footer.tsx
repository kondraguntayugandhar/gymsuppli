'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Dumbbell, Mail, ArrowRight, Check } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setTimeout(() => {
      setEmail('');
      setSubscribed(false);
    }, 3000);
  };

  return (
    <footer className="bg-surface text-text-secondary border-t border-border">
      
      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        
        {/* Brand Info & Newsletter */}
        <div className="lg:col-span-2 space-y-5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-primary to-emerald-500 p-0.5 shadow-lg shadow-brand-primary/20">
              <div className="w-full h-full bg-surface rounded-[10px] flex items-center justify-center">
                <Dumbbell className="w-5 h-5 text-brand-primary" />
              </div>
            </div>
            <span className="text-xl font-black text-text-primary">
              GYM<span className="text-brand-primary">SUPPLI</span>
            </span>
          </Link>
          <p className="text-xs text-text-secondary leading-relaxed max-w-sm">
            GymSuppli is your premier destination for pharmaceutical-grade creatine, triple-strength omega-3 fish oils, and clean protein formulations engineered for real athletic performance.
          </p>

          {/* Newsletter Form */}
          <div className="space-y-2 pt-2">
            <span className="text-xs font-bold text-text-primary">Subscribe for Exclusive Stacks & 10% Off:</span>
            {subscribed ? (
              <div className="p-3 rounded-xl bg-brand-primary/10 border border-brand-primary/30 text-brand-primary text-xs font-semibold flex items-center gap-2">
                <Check className="w-4 h-4" /> Thank you for subscribing! Check your email for your code.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2 max-w-sm">
                <div className="relative flex-1">
                  <Mail className="w-4 h-4 text-text-secondary absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl pl-9 pr-3 py-2.5 text-xs text-text-primary placeholder-text-secondary focus:outline-none focus:border-brand-primary"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-surface font-bold text-xs transition-colors flex items-center gap-1 shadow-md"
                >
                  Join <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Categories Links */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary">Shop Categories</h4>
          <ul className="space-y-2.5 text-xs">
            <li><Link href="/category/creatine" className="hover:text-brand-primary transition-colors">Creatine Monohydrate</Link></li>
            <li><Link href="/category/fish-oil" className="hover:text-brand-primary transition-colors">Fish Oil & Omega-3</Link></li>
            <li><Link href="/category/whey-protein" className="hover:text-brand-primary transition-colors">Whey Protein Isolate</Link></li>
            <li><Link href="/category/pre-workout" className="hover:text-brand-primary transition-colors">Pre-Workout Boosters</Link></li>
            <li><Link href="/category/electrolytes" className="hover:text-brand-primary transition-colors">Electrolytes & Hydration</Link></li>
            <li><Link href="/category/vitamins" className="hover:text-brand-primary transition-colors">Vitamins & Minerals</Link></li>
          </ul>
        </div>

        {/* Customer Support */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary">Customer Support</h4>
          <ul className="space-y-2.5 text-xs">
            <li><Link href="/account/orders" className="hover:text-brand-primary transition-colors">Track Order</Link></li>
            <li><Link href="/contact" className="hover:text-brand-primary transition-colors">Help Center & Support</Link></li>
            <li><Link href="/faq" className="hover:text-brand-primary transition-colors">Frequently Asked Questions</Link></li>
            <li><Link href="/about" className="hover:text-brand-primary transition-colors">About GymSuppli</Link></li>
            <li><Link href="/privacy" className="hover:text-brand-primary transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-brand-primary transition-colors">Terms of Service</Link></li>
          </ul>
        </div>

        {/* Account & Trust */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary">My Account</h4>
          <ul className="space-y-2.5 text-xs">
            <li><Link href="/login" className="hover:text-brand-primary transition-colors">Customer Login</Link></li>
            <li><Link href="/register" className="hover:text-brand-primary transition-colors">Create Account</Link></li>
            <li><Link href="/account/addresses" className="hover:text-brand-primary transition-colors">Saved Addresses</Link></li>
            <li><Link href="/wishlist" className="hover:text-brand-primary transition-colors">My Wishlist</Link></li>
            <li><Link href="/cart" className="hover:text-brand-primary transition-colors">View Cart</Link></li>
          </ul>
        </div>

      </div>

      {/* Bottom Bar & Copyright */}
      <div className="border-t border-border bg-background py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-text-secondary">
          <p>© {new Date().getFullYear()} GymSuppli Inc. All rights reserved. Built with Next.js 15 & Tailwind CSS.</p>
          <div className="flex items-center gap-4">
            <span>Visa</span>
            <span>Mastercard</span>
            <span>Razorpay</span>
            <span>Apple Pay</span>
            <span>UPI</span>
          </div>
        </div>
      </div>

    </footer>
  );
}
