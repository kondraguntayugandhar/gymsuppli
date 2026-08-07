'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { notFound, useSearchParams, useRouter } from 'next/navigation';
import {
  Star,
  Heart,
  ShoppingBag,
  Check,
  ShieldCheck,
  Truck,
  RotateCcw,
  Plus,
  Minus,
  ChevronRight,
  Lock,
  X,
  ArrowRight,
  Award,
} from 'lucide-react';
import { mockProducts } from '@/data/products';
import { mockReviews } from '@/data/reviews';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAuth } from '@/context/AuthContext';
import ProductCard from '@/components/ProductCard';

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedVariantId = searchParams.get('variant');

  const product = mockProducts.find((p) => p.slug === slug);
  if (!product) {
    notFound();
  }

  const { addToCart, setIsCartOpen } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();

  const targetVariant = product.variants.find((v) => v.id === requestedVariantId) || product.variants[0];

  const [selectedWeight, setSelectedWeight] = useState<string>(targetVariant?.weight || '');
  const [selectedFlavour, setSelectedFlavour] = useState<string>(targetVariant?.flavour || '');
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    if (requestedVariantId) {
      const match = product.variants.find((v) => v.id === requestedVariantId);
      if (match) {
        setSelectedWeight(match.weight);
        setSelectedFlavour(match.flavour);
      }
    }
  }, [requestedVariantId, product.variants]);

  const availableWeights = Array.from(new Set(product.variants.map((v) => v.weight)));
  const availableFlavours = Array.from(new Set(product.variants.map((v) => v.flavour)));

  let activeVariant = product.variants.find(
    (v) => v.weight === selectedWeight && v.flavour === selectedFlavour
  );
  if (!activeVariant) {
    activeVariant = product.variants.find((v) => v.weight === selectedWeight) || product.variants[0];
  }

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);

  const isWishlisted = isInWishlist(product.id);
  const price = activeVariant?.price ?? product.basePrice;
  const discountPrice = activeVariant?.discountPrice ?? product.discountPrice;
  const hasDiscount = discountPrice && discountPrice < price;

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }
    if (!activeVariant) return;
    addToCart(product, activeVariant, quantity);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }
    if (!activeVariant) return;
    addToCart(product, activeVariant, quantity);
    setIsCartOpen(true);
  };

  const handleWishlistToggle = () => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }
    toggleWishlist(product);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-slate-400">
        <Link href="/" className="hover:text-white">Home</Link>
        <ChevronRight className="w-3 h-3 text-slate-600" />
        <Link href={`/category/${product.categorySlug}`} className="hover:text-white capitalize">
          {product.categoryName}
        </Link>
        <ChevronRight className="w-3 h-3 text-slate-600" />
        <span className="text-slate-200 truncate max-w-xs">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        
        {/* Left Column: Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden relative group">
            <img
              src={product.images[activeImageIndex]?.url || product.images[0]?.url}
              alt={product.images[activeImageIndex]?.alt || product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {product.badge && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-500 text-slate-950 shadow-lg">
                {product.badge}
              </span>
            )}
            {hasDiscount && (
              <span className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-rose-500 text-white shadow-lg">
                SAVE ₹{(price - discountPrice).toFixed(0)}
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-20 h-20 rounded-2xl bg-slate-900 border overflow-hidden transition-all flex-shrink-0 ${
                    activeImageIndex === idx
                      ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                      : 'border-slate-800 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Configuration */}
        <div className="space-y-6">
          
          <div className="space-y-2 border-b border-slate-800 pb-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                {product.categoryName}
              </span>
              <div className="flex items-center gap-1 text-amber-400 font-bold text-sm">
                <Star className="w-4 h-4 fill-current" />
                {product.rating}
                <span className="text-slate-500 font-normal text-xs ml-1">
                  ({product.reviewCount} verified reviews)
                </span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white">{product.name}</h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{product.tagline}</p>
          </div>

          {/* Pricing Box */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-emerald-400">
                  ₹{(discountPrice ?? price).toFixed(0)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-slate-500 line-through">
                    ₹{price.toFixed(0)}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                SKU: <span className="text-slate-200 font-mono">{activeVariant?.sku}</span>
              </p>
            </div>

            <div className="text-right">
              {activeVariant && activeVariant.stock > 0 ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  In Stock ({activeVariant.stock} left)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30">
                  Out of Stock
                </span>
              )}
            </div>
          </div>

          {/* Variant Selector: Weight */}
          {availableWeights.length > 0 && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span>Select Size / Container Weight:</span>
                <span className="text-emerald-400 font-extrabold">{selectedWeight}</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {availableWeights.map((w) => (
                  <button
                    key={w}
                    onClick={() => setSelectedWeight(w)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                      selectedWeight === w
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-md'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Variant Selector: Flavour */}
          {availableFlavours.length > 0 && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span>Select Flavour:</span>
                <span className="text-emerald-400 font-extrabold">{selectedFlavour}</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {availableFlavours.map((fl) => (
                  <button
                    key={fl}
                    onClick={() => setSelectedFlavour(fl)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                      selectedFlavour === fl
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-md'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {fl}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Counter & CTA Buttons */}
          <div className="space-y-3 pt-2">
            <div className="flex gap-4">
              <div className="flex items-center bg-slate-900 border border-slate-800 rounded-2xl p-1.5">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold text-white">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={!activeVariant || activeVariant.stock === 0}
                className={`flex-1 py-3.5 px-6 rounded-2xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-xl ${
                  isAdded
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 hover:opacity-95 shadow-emerald-500/20 active:scale-95'
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="w-4 h-4" /> Added to Cart!
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" /> Add to Cart
                  </>
                )}
              </button>

              <button
                onClick={handleWishlistToggle}
                className={`p-3.5 rounded-2xl border transition-all ${
                  isWishlisted
                    ? 'bg-rose-500/20 border-rose-500 text-rose-500'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <button
              onClick={handleBuyNow}
              className="w-full py-3.5 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white font-bold text-xs uppercase tracking-wider transition-all"
            >
              Buy Now (Instant Checkout)
            </button>
          </div>

          {/* Trust Guarantee Badges Section */}
          <div className="grid grid-cols-2 gap-3 pt-6 border-t border-slate-800">
            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 flex-shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Free Express Delivery</h4>
                <p className="text-[10px] text-slate-400">On all orders above ₹999</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 flex-shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">HPLC Lab Tested</h4>
                <p className="text-[10px] text-slate-400">100% pure ingredient guarantee</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 flex-shrink-0">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">30-Day Money Back</h4>
                <p className="text-[10px] text-slate-400">Hassle-free return policy</p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 flex-shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Zero Banned Substances</h4>
                <p className="text-[10px] text-slate-400">WADA compliant formulas</p>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Auth Required Modal Overlay */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 text-center shadow-2xl relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-black text-white">Sign In Required</h3>
              <p className="text-xs text-slate-300">
                You must be logged in to your account to add items to your cart or wishlist.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => router.push('/login')}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5"
              >
                Sign In to Your Account <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowAuthModal(false)}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
              >
                Cancel & Continue Browsing
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
