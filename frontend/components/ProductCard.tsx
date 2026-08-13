'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Star, Heart, ShoppingBag, Check, Lock, X, ArrowRight } from 'lucide-react';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAuth } from '@/context/AuthContext';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();

  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [isAdded, setIsAdded] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const activeVariant = product.variants[selectedVariantIndex] || product.variants[0];
  const isWishlisted = isInWishlist(product.id);

  const price = activeVariant?.price ?? product.basePrice;
  const discountPrice = activeVariant?.discountPrice ?? product.discountPrice;
  const hasDiscount = discountPrice && discountPrice < price;
  const discountPercentage = hasDiscount
    ? Math.round(((price - discountPrice) / price) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Check if user is logged in
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }

    if (!activeVariant) return;
    addToCart(product, activeVariant, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Check if user is logged in
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }

    toggleWishlist(product);
  };

  return (
    <>
      <div className="group relative bg-surface border border-border hover:border-brand-primary/50 rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-xl flex flex-col justify-between">
        
        <div className="relative aspect-square w-full bg-background overflow-hidden">
          <Link href={`/products/${product.slug}`} className="block w-full h-full">
            <img
              src={product.images[0]?.url}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </Link>

          <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
            {product.badge && (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase bg-brand-primary text-surface shadow-md">
                {product.badge}
              </span>
            )}
            {hasDiscount && (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase bg-rose-600 text-white shadow-md">
                -{discountPercentage}% OFF
              </span>
            )}
          </div>

          <button
            onClick={handleWishlistToggle}
            className={`absolute top-3 right-3 p-2.5 rounded-full border backdrop-blur-md transition-all shadow-md ${
              isWishlisted
                ? 'bg-rose-500/20 border-rose-500 text-rose-500'
                : 'bg-surface/80 border-border text-text-secondary hover:text-brand-primary hover:border-brand-primary'
            }`}
            aria-label="Toggle Wishlist"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>

          {product.variants.length > 1 && (
            <div className="absolute bottom-3 left-3 right-3 bg-surface/90 backdrop-blur-md p-1.5 rounded-2xl border border-border flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              {product.variants.slice(0, 3).map((variant, idx) => (
                <button
                  key={variant.id}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedVariantIndex(idx);
                  }}
                  className={`text-[10px] font-bold px-2 py-1 rounded-xl transition-all ${
                    selectedVariantIndex === idx
                      ? 'bg-brand-primary text-surface shadow-sm'
                      : 'text-text-secondary hover:bg-background'
                  }`}
                >
                  {variant.weight.split(' ')[0]}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between space-y-3 font-sans">
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-primary bg-brand-primary/10 px-2 py-0.5 rounded">
                {product.categoryName}
              </span>
              <div className="flex items-center text-amber-500 font-bold text-xs">
                <Star className="w-3.5 h-3.5 fill-current mr-1" />
                {product.rating}
                <span className="text-text-secondary font-normal ml-1">({product.reviewCount})</span>
              </div>
            </div>

            <Link href={`/products/${product.slug}`}>
              <h3 className="text-sm font-bold text-text-primary group-hover:text-brand-primary transition-colors line-clamp-1">
                {product.name}
              </h3>
            </Link>

            <p className="text-xs text-text-secondary line-clamp-2 mt-1 font-normal">
              {product.tagline}
            </p>
          </div>

          {activeVariant && (
            <div className="text-[11px] font-semibold text-text-secondary bg-background px-3 py-1.5 rounded-xl border border-border flex items-center justify-between gap-2 overflow-hidden">
              <span className="text-text-secondary font-medium whitespace-nowrap flex-shrink-0">Option:</span>
              <span className="text-text-primary font-semibold truncate text-right">
                {activeVariant.weight} • {activeVariant.flavour}
              </span>
            </div>
          )}

          <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-base font-black text-text-primary">
                  ₹{(discountPrice ?? price).toFixed(0)}
                </span>
                {hasDiscount && (
                  <span className="text-xs text-text-secondary line-through">
                    ₹{price.toFixed(0)}
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={activeVariant?.stock === 0}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                isAdded
                  ? 'bg-brand-primary text-surface'
                  : activeVariant?.stock === 0
                  ? 'bg-background text-text-secondary border border-border cursor-not-allowed'
                  : 'bg-cta text-white hover:bg-cta-hover shadow-md shadow-cta/20 active:scale-95'
              }`}
            >
              {isAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Added!
                </>
              ) : activeVariant?.stock === 0 ? (
                'Out of Stock'
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" /> Add
                </>
              )}
            </button>
          </div>

        </div>

      </div>

      {/* Authentication Required Modal Overlay */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-text-primary/60 backdrop-blur-md flex items-center justify-center p-4 font-sans">
          <div className="w-full max-w-sm bg-surface border border-border rounded-3xl p-6 space-y-4 text-center shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-text-secondary hover:text-text-primary"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 text-brand-primary border border-brand-primary/20 flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-black text-text-primary">Sign In Required</h3>
              <p className="text-xs text-text-secondary">
                You must be logged in to your account to add items to your cart or wishlist.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => router.push('/login')}
                className="w-full py-3 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-surface font-black text-xs uppercase tracking-wider transition-colors shadow-lg shadow-brand-primary/20 flex items-center justify-center gap-1.5"
              >
                Sign In to Your Account <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowAuthModal(false)}
                className="w-full py-2.5 rounded-xl bg-background border border-border text-text-secondary hover:text-text-primary font-bold text-xs"
              >
                Cancel & Continue Browsing
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
