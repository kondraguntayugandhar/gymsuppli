const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export interface CartItemDTO {
  id: string;
  productId: string;
  productName: string;
  variantId?: string;
  variantWeight?: string;
  variantFlavour?: string;
  unitPrice: number;
  quantity: number;
  imageUrl?: string;
}

export interface CartResponseDTO {
  cartId: string;
  userId: string;
  items: CartItemDTO[];
  totalAmount: number;
  itemCount: number;
}

export const cartService = {
  async getCart(userId: string): Promise<CartResponseDTO | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/cart/${userId}`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) return json.data;
      }
    } catch (err) {
      console.warn('Backend cart service offline:', err);
    }
    return null;
  },

  async addToCart(userId: string, productId: string, variantId?: string, quantity = 1): Promise<CartResponseDTO | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/cart/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, productId, variantId, quantity }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) return json.data;
      }
    } catch (err) {
      console.warn('Backend cart service offline:', err);
    }
    return null;
  },

  async removeFromCart(userId: string, itemId: string): Promise<CartResponseDTO | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/cart/${userId}/item/${itemId}`, { method: 'DELETE' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) return json.data;
      }
    } catch (err) {
      console.warn('Backend cart service offline:', err);
    }
    return null;
  },

  async clearCart(userId: string): Promise<CartResponseDTO | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/cart/${userId}/clear`, { method: 'DELETE' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) return json.data;
      }
    } catch (err) {
      console.warn('Backend cart service offline:', err);
    }
    return null;
  },
};
