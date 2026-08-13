'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, ShieldCheck, Lock } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

export default function CartDrawer() {
  const { isAuthenticated } = useAuth();
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    couponCode,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [inputCoupon, setInputCoupon] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    if (!inputCoupon.trim()) return;

    const res = applyCoupon(inputCoupon);
    if (res.success) {
      setCouponSuccess(res.message);
      setInputCoupon('');
    } else {
      setCouponError(res.message);
    }
  };

  const freeShippingThreshold = 999;
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const freeShippingProgress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-text-primary/60 backdrop-blur-sm transition-opacity animate-in fade-in"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-surface text-text-primary border-l border-border shadow-2xl flex flex-col justify-between">
          
          <div className="p-5 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-brand-primary" />
              <h2 className="text-lg font-bold text-text-primary">Your Shopping Cart</h2>
              <span className="bg-background border border-border text-text-secondary text-xs px-2 py-0.5 rounded-full font-semibold">
                {cart.reduce((a, b) => a + b.quantity, 0)} items
              </span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 rounded-xl text-text-secondary hover:text-text-primary hover:bg-background transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="bg-background px-5 py-3 border-b border-border">
            {amountNeededForFreeShipping > 0 ? (
              <p className="text-xs text-text-secondary">
                Add <span className="font-bold text-brand-primary">₹{amountNeededForFreeShipping.toFixed(0)}</span> more to unlock <span className="font-semibold text-text-primary">FREE Express Shipping!</span>
              </p>
            ) : (
              <p className="text-xs text-brand-primary font-semibold flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" /> 🎉 You unlocked FREE Express Shipping!
              </p>
            )}
            <div className="w-full bg-border h-2 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-brand-primary h-full transition-all duration-500 rounded-full"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {!isAuthenticated ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                <div className="w-16 h-16 rounded-3xl bg-brand-primary/10 text-brand-primary border border-brand-primary/20 flex items-center justify-center">
                  <Lock className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <p className="text-base font-bold text-text-primary">Sign In Required</p>
                  <p className="text-xs text-text-secondary max-w-xs">
                    Please log in to your account to view your saved cart items and proceed to checkout.
                  </p>
                </div>
                <Link
                  href="/login?redirect=/cart"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full py-3 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-surface font-black text-xs uppercase tracking-wider transition-colors shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-1.5"
                >
                  Sign In Now <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                <div className="w-16 h-16 rounded-full bg-background border border-border flex items-center justify-center text-text-secondary">
                  <ShoppingBag className="w-8 h-8 text-text-secondary" />
                </div>
                <div className="space-y-1">
                  <p className="text-base font-bold text-text-primary">Your cart is empty</p>
                  <p className="text-xs text-text-secondary max-w-xs">
                    Fuel your fitness journey with our HPLC-tested Creatine, Omega-3 Fish Oil, and Isolate Whey.
                  </p>
                </div>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.id}
                  className="bg-background border border-border rounded-2xl p-3.5 flex gap-3.5 items-center group hover:border-brand-primary/40 transition-all"
                >
                  <div className="w-16 h-16 rounded-xl bg-surface border border-border overflow-hidden relative flex-shrink-0">
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-text-primary truncate">{item.productName}</h4>
                    <p className="text-[11px] text-text-secondary mt-0.5 truncate">{item.variantLabel}</p>
                    
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1.5 bg-surface border border-border rounded-lg p-1">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-5 h-5 rounded flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-background"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold text-text-primary px-1">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-5 h-5 rounded flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-background"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-xs font-black text-brand-primary">
                          ₹{((item.discountPrice ?? item.price) * item.quantity).toFixed(0)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-1.5 text-text-secondary hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="p-5 border-t border-border bg-background space-y-4">
              <div>
                {couponCode ? (
                  <div className="flex items-center justify-between bg-brand-primary/10 border border-brand-primary/30 rounded-xl px-3 py-2 text-xs">
                    <span className="text-brand-primary font-semibold flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" /> Coupon "{couponCode}" applied
                    </span>
                    <button
                      onClick={removeCoupon}
                      className="text-text-secondary hover:text-rose-500 text-[11px] font-bold"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Promo Code (BUILD15)"
                      value={inputCoupon}
                      onChange={(e) => setInputCoupon(e.target.value)}
                      className="flex-1 bg-surface border border-border rounded-xl px-3 py-2 text-xs text-text-primary placeholder-text-secondary focus:outline-none focus:border-brand-primary"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-xl bg-surface border border-border hover:bg-background text-text-primary text-xs font-semibold"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {couponError && <p className="text-[11px] text-rose-500 mt-1">{couponError}</p>}
                {couponSuccess && <p className="text-[11px] text-brand-primary mt-1">{couponSuccess}</p>}
              </div>

              <div className="space-y-1.5 text-xs text-text-secondary border-t border-border pt-3">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-text-primary">₹{subtotal.toFixed(0)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-brand-primary">
                    <span>Discount</span>
                    <span className="font-semibold">-₹{discountAmount.toFixed(0)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Estimated Express Shipping</span>
                  <span className="font-semibold text-text-primary">
                    {shippingFee === 0 ? <span className="text-brand-primary font-bold uppercase">FREE</span> : `₹${shippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-text-primary pt-2 border-t border-border">
                  <span>Total</span>
                  <span className="text-brand-primary text-base">₹{total.toFixed(0)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href="/cart"
                  onClick={() => setIsCartOpen(false)}
                  className="py-3 text-center rounded-xl bg-surface border border-border hover:bg-background text-text-primary font-bold text-xs"
                >
                  View Full Cart
                </Link>
                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="py-3 text-center rounded-xl bg-cta hover:bg-cta-hover text-white font-black text-xs transition-colors shadow-lg shadow-cta/20 flex items-center justify-center gap-1.5"
                >
                  Checkout <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
