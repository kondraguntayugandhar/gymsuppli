const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export interface WishlistDTO {
  id: string;
  userId: string;
  productIds: string[];
  updatedAt?: string;
}

export const wishlistService = {
  async getWishlist(userId: string): Promise<WishlistDTO | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/wishlist/${userId}`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) return json.data;
      }
    } catch (err) {
      console.warn('Backend wishlist service offline:', err);
    }
    return null;
  },

  async toggleWishlist(userId: string, productId: string): Promise<WishlistDTO | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/wishlist/${userId}/toggle/${productId}`, {
        method: 'POST',
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) return json.data;
      }
    } catch (err) {
      console.warn('Backend wishlist service offline:', err);
    }
    return null;
  },
};
