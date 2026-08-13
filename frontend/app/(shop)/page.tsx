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
    <div className="space-y-16 pb-20 overflow-hidden bg-background">
      
      {/* HERO SECTION */}
      <section className="relative min-h-[85vh] flex items-center justify-center bg-background px-4 sm:px-6 lg:px-8 pt-12 pb-20 border-b border-border">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-brand-primary/15 via-teal-500/10 to-transparent blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-10 right-10 w-72 h-72 bg-brand-primary/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          
          <div className="space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-primary/10 border border-brand-primary/30 text-brand-primary text-xs font-extrabold tracking-wide">
              <Sparkles className="w-4 h-4" /> 100% HPLC Lab Tested & Certified Pure
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-text-primary tracking-tight leading-[1.1]">
              FUEL YOUR POWER. <br />
              <span className="bg-gradient-to-r from-brand-primary via-emerald-600 to-teal-600 bg-clip-text text-transparent">
                UNLEASH REAL RESULTS.
              </span>
            </h1>

            <p className="text-text-secondary text-sm sm:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Pharmaceutical-grade Micronized Creatine Monohydrate & Triple-Strength Omega-3 Fish Oil. Engineered with 0 fillers, full dosage transparency, and maximum cellular absorption.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <Link
                href="/products/pure-micronized-creatine-monohydrate"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-cta hover:bg-cta-hover text-white font-black text-sm transition-all shadow-xl shadow-cta/20 flex items-center justify-center gap-2 group"
              >
                Shop Pure Creatine <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/category/all"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-surface hover:bg-brand-primary text-text-primary hover:text-surface border border-border hover:border-brand-primary font-black text-sm transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                Explore All Products <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-border">
              <div>
                <p className="text-xl sm:text-2xl font-black text-text-primary">5,000mg</p>
                <p className="text-[11px] text-text-secondary font-medium">Pure Creatine / Serving</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black text-text-primary">1,500mg</p>
                <p className="text-[11px] text-text-secondary font-medium">EPA & DHA Omega-3</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black text-brand-primary">4.9 / 5.0</p>
                <p className="text-[11px] text-text-secondary font-medium">Over 1,200+ Verified Reviews</p>
              </div>
            </div>

          </div>

          <div className="relative flex justify-center">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/20 to-teal-500/5 rounded-3xl blur-2xl transform rotate-3" />

            <div className="relative w-full max-w-md bg-surface border border-border rounded-3xl p-6 shadow-xl backdrop-blur-xl space-y-6">
              
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-brand-primary bg-brand-primary/10 px-3 py-1 rounded-full border border-brand-primary/20">
                  FLAGSHIP CREATINE
                </span>
                <span className="text-xs text-amber-500 font-bold flex items-center gap-1">
                  ★ 4.9 (342 reviews)
                </span>
              </div>

              <div className="aspect-square rounded-2xl bg-background overflow-hidden relative group border border-border">
                <img
                  src="/images/creatine.jpg"
                  alt="Pure Micronized Creatine"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute bottom-3 left-3 right-3 bg-surface/90 backdrop-blur-md p-2.5 rounded-xl border border-border text-xs font-semibold text-text-secondary text-center">
                  Available in 250g, 500g, 1kg & 3 Flavours
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold text-text-primary">Pure Micronized Creatine Monohydrate</h3>
                <p className="text-xs text-text-secondary">
                  200-mesh ultra-fine particle size for zero stomach bloating and 100% solubility.
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border">
                <div>
                  <span className="text-xs text-text-secondary block">Starting from</span>
                  <span className="text-xl font-black text-brand-primary">₹1,199</span>
                  <span className="text-xs text-text-secondary line-through ml-1 font-normal">₹1,499</span>
                </div>
                <Link
                  href="/products/pure-micronized-creatine-monohydrate"
                  className="px-5 py-2.5 rounded-xl bg-cta hover:bg-cta-hover text-white font-extrabold text-xs transition-colors shadow-md flex items-center gap-1.5"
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
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 border-b border-border pb-4">
          <div>
            <h2 className="text-xs font-black uppercase tracking-widest text-brand-primary">Pick Your Flavour & Container Size</h2>
            <h3 className="text-2xl font-black text-text-primary">EXPLORE ALL FLAVOUR VARIANTS</h3>
          </div>
          <p className="text-xs sm:text-sm text-text-secondary max-w-md">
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
                className="group relative bg-surface border border-border hover:border-brand-primary/50 rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-xl flex flex-col justify-between"
              >
                {/* Image & Badges */}
                <div className="relative aspect-square w-full bg-background overflow-hidden">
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
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase bg-brand-primary text-surface shadow-md">
                      {variant.flavour}
                    </span>
                    {hasDiscount && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase bg-rose-600 text-white shadow-md">
                        -{discountPercentage}% OFF
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3 font-sans">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand-primary bg-brand-primary/10 px-2 py-0.5 rounded">
                        {variant.categoryName}
                      </span>
                      <div className="flex items-center text-amber-500 font-bold text-xs">
                        <Star className="w-3.5 h-3.5 fill-current mr-1" />
                        {variant.rating}
                        <span className="text-text-secondary font-normal ml-1">({variant.reviewCount})</span>
                      </div>
                    </div>

                    <Link href={`/products/${variant.productSlug}?variant=${variant.variantId}`}>
                      <h3 className="text-sm font-bold text-text-primary group-hover:text-brand-primary transition-colors line-clamp-1">
                        {variant.productName}
                      </h3>
                    </Link>

                    <p className="text-xs text-text-secondary line-clamp-2 mt-1 font-normal">
                      {variant.tagline}
                    </p>
                  </div>

                  <div className="text-[11px] font-semibold text-text-secondary bg-background px-3 py-1.5 rounded-xl border border-border flex items-center justify-between gap-2 overflow-hidden">
                    <span className="text-text-secondary font-medium whitespace-nowrap flex-shrink-0">Option:</span>
                    <span className="text-text-primary font-semibold truncate text-right">
                      {variant.weight} • {variant.flavour}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-base font-black text-text-primary">
                          ₹{variant.price.toFixed(0)}
                        </span>
                        {hasDiscount && (
                          <span className="text-xs text-text-secondary line-through">
                            ₹{variant.basePrice.toFixed(0)}
                          </span>
                        )}
                      </div>
                    </div>

                    <Link
                      href={`/products/${variant.productSlug}?variant=${variant.variantId}`}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 bg-cta text-white hover:bg-cta-hover shadow-md shadow-cta/20 active:scale-95"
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
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 border-b border-border pb-4">
          <div>
            <h2 className="text-xs font-black uppercase tracking-widest text-brand-primary">The Daily Essentials</h2>
            <h3 className="text-2xl font-black text-text-primary">THE FOUNDATION OF EVERY STACK</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Spotlight 1: Creatine */}
          <div className="group relative bg-surface border border-border hover:border-brand-primary/50 rounded-3xl p-6 sm:p-8 transition-all duration-300 hover:shadow-xl">
            <div className="flex flex-col sm:flex-row gap-6 items-center">
              <div className="w-full sm:w-1/2 aspect-square rounded-2xl bg-background overflow-hidden relative border border-border">
                <img
                  src="/images/creatine.jpg"
                  alt="Creatine"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-brand-primary text-surface shadow-md">
                  BEST SELLER
                </span>
              </div>
              <div className="w-full sm:w-1/2 space-y-4 font-sans">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-primary bg-brand-primary/10 px-2 py-0.5 rounded">
                    STRENGTH & POWER
                  </span>
                  <div className="flex items-center text-amber-500 font-bold text-xs">
                    <Star className="w-3.5 h-3.5 fill-current mr-1" />
                    4.9 <span className="text-text-secondary font-normal ml-1">(342)</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-xl font-black text-text-primary group-hover:text-brand-primary transition-colors">
                    Micronized Creatine
                  </h4>
                  <p className="text-xs text-text-secondary mt-1">
                    5g pure Creapure® grade per serving with instant mixability in water.
                  </p>
                </div>

                <div className="text-[11px] font-semibold text-text-secondary bg-background px-3 py-1.5 rounded-xl border border-border flex items-center justify-between gap-2">
                  <span className="text-text-secondary font-medium">Option:</span>
                  <span className="text-text-primary font-semibold">250g (50 Servings) • Unflavoured</span>
                </div>

                <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-lg font-black text-text-primary">₹1,199</span>
                    <span className="text-xs text-text-secondary line-through">₹1,499</span>
                  </div>
                  <Link
                    href="/products/pure-micronized-creatine-monohydrate"
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-cta hover:bg-cta-hover text-white shadow-md shadow-cta/20 flex items-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> View Details
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Spotlight 2: Fish Oil */}
          <div className="group relative bg-surface border border-border hover:border-brand-primary/50 rounded-3xl p-6 sm:p-8 transition-all duration-300 hover:shadow-xl">
            <div className="flex flex-col sm:flex-row gap-6 items-center">
              <div className="w-full sm:w-1/2 aspect-square rounded-2xl bg-background overflow-hidden relative border border-border">
                <img
                  src="/images/fish_oil.jpg"
                  alt="Fish Oil"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-brand-primary text-surface shadow-md">
                  TOP RATED
                </span>
              </div>
              <div className="w-full sm:w-1/2 space-y-4 font-sans">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-primary bg-brand-primary/10 px-2 py-0.5 rounded">
                    JOINTS & CARDIAC HEALTH
                  </span>
                  <div className="flex items-center text-amber-500 font-bold text-xs">
                    <Star className="w-3.5 h-3.5 fill-current mr-1" />
                    4.8 <span className="text-text-secondary font-normal ml-1">(215)</span>
                  </div>
                </div>

                <div>
                  <h4 className="text-xl font-black text-text-primary group-hover:text-brand-primary transition-colors">
                    Triple Strength Omega-3
                  </h4>
                  <p className="text-xs text-text-secondary mt-1">
                    900mg EPA & 600mg DHA per softgel with zero fishy burps.
                  </p>
                </div>

                <div className="text-[11px] font-semibold text-text-secondary bg-background px-3 py-1.5 rounded-xl border border-border flex items-center justify-between gap-2">
                  <span className="text-text-secondary font-medium">Option:</span>
                  <span className="text-text-primary font-semibold">60 Softgels (30 Days) • Natural Lemon</span>
                </div>

                <div className="pt-2 border-t border-border flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-lg font-black text-text-primary">₹1,199</span>
                    <span className="text-xs text-text-secondary line-through">₹1,499</span>
                  </div>
                  <Link
                    href="/products/triple-strength-omega-3-fish-oil"
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-cta hover:bg-cta-hover text-white shadow-md shadow-cta/20 flex items-center gap-1.5"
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
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 border-b border-border pb-4">
          <div>
            <h2 className="text-xs font-black uppercase tracking-widest text-brand-primary">Tested & Proven</h2>
            <h3 className="text-2xl font-black text-text-primary">BEST SELLING SUPPLEMENTS</h3>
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
