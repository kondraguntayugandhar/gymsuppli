'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product, ProductVariant } from '@/types';
import { mockCoupons } from '@/data/coupons';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, variant: ProductVariant, quantity?: number) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  couponCode: string;
  appliedDiscountPercentage: number;
  appliedDiscountFixed: number;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  shippingFee: number;
  total: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'gymsuppli_cart_items';
const COUPON_STORAGE_KEY = 'gymsuppli_coupon';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState<string>('');
  const [appliedDiscountPercentage, setAppliedDiscountPercentage] = useState<number>(0);
  const [appliedDiscountFixed, setAppliedDiscountFixed] = useState<number>(0);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
      const savedCoupon = localStorage.getItem(COUPON_STORAGE_KEY);
      if (savedCoupon) {
        const coupon = mockCoupons.find((c) => c.code === savedCoupon);
        if (coupon) {
          setCouponCode(coupon.code);
          if (coupon.type === 'PERCENT') setAppliedDiscountPercentage(coupon.value);
          if (coupon.type === 'FIXED') setAppliedDiscountFixed(coupon.value);
        }
      }
    } catch (err) {
      console.error('Failed to load cart', err);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (err) {
      console.error('Failed to save cart', err);
    }
  }, [cart, isInitialized]);

  const addToCart = (product: Product, variant: ProductVariant, quantity: number = 1) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.variantId === variant.id);
      const mainImage = product.images[0]?.url || 'https://images.unsplash.com/photo-1593095940071-0226332f3586?auto=format&fit=crop&w=800&q=80';
      const variantLabel = `${variant.weight} / ${variant.flavour}`;

      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = Math.min(updated[existingIndex].quantity + quantity, variant.stock);
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
        };
        return updated;
      } else {
        const newItem: CartItem = {
          id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          productId: product.id,
          variantId: variant.id,
          productSlug: product.slug,
          productName: product.name,
          variantLabel,
          weight: variant.weight,
          flavour: variant.flavour,
          image: mainImage,
          price: variant.price,
          discountPrice: variant.discountPrice,
          quantity: Math.min(quantity, variant.stock),
          maxStock: variant.stock,
        };
        return [...prev, newItem];
      }
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === cartItemId) {
          return {
            ...item,
            quantity: Math.min(quantity, item.maxStock),
          };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
    setCouponCode('');
    setAppliedDiscountPercentage(0);
    setAppliedDiscountFixed(0);
    localStorage.removeItem(CART_STORAGE_KEY);
    localStorage.removeItem(COUPON_STORAGE_KEY);
  };

  const applyCoupon = (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    const coupon = mockCoupons.find((c) => c.code === cleanCode);

    if (!coupon) {
      return { success: false, message: 'Invalid promo coupon code.' };
    }

    const currentSubtotal = cart.reduce(
      (acc, item) => acc + (item.discountPrice ?? item.price) * item.quantity,
      0
    );

    if (coupon.minSpend && currentSubtotal < coupon.minSpend) {
      return {
        success: false,
        message: `Minimum order amount of ₹${coupon.minSpend} required for this coupon.`,
      };
    }

    setCouponCode(coupon.code);
    if (coupon.type === 'PERCENT') {
      setAppliedDiscountPercentage(coupon.value);
      setAppliedDiscountFixed(0);
    } else {
      setAppliedDiscountFixed(coupon.value);
      setAppliedDiscountPercentage(0);
    }

    localStorage.setItem(COUPON_STORAGE_KEY, coupon.code);
    return { success: true, message: `Coupon "${coupon.code}" applied successfully!` };
  };

  const removeCoupon = () => {
    setCouponCode('');
    setAppliedDiscountPercentage(0);
    setAppliedDiscountFixed(0);
    localStorage.removeItem(COUPON_STORAGE_KEY);
  };

  const subtotal = cart.reduce(
    (acc, item) => acc + (item.discountPrice ?? item.price) * item.quantity,
    0
  );

  let discountAmount = 0;
  if (appliedDiscountPercentage > 0) {
    discountAmount = (subtotal * appliedDiscountPercentage) / 100;
  } else if (appliedDiscountFixed > 0) {
    discountAmount = Math.min(subtotal, appliedDiscountFixed);
  }

  const freeShippingThreshold = 999;
  const shippingFee = subtotal >= freeShippingThreshold || cart.length === 0 ? 0 : 99;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round(taxableAmount * 0.05 * 100) / 100; // 5% GST
  const total = Math.max(0, taxableAmount + taxAmount + shippingFee);

  const itemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        couponCode,
        appliedDiscountPercentage,
        appliedDiscountFixed,
        applyCoupon,
        removeCoupon,
        isCartOpen,
        setIsCartOpen,
        subtotal,
        discountAmount,
        taxAmount,
        shippingFee,
        total,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
