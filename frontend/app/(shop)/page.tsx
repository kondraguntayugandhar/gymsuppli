import React from 'react';
import Link from 'next/link';
import {
  Zap,
  ShieldCheck,
  Award,
  ArrowRight,
  Flame,
  CheckCircle2,
  Sparkles,
  Dumbbell,
  HeartPulse,
  Sliders,
  Check,
  Star,
  ShoppingBag,
} from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { mockProducts } from '@/data/products';
import { mockCategories } from '@/data/categories';
import { mockReviews } from '@/data/reviews';

export default function HomePage() {
  // Map flavour variant images
  const getFlavourImage = (productSlug: string, flavourName: string, defaultImg: string) => {
    const lowerFlavour = flavourName.toLowerCase();
    if (lowerFlavour.includes('blue raspberry')) return '/images/creatine_blue_rasp.jpg';
    if (lowerFlavour.includes('fruit punch')) return '/images/creatine_fruit_punch.jpg';
    if (lowerFlavour.includes('chocolate')) return '/images/whey_chocolate.jpg';
    if (lowerFlavour.includes('vanilla')) return '/images/whey_vanilla.jpg';
    if (lowerFlavour.includes('apple')) return '/images/preworkout_apple.jpg';
    if (lowerFlavour.includes('berry') || lowerFlavour.includes('gummies')) return '/images/multivitamin_gummies.jpg';
    if (lowerFlavour.includes('multivitamin') || lowerFlavour.includes('orange')) return '/images/multivitamin.jpg';
    return defaultImg;
  };

  const homepageVariants = mockProducts.flatMap((p) =>
    p.variants.map((v) => ({
      productSlug: p.slug,
      productName: p.name,
      variantId: v.id,
      weight: v.weight,
      flavour: v.flavour,
      price: v.discountPrice ?? v.price,
      basePrice: v.price,
      image: getFlavourImage(p.slug, v.flavour, p.images[0]?.url),
      categoryName: p.categoryName,
      tagline: p.tagline,
      rating: p.rating,
      reviewCount: p.reviewCount,
    }))
  );

  return (
    <div className="space-y-16 pb-20 overflow-hidden">
      
      {/* HERO SECTION */}
      <section className="relative min-h-[85vh] flex items-center justify-center bg-slate-950 px-4 sm:px-6 lg:px-8 pt-12 pb-20">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-emerald-500/20 via-teal-500/10 to-transparent blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-10 right-10 w-72 h-72 bg-emerald-600/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          
          <div className="space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-extrabold tracking-wide">
              <Sparkles className="w-4 h-4" /> 100% HPLC Lab Tested & Certified Pure
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1]">
              FUEL YOUR POWER. <br />
              <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                UNLEASH REAL RESULTS.
              </span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Pharmaceutical-grade Micronized Creatine Monohydrate & Triple-Strength Omega-3 Fish Oil. Engineered with 0 fillers, full dosage transparency, and maximum cellular absorption.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <Link
                href="/products/pure-micronized-creatine-monohydrate"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 text-slate-950 font-black text-sm hover:opacity-95 transition-all shadow-xl shadow-emerald-500/25 flex items-center justify-center gap-2 group"
              >
                Shop Pure Creatine <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/category/all"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-slate-900 hover:bg-emerald-500 text-white hover:text-slate-950 border border-slate-800 hover:border-emerald-500 font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                Explore All Products <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800/80">
              <div>
                <p className="text-xl sm:text-2xl font-black text-white">5,000mg</p>
                <p className="text-[11px] text-slate-400 font-medium">Pure Creatine / Serving</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black text-white">1,500mg</p>
                <p className="text-[11px] text-slate-400 font-medium">EPA & DHA Omega-3</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black text-emerald-400">4.9 / 5.0</p>
                <p className="text-[11px] text-slate-400 font-medium">Over 1,200+ Verified Reviews</p>
              </div>
            </div>

          </div>

          <div className="relative flex justify-center">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-teal-500/5 rounded-3xl blur-2xl transform rotate-3" />

            <div className="relative w-full max-w-md bg-slate-900/90 border border-slate-800/90 rounded-3xl p-6 shadow-2xl backdrop-blur-xl space-y-6">
              
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                  FLAGSHIP CREATINE
                </span>
                <span className="text-xs text-amber-400 font-bold flex items-center gap-1">
                  ★ 4.9 (342 reviews)
                </span>
              </div>

              <div className="aspect-square rounded-2xl bg-slate-950 overflow-hidden relative group">
                <img
                  src="/images/creatine.jpg"
                  alt="Pure Micronized Creatine"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute bottom-3 left-3 right-3 bg-slate-950/80 backdrop-blur-md p-2.5 rounded-xl border border-slate-800 text-xs font-semibold text-slate-200 text-center">
                  Available in 250g, 500g, 1kg & 3 Flavours
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white">Pure Micronized Creatine Monohydrate</h3>
                <p className="text-xs text-slate-400">
                  200-mesh ultra-fine particle size for zero stomach bloating and 100% solubility.
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <div>
                  <span className="text-xs text-slate-400 block">Starting from</span>
                  <span className="text-xl font-black text-emerald-400">₹1,199</span>
                  <span className="text-xs text-slate-500 line-through ml-1 font-normal">₹1,499</span>
                </div>
                <Link
                  href="/products/pure-micronized-creatine-monohydrate"
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition-colors shadow-md flex items-center gap-1.5"
                >
                  Select Options <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* FLAVOUR & VARIANT SHOWCASE SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pt-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-xs font-black uppercase tracking-widest text-emerald-400">Pick Your Flavour & Container Size</h2>
            <h3 className="text-2xl font-black text-white">EXPLORE ALL FLAVOUR VARIANTS</h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md">
            Clicking any flavour card below automatically opens the product detail page with your chosen flavour pre-selected!
          </p>
        </div>

        {/* Flavour Cards Grid styled identically to ProductCard */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {homepageVariants.slice(0, 8).map((variant) => {
            const hasDiscount = variant.basePrice > variant.price;
            const discountPercentage = hasDiscount
              ? Math.round(((variant.basePrice - variant.price) / variant.basePrice) * 100)
              : 0;

            return (
              <div
                key={variant.variantId}
                className="group relative bg-slate-900/70 border border-slate-800/80 hover:border-emerald-500/50 rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10 flex flex-col justify-between"
              >
                {/* Image & Badges */}
                <div className="relative aspect-square w-full bg-slate-950/60 overflow-hidden">
                  <Link
                    href={`/products/${variant.productSlug}?variant=${variant.variantId}`}
                    className="block w-full h-full"
                  >
                    <img
                      src={variant.image}
                      alt={variant.flavour}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </Link>

                  <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase bg-emerald-500 text-slate-950 shadow-md">
                      {variant.flavour}
                    </span>
                    {hasDiscount && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase bg-rose-500 text-white shadow-md">
                        -{discountPercentage}% OFF
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3 font-sans">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                        {variant.categoryName}
                      </span>
                      <div className="flex items-center text-amber-400 font-bold text-xs">
                        <Star className="w-3.5 h-3.5 fill-current mr-1" />
                        {variant.rating}
                        <span className="text-slate-500 font-normal ml-1">({variant.reviewCount})</span>
                      </div>
                    </div>

                    <Link href={`/products/${variant.productSlug}?variant=${variant.variantId}`}>
                      <h3 className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors line-clamp-1">
                        {variant.productName}
                      </h3>
                    </Link>

                    <p className="text-xs text-slate-400 line-clamp-2 mt-1 font-normal">
                      {variant.tagline}
                    </p>
                  </div>

                  <div className="text-[11px] font-semibold text-slate-300 bg-slate-950/60 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center justify-between gap-2 overflow-hidden">
                    <span className="text-slate-400 font-medium whitespace-nowrap flex-shrink-0">Option:</span>
                    <span className="text-slate-200 font-semibold truncate text-right">
                      {variant.weight} • {variant.flavour}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-base font-black text-white">
                          ₹{variant.price.toFixed(0)}
                        </span>
                        {hasDiscount && (
                          <span className="text-xs text-slate-500 line-through">
                            ₹{variant.basePrice.toFixed(0)}
                          </span>
                        )}
                      </div>
                    </div>

                    <Link
                      href={`/products/${variant.productSlug}?variant=${variant.variantId}`}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-md shadow-emerald-500/20 active:scale-95"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Select
                    </Link>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </section>

      {/* FEATURED ESSENTIALS DUAL SPOTLIGHT (CREATINE & FISH OIL) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-xs font-black uppercase tracking-widest text-emerald-400">The Daily Essentials</h2>
            <h3 className="text-2xl font-black text-white">THE FOUNDATION OF EVERY STACK</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Spotlight 1: Creatine */}
          <div className="group relative bg-slate-900/70 border border-slate-800/80 hover:border-emerald-500/50 rounded-3xl p-6 sm:p-8 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10">
            <div className="flex flex-col sm:flex-row gap-6 items-center">
              <div className="w-full sm:w-1/2 aspect-square rounded-2xl bg-slate-950 overflow-hidden relative border border-slate-800">
                <img
                  src="/images/creatine.jpg"
                  alt="Creatine"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500 text-slate-950 shadow-md">
                  BEST SELLER
                </span>
              </div>
              <div className="w-full sm:w-1/2 space-y-4 font-sans">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                    STRENGTH & POWER
                  </span>
                  <div className="flex items-center text-amber-400 font-bold text-xs">
                    <Star className="w-3.5 h-3.5 fill-current mr-1" />
                    4.9 <span className="text-slate-500 font-normal ml-1">(342)</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-xl font-black text-white group-hover:text-emerald-400 transition-colors">
                    Micronized Creatine
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    5g pure Creapure® grade per serving with instant mixability in water.
                  </p>
                </div>

                <div className="text-[11px] font-semibold text-slate-300 bg-slate-950/60 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-slate-400 font-medium">Option:</span>
                  <span className="text-slate-200 font-semibold">250g (50 Servings) • Unflavoured</span>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-lg font-black text-white">₹1,199</span>
                    <span className="text-xs text-slate-500 line-through">₹1,499</span>
                  </div>
                  <Link
                    href="/products/pure-micronized-creatine-monohydrate"
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-md shadow-emerald-500/20 flex items-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> View Details
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Spotlight 2: Fish Oil */}
          <div className="group relative bg-slate-900/70 border border-slate-800/80 hover:border-emerald-500/50 rounded-3xl p-6 sm:p-8 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10">
            <div className="flex flex-col sm:flex-row gap-6 items-center">
              <div className="w-full sm:w-1/2 aspect-square rounded-2xl bg-slate-950 overflow-hidden relative border border-slate-800">
                <img
                  src="/images/fish_oil.jpg"
                  alt="Fish Oil"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500 text-slate-950 shadow-md">
                  TOP RATED
                </span>
              </div>
              <div className="w-full sm:w-1/2 space-y-4 font-sans">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded">
                    JOINTS & CARDIAC HEALTH
                  </span>
                  <div className="flex items-center text-amber-400 font-bold text-xs">
                    <Star className="w-3.5 h-3.5 fill-current mr-1" />
                    4.8 <span className="text-slate-500 font-normal ml-1">(215)</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-xl font-black text-white group-hover:text-emerald-400 transition-colors">
                    Triple Strength Omega-3
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    900mg EPA & 600mg DHA per softgel with zero fishy burps.
                  </p>
                </div>

                <div className="text-[11px] font-semibold text-slate-300 bg-slate-950/60 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-slate-400 font-medium">Option:</span>
                  <span className="text-slate-200 font-semibold">60 Softgels (30 Days) • Natural Lemon</span>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-lg font-black text-white">₹1,199</span>
                    <span className="text-xs text-slate-500 line-through">₹1,499</span>
                  </div>
                  <Link
                    href="/products/triple-strength-omega-3-fish-oil"
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-md shadow-emerald-500/20 flex items-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> View Details
                  </Link>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* BEST SELLERS CATALOG GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pt-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-xs font-black uppercase tracking-widest text-emerald-400">Tested & Proven</h2>
            <h3 className="text-2xl font-black text-white">BEST SELLING SUPPLEMENTS</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {mockProducts.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

    </div>
  );
}
