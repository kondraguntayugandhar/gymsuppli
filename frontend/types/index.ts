export interface ProductVariant {
  id: string;
  productId: string;
  weight: string; // e.g. "250g", "500g", "1kg", "60 Softgels", "120 Softgels"
  flavour: string; // e.g. "Unflavoured", "Mango", "Blue Raspberry", "Lemon"
  sku: string;
  price: number;
  discountPrice?: number;
  stock: number;
}

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  sortOrder: number;
}

export interface NutritionFact {
  label: string;
  value: string;
  perServing?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  ingredients: string[];
  nutritionFacts: NutritionFact[];
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  basePrice: number;
  discountPrice?: number;
  rating: number;
  reviewCount: number;
  badge?: 'Best Seller' | 'New' | 'Top Rated' | 'Sale';
  status: 'ACTIVE' | 'OUT_OF_STOCK' | 'DRAFT';
  images: ProductImage[];
  variants: ProductVariant[];
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  productCount: number;
  featured?: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId: string;
  productSlug: string;
  productName: string;
  variantLabel: string; // e.g. "1kg / Mango"
  weight: string;
  flavour: string;
  image: string;
  price: number;
  discountPrice?: number;
  quantity: number;
  maxStock: number;
}

export interface WishlistItem {
  id: string;
  productId: string;
  productSlug: string;
  productName: string;
  categoryName: string;
  image: string;
  basePrice: number;
  discountPrice?: number;
  rating: number;
  inStock: boolean;
}

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'CUSTOMER' | 'ADMIN';
  emailVerified: boolean;
  addresses: Address[];
}

export interface OrderItem {
  id: string;
  variantId: string;
  productName: string;
  variantLabel: string;
  quantity: number;
  price: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED';
  paymentMethod: 'RAZORPAY' | 'COD' | 'CARD';
  items: OrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  guestEmail?: string;
  guestPhone?: string;
  addressSnapshot: Address;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  likes: number;
}

export interface Coupon {
  code: string;
  type: 'PERCENT' | 'FIXED';
  value: number;
  minSpend?: number;
  description: string;
}
