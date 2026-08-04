'use client';

import React from 'react';
import Link from 'next/link';
import {
  Package,
  Heart,
  Bell,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useWishlist } from '@/context/WishlistContext';

export default function AccountDashboardPage() {
  const { wishlistCount } = useWishlist();

  return (
    <div className="space-y-6">
      
      {/* Overview Metric Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">Recent Orders</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">3 Orders</p>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
            <Clock className="w-3 h-3" /> 1 Order Processing
          </span>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">Wishlist Items</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400">
              <Heart className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">{wishlistCount} Saved</p>
          <Link href="/wishlist" className="text-[11px] font-bold text-rose-400 hover:underline">
            View saved supplements →
          </Link>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400">Notifications</span>
            <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400">
              <Bell className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">2 Unread</p>
          <Link href="/account/notifications" className="text-[11px] font-bold text-teal-400 hover:underline">
            Check activity alerts →
          </Link>
        </div>

      </div>

      {/* Last Order Snapshot Card */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Truck className="w-4 h-4 text-emerald-400" /> Latest Order Status
          </h3>
          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            PROCESSING
          </span>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
          <div>
            <p className="font-mono font-bold text-emerald-400">Ref: GS-732113</p>
            <p className="text-slate-300 mt-1">2× Pure Micronized Creatine Monohydrate (500g / Unflavoured)</p>
            <p className="text-slate-500 text-[11px] mt-0.5">Placed on 2026-08-04 • Total: ₹3,998</p>
          </div>

          <Link
            href="/account/orders"
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            Track Order Details <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

    </div>
  );
}
