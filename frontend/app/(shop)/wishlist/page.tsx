'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, Trash2, ShoppingBag, ArrowLeft, Lock, ArrowRight } from 'lucide-react';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { mockProducts } from '@/data/products';

export default function WishlistPage() {
  const { isAuthenticated } = useAuth();
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-12 text-center space-y-6 max-w-lg mx-auto shadow-2xl">
          <div className="w-20 h-20 rounded-3xl bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center justify-center mx-auto">
            <Lock className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-white">Sign In Required to Access Wishlist</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              You must be logged in to your GymSuppli account to view, save, or manage your wishlist items.
            </p>
          </div>
          <div className="space-y-3 pt-2">
            <Link
              href="/login?redirect=/wishlist"
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-opacity shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
            >
              Sign In to Access Wishlist <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/register"
              className="block w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors"
            >
              Don't have an account? Register Here
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleMoveToCart = (productId: string) => {
    const product = mockProducts.find((p) => p.id === productId);
    if (product && product.variants.length > 0) {
      addToCart(product, product.variants[0], 1);
      removeFromWishlist(productId);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <Heart className="w-8 h-8 text-rose-500 fill-current" /> Saved Wishlist
          </h1>
          <p className="text-xs text-slate-400 mt-1">Keep track of supplements you want to purchase later.</p>
        </div>
        <Link href="/category/all" className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1.5">
          <ArrowLeft className="w-4 h-4" /> Back to Shop
        </Link>
      </div>

      {wishlist.length === 0 ? (
        <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-16 text-center space-y-4 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
            <Heart className="w-8 h-8 text-slate-500" />
          </div>
          <h3 className="text-lg font-bold text-white">Your wishlist is empty</h3>
          <Link
            href="/category/all"
            className="inline-block px-6 py-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
          >
            Explore Supplements
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlist.map((item) => (
            <div
              key={item.id}
              className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between space-y-4 group hover:border-slate-700 transition-all"
            >
              <div className="space-y-3">
                <div className="aspect-square rounded-2xl bg-slate-950 overflow-hidden relative border border-slate-800">
                  <img src={item.image} alt={item.productName} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  <button
                    onClick={() => removeFromWishlist(item.productId)}
                    className="absolute top-3 right-3 p-2 rounded-full bg-slate-950/60 text-slate-400 hover:text-rose-400 backdrop-blur-md"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                    {item.categoryName}
                  </span>
                  <Link href={`/products/${item.productSlug}`}>
                    <h4 className="text-sm font-bold text-white hover:text-emerald-400 transition-colors mt-1">
                      {item.productName}
                    </h4>
                  </Link>
                  <p className="text-xs font-black text-emerald-400 mt-1">
                    ₹{(item.discountPrice ?? item.basePrice).toFixed(0)}
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleMoveToCart(item.productId)}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md"
              >
                <ShoppingBag className="w-3.5 h-3.5" /> Move to Cart
              </button>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
