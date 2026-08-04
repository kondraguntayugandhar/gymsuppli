'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, X, Star, ArrowRight, Dumbbell } from 'lucide-react';
import { mockProducts } from '@/data/products';
import { Product } from '@/types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const q = query.toLowerCase();
    const filtered = mockProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.ingredients.some((ing) => ing.toLowerCase().includes(q))
    );
    setResults(filtered);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-20">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity animate-in fade-in"
      />

      {/* Modal Dialog */}
      <div className="relative max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95">
        
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search Creatine, Fish Oil, Whey Protein, Flavours..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 text-sm font-medium focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-xs text-slate-400 hover:text-white px-2 py-1 bg-slate-800 rounded-lg"
            >
              Clear
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Categories Tags */}
        <div className="bg-slate-950/40 px-4 py-2.5 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto text-xs">
          <span className="text-slate-500 font-semibold flex-shrink-0">Popular:</span>
          {['Creatine', 'Fish Oil', 'Whey Protein', 'Pre-Workout', 'Electrolytes'].map((tag) => (
            <button
              key={tag}
              onClick={() => setQuery(tag)}
              className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-emerald-500/10 hover:text-emerald-400 text-slate-300 transition-colors flex-shrink-0"
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Results Area */}
        <div className="max-h-96 overflow-y-auto p-4 space-y-3">
          {query.trim() === '' ? (
            <div className="py-8 text-center text-slate-500 text-xs">
              Type a supplement name or category above to see instant results.
            </div>
          ) : results.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs space-y-1">
              <p className="font-bold text-white">No supplements matched "{query}"</p>
              <p className="text-slate-500">Try searching for "Creatine", "Fish Oil", or "Protein"</p>
            </div>
          ) : (
            results.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                onClick={onClose}
                className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-950/40 border border-slate-800/60 hover:border-emerald-500/40 hover:bg-slate-800/50 transition-all group"
              >
                <div className="w-14 h-14 rounded-xl bg-slate-800 overflow-hidden flex-shrink-0 relative">
                  <img
                    src={product.images[0]?.url}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400">
                      {product.categoryName}
                    </span>
                    <div className="flex items-center text-amber-400 text-xs font-semibold">
                      <Star className="w-3 h-3 fill-current mr-0.5" />
                      {product.rating}
                    </div>
                  </div>
                  <h4 className="text-xs font-bold text-white mt-1 group-hover:text-emerald-400 transition-colors truncate">
                    {product.name}
                  </h4>
                  <p className="text-[11px] text-slate-400 truncate">{product.tagline}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-black text-emerald-400">
                    ${(product.discountPrice ?? product.basePrice).toFixed(2)}
                  </p>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 ml-auto mt-1 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 bg-slate-950 text-slate-500 text-[11px] text-center border-t border-slate-800">
          Press <kbd className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">ESC</kbd> or click outside to close search
        </div>

      </div>
    </div>
  );
}
