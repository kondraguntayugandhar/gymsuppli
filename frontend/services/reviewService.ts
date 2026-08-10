const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export interface ReviewDTO {
  id?: string;
  productId: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  rating: number;
  title?: string;
  comment: string;
  verifiedPurchase?: boolean;
  createdAt?: string;
}

export const reviewService = {
  async getReviewsForProduct(productId: string): Promise<ReviewDTO[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/reviews/product/${productId}`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) return json.data;
      }
    } catch (err) {
      console.warn('Backend review service offline:', err);
    }
    return [];
  },

  async addReview(review: ReviewDTO): Promise<ReviewDTO | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(review),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) return json.data;
      }
    } catch (err) {
      console.warn('Backend review service offline:', err);
    }
    return null;
  },
};
