'use client';

import React, { useState, useMemo, use } from 'react';
import Link from 'next/link';
import { Filter, SlidersHorizontal, Star, X, Check, Dumbbell } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { mockProducts } from '@/data/products';
import { mockCategories } from '@/data/categories';

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const currentCategorySlug = resolvedParams.slug;

  const [selectedCategory, setSelectedCategory] = useState<string>(
    currentCategorySlug === 'all' ? '' : currentCategorySlug
  );
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);

  const activeCategoryObj = mockCategories.find((c) => c.slug === selectedCategory);

  const filteredProducts = useMemo(() => {
    let result = [...mockProducts];

    if (selectedCategory && selectedCategory !== 'all') {
      result = result.filter((p) => p.categorySlug === selectedCategory);
    }

    result = result.filter((p) => {
      const price = p.discountPrice ?? p.basePrice;
      return price <= maxPrice;
    });

    if (minRating > 0) {
      result = result.filter((p) => p.rating >= minRating);
    }

    if (inStockOnly) {
      result = result.filter((p) => p.status === 'ACTIVE');
    }

    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => (a.discountPrice ?? a.basePrice) - (b.discountPrice ?? b.basePrice));
        break;
      case 'price-desc':
        result.sort((a, b) => (b.discountPrice ?? b.basePrice) - (a.discountPrice ?? a.basePrice));
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    return result;
  }, [selectedCategory, maxPrice, minRating, inStockOnly, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Category Banner Header */}
      <div className="relative rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-10 overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 blur-[100px] pointer-events-none" />
        <div className="relative z-10 space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-400">
            <Link href="/" className="hover:underline">Home</Link> / <span>Category</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white capitalize">
            {activeCategoryObj ? activeCategoryObj.name : 'All Supplements Catalog'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            {activeCategoryObj
              ? activeCategoryObj.description
              : 'Browse our full lineup of 100% HPLC lab tested Micronized Creatine, Triple Strength Fish Oil, Hydrolyzed Whey Isolate, and High-Energy Pre-Workouts.'}
          </p>
        </div>
      </div>

      {/* Main Filter & Grid Container */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Desktop Sidebar Filter */}
        <aside className="hidden lg:block space-y-6 bg-slate-900/50 border border-slate-800/80 rounded-3xl p-6 h-fit sticky top-28">
          
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-emerald-400" /> Filter Catalog
            </h3>
            {(selectedCategory || maxPrice < 10000 || minRating > 0 || inStockOnly) && (
              <button
                onClick={() => {
                  setSelectedCategory('');
                  setMaxPrice(10000);
                  setMinRating(0);
                  setInStockOnly(false);
                }}
                className="text-[11px] text-emerald-400 hover:underline font-semibold"
              >
                Reset All
              </button>
            )}
          </div>

          {/* Category List */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Categories</h4>
            <div className="space-y-1">
              <button
                onClick={() => setSelectedCategory('')}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                  !selectedCategory || selectedCategory === 'all'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span>All Products</span>
                <span className="text-[10px] text-slate-500 font-bold">{mockProducts.length}</span>
              </button>

              {mockCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                    selectedCategory === cat.slug
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span className="text-[10px] text-slate-500 font-bold">{cat.productCount}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Slider */}
          <div className="space-y-2 pt-4 border-t border-slate-800">
            <div className="flex justify-between items-center text-xs">
              <h4 className="font-bold uppercase tracking-wider text-slate-400">Max Price</h4>
              <span className="font-extrabold text-emerald-400">₹{maxPrice.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="500"
              max="10000"
              step="250"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Rating Filter */}
          <div className="space-y-2 pt-4 border-t border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Minimum Rating</h4>
            <div className="space-y-1">
              {[0, 4.5, 4.8].map((rating) => (
                <button
                  key={rating}
                  onClick={() => setMinRating(rating)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors ${
                    minRating === rating
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {rating === 0 ? (
                    'All Ratings'
                  ) : (
                    <span className="flex items-center gap-1 text-amber-400 font-bold">
                      <Star className="w-3.5 h-3.5 fill-current" /> {rating}+ Stars Only
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* In Stock Toggle */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300">In Stock Only</span>
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
            />
          </div>

        </aside>

        {/* Product Catalog Grid & Top Bar */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Top Controls Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/50 border border-slate-800/80 rounded-2xl p-4">
            <p className="text-xs text-slate-400 font-medium">
              Showing <span className="font-bold text-white">{filteredProducts.length}</span> supplements
            </p>

            <div className="flex items-center justify-between w-full sm:w-auto gap-4">
              {/* Mobile Filter Button */}
              <button
                onClick={() => setIsMobileFilterOpen(true)}
                className="lg:hidden px-3.5 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-bold flex items-center gap-2"
              >
                <Filter className="w-4 h-4 text-emerald-400" /> Filters
              </button>

              {/* Sort Selector */}
              <div className="flex items-center gap-2 ml-auto">
                <span className="text-xs text-slate-400 font-semibold hidden sm:inline">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3 py-2 font-semibold focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="featured">Featured Stacks</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          {filteredProducts.length === 0 ? (
            <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-12 text-center space-y-3">
              <p className="text-base font-bold text-white">No supplements match your filter criteria.</p>
              <p className="text-xs text-slate-400">Try adjusting your price range or clearing selected categories.</p>
              <button
                onClick={() => {
                  setSelectedCategory('');
                  setMaxPrice(10000);
                  setMinRating(0);
                  setInStockOnly(false);
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
