'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  CreditCard,
  Truck,
  CheckCircle2,
  Lock,
  ArrowRight,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, subtotal, discountAmount, taxAmount, shippingFee, total, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    line1: user?.addresses[0]?.line1 || '',
    line2: user?.addresses[0]?.line2 || '',
    city: user?.addresses[0]?.city || '',
    state: user?.addresses[0]?.state || '',
    postalCode: user?.addresses[0]?.postalCode || '',
    country: 'India',
  });

  const [paymentMethod, setPaymentMethod] = useState<'RAZORPAY' | 'COD'>('RAZORPAY');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOrderComplete, setIsOrderComplete] = useState(false);
  const [placedOrderNumber, setPlacedOrderNumber] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const orderId = `GS-${Math.floor(100000 + Math.random() * 900000)}`;
      setPlacedOrderNumber(orderId);

      // Save order into localStorage for live Order History tracking
      const newOrderRecord = {
        id: orderId,
        date: new Date().toISOString().split('T')[0],
        status: 'PROCESSING',
        paymentStatus: paymentMethod === 'COD' ? 'PENDING' : 'PAID',
        paymentMethod: paymentMethod,
        total: Math.round(total),
        items: cart.map((i) => ({
          productId: i.productId,
          productSlug: i.productSlug,
          name: i.productName,
          variant: i.variantLabel,
          weight: i.weight,
          flavour: i.flavour,
          qty: i.quantity,
          price: Math.round(i.discountPrice ?? i.price),
        })),
      };

      try {
        const existing = JSON.parse(localStorage.getItem('gymsuppli_user_orders') || '[]');
        localStorage.setItem('gymsuppli_user_orders', JSON.stringify([newOrderRecord, ...existing]));
      } catch (err) {
        console.error('Failed to save order history', err);
      }

      setIsSubmitting(false);
      setIsOrderComplete(true);
      clearCart();
    }, 1500);
  };

  if (isOrderComplete) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto animate-bounce">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <span className="text-xs font-black uppercase tracking-widest text-emerald-400">Order Confirmed!</span>
          <h1 className="text-3xl font-black text-white">THANK YOU FOR YOUR ORDER</h1>
          <p className="text-xs text-slate-400">
            Order Reference Number: <span className="font-mono font-bold text-white">{placedOrderNumber}</span>
          </p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 text-left max-w-md mx-auto space-y-3 text-xs text-slate-300">
          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span>Customer Email:</span>
            <span className="font-bold text-white">{formData.email}</span>
          </div>
          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span>Shipping Address:</span>
            <span className="font-bold text-white text-right">{formData.line1}, {formData.city}</span>
          </div>
          <div className="flex justify-between border-b border-slate-800 pb-2">
            <span>Payment Method:</span>
            <span className="font-bold text-emerald-400">{paymentMethod === 'RAZORPAY' ? 'Razorpay (UPI / NetBanking / Cards)' : 'Cash On Delivery'}</span>
          </div>
          <div className="flex justify-between pt-1">
            <span>Total Paid:</span>
            <span className="font-black text-emerald-400 text-sm">₹{total.toFixed(0)}</span>
          </div>
        </div>

        <div className="pt-4 flex justify-center gap-4">
          <Link
            href="/"
            className="px-8 py-3.5 rounded-2xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
          >
            Return to Homepage
          </Link>
          <Link
            href="/account/orders"
            className="px-8 py-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-white font-bold text-xs hover:bg-slate-800"
          >
            Track Order
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <Lock className="w-7 h-7 text-emerald-400" /> Secure Express Checkout
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Hybrid Checkout — Guest checkout enabled or log in to use saved addresses.
          </p>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        <div className="lg:col-span-2 space-y-8">
          
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 text-xs font-black flex items-center justify-center">1</span>
              Contact Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="rahul@example.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Phone Number (For Delivery Updates) *</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 text-xs font-black flex items-center justify-center">2</span>
              Shipping Address
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Street Address Line 1 *</label>
                <input
                  type="text"
                  name="line1"
                  required
                  value={formData.line1}
                  onChange={handleChange}
                  placeholder="Flat No, Building, Street"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">City *</label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Mumbai / Delhi / Hyderabad"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">State *</label>
                  <input
                    type="text"
                    name="state"
                    required
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="Maharashtra / Telangana"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">PIN Code *</label>
                  <input
                    type="text"
                    name="postalCode"
                    required
                    value={formData.postalCode}
                    onChange={handleChange}
                    placeholder="400001"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 text-xs font-black flex items-center justify-center">3</span>
              Payment Options
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                onClick={() => setPaymentMethod('RAZORPAY')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                  paymentMethod === 'RAZORPAY'
                    ? 'bg-emerald-500/10 border-emerald-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <input type="radio" name="payment" checked={paymentMethod === 'RAZORPAY'} onChange={() => setPaymentMethod('RAZORPAY')} className="mt-1 accent-emerald-500" />
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-emerald-400" /> Razorpay (UPI, Cards, NetBanking)
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1">Instant secure online payment.</p>
                </div>
              </div>

              <div
                onClick={() => setPaymentMethod('COD')}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                  paymentMethod === 'COD'
                    ? 'bg-emerald-500/10 border-emerald-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <input type="radio" name="payment" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} className="mt-1 accent-emerald-500" />
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-amber-400" /> Cash On Delivery (COD)
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1">Pay cash or UPI upon delivery.</p>
                </div>
              </div>
            </div>
          </div>

        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-6 sticky top-28">
          <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">Your Order</h3>

          <div className="space-y-3">
            {cart.map((item) => (
              <div key={item.id} className="flex justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-white">{item.productName}</p>
                  <p className="text-[11px] text-slate-400">{item.variantLabel} × {item.quantity}</p>
                </div>
                <span className="font-bold text-emerald-400">
                  ₹{((item.discountPrice ?? item.price) * item.quantity).toFixed(0)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-xs text-slate-300 border-t border-slate-800 pt-4">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold text-white">₹{subtotal.toFixed(0)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Discount</span>
                <span>-₹{discountAmount.toFixed(0)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>GST (5%)</span>
              <span className="font-semibold text-white">₹{taxAmount.toFixed(0)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="font-semibold text-white">
                {shippingFee === 0 ? <span className="text-emerald-400 font-bold">FREE</span> : `₹${shippingFee}`}
              </span>
            </div>
            <div className="flex justify-between text-base font-black text-white pt-3 border-t border-slate-800">
              <span>Total Payable</span>
              <span className="text-emerald-400">₹{total.toFixed(0)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 shadow-xl flex items-center justify-center gap-2"
          >
            {isSubmitting ? 'Processing Order...' : 'Place Order Now'} <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </form>
    </div>
  );
}
