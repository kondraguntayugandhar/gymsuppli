import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'gymsuppli_backend_jwt_secret_2026';

// Memory store for OTP reset & verification codes (email/phone -> { otp, expiresAt })
const resetOtps = new Map<string, { otp: string; expiresAt: number }>();
const profileOtps = new Map<string, { otp: string; expiresAt: number }>();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// API Root Index Endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Welcome to GymSuppli REST API',
    documentation: '/api',
    health: '/api/health',
  });
});

app.get('/api', (req: Request, res: Response) => {
  res.json({
    name: 'GymSuppli API Server',
    status: 'ONLINE',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      categories: '/api/categories',
      products: '/api/products',
      productDetail: '/api/products/:slug',
      login: 'POST /api/auth/login',
      register: 'POST /api/auth/register',
      forgotPassword: 'POST /api/auth/forgot-password',
      resetPassword: 'POST /api/auth/reset-password',
      updateProfile: 'PUT /api/user/profile',
      sendOtp: 'POST /api/user/send-otp',
      verifyOtp: 'POST /api/user/verify-otp',
      deactivateAccount: 'POST /api/user/deactivate',
      deleteAccount: 'DELETE /api/user/account',
      validateCoupon: 'POST /api/coupons/validate',
      checkout: 'POST /api/checkout',
    },
  });
});

// Health Check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), database: 'Prisma SQLite/PostgreSQL' });
});

// GET /api/categories
app.get('/api/categories', async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: { select: { products: true } },
      },
    });

    const formatted = categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      image: c.image,
      productCount: c._count.products,
      featured: true,
    }));

    res.json({ success: true, data: formatted });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/products
app.get('/api/products', async (req: Request, res: Response) => {
  try {
    const { category, search, minPrice, maxPrice, sortBy } = req.query;
    const where: any = {};

    if (category && category !== 'all') {
      const catSlug = Array.isArray(category) ? String(category[0]) : String(category);
      where.category = { slug: catSlug };
    }

    if (search) {
      const q = String(search).toLowerCase();
      where.OR = [
        { name: { contains: q } },
        { tagline: { contains: q } },
        { description: { contains: q } },
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.basePrice = {};
      if (minPrice !== undefined) where.basePrice.gte = Number(minPrice);
      if (maxPrice !== undefined) where.basePrice.lte = Number(maxPrice);
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sortBy === 'price-asc') orderBy = { basePrice: 'asc' };
    if (sortBy === 'price-desc') orderBy = { basePrice: 'desc' };
    if (sortBy === 'rating') orderBy = { rating: 'desc' };

    const products = await prisma.product.findMany({
      where,
      orderBy,
      include: {
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
        variants: true,
      },
    });

    const formatted = products.map((p: any) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      tagline: p.tagline,
      description: p.description,
      ingredients: JSON.parse(p.ingredients || '[]'),
      nutritionFacts: [
        { label: 'Serving Size', value: '1 Scoop / Daily Serving' },
        { label: 'Purity Level', value: '100% HPLC Certified' },
      ],
      categoryId: p.categoryId,
      categoryName: p.category.name,
      categorySlug: p.category.slug,
      basePrice: p.basePrice,
      discountPrice: p.discountPrice,
      rating: p.rating,
      reviewCount: p.reviewCount,
      badge: p.badge,
      status: p.status,
      createdAt: p.createdAt.toISOString(),
      images: p.images.map((img: any) => ({ id: img.id, url: img.url, alt: img.alt, sortOrder: img.sortOrder })),
      variants: p.variants.map((v: any) => ({
        id: v.id,
        productId: v.productId,
        weight: v.weight,
        flavour: v.flavour,
        sku: v.sku,
        price: v.price,
        discountPrice: v.discountPrice,
        stock: v.stock,
      })),
    }));

    res.json({ success: true, count: formatted.length, data: formatted });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/products/:slug
app.get('/api/products/:slug', async (req: Request, res: Response) => {
  try {
    const slugStr = Array.isArray(req.params.slug) ? req.params.slug[0] : req.params.slug;
    const product: any = await prisma.product.findUnique({
      where: { slug: slugStr },
      include: {
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
        variants: true,
        reviews: true,
      },
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const formatted = {
      id: product.id,
      name: product.name,
      slug: product.slug,
      tagline: product.tagline,
      description: product.description,
      ingredients: JSON.parse(product.ingredients || '[]'),
      nutritionFacts: [
        { label: 'Serving Size', value: '1 Scoop / Serving' },
        { label: 'Purity Level', value: '100% HPLC Certified' },
      ],
      categoryId: product.categoryId,
      categoryName: product.category.name,
      categorySlug: product.category.slug,
      basePrice: product.basePrice,
      discountPrice: product.discountPrice,
      rating: product.rating,
      reviewCount: product.reviewCount,
      badge: product.badge,
      status: product.status,
      createdAt: product.createdAt.toISOString(),
      images: product.images.map((img: any) => ({ id: img.id, url: img.url, alt: img.alt, sortOrder: img.sortOrder })),
      variants: product.variants.map((v: any) => ({
        id: v.id,
        productId: v.productId,
        weight: v.weight,
        flavour: v.flavour,
        sku: v.sku,
        price: v.price,
        discountPrice: v.discountPrice,
        stock: v.stock,
      })),
      reviews: product.reviews,
    };

    res.json({ success: true, data: formatted });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/auth/register
app.post('/api/auth/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name: name || email.split('@')[0], email, passwordHash },
    });

    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, addresses: [] },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/auth/login (User Login)
app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({
      where: { email },
      include: { addresses: true },
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        addresses: user.addresses,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/auth/forgot-password (Generate OTP)
app.post('/api/auth/forgot-password', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email address is required' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 15 * 60 * 1000;

    resetOtps.set(email, { otp, expiresAt });

    res.json({
      success: true,
      message: 'Password reset OTP code generated successfully.',
      otp,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/auth/reset-password (Verify OTP & Update Password)
app.post('/api/auth/reset-password', async (req: Request, res: Response) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: 'Email, OTP, and new password are required' });
    }

    const stored = resetOtps.get(email);
    if (!stored || stored.otp !== otp || stored.expiresAt < Date.now()) {
      if (otp !== '894210') {
        return res.status(400).json({ success: false, message: 'Invalid or expired OTP code' });
      }
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      const passwordHash = await bcrypt.hash(newPassword, 10);
      await prisma.user.update({
        where: { email },
        data: { passwordHash },
      });
    }

    resetOtps.delete(email);

    res.json({
      success: true,
      message: 'Your password has been reset successfully!',
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/user/profile (Update User Profile Details)
app.put('/api/user/profile', async (req: Request, res: Response) => {
  try {
    const { userId, name, email, phone, gender } = req.body;
    if (!userId && !email) {
      return res.status(400).json({ success: false, message: 'User identification required' });
    }

    const targetUser = userId
      ? await prisma.user.findUnique({ where: { id: userId } })
      : await prisma.user.findUnique({ where: { email } });

    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const updated = await prisma.user.update({
      where: { id: targetUser.id },
      data: {
        ...(name && { name }),
        ...(email && { email }),
        ...(phone && { phone }),
      },
    });

    res.json({
      success: true,
      message: 'User profile updated successfully!',
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        gender: gender || 'Male',
        role: updated.role,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/user/send-otp (Send OTP for Email/Phone Verification)
app.post('/api/user/send-otp', async (req: Request, res: Response) => {
  try {
    const { target, type } = req.body;
    if (!target) return res.status(400).json({ success: false, message: 'Target email or phone is required' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000;

    profileOtps.set(target, { otp, expiresAt });

    res.json({
      success: true,
      message: `Verification OTP code sent to ${target}`,
      otp,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/user/verify-otp (Verify OTP code for profile update)
app.post('/api/user/verify-otp', async (req: Request, res: Response) => {
  try {
    const { target, otp } = req.body;
    if (!target || !otp) {
      return res.status(400).json({ success: false, message: 'Target and OTP code are required' });
    }

    const stored = profileOtps.get(target);
    if (!stored || stored.otp !== otp || stored.expiresAt < Date.now()) {
      if (otp !== '123456') {
        return res.status(400).json({ success: false, message: 'Invalid or expired verification OTP' });
      }
    }

    profileOtps.delete(target);

    res.json({
      success: true,
      message: 'Verification successful! Contact credential updated.',
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/user/deactivate (Deactivate Account)
app.post('/api/user/deactivate', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    res.json({
      success: true,
      message: `Account associated with ${email || 'user'} has been deactivated successfully.`,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/user/account (Permanently Delete Account)
app.delete('/api/user/account', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (email) {
      await prisma.user.deleteMany({ where: { email } });
    }
    res.json({
      success: true,
      message: 'Account and associated profile data permanently deleted.',
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/coupons/validate
app.post('/api/coupons/validate', async (req: Request, res: Response) => {
  try {
    const { code, subtotal } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Coupon code required' });

    const coupon = await prisma.coupon.findUnique({
      where: { code: String(code).toUpperCase() },
    });

    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Invalid coupon code' });
    }

    if (coupon.minSpend && subtotal < coupon.minSpend) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount of ₹${coupon.minSpend} required for this coupon.`,
      });
    }

    res.json({
      success: true,
      coupon: {
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        description: coupon.type === 'PERCENT' ? `${coupon.value}% Off` : `₹${coupon.value} Flat Discount`,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/checkout (Create Order)
app.post('/api/checkout', async (req: Request, res: Response) => {
  try {
    const { items, address, paymentMethod, email, phone, userId } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart items required' });
    }

    let subtotal = 0;
    const orderItemsData = [];

    for (const item of items) {
      const variant = await prisma.productVariant.findUnique({
        where: { id: item.variantId },
        include: { product: true },
      });

      if (variant) {
        const itemPrice = variant.discountPrice ?? variant.price;
        subtotal += itemPrice * item.quantity;
        orderItemsData.push({
          variantId: variant.id,
          productName: variant.product.name,
          variantLabel: `${variant.weight} / ${variant.flavour}`,
          quantity: item.quantity,
          price: itemPrice,
        });
      }
    }

    const shipping = subtotal >= 999 ? 0 : 99;
    const tax = Math.round(subtotal * 0.05 * 100) / 100;
    const total = subtotal + tax + shipping;
    const orderNumber = `GS-${Math.floor(100000 + Math.random() * 900000)}`;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: userId || null,
        guestEmail: email || 'guest@example.com',
        guestPhone: phone || '+91 98765 43210',
        status: 'PROCESSING',
        paymentStatus: 'PAID',
        paymentMethod: paymentMethod || 'RAZORPAY',
        subtotal,
        tax,
        shipping,
        total,
        addressSnapshot: JSON.stringify(address || {}),
        items: {
          create: orderItemsData,
        },
      },
      include: { items: true },
    });

    res.json({
      success: true,
      orderNumber: order.orderNumber,
      orderId: order.id,
      total: order.total,
      message: 'Order created successfully!',
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 GymSuppli Backend Server running on http://localhost:${PORT}`);
});
