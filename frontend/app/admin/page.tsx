'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Package,
  ShoppingBag,
  Users,
  Plus,
  LogOut,
  Tag,
  Dumbbell,
  IndianRupee,
  XCircle,
  CheckCircle2,
  Clock,
  Trash2,
  Flame,
  PlusCircle,
  X,
  Search,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import { mockProducts } from '@/data/products';
import { mockCoupons } from '@/data/coupons';
import { Product } from '@/types';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'coupons' | 'analytics'>('orders');
  const [adminUser, setAdminUser] = useState<string>('yugandhar');

  // Orders State with status options
  const [orders, setOrders] = useState([
    {
      id: 'GS-732113',
      customer: 'John Athlete',
      email: 'john.athlete@example.com',
      date: '2026-08-04',
      items: '2× Pure Micronized Creatine (500g / Unflavoured)',
      total: 3998,
      paymentMethod: 'RAZORPAY',
      status: 'PROCESSING',
    },
    {
      id: 'GS-894120',
      customer: 'Alex M.',
      email: 'alex@example.com',
      date: '2026-08-03',
      items: '1× Triple Strength Fish Oil (120 Softgels)',
      total: 1999,
      paymentMethod: 'COD',
      status: 'DELIVERED',
    },
    {
      id: 'GS-610482',
      customer: 'Sarah P.',
      email: 'sarah@example.com',
      date: '2026-08-02',
      items: '1× Iso-Clean Whey Isolate (1kg / Chocolate)',
      total: 3499,
      paymentMethod: 'RAZORPAY',
      status: 'SHIPPED',
    },
    {
      id: 'GS-501294',
      customer: 'Vikram K.',
      email: 'vikram@example.com',
      date: '2026-08-01',
      items: '1× Ignite Surge Pre-Workout (Sour Apple)',
      total: 1999,
      paymentMethod: 'COD',
      status: 'CANCELLED',
    },
  ]);

  const [productsList, setProductsList] = useState<Product[]>(mockProducts);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);

  // New Product Form State with Photo
  const [newProduct, setNewProduct] = useState({
    name: '',
    categoryName: 'Creatine',
    categorySlug: 'creatine',
    basePrice: 1499,
    discountPrice: 1199,
    tagline: '',
    description: '',
    stock: 50,
    imageUrl: '/images/creatine.jpg',
    weight: '250g (50 Servings)',
    flavour: 'Unflavoured',
  });

  useEffect(() => {
    const token = localStorage.getItem('gymsuppli_admin_token');
    const user = localStorage.getItem('gymsuppli_admin_user');
    if (!token) {
      router.push('/admin/login');
    } else if (user) {
      setAdminUser(user);
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('gymsuppli_admin_token');
    localStorage.removeItem('gymsuppli_admin_user');
    router.push('/admin/login');
  };

  const handleStatusChange = (orderId: string, newStatus: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
  };

  const handleDeleteProduct = (productId: string) => {
    if (confirm('Are you sure you want to delete this product from the catalog?')) {
      setProductsList((prev) => prev.filter((p) => p.id !== productId));
    }
  };

  // Image Upload File Handler
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProduct((prev) => ({ ...prev, imageUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name) return;

    const slug = newProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const created: Product = {
      id: `prod-${Date.now()}`,
      name: newProduct.name,
      slug,
      tagline: newProduct.tagline || 'Pharmaceutical-Grade Supplement Formula',
      description: newProduct.description || 'Formulated for high performance athletes.',
      ingredients: ['100% Pure HPLC Certified Formula'],
      nutritionFacts: [{ label: 'Serving Size', value: '1 Scoop / Daily Dose' }],
      categoryId: 'cat-1',
      categoryName: newProduct.categoryName,
      categorySlug: newProduct.categorySlug,
      basePrice: Number(newProduct.basePrice),
      discountPrice: Number(newProduct.discountPrice),
      rating: 5.0,
      reviewCount: 1,
      badge: 'New',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      images: [
        {
          id: `img-${Date.now()}`,
          url: newProduct.imageUrl || '/images/creatine.jpg',
          alt: newProduct.name,
          sortOrder: 1,
        },
      ],
      variants: [
        {
          id: `v-${Date.now()}`,
          productId: `prod-${Date.now()}`,
          weight: newProduct.weight,
          flavour: newProduct.flavour,
          sku: `${slug.substring(0, 3).toUpperCase()}-NEW`,
          price: Number(newProduct.basePrice),
          discountPrice: Number(newProduct.discountPrice),
          stock: Number(newProduct.stock),
        },
      ],
    };

    setProductsList([created, ...productsList]);
    setIsAddProductOpen(false);
    setNewProduct({
      name: '',
      categoryName: 'Creatine',
      categorySlug: 'creatine',
      basePrice: 1499,
      discountPrice: 1199,
      tagline: '',
      description: '',
      stock: 50,
      imageUrl: '/images/creatine.jpg',
      weight: '250g (50 Servings)',
      flavour: 'Unflavoured',
    });
  };

  const totalRevenue = orders.reduce((acc, o) => (o.status !== 'CANCELLED' ? acc + o.total : acc), 0);
  const pendingOrdersCount = orders.filter((o) => o.status === 'PROCESSING').length;
  const deliveredOrdersCount = orders.filter((o) => o.status === 'DELIVERED').length;
  const rejectedOrdersCount = orders.filter((o) => o.status === 'CANCELLED').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-10 space-y-8">
      
      {/* Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-black text-white flex items-center gap-2">
              GYMSUPPLI ADMIN CONTROL PANEL
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                FULL ACCESS
              </span>
            </h1>
            <p className="text-xs text-slate-400">Administrator session: <strong className="text-white">{adminUser}</strong></p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAddProductOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-colors flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
          >
            <PlusCircle className="w-4 h-4" /> Add New Item
          </button>
          <Link
            href="/"
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
          >
            View Customer Store
          </Link>
          <button
            onClick={handleLogout}
            className="px-4 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-bold transition-colors flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </header>

      {/* Analytics KPI Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Sales Revenue</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-white">₹{totalRevenue.toLocaleString()}</p>
          <p className="text-[11px] text-emerald-400 font-semibold">{orders.length} total customer orders</p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Orders</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-amber-400">{pendingOrdersCount}</p>
          <p className="text-[11px] text-slate-400 font-semibold">Requires fulfillment dispatch</p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Delivered Orders</span>
            <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-teal-400">{deliveredOrdersCount}</p>
          <p className="text-[11px] text-teal-400 font-semibold">Successfully completed</p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rejected / Cancelled</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400">
              <XCircle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-rose-400">{rejectedOrdersCount}</p>
          <p className="text-[11px] text-rose-400 font-semibold">Cancelled or payment declined</p>
        </div>

      </div>

      {/* Tabs Switcher */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-6">
        
        <div className="flex flex-wrap border-b border-slate-800 gap-4 text-xs font-bold">
          <button
            onClick={() => setActiveTab('orders')}
            className={`pb-3 px-2 transition-all flex items-center gap-2 ${
              activeTab === 'orders'
                ? 'text-emerald-400 border-b-2 border-emerald-400 font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Package className="w-4 h-4" /> Orders ({orders.length})
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`pb-3 px-2 transition-all flex items-center gap-2 ${
              activeTab === 'products'
                ? 'text-emerald-400 border-b-2 border-emerald-400 font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4" /> Products Catalog ({productsList.length})
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`pb-3 px-2 transition-all flex items-center gap-2 ${
              activeTab === 'analytics'
                ? 'text-emerald-400 border-b-2 border-emerald-400 font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Flame className="w-4 h-4" /> Most Ordered Products
          </button>

          <button
            onClick={() => setActiveTab('coupons')}
            className={`pb-3 px-2 transition-all flex items-center gap-2 ${
              activeTab === 'coupons'
                ? 'text-emerald-400 border-b-2 border-emerald-400 font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Tag className="w-4 h-4" /> Coupons ({mockCoupons.length})
          </button>
        </div>

        {/* Tab 1: Orders */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white">Customer Orders & Status Management</h3>

            <div className="border border-slate-800 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-slate-800">
                <thead className="bg-slate-950 text-slate-400 uppercase font-bold text-[10px]">
                  <tr>
                    <th className="p-3.5">Order Ref</th>
                    <th className="p-3.5">Customer</th>
                    <th className="p-3.5">Date</th>
                    <th className="p-3.5">Items</th>
                    <th className="p-3.5">Total Amount</th>
                    <th className="p-3.5">Payment</th>
                    <th className="p-3.5">Fulfillment Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5 font-mono font-bold text-emerald-400">{o.id}</td>
                      <td className="p-3.5">
                        <div className="font-bold text-white">{o.customer}</div>
                        <div className="text-[10px] text-slate-500">{o.email}</div>
                      </td>
                      <td className="p-3.5 text-slate-400">{o.date}</td>
                      <td className="p-3.5 text-slate-300 max-w-xs truncate">{o.items}</td>
                      <td className="p-3.5 font-bold text-white">₹{o.total.toFixed(0)}</td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-slate-800 text-slate-300">
                          {o.paymentMethod}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <select
                          value={o.status}
                          onChange={(e) => handleStatusChange(o.id, e.target.value)}
                          className={`text-[11px] font-bold rounded-xl px-2.5 py-1.5 border focus:outline-none cursor-pointer ${
                            o.status === 'DELIVERED'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : o.status === 'SHIPPED'
                              ? 'bg-teal-500/10 text-teal-400 border-teal-500/30'
                              : o.status === 'CANCELLED'
                              ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          }`}
                        >
                          <option value="PROCESSING">PROCESSING</option>
                          <option value="SHIPPED">SHIPPED</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="CANCELLED">REJECTED / CANCELLED</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Products Catalog (With Add & Delete) */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white">Supplement Catalog & Inventory</h3>
              <button
                onClick={() => setIsAddProductOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md"
              >
                <Plus className="w-4 h-4" /> Add Supplement
              </button>
            </div>

            <div className="border border-slate-800 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-slate-800">
                <thead className="bg-slate-950 text-slate-400 uppercase font-bold text-[10px]">
                  <tr>
                    <th className="p-3.5">Product Photo</th>
                    <th className="p-3.5">Product Name</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Base Price</th>
                    <th className="p-3.5">Discount Price</th>
                    <th className="p-3.5">Rating</th>
                    <th className="p-3.5">Variants</th>
                    <th className="p-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                  {productsList.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-2">
                        <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden relative">
                          <img
                            src={p.images[0]?.url || '/images/creatine.jpg'}
                            alt={p.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>
                      <td className="p-3.5 font-bold text-white">
                        <Link href={`/products/${p.slug}`} className="hover:text-emerald-400">
                          {p.name}
                        </Link>
                      </td>
                      <td className="p-3.5 text-emerald-400 font-semibold">{p.categoryName}</td>
                      <td className="p-3.5 font-mono">₹{p.basePrice.toFixed(0)}</td>
                      <td className="p-3.5 font-mono text-emerald-400 font-bold">
                        ₹{(p.discountPrice ?? p.basePrice).toFixed(0)}
                      </td>
                      <td className="p-3.5 text-amber-400 font-bold">★ {p.rating}</td>
                      <td className="p-3.5 text-slate-300 font-semibold">{p.variants.length} Variants</td>
                      <td className="p-3.5">
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold transition-colors flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Most Ordered Products */}
        {activeTab === 'analytics' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-400" /> Most Ordered Supplements
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                <span className="text-[10px] font-black uppercase text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">#1 MOST ORDERED</span>
                <h4 className="font-bold text-white text-sm">Pure Micronized Creatine Monohydrate</h4>
                <p className="text-xs text-slate-400">342 verified orders (Unflavoured 500g top seller)</p>
                <p className="text-xs font-black text-emerald-400">₹1,199 / unit</p>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                <span className="text-[10px] font-black uppercase text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded">#2 MOST ORDERED</span>
                <h4 className="font-bold text-white text-sm">Iso-Clean 100% Whey Isolate</h4>
                <p className="text-xs text-slate-400">289 verified orders (Rich Chocolate top seller)</p>
                <p className="text-xs font-black text-emerald-400">₹3,499 / unit</p>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                <span className="text-[10px] font-black uppercase text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded">#3 MOST ORDERED</span>
                <h4 className="font-bold text-white text-sm">Triple Strength Omega-3 Fish Oil</h4>
                <p className="text-xs text-slate-400">215 verified orders (120 Softgels top seller)</p>
                <p className="text-xs font-black text-emerald-400">₹1,199 / unit</p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Coupons */}
        {activeTab === 'coupons' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white">Active Discount Coupons</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {mockCoupons.map((c) => (
                <div key={c.code} className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-mono font-black text-emerald-400 text-sm">{c.code}</span>
                    <span className="text-[10px] font-bold bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">
                      {c.type === 'PERCENT' ? `${c.value}% OFF` : `₹${c.value} FLAT`}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{c.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Add New Product Modal with Product Photo Upload & Live Preview */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-emerald-400" /> Add New Supplement & Photo
              </h3>
              <button onClick={() => setIsAddProductOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddProductSubmit} className="space-y-3 text-xs">
              
              {/* Product Photo Upload / URL & Live Preview Box */}
              <div className="space-y-2 bg-slate-950 border border-slate-800 rounded-2xl p-3.5">
                <label className="block font-bold text-slate-300">Product Photo / Image *</label>
                
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden relative flex-shrink-0 flex items-center justify-center">
                    {newProduct.imageUrl ? (
                      <img src={newProduct.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-slate-600" />
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-1">Upload Photo File:</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="w-full bg-slate-900 text-slate-300 text-[11px] rounded-lg border border-slate-800 file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:bg-emerald-500 file:text-slate-950 file:font-bold file:text-[10px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-1">Or Enter Image URL:</label>
                      <input
                        type="text"
                        value={newProduct.imageUrl}
                        onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                        placeholder="/images/creatine.jpg or https://..."
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[11px] text-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mass Gainer Ultra"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Category *</label>
                  <select
                    value={newProduct.categoryName}
                    onChange={(e) => setNewProduct({ ...newProduct, categoryName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="Creatine">Creatine</option>
                    <option value="Fish Oil & Omega-3">Fish Oil & Omega-3</option>
                    <option value="Whey Protein">Whey Protein</option>
                    <option value="Pre-Workout">Pre-Workout</option>
                    <option value="Electrolytes & Hydration">Electrolytes</option>
                    <option value="Vitamins & Minerals">Vitamins & Minerals</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Stock Units *</label>
                  <input
                    type="number"
                    required
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Base Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={newProduct.basePrice}
                    onChange={(e) => setNewProduct({ ...newProduct, basePrice: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Discount Price (₹)</label>
                  <input
                    type="number"
                    value={newProduct.discountPrice}
                    onChange={(e) => setNewProduct({ ...newProduct, discountPrice: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Variant Size / Weight</label>
                  <input
                    type="text"
                    value={newProduct.weight}
                    onChange={(e) => setNewProduct({ ...newProduct, weight: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Variant Flavour</label>
                  <input
                    type="text"
                    value={newProduct.flavour}
                    onChange={(e) => setNewProduct({ ...newProduct, flavour: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
              >
                Save & Add Item to Catalog
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
