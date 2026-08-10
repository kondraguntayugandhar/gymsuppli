const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export interface PaymentDTO {
  id: string;
  orderId: string;
  userId?: string;
  paymentMethod: string;
  transactionId?: string;
  amount: number;
  currency: string;
  status: string;
  createdAt?: string;
}

export const paymentService = {
  async processPayment(payload: { orderId: string; userId?: string; amount: number; method?: string }): Promise<PaymentDTO | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/payment/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) return json.data;
      }
    } catch (err) {
      console.warn('Backend payment service offline:', err);
    }
    return null;
  },

  async getPaymentByOrder(orderId: string): Promise<PaymentDTO | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/payment/order/${orderId}`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) return json.data;
      }
    } catch (err) {
      console.warn('Backend payment service offline:', err);
    }
    return null;
  },
};
