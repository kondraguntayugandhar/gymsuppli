import { Coupon } from '@/types';

export const mockCoupons: Coupon[] = [
  {
    code: 'BUILD15',
    type: 'PERCENT',
    value: 15,
    minSpend: 999,
    description: '15% Off on Orders over ₹999',
  },
  {
    code: 'FLAT200',
    type: 'FIXED',
    value: 200,
    minSpend: 1499,
    description: '₹200 Flat Discount on Supplements',
  },
  {
    code: 'WELCOME20',
    type: 'PERCENT',
    value: 20,
    minSpend: 1999,
    description: '20% Off First Order over ₹1,999',
  },
];
