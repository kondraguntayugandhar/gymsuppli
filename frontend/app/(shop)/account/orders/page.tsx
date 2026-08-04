'use client';

import React from 'react';
import Link from 'next/link';
import { Package, Clock, CheckCircle2, Truck, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function AccountOrdersPage() {
  const { user } = useAuth();

  const dummyOrders = [
    {
      id: 'GS-894120',
      date: '2026-03-02',
      status: 'DELIVERED',
      total: 3198,
      items: [
        { name: 'Pure Micronized Creatine Monohydrate', variant: '500g / Unflavoured', qty: 1, price: 1999 },
        { name: 'Triple Strength Omega-3 Fish Oil', variant: '60 Softgels', qty: 1, price: 1199 },
      ],
    },
    {
      id: 'GS-731952',
      date: '2026-02-18',
      status: 'SHIPPED',
      total: 3499,
      items: [
        { name: 'Iso-Clean 100% Whey Isolate', variant: '1kg / Rich Chocolate Fudge', qty: 1, price: 3499 },
      ],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 font-sans">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <Package className="w-8 h-8 text-emerald-400" /> Order History
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track active shipments and view past supplement orders for {user?.name || 'Customer'}.
          </p>
        </div>

        <div className="flex gap-2">
          <Link href="/account/addresses" className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:text-white font-semibold">
            Saved Addresses
          </Link>
          <Link href="/account/reviews" className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:text-white font-semibold">
            My Reviews
          </Link>
        </div>
      </div>

      <div className="space-y-6">
        {dummyOrders.map((order) => (
          <div key={order.id} className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4">
            
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4 text-xs">
              <div>
                <span className="text-slate-400">Order ID:</span>{' '}
                <strong className="text-white font-mono">{order.id}</strong>
              </div>
              <div>
                <span className="text-slate-400">Date Placed:</span>{' '}
                <strong className="text-white">{order.date}</strong>
              </div>
              <div>
                <span className="text-slate-400">Total:</span>{' '}
                <strong className="text-emerald-400 font-black">₹{order.total.toLocaleString()}</strong>
              </div>
              <div>
                {order.status === 'DELIVERED' ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Delivered
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <Truck className="w-3.5 h-3.5" /> In Transit
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs">
                  <div>
                    <p className="font-bold text-white">{item.name}</p>
                    <p className="text-[11px] text-slate-400">{item.variant} × {item.qty}</p>
                  </div>
                  <span className="font-bold text-slate-300">₹{item.price.toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-between items-center">
              <span className="text-[11px] text-slate-400">Carrier: FedEx Express Tracking #982147104</span>
              <button className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition-colors">
                View Invoice PDF
              </button>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
