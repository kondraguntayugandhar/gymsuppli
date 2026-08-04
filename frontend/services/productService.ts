import { Product, Category, Review } from '@/types';
import { mockProducts } from '@/data/products';
import { mockCategories } from '@/data/categories';
import { mockReviews } from '@/data/reviews';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const productService = {
  async getProducts(params?: {
    category?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    sortBy?: 'featured' | 'price-asc' | 'price-desc' | 'rating';
  }): Promise<Product[]> {
    try {
      const url = new URL(`${API_BASE_URL}/products`);
      if (params?.category) url.searchParams.append('category', params.category);
      if (params?.search) url.searchParams.append('search', params.search);
      if (params?.minPrice !== undefined) url.searchParams.append('minPrice', String(params.minPrice));
      if (params?.maxPrice !== undefined) url.searchParams.append('maxPrice', String(params.maxPrice));
      if (params?.sortBy) url.searchParams.append('sortBy', params.sortBy);

      const res = await fetch(url.toString(), { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          return json.data;
        }
      }
    } catch (err) {
      console.warn('Backend API offline, falling back to local dataset:', err);
    }

    // Local fallback
    let result = [...mockProducts];
    if (params?.category && params.category !== 'all') {
      result = result.filter((p) => p.categorySlug === params.category || p.categoryId === params.category);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    if (params?.minPrice !== undefined) {
      result = result.filter((p) => (p.discountPrice ?? p.basePrice) >= params.minPrice!);
    }
    if (params?.maxPrice !== undefined) {
      result = result.filter((p) => (p.discountPrice ?? p.basePrice) <= params.maxPrice!);
    }
    if (params?.sortBy) {
      switch (params.sortBy) {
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
    }
    return result;
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/products/${slug}`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) return json.data;
      }
    } catch (err) {
      console.warn('Backend API offline, falling back to local dataset:', err);
    }
    return mockProducts.find((p) => p.slug === slug) || null;
  },

  async getCategories(): Promise<Category[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/categories`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) return json.data;
      }
    } catch (err) {
      console.warn('Backend API offline, falling back to local dataset:', err);
    }
    return mockCategories;
  },

  async getReviewsForProduct(productId: string): Promise<Review[]> {
    return mockReviews.filter((r) => r.productId === productId);
  },
};
