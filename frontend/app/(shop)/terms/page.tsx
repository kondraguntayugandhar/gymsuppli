import React from 'react';

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6 text-xs text-slate-300 leading-relaxed">
      <h1 className="text-3xl font-black text-white">Terms of Service</h1>
      <p>Last updated: March 2026</p>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-white">1. Use of Site</h2>
        <p>By accessing GymSuppli, you agree to comply with our terms. Products sold are intended for personal athletic use and dietary supplementation.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-white">2. Product Statements</h2>
        <p>Statements regarding dietary supplements have not been evaluated by the FDA and are not intended to diagnose, treat, cure, or prevent any disease.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-white">3. Returns & Refunds</h2>
        <p>We offer a 30-day money-back guarantee on all eligible unopened and opened products. Contact support@gymsuppli.com to initiate a return authorization.</p>
      </section>
    </div>
  );
}
