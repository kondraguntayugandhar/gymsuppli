import React from 'react';
import { Dumbbell, ShieldCheck, Award, Flame, Users, Sparkles } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <span className="text-xs font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
          Our Philosophy
        </span>
        <h1 className="text-4xl font-black text-white">ENGINEERED FOR REAL PERFORMANCE</h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          GymSuppli was founded on a single principle: complete ingredient transparency, 100% HPLC lab testing, and clinical doses of essential supplements—without proprietary blends or artificial fillers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 text-center space-y-3">
          <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto" />
          <h3 className="text-base font-bold text-white">100% Pure Creapure®</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Our Creatine Monohydrate undergoes 200-mesh micronization for 0 stomach discomfort and rapid intracellular absorption.
          </p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 text-center space-y-3">
          <Award className="w-8 h-8 text-emerald-400 mx-auto" />
          <h3 className="text-base font-bold text-white">Triple Strength Omega-3</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Molecularly distilled pelagic fish oil delivering 1,500mg EPA & DHA per serving with enteric coating for zero fishy burps.
          </p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 text-center space-y-3">
          <Flame className="w-8 h-8 text-emerald-400 mx-auto" />
          <h3 className="text-base font-bold text-white">WADA Banned-Substance Free</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Every batch is certified free of banned substances, ensuring safety for professional and competitive athletes.
          </p>
        </div>
      </div>

    </div>
  );
}
