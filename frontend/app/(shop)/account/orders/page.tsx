'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Package,
  Clock,
  CheckCircle2,
  Truck,
  AlertCircle,
  ArrowRight,
  RotateCcw,
  XCircle,
  FileText,
  HelpCircle,
  MapPin,
  Star,
  RefreshCw,
  Sliders,
  Check,
  Download,
  Printer,
  X,
  CreditCard,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { mockProducts } from '@/data/products';

interface OrderItem {
  productId?: string;
  productSlug?: string;
  name: string;
  variant: string;
  weight?: string;
  flavour?: string;
  qty: number;
  price: number;
}

interface OrderRecord {
  id: string;
  date: string;
  status: 'PROCESSING' | 'PACKED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentStatus?: 'PAID' | 'PENDING' | 'FAILED';
  paymentMethod?: string;
  total: number;
  items: OrderItem[];
}

export default function AccountOrdersPage() {
  const { user } = useAuth();
  const { addToCart } = useCart();

  const initialOrders: OrderRecord[] = [
    {
      id: 'GS-894120',
      date: '2026-03-02',
      status: 'DELIVERED',
      paymentStatus: 'PAID',
      paymentMethod: 'Razorpay UPI',
      total: 3198,
      items: [
        { productId: '1', productSlug: 'pure-micronized-creatine-monohydrate', name: 'Pure Micronized Creatine Monohydrate', variant: '500g / Unflavoured', weight: '500g', flavour: 'Unflavoured', qty: 1, price: 1999 },
        { productId: '2', productSlug: 'triple-strength-omega-3-fish-oil', name: 'Triple Strength Omega-3 Fish Oil', variant: '60 Softgels', weight: '60 Softgels', flavour: 'Unflavoured', qty: 1, price: 1199 },
      ],
    },
    {
      id: 'GS-731952',
      date: '2026-02-18',
      status: 'SHIPPED',
      paymentStatus: 'PAID',
      paymentMethod: 'Razorpay Card',
      total: 3499,
      items: [
        { productId: '3', productSlug: 'iso-clean-100-percent-whey-isolate', name: 'Iso-Clean 100% Whey Isolate', variant: '1kg / Rich Chocolate Fudge', weight: '1kg', flavour: 'Rich Chocolate Fudge', qty: 1, price: 3499 },
      ],
    },
  ];

  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [selectedOrderForTracking, setSelectedOrderForTracking] = useState<OrderRecord | null>(null);
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState<OrderRecord | null>(null);
  const [selectedItemForReturn, setSelectedItemForReturn] = useState<{ orderId: string; item: OrderItem } | null>(null);
  const [selectedOrderForCancel, setSelectedOrderForCancel] = useState<OrderRecord | null>(null);
  const [cancelReason, setCancelReason] = useState<string>('Ordered by mistake / Duplicate order');
  const [customCancelNote, setCustomCancelNote] = useState<string>('');
  const [selectedOrderForAddressChange, setSelectedOrderForAddressChange] = useState<OrderRecord | null>(null);
  const [selectedOrderForRetryPayment, setSelectedOrderForRetryPayment] = useState<OrderRecord | null>(null);

  // Variant Picker Modal State for Buy Again
  const [variantPickerProduct, setVariantPickerProduct] = useState<any | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');

  // Toast Banner State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('gymsuppli_user_orders');
      if (saved) {
        const parsed = JSON.parse(saved);
        setOrders([...parsed, ...initialOrders]);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 5000);
  };

  // 1. Buy It Again Handler
  const handleBuyAgain = (item: OrderItem) => {
    const product = mockProducts.find((p) => p.slug === item.productSlug || p.name === item.name);
    if (product && product.variants.length > 0) {
      setVariantPickerProduct(product);
      setSelectedVariantId(product.variants[0].id);
    } else {
      showToast(`Added ${item.name} to cart!`);
    }
  };

  const confirmVariantBuyAgain = () => {
    if (!variantPickerProduct) return;
    const variant = variantPickerProduct.variants.find((v: any) => v.id === selectedVariantId) || variantPickerProduct.variants[0];
    addToCart(variantPickerProduct, variant, 1);
    showToast(`Added ${variantPickerProduct.name} (${variant.weight} / ${variant.flavour}) to your cart at current price!`);
    setVariantPickerProduct(null);
  };

  // 2. Cancel Order with Reason Handler
  const handleConfirmCancelOrder = () => {
    if (!selectedOrderForCancel) return;
    const finalReason = cancelReason === 'Other reason' && customCancelNote ? customCancelNote : cancelReason;
    
    setOrders((prev) =>
      prev.map((o) => (o.id === selectedOrderForCancel.id ? { ...o, status: 'CANCELLED' } : o))
    );
    showToast(`Order ${selectedOrderForCancel.id} cancelled successfully (${finalReason}). Instant refund of ₹${selectedOrderForCancel.total.toLocaleString()} initiated.`);
    setSelectedOrderForCancel(null);
    setCancelReason('Ordered by mistake / Duplicate order');
    setCustomCancelNote('');
  };

  // 3. Return / Replace Handler
  const handleConfirmReturn = (reason: string) => {
    if (!selectedItemForReturn) return;
    showToast(`Return request submitted for ${selectedItemForReturn.item.name} (${reason}). Our team will pick up the item within 48 hours.`);
    setSelectedItemForReturn(null);
  };

  // 4. Retry Payment Handler
  const handleConfirmRetryPayment = () => {
    if (!selectedOrderForRetryPayment) return;
    setOrders((prev) =>
      prev.map((o) => (o.id === selectedOrderForRetryPayment.id ? { ...o, paymentStatus: 'PAID' } : o))
    );
    showToast(`Payment of ₹${selectedOrderForRetryPayment.total.toLocaleString()} completed successfully via Razorpay!`);
    setSelectedOrderForRetryPayment(null);
  };

  const cancelReasonsList = [
    'Ordered by mistake / Duplicate order',
    'Found a better price elsewhere',
    'Delivery date is too long',
    'Incorrect shipping address entered',
    'Want to change flavour / size variant',
    'Other reason',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 font-sans">
      
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-500 text-slate-950 px-5 py-3 rounded-2xl font-black text-xs shadow-2xl flex items-center gap-2 animate-bounce max-w-md">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <Package className="w-8 h-8 text-emerald-400" /> Order History & Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track active shipments, download invoices, request returns, or reorder supplements for {user?.name || 'Customer'}.
          </p>
        </div>

        <div className="flex gap-2">
          <Link href="/account/addresses" className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:text-white font-semibold transition-colors">
            Saved Addresses
          </Link>
          <Link href="/account/reviews" className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:text-white font-semibold transition-colors">
            My Reviews
          </Link>
        </div>
      </div>

      {/* Orders List Grid */}
      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order.id} className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-5 transition-all hover:border-slate-700">
            
            {/* Header info strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4 text-xs">
              <div className="flex items-center gap-6">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Order Reference</span>
                  <strong className="text-white font-mono text-sm">{order.id}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Date Placed</span>
                  <strong className="text-slate-200">{order.date}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Amount</span>
                  <strong className="text-emerald-400 font-black text-sm">₹{order.total.toLocaleString()}</strong>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Order Status Badge */}
                {order.status === 'DELIVERED' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Delivered
                  </span>
                )}
                {order.status === 'SHIPPED' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <Truck className="w-3.5 h-3.5" /> In Transit
                  </span>
                )}
                {order.status === 'PROCESSING' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <Clock className="w-3.5 h-3.5" /> Processing / Packed
                  </span>
                )}
                {order.status === 'CANCELLED' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    <XCircle className="w-3.5 h-3.5" /> Cancelled
                  </span>
                )}

                {/* Payment Status Badge */}
                {order.paymentStatus === 'PENDING' && (
                  <button
                    onClick={() => setSelectedOrderForRetryPayment(order)}
                    className="px-3 py-1 rounded-full text-xs font-extrabold bg-rose-500 text-white hover:bg-rose-600 transition-colors flex items-center gap-1 shadow-md animate-pulse"
                  >
                    <CreditCard className="w-3.5 h-3.5" /> Retry Payment
                  </button>
                )}
              </div>
            </div>

            {/* Line items list */}
            <div className="space-y-4">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <div>
                    <h4 className="font-bold text-white text-sm">{item.name}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{item.variant} × {item.qty}</p>
                    <p className="text-xs font-black text-emerald-400 mt-1">₹{item.price.toLocaleString()}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Buy It Again with Variant Picker */}
                    <button
                      onClick={() => handleBuyAgain(item)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-colors flex items-center gap-1 shadow-sm"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Buy Again
                    </button>

                    {/* Write Review (After Delivered) */}
                    {order.status === 'DELIVERED' && (
                      <>
                        <Link
                          href="/account/reviews"
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors flex items-center gap-1"
                        >
                          <Star className="w-3.5 h-3.5 text-amber-400" /> Review Item
                        </Link>
                        <button
                          onClick={() => setSelectedItemForReturn({ orderId: order.id, item })}
                          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 hover:text-rose-400 text-slate-300 font-bold text-xs transition-colors flex items-center gap-1"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Return / Replace
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Actions Bar */}
            <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-4 text-slate-400">
                <span>Carrier: <strong>FedEx Express</strong></span>
                <span>Tracking: <strong className="font-mono text-slate-200">#982147104</strong></span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Track Package Button */}
                <button
                  onClick={() => setSelectedOrderForTracking(order)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition-colors flex items-center gap-1.5"
                >
                  <Truck className="w-4 h-4 text-emerald-400" /> Track Package
                </button>

                {/* View Invoice PDF Button */}
                <button
                  onClick={() => setSelectedOrderForInvoice(order)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition-colors flex items-center gap-1.5"
                >
                  <FileText className="w-4 h-4 text-indigo-400" /> Invoice PDF
                </button>

                {/* Contact Support Link */}
                <Link
                  href={`/contact?orderId=${order.id}`}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition-colors flex items-center gap-1.5"
                >
                  <HelpCircle className="w-4 h-4 text-amber-400" /> Get Help
                </Link>

                {/* Pre-Shipment Actions: Change Address & Cancel Order */}
                {(order.status === 'PROCESSING' || order.status === 'PACKED') && (
                  <>
                    <button
                      onClick={() => setSelectedOrderForAddressChange(order)}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition-colors flex items-center gap-1.5"
                    >
                      <MapPin className="w-4 h-4 text-teal-400" /> Change Address
                    </button>

                    <button
                      onClick={() => setSelectedOrderForCancel(order)}
                      className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white font-black transition-colors flex items-center gap-1.5 border border-rose-500/30"
                    >
                      <XCircle className="w-4 h-4" /> Cancel Order
                    </button>
                  </>
                )}
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* MODAL 1: BUY AGAIN VARIANT PICKER */}
      {variantPickerProduct && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-6 relative animate-in fade-in zoom-in-95">
            <button onClick={() => setVariantPickerProduct(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <div className="space-y-2">
              <span className="text-xs font-black uppercase text-emerald-400">Re-order Supplement</span>
              <h3 className="text-lg font-black text-white">{variantPickerProduct.name}</h3>
              <p className="text-xs text-slate-400">Select your preferred container size and flavour variant before re-adding to cart:</p>
            </div>

            <div className="space-y-3">
              {variantPickerProduct.variants.map((v: any) => (
                <div
                  key={v.id}
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                    selectedVariantId === v.id
                      ? 'bg-emerald-500/10 border-emerald-500 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <p className="text-xs font-bold text-white">{v.weight} • {v.flavour}</p>
                    <p className="text-[11px] text-slate-400">{v.servings} Servings</p>
                  </div>
                  <span className="text-sm font-black text-emerald-400">₹{(v.discountPrice ?? v.price).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <button
              onClick={confirmVariantBuyAgain}
              className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2"
            >
              Add Selected Variant to Cart <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* MODAL 2: TRACK PACKAGE TIMELINE */}
      {selectedOrderForTracking && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-6 relative animate-in fade-in zoom-in-95">
            <button onClick={() => setSelectedOrderForTracking(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-xs font-black uppercase text-emerald-400">Shipment Status</span>
              <h3 className="text-lg font-black text-white">Tracking Reference {selectedOrderForTracking.id}</h3>
              <p className="text-xs text-slate-400">Carrier: FedEx Express • Tracking #982147104</p>
            </div>

            {/* Timeline Steps */}
            <div className="space-y-6 relative pl-6 border-l-2 border-slate-800">
              <div className="relative">
                <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-emerald-500 ring-4 ring-slate-900" />
                <h4 className="text-xs font-bold text-white">Order Placed</h4>
                <p className="text-[11px] text-slate-400">{selectedOrderForTracking.date} • Confirmed & Paid</p>
              </div>

              <div className="relative">
                <div className={`absolute -left-[31px] top-0 w-4 h-4 rounded-full ring-4 ring-slate-900 ${
                  selectedOrderForTracking.status !== 'CANCELLED' ? 'bg-emerald-500' : 'bg-slate-700'
                }`} />
                <h4 className="text-xs font-bold text-white">Packed & Quality Inspected</h4>
                <p className="text-[11px] text-slate-400">HPLC Purity Seal Verified</p>
              </div>

              <div className="relative">
                <div className={`absolute -left-[31px] top-0 w-4 h-4 rounded-full ring-4 ring-slate-900 ${
                  selectedOrderForTracking.status === 'SHIPPED' || selectedOrderForTracking.status === 'DELIVERED' ? 'bg-emerald-500' : 'bg-slate-700'
                }`} />
                <h4 className="text-xs font-bold text-white">Out For Delivery</h4>
                <p className="text-[11px] text-slate-400">In Transit with FedEx Air Courier</p>
              </div>

              <div className="relative">
                <div className={`absolute -left-[31px] top-0 w-4 h-4 rounded-full ring-4 ring-slate-900 ${
                  selectedOrderForTracking.status === 'DELIVERED' ? 'bg-emerald-500' : 'bg-slate-700'
                }`} />
                <h4 className="text-xs font-bold text-white">Delivered</h4>
                <p className="text-[11px] text-slate-400">Signed & Received</p>
              </div>
            </div>

            <button
              onClick={() => setSelectedOrderForTracking(null)}
              className="w-full py-3 rounded-xl bg-slate-800 text-white font-bold text-xs hover:bg-slate-700"
            >
              Close Tracking Drawer
            </button>
          </div>
        </div>
      )}

      {/* MODAL 3: INVOICE PDF PREVIEW */}
      {selectedOrderForInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-xl w-full space-y-6 relative animate-in fade-in zoom-in-95">
            <button onClick={() => setSelectedOrderForInvoice(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-black text-white">Tax Invoice</h3>
                <p className="text-xs text-slate-400">Invoice ID: INV-{selectedOrderForInvoice.id}</p>
              </div>
              <span className="text-xs font-black text-emerald-400 uppercase bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                PAID IN FULL
              </span>
            </div>

            <div className="bg-slate-950 p-4 rounded-2xl space-y-3 text-xs text-slate-300">
              <div className="flex justify-between">
                <span>Customer:</span>
                <strong className="text-white">{user?.name || 'Valued Customer'}</strong>
              </div>
              <div className="flex justify-between">
                <span>Billed To:</span>
                <span className="text-right text-slate-400">GYMSUPPLI Elite Nutrition Pvt Ltd</span>
              </div>
              <div className="flex justify-between">
                <span>Date:</span>
                <strong className="text-white">{selectedOrderForInvoice.date}</strong>
              </div>

              <div className="pt-3 border-t border-slate-800 space-y-2">
                {selectedOrderForInvoice.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>{item.name} ({item.variant}) × {item.qty}</span>
                    <strong className="text-white">₹{item.price.toLocaleString()}</strong>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-between font-black text-sm text-emerald-400">
                <span>Total Amount:</span>
                <span>₹{selectedOrderForInvoice.total.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  window.print();
                  setSelectedOrderForInvoice(null);
                }}
                className="flex-1 py-3 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs hover:bg-emerald-400 flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" /> Print / Save PDF
              </button>
              <button
                onClick={() => setSelectedOrderForInvoice(null)}
                className="px-5 py-3 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: RETURN / REPLACE REASON SELECTION */}
      {selectedItemForReturn && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-6 relative animate-in fade-in zoom-in-95">
            <button onClick={() => setSelectedItemForReturn(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-xs font-black uppercase text-emerald-400">Return & Exchange</span>
              <h3 className="text-lg font-black text-white">Return {selectedItemForReturn.item.name}</h3>
              <p className="text-xs text-slate-400">Please select the reason for returning this supplement item:</p>
            </div>

            <div className="space-y-2 text-xs">
              {['Defective / Damaged Tub or Seal', 'Wrong Flavor or Size Received', 'Near Expiry Product', 'Changed My Mind'].map((reason) => (
                <button
                  key={reason}
                  onClick={() => handleConfirmReturn(reason)}
                  className="w-full text-left p-3.5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-emerald-500 text-slate-200 font-semibold hover:text-white transition-all flex items-center justify-between"
                >
                  {reason} <ArrowRight className="w-4 h-4 text-emerald-400" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: CANCEL ORDER WITH REASON SELECTION */}
      {selectedOrderForCancel && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-6 relative animate-in fade-in zoom-in-95 text-left">
            <button onClick={() => setSelectedOrderForCancel(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center justify-center flex-shrink-0">
                <XCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">Cancel Order {selectedOrderForCancel.id}</h3>
                <p className="text-xs text-slate-400">Refund of ₹{selectedOrderForCancel.total.toLocaleString()} will be issued.</p>
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-bold text-white">Please select a reason for cancellation *</label>
              
              <div className="space-y-2 text-xs">
                {cancelReasonsList.map((reason) => (
                  <div
                    key={reason}
                    onClick={() => setCancelReason(reason)}
                    className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
                      cancelReason === reason
                        ? 'bg-rose-500/10 border-rose-500 text-white font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="cancelReason"
                      checked={cancelReason === reason}
                      onChange={() => setCancelReason(reason)}
                      className="accent-rose-500"
                    />
                    <span>{reason}</span>
                  </div>
                ))}
              </div>

              {cancelReason === 'Other reason' && (
                <div className="pt-1">
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">Specify Your Reason *</label>
                  <input
                    type="text"
                    value={customCancelNote}
                    onChange={(e) => setCustomCancelNote(e.target.value)}
                    placeholder="Provide additional details..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleConfirmCancelOrder}
                className="flex-1 py-3.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-black text-xs uppercase shadow-lg shadow-rose-500/20"
              >
                Confirm Cancellation
              </button>
              <button
                onClick={() => setSelectedOrderForCancel(null)}
                className="flex-1 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                Keep Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 6: CHANGE ADDRESS */}
      {selectedOrderForAddressChange && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-6 relative animate-in fade-in zoom-in-95">
            <button onClick={() => setSelectedOrderForAddressChange(null)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-xs font-black uppercase text-teal-400">Update Shipping Destination</span>
              <h3 className="text-lg font-black text-white">Change Address for {selectedOrderForAddressChange.id}</h3>
              <p className="text-xs text-slate-400">Order is not yet packed. You can update your delivery address below:</p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">New Delivery Address</label>
                <input
                  type="text"
                  defaultValue="Flat 402, Highrise Heights, Bandra West, Mumbai - 400050"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white text-xs"
                />
              </div>
            </div>

            <button
              onClick={() => {
                showToast(`Delivery address updated for Order ${selectedOrderForAddressChange.id}!`);
                setSelectedOrderForAddressChange(null);
              }}
              className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase"
            >
              Save & Update Address
            </button>
          </div>
        </div>
      )}

      {/* MODAL 7: RETRY PAYMENT */}
      {selectedOrderForRetryPayment && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-6 relative animate-in fade-in zoom-in-95 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
              <CreditCard className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-black text-white">Retry Payment for {selectedOrderForRetryPayment.id}</h3>
              <p className="text-xs text-slate-400">
                Complete payment of <strong className="text-emerald-400 font-bold">₹{selectedOrderForRetryPayment.total.toLocaleString()}</strong> via Razorpay (UPI, NetBanking, Cards) to process your order.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleConfirmRetryPayment}
                className="flex-1 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase shadow-lg"
              >
                Pay ₹{selectedOrderForRetryPayment.total.toLocaleString()} Now
              </button>
              <button
                onClick={() => setSelectedOrderForRetryPayment(null)}
                className="flex-1 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
