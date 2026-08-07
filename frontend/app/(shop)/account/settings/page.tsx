'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Package,
  MapPin,
  FileText,
  CreditCard,
  Wallet,
  Tag,
  Star,
  Bell,
  Heart,
  LogOut,
  HelpCircle,
  Truck,
  Edit2,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  X,
  Lock,
  ArrowRight,
  ShieldCheck,
  Menu,
  Sparkles,
  Smartphone,
  Mail,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';

export default function AccountSettingsPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const { wishlistCount } = useWishlist();

  // Personal Information State (Declared at top level per React Rules of Hooks)
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.name || 'Rahul Sharma');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [email, setEmail] = useState(user?.email || 'rahul.sharma@example.com');
  const [phone, setPhone] = useState(user?.phone || '+91 98765 43210');

  // Loading & Validation States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // OTP Verification Modals State
  const [showEmailOtpModal, setShowEmailOtpModal] = useState(false);
  const [showPhoneOtpModal, setShowPhoneOtpModal] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSentMsg, setOtpSentMsg] = useState('');

  // Auxiliary Modals State
  const [showTaxModal, setShowTaxModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState<string | null>(null);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // FAQ Accordion Toggle State
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Guest-checkout-aware logic
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto py-16 px-4 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto shadow-xl">
          <User className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <span className="text-xs font-black uppercase tracking-widest text-emerald-400">Guest Checkout Detected</span>
          <h1 className="text-2xl font-black text-white">Create an Account to View Settings</h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            You are currently browsing as a guest. Please sign in or create an account to manage your profile, saved addresses, payments, and order history.
          </p>
        </div>
        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <Link
            href="/login"
            className="flex-1 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20"
          >
            Sign In Now
          </Link>
          <Link
            href="/register"
            className="flex-1 py-3 rounded-2xl bg-slate-900 border border-slate-800 text-white hover:bg-slate-800 font-bold text-xs transition-all"
          >
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  // Save Profile Handler
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsEditing(false);
      setSuccessMsg('Personal information updated successfully!');
      setTimeout(() => setSuccessMsg(null), 4000);
    }, 1200);
  };

  // OTP Handlers
  const handleSendEmailOtp = () => {
    setOtpSentMsg(`Verification OTP code sent to ${email}`);
    setShowEmailOtpModal(true);
  };

  const handleVerifyEmailOtp = () => {
    setShowEmailOtpModal(false);
    setOtpCode('');
    setSuccessMsg('Email address verified & updated successfully!');
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const handleSendPhoneOtp = () => {
    setOtpSentMsg(`Verification OTP SMS sent to ${phone}`);
    setShowPhoneOtpModal(true);
  };

  const handleVerifyPhoneOtp = () => {
    setShowPhoneOtpModal(false);
    setOtpCode('');
    setSuccessMsg('Mobile number verified & updated successfully!');
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const faqs = [
    {
      q: 'What happens when my email address or mobile number is updated?',
      a: 'Your login credentials will automatically update to the new email/mobile number. A 2-step OTP verification code is required before changes take effect for security.',
    },
    {
      q: 'Will my past order history or saved addresses be lost?',
      a: 'No. All your past order records, invoices, saved addresses, and reviews remain 100% intact and linked to your account.',
    },
    {
      q: 'Why do I need to verify via OTP?',
      a: 'OTP verification prevents unauthorized access and ensures account ownership remains secure when changing sensitive contact info.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 font-sans">
      
      {/* Page Title & Mobile Sidebar Toggle */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <User className="w-8 h-8 text-emerald-400" /> Account Settings
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage your personal information, contact credentials, payment options, and security settings.
          </p>
        </div>

        <button
          onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
          className="lg:hidden p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        
        {/* ============================================================================== */}
        {/* LEFT SIDEBAR (STICKY, COLLAPSIBLE) */}
        {/* ============================================================================== */}
        <aside className={`lg:block ${isMobileNavOpen ? 'block' : 'hidden'} space-y-6 sticky top-24 z-20`}>
          
          {/* User Greeting Card */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 flex items-center gap-3.5 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 font-black text-lg flex items-center justify-center shadow-lg">
              {user?.name.charAt(0) || 'R'}
            </div>
            <div className="overflow-hidden">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block">Hello,</span>
              <h2 className="text-sm font-black text-white truncate">{user?.name || 'Rahul Sharma'}</h2>
              <span className="text-[11px] text-emerald-400 font-semibold truncate block">{user?.email || 'rahul.sharma@example.com'}</span>
            </div>
          </div>

          {/* Sidebar Menu Sections */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-4 space-y-5 text-xs">
            
            {/* 1. MY ORDERS SECTION */}
            <div>
              <Link
                href="/account/orders"
                className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-slate-200 hover:text-emerald-400 hover:bg-slate-800/80 font-bold transition-all"
              >
                <span className="flex items-center gap-2.5">
                  <Package className="w-4 h-4 text-emerald-400" /> MY ORDERS
                </span>
                <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-black flex items-center justify-center">
                  2
                </span>
              </Link>
            </div>

            {/* 2. ACCOUNT SETTINGS SECTION */}
            <div className="space-y-1 border-t border-slate-800/80 pt-4">
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-500 px-3.5 block mb-1">
                Account Settings
              </span>
              <button
                className="w-full text-left flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 font-bold"
              >
                <User className="w-4 h-4 text-emerald-400" /> Profile Information
              </button>
              <Link
                href="/account/addresses"
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800/80 font-medium transition-all"
              >
                <MapPin className="w-4 h-4 text-teal-400" /> Manage Addresses
              </Link>
              <button
                onClick={() => setShowTaxModal(true)}
                className="w-full text-left flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800/80 font-medium transition-all"
              >
                <FileText className="w-4 h-4 text-indigo-400" /> PAN / Tax Info (Optional)
              </button>
            </div>

            {/* 3. PAYMENTS SECTION */}
            <div className="space-y-1 border-t border-slate-800/80 pt-4">
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-500 px-3.5 block mb-1">
                Payments
              </span>
              <button
                onClick={() => setShowPaymentModal('UPI')}
                className="w-full text-left flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800/80 font-medium transition-all"
              >
                <span className="flex items-center gap-2.5">
                  <Smartphone className="w-4 h-4 text-emerald-400" /> Saved UPI IDs
                </span>
                <span className="text-[10px] text-slate-500 font-mono">1 Saved</span>
              </button>
              <button
                onClick={() => setShowPaymentModal('CARDS')}
                className="w-full text-left flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800/80 font-medium transition-all"
              >
                <span className="flex items-center gap-2.5">
                  <CreditCard className="w-4 h-4 text-amber-400" /> Saved Cards
                </span>
                <span className="text-[10px] text-slate-500 font-mono">0 Saved</span>
              </button>
              <button
                onClick={() => setShowPaymentModal('WALLET')}
                className="w-full text-left flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800/80 font-medium transition-all"
              >
                <span className="flex items-center gap-2.5">
                  <Wallet className="w-4 h-4 text-teal-400" /> Gift Cards & Wallet
                </span>
                <span className="text-[10px] text-emerald-400 font-bold">₹0.00</span>
              </button>
            </div>

            {/* 4. MY STUFF SECTION */}
            <div className="space-y-1 border-t border-slate-800/80 pt-4">
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-500 px-3.5 block mb-1">
                My Stuff
              </span>
              <button
                onClick={() => setShowPaymentModal('COUPONS')}
                className="w-full text-left flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800/80 font-medium transition-all"
              >
                <span className="flex items-center gap-2.5">
                  <Tag className="w-4 h-4 text-indigo-400" /> My Coupons
                </span>
                <span className="text-[10px] font-bold text-emerald-400">2 Available</span>
              </button>
              <Link
                href="/account/reviews"
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800/80 font-medium transition-all"
              >
                <Star className="w-4 h-4 text-amber-400" /> My Reviews & Ratings
              </Link>
              <Link
                href="/account/notifications"
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800/80 font-medium transition-all"
              >
                <Bell className="w-4 h-4 text-teal-400" /> Notifications
              </Link>
              <Link
                href="/wishlist"
                className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-slate-300 hover:text-white hover:bg-slate-800/80 font-medium transition-all"
              >
                <span className="flex items-center gap-2.5">
                  <Heart className="w-4 h-4 text-rose-400" /> Wishlist
                </span>
                <span className="text-[10px] text-rose-400 font-bold">{wishlistCount}</span>
              </Link>
            </div>

            {/* Logout Button */}
            <div className="border-t border-slate-800/80 pt-4">
              <button
                onClick={() => {
                  logout();
                  router.push('/');
                }}
                className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white font-bold transition-all border border-rose-500/20"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>

          </div>

          {/* Frequently Visited Quick Links Row */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-4 space-y-2 text-xs">
            <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-400 block">Frequently Visited:</span>
            <div className="flex gap-2">
              <Link
                href="/account/orders"
                className="flex-1 p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 text-center font-bold text-[11px] flex items-center justify-center gap-1"
              >
                <Truck className="w-3.5 h-3.5 text-emerald-400" /> Track Order
              </Link>
              <Link
                href="/contact"
                className="flex-1 p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 text-center font-bold text-[11px] flex items-center justify-center gap-1"
              >
                <HelpCircle className="w-3.5 h-3.5 text-amber-400" /> Help Center
              </Link>
            </div>
          </div>

        </aside>

        {/* ============================================================================== */}
        {/* RIGHT MAIN PANEL — PERSONAL INFORMATION CARD & FAQS */}
        {/* ============================================================================== */}
        <main className="lg:col-span-3 space-y-8">
          
          {/* Success Banner */}
          {successMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> {successMsg}
            </div>
          )}

          {/* 1. Personal Information Card with Edit Toggle */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-black text-white">Personal Information</h2>
                <p className="text-xs text-slate-400 mt-0.5">Manage your legal name, gender, and contact credentials.</p>
              </div>

              <button
                onClick={() => setIsEditing(!isEditing)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isEditing
                    ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                    : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20'
                }`}
              >
                {isEditing ? (
                  <>
                    <X className="w-4 h-4" /> Cancel Edit
                  </>
                ) : (
                  <>
                    <Edit2 className="w-4 h-4" /> Edit Profile
                  </>
                )}
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-6 text-xs">
              
              {/* Full Name */}
              <div className="space-y-2">
                <label className="block font-bold text-slate-300">Full Legal Name *</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={`w-full max-w-md bg-slate-950 border rounded-xl px-4 py-3 text-white transition-all ${
                    isEditing ? 'border-emerald-500 focus:outline-none' : 'border-slate-800 opacity-80 cursor-not-allowed'
                  }`}
                />
              </div>

              {/* Gender Radio Selection */}
              <div className="space-y-2">
                <label className="block font-bold text-slate-300">Your Gender *</label>
                <div className="flex gap-6 pt-1">
                  {['Male', 'Female', 'Other'].map((g) => (
                    <label
                      key={g}
                      className={`flex items-center gap-2 cursor-pointer ${
                        !isEditing ? 'opacity-80 cursor-not-allowed' : ''
                      }`}
                    >
                      <input
                        type="radio"
                        name="gender"
                        disabled={!isEditing}
                        checked={gender === g}
                        onChange={() => setGender(g as any)}
                        className="accent-emerald-500"
                      />
                      <span className="text-slate-200 font-semibold text-xs">{g}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Email Address with Inline OTP Edit */}
              <div className="space-y-2">
                <label className="block font-bold text-slate-300">Primary Email Address *</label>
                <div className="flex items-center gap-3 max-w-md">
                  <div className="relative flex-1">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      disabled={!isEditing}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full bg-slate-950 border rounded-xl pl-10 pr-3.5 py-3 text-white transition-all ${
                        isEditing ? 'border-emerald-500' : 'border-slate-800 opacity-80 cursor-not-allowed'
                      }`}
                    />
                  </div>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={handleSendEmailOtp}
                      className="px-3.5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 font-extrabold text-xs whitespace-nowrap"
                    >
                      Verify OTP
                    </button>
                  )}
                </div>
              </div>

              {/* Mobile Number with Inline OTP Edit */}
              <div className="space-y-2">
                <label className="block font-bold text-slate-300">Mobile Phone Number *</label>
                <div className="flex items-center gap-3 max-w-md">
                  <div className="relative flex-1">
                    <Smartphone className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                    <input
                      type="tel"
                      disabled={!isEditing}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={`w-full bg-slate-950 border rounded-xl pl-10 pr-3.5 py-3 text-white transition-all ${
                        isEditing ? 'border-emerald-500' : 'border-slate-800 opacity-80 cursor-not-allowed'
                      }`}
                    />
                  </div>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={handleSendPhoneOtp}
                      className="px-3.5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-400 font-extrabold text-xs whitespace-nowrap"
                    >
                      Verify SMS
                    </button>
                  )}
                </div>
              </div>

              {/* Save Button */}
              {isEditing && (
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 shadow-xl flex items-center gap-2"
                  >
                    {isSubmitting ? 'Saving Changes...' : 'Save Profile Details'} <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

            </form>
          </div>

          {/* 2. FAQ Accordion Section */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
              <HelpCircle className="w-4 h-4" /> Frequently Asked Questions About Account Updates
            </h3>

            <div className="space-y-3 pt-2">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={idx} className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden transition-all">
                    <button
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full px-4 py-3.5 text-left text-xs font-bold text-white flex justify-between items-center hover:text-emerald-400"
                    >
                      <span>{faq.q}</span>
                      {isOpen ? <ChevronUp className="w-4 h-4 text-emerald-400" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 text-xs text-slate-400 border-t border-slate-800/80 leading-relaxed">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Account Danger Zone (Deactivate / Delete) */}
          <div className="bg-rose-500/5 border border-rose-500/20 rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-black text-rose-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Account Management & Data Privacy
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Deactivate your account temporarily or permanently delete your account data.
              </p>
            </div>

            <div className="flex gap-3 text-xs font-bold">
              <button
                onClick={() => setShowDeactivateModal(true)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800"
              >
                Deactivate Account
              </button>
              <button
                onClick={() => setShowDeleteModal(true)}
                className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/30 transition-all"
              >
                Delete Account
              </button>
            </div>
          </div>

        </main>
      </div>

      {/* ============================================================================== */}
      {/* MODALS */}
      {/* ============================================================================== */}

      {/* EMAIL OTP VERIFICATION MODAL */}
      {showEmailOtpModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-4 text-center relative animate-in fade-in zoom-in-95">
            <button onClick={() => setShowEmailOtpModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-black text-white">Verify Email Address</h3>
              <p className="text-xs text-slate-400">{otpSentMsg}</p>
            </div>
            <input
              type="text"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="Enter 6-digit OTP (e.g. 123456)"
              className="w-full text-center tracking-widest font-mono text-lg bg-slate-950 border border-slate-800 rounded-xl py-3 text-emerald-400 font-bold"
            />
            <button
              onClick={handleVerifyEmailOtp}
              className="w-full py-3 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs uppercase shadow-lg hover:bg-emerald-400"
            >
              Verify & Update Email
            </button>
          </div>
        </div>
      )}

      {/* PHONE OTP VERIFICATION MODAL */}
      {showPhoneOtpModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-4 text-center relative animate-in fade-in zoom-in-95">
            <button onClick={() => setShowPhoneOtpModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20 flex items-center justify-center mx-auto">
              <Smartphone className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-black text-white">Verify Phone SMS</h3>
              <p className="text-xs text-slate-400">{otpSentMsg}</p>
            </div>
            <input
              type="text"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="Enter 6-digit OTP"
              className="w-full text-center tracking-widest font-mono text-lg bg-slate-950 border border-slate-800 rounded-xl py-3 text-teal-400 font-bold"
            />
            <button
              onClick={handleVerifyPhoneOtp}
              className="w-full py-3 rounded-xl bg-teal-500 text-slate-950 font-black text-xs uppercase shadow-lg hover:bg-teal-400"
            >
              Verify & Update Mobile Number
            </button>
          </div>
        </div>
      )}

      {/* TAX / PAN INFO MODAL */}
      {showTaxModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-5 relative animate-in fade-in zoom-in-95 text-xs">
            <button onClick={() => setShowTaxModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <div className="space-y-1">
              <span className="text-xs font-black uppercase text-indigo-400">Optional Business Billing</span>
              <h3 className="text-base font-black text-white">PAN & Tax Invoice Details</h3>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-bold mb-1">PAN Card Number</label>
                <input type="text" placeholder="ABCDE1234F" className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white uppercase font-mono" />
              </div>
              <div>
                <label className="block text-slate-300 font-bold mb-1">GSTIN (Optional)</label>
                <input type="text" placeholder="27ABCDE1234F1Z5" className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white uppercase font-mono" />
              </div>
            </div>
            <button
              onClick={() => {
                setShowTaxModal(false);
                setSuccessMsg('PAN / GST tax info updated!');
                setTimeout(() => setSuccessMsg(null), 3000);
              }}
              className="w-full py-3 rounded-xl bg-indigo-500 text-white font-black text-xs uppercase hover:bg-indigo-600"
            >
              Save Tax Details
            </button>
          </div>
        </div>
      )}

      {/* PAYMENTS & COUPONS PREVIEW MODAL */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-5 relative animate-in fade-in zoom-in-95 text-xs">
            <button onClick={() => setShowPaymentModal(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            
            {showPaymentModal === 'UPI' && (
              <div className="space-y-3">
                <h3 className="text-base font-black text-white">Saved UPI IDs</h3>
                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex justify-between items-center">
                  <div>
                    <p className="font-mono font-bold text-white">rahul.sharma@okicici</p>
                    <p className="text-[10px] text-slate-400">Primary Verified UPI</p>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">Default</span>
                </div>
              </div>
            )}

            {showPaymentModal === 'CARDS' && (
              <div className="space-y-3">
                <h3 className="text-base font-black text-white">Saved Payment Cards</h3>
                <p className="text-slate-400">No debit/credit cards currently saved. Cards are saved securely upon checkout.</p>
              </div>
            )}

            {showPaymentModal === 'WALLET' && (
              <div className="space-y-3 text-center">
                <h3 className="text-base font-black text-white">GymSuppli Wallet Balance</h3>
                <p className="text-2xl font-black text-emerald-400">₹0.00</p>
                <div className="pt-2 flex gap-2">
                  <input type="text" placeholder="Enter Gift Card Code" className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono" />
                  <button className="px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold">Redeem</button>
                </div>
              </div>
            )}

            {showPaymentModal === 'COUPONS' && (
              <div className="space-y-3">
                <h3 className="text-base font-black text-white">Available Coupons</h3>
                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex justify-between items-center">
                  <div>
                    <p className="font-mono font-bold text-emerald-400">BUILD15</p>
                    <p className="text-[10px] text-slate-300">15% OFF on orders over ₹999</p>
                  </div>
                  <button onClick={() => { navigator.clipboard.writeText('BUILD15'); setSuccessMsg('Copied BUILD15!'); setTimeout(() => setSuccessMsg(null), 2000); }} className="px-3 py-1 bg-emerald-500 text-slate-950 font-bold rounded-lg text-[10px]">Copy</button>
                </div>
                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex justify-between items-center">
                  <div>
                    <p className="font-mono font-bold text-emerald-400">CREATINE10</p>
                    <p className="text-[10px] text-slate-300">₹100 FLAT OFF on Creatine</p>
                  </div>
                  <button onClick={() => { navigator.clipboard.writeText('CREATINE10'); setSuccessMsg('Copied CREATINE10!'); setTimeout(() => setSuccessMsg(null), 2000); }} className="px-3 py-1 bg-emerald-500 text-slate-950 font-bold rounded-lg text-[10px]">Copy</button>
                </div>
              </div>
            )}

            <button onClick={() => setShowPaymentModal(null)} className="w-full py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold">Close Drawer</button>
          </div>
        </div>
      )}

      {/* DEACTIVATE ACCOUNT CONFIRMATION MODAL */}
      {showDeactivateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 text-center relative animate-in fade-in zoom-in-95">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-black text-white">Deactivate Account?</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Deactivating your account will temporarily hide your profile and pause notifications. You can reactivate anytime by logging back in.
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  logout();
                  router.push('/');
                }}
                className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase"
              >
                Yes, Deactivate
              </button>
              <button
                onClick={() => setShowDeactivateModal(false)}
                className="flex-1 py-3 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE ACCOUNT CONFIRMATION MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 text-center relative animate-in fade-in zoom-in-95">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center justify-center mx-auto">
              <Trash2 className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-black text-white">Permanently Delete Account?</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                This action is <strong className="text-rose-400">permanent</strong> and cannot be undone. All saved addresses, reviews, and reward points will be permanently deleted.
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  logout();
                  router.push('/');
                }}
                className="flex-1 py-3 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs uppercase shadow-lg shadow-rose-500/20"
              >
                Permanently Delete
              </button>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 py-3 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs"
              >
                Keep Account
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
