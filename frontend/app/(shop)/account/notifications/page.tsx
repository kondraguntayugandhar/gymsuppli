'use client';

import React from 'react';
import { Bell, Truck, Tag, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function NotificationsPage() {
  const notifications = [
    {
      id: 'notif-1',
      title: 'Order #GS-732113 Confirmed!',
      description: 'Your order for Pure Micronized Creatine (500g) is being processed for dispatch.',
      date: 'Today at 12:30 PM',
      type: 'ORDER',
      read: false,
    },
    {
      id: 'notif-2',
      title: '15% Off Promo Code Active',
      description: 'Use coupon code BUILD15 at checkout to receive 15% off your order.',
      date: 'Yesterday',
      type: 'PROMO',
      read: false,
    },
    {
      id: 'notif-3',
      title: 'HPLC Lab Test Report Updated',
      description: 'Creapure® batch purity certificate #2026-890 has been uploaded.',
      date: '3 days ago',
      type: 'SYSTEM',
      read: true,
    },
  ];

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-6">
      
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-emerald-400" /> Notifications & Activity Alerts
          </h2>
          <p className="text-xs text-slate-400">Order updates, shipping tracking, and promo discounts.</p>
        </div>
        <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
          2 Unread
        </span>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
              !n.read
                ? 'bg-slate-950 border-emerald-500/30'
                : 'bg-slate-900/40 border-slate-800 opacity-70'
            }`}
          >
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              {n.type === 'ORDER' ? <Truck className="w-4 h-4" /> : <Tag className="w-4 h-4" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold text-white">{n.title}</h4>
                <span className="text-[10px] text-slate-500">{n.date}</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">{n.description}</p>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
