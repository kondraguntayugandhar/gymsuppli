const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export interface AddressDTO {
  id?: string;
  userId: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  isDefault?: boolean;
}

export const addressService = {
  async getAddresses(userId: string): Promise<AddressDTO[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/addresses/user/${userId}`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) return json.data;
      }
    } catch (err) {
      console.warn('Backend address service offline:', err);
    }
    return [];
  },

  async addAddress(address: AddressDTO): Promise<AddressDTO | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/addresses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(address),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) return json.data;
      }
    } catch (err) {
      console.warn('Backend address service offline:', err);
    }
    return null;
  },

  async deleteAddress(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/addresses/${id}`, { method: 'DELETE' });
      return res.ok;
    } catch (err) {
      console.warn('Backend address service offline:', err);
      return false;
    }
  },
};
