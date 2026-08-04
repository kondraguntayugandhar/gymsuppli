'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MapPin, Plus, Trash2, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function AccountAddressesPage() {
  const { user, addAddress, deleteAddress, setDefaultAddress } = useAuth();
  const [showAddForm, setShowAddForm] = useState(false);

  const [newAddr, setNewAddr] = useState({
    fullName: user?.name || '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'USA',
    isDefault: false,
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddr.line1 || !newAddr.city) return;
    addAddress(newAddr);
    setShowAddForm(false);
    setNewAddr({
      fullName: user?.name || '',
      phone: '',
      line1: '',
      line2: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'USA',
      isDefault: false,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="flex justify-between items-center border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <MapPin className="w-8 h-8 text-emerald-400" /> Saved Delivery Addresses
          </h1>
          <p className="text-xs text-slate-400 mt-1">Manage saved shipping locations for faster guest or 1-click checkout.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
        >
          <Plus className="w-4 h-4" /> Add New Address
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAdd} className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4 max-w-2xl">
          <h3 className="text-sm font-bold text-white">Add Delivery Location</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Full Name"
              value={newAddr.fullName}
              onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
            />
            <input
              type="tel"
              required
              placeholder="Phone Number"
              value={newAddr.phone}
              onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
            />
            <input
              type="text"
              required
              placeholder="Street Line 1"
              value={newAddr.line1}
              onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
              className="sm:col-span-2 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
            />
            <input
              type="text"
              placeholder="City"
              value={newAddr.city}
              onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
            />
            <input
              type="text"
              placeholder="State / Postal Code"
              value={newAddr.postalCode}
              onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs">
              Save Address
            </button>
            <button type="button" onClick={() => setShowAddForm(false)} className="px-5 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {user?.addresses.map((addr) => (
          <div key={addr.id} className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4 relative">
            {addr.isDefault && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="w-3 h-3" /> Default Shipping Address
              </span>
            )}
            <div className="space-y-1 text-xs text-slate-300">
              <h4 className="font-bold text-sm text-white">{addr.fullName}</h4>
              <p>{addr.line1} {addr.line2}</p>
              <p>{addr.city}, {addr.state} {addr.postalCode}</p>
              <p className="text-slate-400">Phone: {addr.phone}</p>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              {!addr.isDefault && (
                <button
                  onClick={() => setDefaultAddress(addr.id)}
                  className="text-xs font-bold text-emerald-400 hover:underline"
                >
                  Set as Default
                </button>
              )}
              <button
                onClick={() => deleteAddress(addr.id)}
                className="text-xs font-bold text-rose-400 hover:underline flex items-center gap-1 ml-auto"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
