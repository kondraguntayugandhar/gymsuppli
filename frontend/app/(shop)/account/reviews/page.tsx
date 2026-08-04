'use client';

import React from 'react';
import Link from 'next/link';
import { Star, MessageSquare } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { mockReviews } from '@/data/reviews';

export default function AccountReviewsPage() {
  const { user } = useAuth();
  const myReviews = mockReviews.slice(0, 2);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-black text-white flex items-center gap-3">
          <MessageSquare className="w-8 h-8 text-emerald-400" /> My Submitted Reviews
        </h1>
        <p className="text-xs text-slate-400 mt-1">Reviews & ratings you have left for GymSuppli products.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {myReviews.map((rev) => (
          <div key={rev.id} className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center text-amber-400 text-xs font-bold">
                <Star className="w-4 h-4 fill-current mr-1" /> {rev.rating} / 5
              </div>
              <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full font-bold">
                Verified Purchase
              </span>
            </div>
            <h4 className="text-sm font-bold text-white">{rev.title}</h4>
            <p className="text-xs text-slate-300 italic">"{rev.comment}"</p>
            <p className="text-[11px] text-slate-500 border-t border-slate-800 pt-2">
              Posted on {new Date(rev.createdAt).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>

    </div>
  );
}
