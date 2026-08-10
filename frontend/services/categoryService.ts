import { Category } from '@/types';
import { mockCategories } from '@/data/categories';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export const categoryService = {
  async getCategories(): Promise<Category[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/categories`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) return json.data;
      }
    } catch (err) {
      console.warn('Backend category service offline, using local fallback dataset:', err);
    }
    return mockCategories;
  },

  async getCategoryBySlug(slug: string): Promise<Category | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/categories/${slug}`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) return json.data;
      }
    } catch (err) {
      console.warn('Backend category service offline:', err);
    }
    return mockCategories.find((c) => c.slug === slug) || null;
  },
};
