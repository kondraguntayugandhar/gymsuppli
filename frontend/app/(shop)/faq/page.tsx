import React from 'react';
import { HelpCircle } from 'lucide-react';

export default function FAQPage() {
  const faqs = [
    {
      q: 'How should I take Pure Micronized Creatine Monohydrate?',
      a: 'Take 5g (1 scoop) daily with 8-10 oz of water or your favorite beverage. Creatine can be taken pre-workout, post-workout, or anytime during the day to maintain muscle phosphocreatine saturation.',
    },
    {
      q: 'Why Triple Strength Fish Oil over standard fish oil?',
      a: 'Standard fish oils contain only 300mg of EPA/DHA per 1000mg softgel (the rest is filler fat). GymSuppli delivers 1,500mg of active EPA + DHA per serving with enteric coating so you get maximum joint and cardiac protection with zero fishy aftertaste.',
    },
    {
      q: 'Can I check out as a guest without creating an account?',
      a: 'Yes! GymSuppli supports hybrid checkout. You can place your order instantly as a guest or choose to create an account for 1-click address saving.',
    },
    {
      q: 'What is the shipping delivery timeframe?',
      a: 'Orders are dispatched within 24 business hours. Standard express shipping typically arrives within 2-4 business days across North America.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-black text-white flex items-center justify-center gap-2">
          <HelpCircle className="w-8 h-8 text-emerald-400" /> Frequently Asked Questions
        </h1>
        <p className="text-xs text-slate-400">Everything you need to know about our supplements, shipping, and quality testing.</p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, idx) => (
          <div key={idx} className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-2">
            <h3 className="text-sm font-bold text-white">{faq.q}</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{faq.a}</p>
          </div>
        ))}
      </div>

    </div>
  );
}
