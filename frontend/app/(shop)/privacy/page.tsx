import React from 'react';

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6 text-xs text-slate-300 leading-relaxed">
      <h1 className="text-3xl font-black text-white">Privacy Policy</h1>
      <p>Last updated: March 2026</p>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-white">1. Information We Collect</h2>
        <p>We collect personal information necessary to process your orders, including your name, shipping address, email address, phone number, and payment details.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-white">2. How We Use Your Data</h2>
        <p>Your data is strictly used for order fulfillment, delivery tracking updates, customer support inquiries, and fraud prevention. We do not sell your personal data to third parties.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-white">3. Security & Payments</h2>
        <p>All payment transactions are encrypted using 256-bit SSL encryption. Payment processing is handled securely via Razorpay compliance standards.</p>
      </section>
    </div>
  );
}
