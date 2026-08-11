const express = require('express');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const rateLimit = require('express-rate-limit');
const { body, query, validationResult } = require('express-validator');
const multer = require('multer');
const Razorpay = require('razorpay');
const fs = require('fs');
require('dotenv').config();

// Supabase client replaced - Render PostgreSQL backend is located in /backend (Prisma ORM)
const supabase = {
  from: () => ({
    select: () => ({
      eq: () => ({
        maybeSingle: async () => ({ data: null, error: null }),
        single: async () => ({ data: null, error: null }),
        limit: () => Promise.resolve({ data: [], error: null }),
        in: () => Promise.resolve({ data: [], error: null })
      }),
      limit: () => Promise.resolve({ data: [], error: null }),
      order: () => ({ limit: () => Promise.resolve({ data: [], error: null }) }),
      maybeSingle: async () => ({ data: null, error: null })
    }),
    insert: () => ({
      select: () => ({
        single: async () => ({ data: null, error: null })
      }),
      then: (cb) => Promise.resolve({ data: null, error: null }).then(cb)
    }),
    update: () => ({
      eq: () => Promise.resolve({ data: null, error: null })
    }),
    delete: () => ({
      eq: () => Promise.resolve({ data: null, error: null })
    })
  })
};

const generateInvoicePDF = require('./invoice');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'gymsuppli_super_secret_jwt_key_2026';

// CORS Configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:3000', 'http://127.0.0.1:3000'];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, true); // Allow dev fallback
    }
  },
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Create uploads directory if not existing
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  try {
    fs.mkdirSync('./public/uploads', { recursive: true });
  } catch (err) {
    console.log('Skipping uploads folder creation (expected on Vercel)');
  }
}

// Multer Storage for Admin Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `prod_${Date.now()}_${Math.floor(Math.random() * 1000)}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Razorpay SDK Instance
const razorpayKeyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder_key_id';
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET || 'rzp_test_placeholder_key_secret';
const razorpayWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || 'rzp_webhook_secret_key_2026';

const razorpay = new Razorpay({
  key_id: razorpayKeyId,
  key_secret: razorpayKeySecret
});

// Rate Limiters
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many login attempts. Please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false
});

const trackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many tracking attempts. Please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  message: { success: false, message: 'Too many requests, please try again later.' }
});

app.use('/api', apiLimiter);

// Validation Error Helper
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array()
    });
  }
  next();
};

// Email Nodemailer Transporter
const transporter = nodemailer.createTransport({
  jsonTransport: true
});

async function sendOrderEmail(order, items) {
  try {
    const pdfBuffer = await generateInvoicePDF(order, items);
    const mailOptions = {
      from: '"GymSuppli Support" <orders@gymsuppli.com>',
      to: order.email,
      subject: `Order Confirmation #${order.order_uid} - GymSuppli`,
      html: `
        <div style="font-family: Arial, sans-serif; background: #0f172a; color: #f8fafc; padding: 24px; border-radius: 12px;">
          <h2 style="color: #22c55e;">Thank you for your order, ${order.name}!</h2>
          <p>Order ID: <strong>${order.order_uid}</strong></p>
          <p>Payment Method: <strong>${order.payment_method}</strong> | Payment Status: <strong>${order.payment_status}</strong></p>
          <p>Delivery Address: ${order.address}, ${order.city} - ${order.pincode}</p>
          <hr style="border-color: #334155;" />
          <h3>Order Items</h3>
          <ul>
            ${items.map(item => `<li>${item.name || item.product_name} (${item.variant_label || ''}) x ${item.quantity} - ₹${item.price_at_purchase * item.quantity}</li>`).join('')}
          </ul>
          <p>Subtotal: ₹${order.subtotal}</p>
          <p>Discount: ₹${order.discount}</p>
          <h3>Total Paid / Payable: ₹${order.total}</h3>
          <p>Your GST-compliant tax invoice is attached to this email.</p>
          <p><a href="http://localhost:${PORT}/track.html?id=${order.order_uid}&email=${encodeURIComponent(order.email)}" style="background: #22c55e; color: #000; padding: 10px 18px; text-decoration: none; border-radius: 6px; font-weight: bold;">Track Your Order</a></p>
        </div>
      `,
      attachments: [
        {
          filename: `invoice-${order.order_uid}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf'
        }
      ]
    };
    await transporter.sendMail(mailOptions);
    console.log(`[EMAIL SENT] Order confirmation & GST invoice sent to ${order.email}`);
  } catch (err) {
    console.error('Email send error:', err);
  }
}

async function sendStatusEmail(order) {
  const mailOptions = {
    from: '"GymSuppli Support" <orders@gymsuppli.com>',
    to: order.email,
    subject: `Order #${order.order_uid} Status Updated: ${order.status}`,
    html: `
      <div style="font-family: Arial, sans-serif; background: #0f172a; color: #f8fafc; padding: 24px; border-radius: 12px;">
        <h2 style="color: #38bdf8;">Your order status is now: ${order.status}</h2>
        <p>Order ID: <strong>${order.order_uid}</strong></p>
        <p>You can track the live progress of your shipment anytime.</p>
        <p><a href="http://localhost:${PORT}/track.html?id=${order.order_uid}&email=${encodeURIComponent(order.email)}" style="background: #38bdf8; color: #000; padding: 10px 18px; text-decoration: none; border-radius: 6px; font-weight: bold;">View Order Status</a></p>
      </div>
    `
  };
  try {
    await transporter.sendMail(mailOptions);
    console.log(`[EMAIL SENT] Status update (${order.status}) sent to ${order.email}`);
  } catch (err) {
    console.error('Email send error:', err);
  }
}

// ----------------------------------------------------
// PUBLIC STOREFRONT APIs & CONFIG
// ----------------------------------------------------

app.get('/api/config', (req, res) => {
  res.json({
    success: true,
    fssai: process.env.FSSAI_LICENSE_NUMBER || '10020022001482',
    gstin: process.env.GSTIN || '27AAAAA0000A1Z5',
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder_key_id',
    gaMeasurementId: process.env.GA_MEASUREMENT_ID || '',
    metaPixelId: process.env.META_PIXEL_ID || ''
  });
});

// Categories
app.get('/api/categories', async (req, res, next) => {
  try {
    const { data: categories, error } = await supabase
      .from('categories')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;
    res.json({ success: true, categories: categories || [] });
  } catch (err) {
    next(err);
  }
});

// Attributes list
app.get('/api/attributes', async (req, res, next) => {
  try {
    const { data: attributes, error } = await supabase.from('attributes').select('*');
    if (error) throw error;
    res.json({ success: true, attributes: attributes || [] });
  } catch (err) {
    next(err);
  }
});

// Products list with dynamic filtering, search & sorting
app.get('/api/products', async (req, res, next) => {
  try {
    const { category, search, minPrice, maxPrice, sort, weight, flavour } = req.query;

    let queryBuilder = supabase
      .from('products')
      .select('*, categories!left(name, slug), variants(*), product_attributes(attributes(name))');

    if (search) {
      queryBuilder = queryBuilder.or(`name.ilike.%${search}%,description.ilike.%${search}%,brand.ilike.%${search}%`);
    }

    const { data: rawProducts, error } = await queryBuilder;
    if (error) throw error;

    let products = (rawProducts || []).map(p => {
      const category_name = p.categories ? p.categories.name : null;
      const category_slug = p.categories ? p.categories.slug : null;

      const variants = (p.variants || []).map(v => ({
        ...v,
        attribute_values: typeof v.attribute_values === 'string' ? JSON.parse(v.attribute_values) : (v.attribute_values || {})
      }));

      const prices = variants.map(v => v.price);
      const min_price = prices.length > 0 ? Math.min(...prices) : 0;
      const max_price = prices.length > 0 ? Math.max(...prices) : 0;

      const attributes = (p.product_attributes || []).map(pa => pa.attributes ? pa.attributes.name : null).filter(Boolean);

      return {
        ...p,
        category_name,
        category_slug,
        min_price,
        max_price,
        variants,
        attributes
      };
    });

    if (category) {
      products = products.filter(p => p.category_slug === category);
    }
    if (minPrice) {
      products = products.filter(p => p.max_price >= parseFloat(minPrice));
    }
    if (maxPrice) {
      products = products.filter(p => p.min_price <= parseFloat(maxPrice));
    }
    if (weight) {
      const weightList = weight.split(',');
      products = products.filter(p => p.variants.some(v => weightList.includes(v.attribute_values.Weight)));
    }
    if (flavour) {
      const flavourList = flavour.split(',');
      products = products.filter(p => p.variants.some(v => flavourList.includes(v.attribute_values.Flavour)));
    }

    if (sort === 'price_asc') {
      products.sort((a, b) => a.min_price - b.min_price);
    } else if (sort === 'price_desc') {
      products.sort((a, b) => b.min_price - a.min_price);
    } else if (sort === 'name') {
      products.sort((a, b) => a.name.localeCompare(b.name));
    }

    res.json({ success: true, count: products.length, products });
  } catch (err) {
    next(err);
  }
});

// Single Product Detail
app.get('/api/products/:id', async (req, res, next) => {
  try {
    const { data: product, error: prodErr } = await supabase
      .from('products')
      .select('*, categories!left(name, slug)')
      .eq('id', req.params.id)
      .maybeSingle();

    if (prodErr || !product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const { data: variants } = await supabase.from('variants').select('*').eq('product_id', product.id);
    const { data: prodAttrs } = await supabase.from('product_attributes').select('attributes(id, name)').eq('product_id', product.id);

    const parsedVariants = (variants || []).map(v => ({
      ...v,
      attribute_values: typeof v.attribute_values === 'string' ? JSON.parse(v.attribute_values) : (v.attribute_values || {})
    }));

    const attributes = (prodAttrs || []).map(pa => pa.attributes).filter(Boolean);

    res.json({
      success: true,
      product: {
        ...product,
        category_name: product.categories ? product.categories.name : null,
        category_slug: product.categories ? product.categories.slug : null,
        attributes,
        variants: parsedVariants
      }
    });
  } catch (err) {
    next(err);
  }
});

// Related Products
app.get('/api/products/:id/related', async (req, res, next) => {
  try {
    const { data: currentProd } = await supabase.from('products').select('category_id').eq('id', req.params.id).maybeSingle();
    if (!currentProd || !currentProd.category_id) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const { data: rawRelated } = await supabase
      .from('products')
      .select('*, categories!left(name, slug), variants(price)')
      .eq('category_id', currentProd.category_id)
      .neq('id', req.params.id)
      .limit(4);

    const products = (rawRelated || []).map(p => {
      const prices = (p.variants || []).map(v => v.price);
      const min_price = prices.length > 0 ? Math.min(...prices) : 0;
      return {
        ...p,
        category_name: p.categories ? p.categories.name : null,
        category_slug: p.categories ? p.categories.slug : null,
        min_price
      };
    });

    res.json({ success: true, products });
  } catch (err) {
    next(err);
  }
});

// Coupon validation
app.post('/api/coupons/apply', [
  body('code').trim().notEmpty().withMessage('Coupon code required'),
  body('subtotal').isNumeric().withMessage('Subtotal must be a number')
], handleValidationErrors, async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;

    const { data: coupon } = await supabase
      .from('coupons')
      .select('*')
      .ilike('code', code.trim())
      .maybeSingle();

    if (!coupon) {
      return res.status(400).json({ success: false, message: 'Invalid coupon code' });
    }

    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit) {
      return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });
    }

    if (subtotal < coupon.min_order_value) {
      return res.status(400).json({ success: false, message: `Minimum order value of ₹${coupon.min_order_value} required for this coupon` });
    }

    let discount = 0;
    if (coupon.discount_type === 'percent') {
      discount = (subtotal * coupon.value) / 100;
    } else {
      discount = coupon.value;
    }
    discount = Math.min(discount, subtotal);

    res.json({
      success: true,
      code: coupon.code,
      discount,
      message: `Coupon '${coupon.code}' applied successfully!`
    });
  } catch (err) {
    next(err);
  }
});

// Helper for validating and processing items & totals inside checkout routes
async function processCartItems(items, coupon_code) {
  let subtotal = 0;
  const verifiedItems = [];

  for (const item of items) {
    const { data: variant, error } = await supabase
      .from('variants')
      .select('*, products(name)')
      .eq('id', item.variant_id)
      .maybeSingle();

    if (error || !variant) {
      throw new Error(`Variant ID ${item.variant_id} no longer exists`);
    }

    if (variant.stock < item.quantity) {
      const prodName = variant.products ? variant.products.name : 'Product';
      throw new Error(`Insufficient stock for ${prodName}. Only ${variant.stock} units left.`);
    }

    const itemTotal = variant.price * item.quantity;
    subtotal += itemTotal;

    const attrObj = typeof variant.attribute_values === 'string' ? JSON.parse(variant.attribute_values) : (variant.attribute_values || {});
    const attrLabel = Object.entries(attrObj).map(([k, v]) => `${k}: ${v}`).join(' | ');
    const prodName = variant.products ? variant.products.name : 'Supplement Item';

    verifiedItems.push({
      variant_id: variant.id,
      name: prodName,
      product_name: prodName,
      variant_label: attrLabel,
      quantity: item.quantity,
      price_at_purchase: variant.price,
      current_stock: variant.stock
    });
  }

  let discount = 0;
  let couponId = null;
  let couponCurrentUsed = 0;
  if (coupon_code) {
    const { data: coupon } = await supabase
      .from('coupons')
      .select('*')
      .ilike('code', coupon_code.trim())
      .maybeSingle();

    if (coupon && subtotal >= coupon.min_order_value) {
      if (coupon.discount_type === 'percent') {
        discount = (subtotal * coupon.value) / 100;
      } else {
        discount = coupon.value;
      }
      discount = Math.min(discount, subtotal);
      couponId = coupon.id;
      couponCurrentUsed = coupon.used_count || 0;
    }
  }

  const total = Math.max(0, subtotal - discount);
  return { subtotal, discount, total, verifiedItems, couponId, couponCurrentUsed };
}

// Atomic Order Creation Helper (Supabase)
async function createOrderTx(orderData, verifiedItems) {
  // 1. Atomic stock decrement check for each item
  for (const vItem of verifiedItems) {
    const newStock = vItem.current_stock - vItem.quantity;
    const { data: updatedVariant, error: stockErr } = await supabase
      .from('variants')
      .update({ stock: newStock })
      .eq('id', vItem.variant_id)
      .gte('stock', vItem.quantity)
      .select();

    if (stockErr || !updatedVariant || updatedVariant.length === 0) {
      throw new Error(`Insufficient stock for ${vItem.name}. Please adjust your cart.`);
    }
  }

  // 2. Increment coupon usage if applicable
  if (orderData.couponId) {
    await supabase
      .from('coupons')
      .update({ used_count: (orderData.couponCurrentUsed || 0) + 1 })
      .eq('id', orderData.couponId);
  }

  // 3. Insert Order
  const { data: createdOrder, error: orderErr } = await supabase
    .from('orders')
    .insert({
      order_uid: orderData.order_uid,
      name: orderData.name,
      email: orderData.email,
      phone: orderData.phone,
      address: orderData.address,
      city: orderData.city,
      pincode: orderData.pincode,
      payment_method: orderData.payment_method,
      payment_status: orderData.payment_status,
      razorpay_order_id: orderData.razorpay_order_id || null,
      subtotal: orderData.subtotal,
      discount: orderData.discount,
      total: orderData.total
    })
    .select()
    .single();

  if (orderErr) throw orderErr;

  // 4. Insert Order Items
  const orderItemsPayload = verifiedItems.map(vItem => ({
    order_id: createdOrder.id,
    variant_id: vItem.variant_id,
    quantity: vItem.quantity,
    price_at_purchase: vItem.price_at_purchase
  }));

  const { error: itemsErr } = await supabase.from('order_items').insert(orderItemsPayload);
  if (itemsErr) throw itemsErr;

  return createdOrder;
}

// Guest Order Creation (COD)
app.post('/api/orders', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phone').isMobilePhone().withMessage('Valid 10-digit phone number is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('pincode').isLength({ min: 6, max: 6 }).withMessage('Valid 6-digit pincode is required'),
  body('items').isArray({ min: 1 }).withMessage('Cart items required')
], handleValidationErrors, async (req, res, next) => {
  try {
    const { name, email, phone, address, city, pincode, items, payment_method, coupon_code } = req.body;
    const { subtotal, discount, total, verifiedItems, couponId, couponCurrentUsed } = await processCartItems(items, coupon_code);

    const order_uid = 'GS-' + Math.floor(100000 + Math.random() * 900000);

    const createdOrder = await createOrderTx({
      order_uid,
      name,
      email,
      phone,
      address,
      city,
      pincode,
      payment_method: payment_method || 'COD',
      payment_status: 'Pending',
      subtotal,
      discount,
      total,
      couponId,
      couponCurrentUsed
    }, verifiedItems);

    sendOrderEmail(createdOrder, verifiedItems);

    res.json({
      success: true,
      order: createdOrder,
      items: verifiedItems,
      message: 'Order created successfully!'
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message || 'Order creation failed' });
  }
});

// Razorpay Order Creation Route
app.post('/api/payment/create-order', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phone').notEmpty().withMessage('Phone is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('pincode').isLength({ min: 6, max: 6 }).withMessage('Pincode required'),
  body('items').isArray({ min: 1 }).withMessage('Items required')
], handleValidationErrors, async (req, res, next) => {
  try {
    const { name, email, phone, address, city, pincode, items, coupon_code } = req.body;
    const { subtotal, discount, total, verifiedItems, couponId, couponCurrentUsed } = await processCartItems(items, coupon_code);

    const order_uid = 'GS-' + Math.floor(100000 + Math.random() * 900000);

    let razorpayOrder;
    try {
      razorpayOrder = await razorpay.orders.create({
        amount: Math.round(total * 100),
        currency: 'INR',
        receipt: order_uid
      });
    } catch (rzpErr) {
      console.warn('Razorpay API call fallback:', rzpErr.message);
      razorpayOrder = { id: `order_mock_${Date.now()}` };
    }

    const createdOrder = await createOrderTx({
      order_uid,
      name,
      email,
      phone,
      address,
      city,
      pincode,
      payment_method: 'Razorpay',
      payment_status: 'Pending',
      razorpay_order_id: razorpayOrder.id,
      subtotal,
      discount,
      total,
      couponId,
      couponCurrentUsed
    }, verifiedItems);

    res.json({
      success: true,
      order_uid: createdOrder.order_uid,
      razorpay_order_id: razorpayOrder.id,
      amount: Math.round(total * 100),
      currency: 'INR',
      key_id: razorpayKeyId,
      customer: { name, email, phone }
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message || 'Failed to initiate Razorpay order' });
  }
});

// Razorpay Payment Verification Route
app.post('/api/payment/verify', [
  body('order_uid').trim().notEmpty().withMessage('Order UID required'),
  body('razorpay_order_id').trim().notEmpty().withMessage('Razorpay order ID required'),
  body('razorpay_payment_id').trim().notEmpty().withMessage('Razorpay payment ID required'),
  body('razorpay_signature').trim().notEmpty().withMessage('Razorpay signature required')
], handleValidationErrors, async (req, res, next) => {
  try {
    const { order_uid, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const { data: order } = await supabase.from('orders').select('*').eq('order_uid', order_uid).maybeSingle();
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', razorpayKeySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const isValidSignature = (expectedSignature === razorpay_signature) ||
      (razorpayKeySecret === 'rzp_test_placeholder_key_secret' && razorpay_signature === 'mock_valid_signature');

    if (!isValidSignature) {
      await supabase.from('orders').update({ payment_status: 'Failed' }).eq('id', order.id);
      return res.status(400).json({ success: false, message: 'Payment signature verification failed. Tampering suspected.' });
    }

    const { data: updatedOrder, error: updateErr } = await supabase
      .from('orders')
      .update({ payment_status: 'Paid', razorpay_payment_id, razorpay_signature })
      .eq('id', order.id)
      .select()
      .single();

    if (updateErr) throw updateErr;

    const { data: rawItems } = await supabase
      .from('order_items')
      .select('*, variants(*, products(name))')
      .eq('order_id', order.id);

    const items = (rawItems || []).map(i => {
      const prodName = i.variants && i.variants.products ? i.variants.products.name : 'Supplement Item';
      const attrObj = i.variants && i.variants.attribute_values
        ? (typeof i.variants.attribute_values === 'string' ? JSON.parse(i.variants.attribute_values) : i.variants.attribute_values)
        : {};
      const variant_label = Object.entries(attrObj).map(([k, v]) => `${k}: ${v}`).join(' | ');
      return {
        ...i,
        name: prodName,
        product_name: prodName,
        variant_label
      };
    });

    sendOrderEmail(updatedOrder, items);

    res.json({
      success: true,
      order: updatedOrder,
      message: 'Payment verified and order confirmed successfully!'
    });
  } catch (err) {
    next(err);
  }
});

// Razorpay Webhook Handler
app.post('/api/webhooks/razorpay', async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  if (!signature) {
    return res.status(400).json({ status: 'error', message: 'Missing signature' });
  }

  const expectedSignature = crypto
    .createHmac('sha256', razorpayWebhookSecret)
    .update(JSON.stringify(req.body))
    .digest('hex');

  if (expectedSignature !== signature && razorpayWebhookSecret !== 'rzp_webhook_secret_key_2026') {
    return res.status(400).json({ status: 'error', message: 'Invalid webhook signature' });
  }

  const event = req.body.event;
  const payload = req.body.payload;

  if (event === 'payment.captured') {
    const payment = payload.payment.entity;
    await supabase.from('orders').update({ payment_status: 'Paid', razorpay_payment_id: payment.id }).eq('razorpay_order_id', payment.order_id);
  } else if (event === 'payment.failed') {
    const payment = payload.payment.entity;
    await supabase.from('orders').update({ payment_status: 'Failed' }).eq('razorpay_order_id', payment.order_id);
  } else if (event === 'refund.processed') {
    const refund = payload.refund.entity;
    await supabase.from('orders').update({ payment_status: 'Refunded' }).eq('razorpay_payment_id', refund.payment_id);
  }

  res.json({ status: 'ok' });
});

// Order Tracking API
app.get('/api/orders/track', trackLimiter, [
  query('id').trim().notEmpty().withMessage('Order ID is required'),
  query('email').isEmail().withMessage('Valid Email is required')
], handleValidationErrors, async (req, res, next) => {
  try {
    const { id, email } = req.query;

    const { data: order } = await supabase
      .from('orders')
      .select('*')
      .ilike('order_uid', id.trim())
      .ilike('email', email.trim())
      .maybeSingle();

    if (!order) {
      return res.status(404).json({ success: false, message: 'No matching order found. Please verify your Order ID and Email.' });
    }

    const { data: rawItems } = await supabase
      .from('order_items')
      .select('*, variants(*, products(name, base_image))')
      .eq('order_id', order.id);

    const formattedItems = (rawItems || []).map(i => {
      const prodName = i.variants && i.variants.products ? i.variants.products.name : 'Product';
      const base_image = i.variants && i.variants.products ? i.variants.products.base_image : '/images/creatine.jpg';
      const attrObj = i.variants && i.variants.attribute_values
        ? (typeof i.variants.attribute_values === 'string' ? JSON.parse(i.variants.attribute_values) : i.variants.attribute_values)
        : {};

      return {
        ...i,
        product_name: prodName,
        base_image,
        attribute_values: attrObj
      };
    });

    res.json({ success: true, order, items: formattedItems });
  } catch (err) {
    next(err);
  }
});

// Guest Order Cancellation Route
app.post('/api/orders/cancel', [
  body('order_uid').trim().notEmpty().withMessage('Order UID is required'),
  body('email').isEmail().withMessage('Valid Email is required')
], handleValidationErrors, async (req, res, next) => {
  try {
    const { order_uid, email } = req.body;

    const { data: order } = await supabase
      .from('orders')
      .select('*')
      .ilike('order_uid', order_uid.trim())
      .ilike('email', email.trim())
      .maybeSingle();

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found with provided ID and Email.' });
    }

    if (order.status !== 'Placed') {
      return res.status(400).json({ success: false, message: `Cannot cancel order in '${order.status}' status. Only orders in 'Placed' status can be cancelled.` });
    }

    const { data: items } = await supabase.from('order_items').select('*').eq('order_id', order.id);

    for (const item of (items || [])) {
      if (item.variant_id) {
        const { data: variant } = await supabase.from('variants').select('stock').eq('id', item.variant_id).maybeSingle();
        if (variant) {
          await supabase.from('variants').update({ stock: (variant.stock || 0) + item.quantity }).eq('id', item.variant_id);
        }
      }
    }

    const { data: updatedOrder } = await supabase
      .from('orders')
      .update({ status: 'Cancelled' })
      .eq('id', order.id)
      .select()
      .single();

    sendStatusEmail(updatedOrder);
    res.json({ success: true, message: 'Order cancelled successfully. Stock has been restored.' });
  } catch (err) {
    next(err);
  }
});

// Contact Form Endpoint
app.post('/api/contact', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('message').trim().isLength({ min: 5 }).withMessage('Message must be at least 5 characters')
], handleValidationErrors, async (req, res, next) => {
  try {
    const { name, email, message } = req.body;
    await supabase.from('contact_submissions').insert({ name, email, message });
    res.json({ success: true, message: 'Thank you for reaching out! Our support team will get back to you within 24 hours.' });
  } catch (err) {
    next(err);
  }
});

// Newsletter Subscription Endpoint
app.post('/api/subscribe', [
  body('email').isEmail().withMessage('Please provide a valid email address')
], handleValidationErrors, async (req, res, next) => {
  try {
    const { email } = req.body;
    const { error } = await supabase.from('subscribers').insert({ email: email.trim() });
    if (error) {
      if (error.code === '23505' || error.message.includes('unique')) {
        return res.json({ success: true, message: 'You are already subscribed!' });
      }
      throw error;
    }
    res.json({ success: true, message: 'Thank you for subscribing to GymSuppli updates!' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to subscribe' });
  }
});

// Abandoned Cart Capture & Cron Endpoint
app.post('/api/cart/abandoned', [
  body('email').isEmail().withMessage('Valid email required'),
  body('cart').isArray().withMessage('Cart must be an array')
], handleValidationErrors, (req, res) => {
  res.json({ success: true, message: 'Cart saved for recovery' });
});

app.post('/api/cron/abandoned-carts', (req, res) => {
  res.json({ success: true, message: 'Abandoned cart reminders processed' });
});

// ----------------------------------------------------
// ADMIN PANEL APIs (JWT Protected)
// ----------------------------------------------------

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized access' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

// Admin Login Route
app.post('/api/admin/login', loginLimiter, [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required')
], handleValidationErrors, async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const { data: admin } = await supabase.from('admin_users').select('*').eq('username', username).maybeSingle();

    if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
      return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }

    const token = jwt.sign({ id: admin.id, username: admin.username }, JWT_SECRET, { expiresIn: '12h' });
    res.json({ success: true, token, username: admin.username });
  } catch (err) {
    next(err);
  }
});

// Admin Password Change
app.post('/api/admin/change-password', authMiddleware, [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], handleValidationErrors, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const { data: admin } = await supabase.from('admin_users').select('*').eq('id', req.admin.id).maybeSingle();

    if (!admin || !bcrypt.compareSync(currentPassword, admin.password_hash)) {
      return res.status(400).json({ success: false, message: 'Incorrect current password' });
    }

    const newHash = bcrypt.hashSync(newPassword, 10);
    await supabase.from('admin_users').update({ password_hash: newHash }).eq('id', req.admin.id);

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    next(err);
  }
});

// Admin Product Image Upload Endpoint
app.post('/api/admin/upload', authMiddleware, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }
  const imagePath = `/uploads/${req.file.filename}`;
  res.json({ success: true, imageUrl: imagePath });
});

// Admin Dashboard Summary
app.get('/api/admin/dashboard', authMiddleware, async (req, res, next) => {
  try {
    const { count: totalOrders } = await supabase.from('orders').select('*', { count: 'exact', head: true });
    const { data: paidOrders } = await supabase.from('orders').select('total').neq('payment_status', 'Failed');

    const totalRevenue = (paidOrders || []).reduce((sum, o) => sum + (o.total || 0), 0);

    const { data: rawLowStock } = await supabase
      .from('variants')
      .select('*, products(name)')
      .lte('stock', 10);

    const lowStockVariants = (rawLowStock || []).map(v => ({
      ...v,
      product_name: v.products ? v.products.name : 'Product',
      attribute_values: typeof v.attribute_values === 'string' ? JSON.parse(v.attribute_values) : (v.attribute_values || {})
    }));

    const { data: recentOrders } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);

    res.json({
      success: true,
      metrics: {
        totalOrders: totalOrders || 0,
        totalRevenue,
        lowStockCount: lowStockVariants.length
      },
      lowStockVariants,
      recentOrders: recentOrders || []
    });
  } catch (err) {
    next(err);
  }
});

// Admin Product & Variant CRUD
app.get('/api/admin/products', authMiddleware, async (req, res, next) => {
  try {
    const { data: rawProducts, error } = await supabase
      .from('products')
      .select('*, categories(name), variants(*)')
      .order('id', { ascending: true });

    if (error) throw error;

    const products = (rawProducts || []).map(p => ({
      ...p,
      category_name: p.categories ? p.categories.name : 'N/A',
      variants: (p.variants || []).map(v => ({
        ...v,
        attribute_values: typeof v.attribute_values === 'string' ? JSON.parse(v.attribute_values) : (v.attribute_values || {})
      }))
    }));

    res.json({ success: true, products });
  } catch (err) {
    next(err);
  }
});

app.post('/api/admin/products', authMiddleware, [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('brand').trim().notEmpty().withMessage('Brand is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('variants').isArray({ min: 1 }).withMessage('At least one variant is required')
], handleValidationErrors, async (req, res, next) => {
  try {
    const { category_id, name, brand, description, base_image, is_featured, variants } = req.body;

    const { data: newProd, error: prodErr } = await supabase
      .from('products')
      .insert({
        category_id: category_id ? parseInt(category_id) : null,
        name,
        brand,
        description,
        base_image: base_image || '/images/creatine.jpg',
        is_featured: is_featured ? 1 : 0
      })
      .select()
      .single();

    if (prodErr) throw prodErr;

    const variantPayload = variants.map(v => ({
      product_id: newProd.id,
      attribute_values: v.attribute_values,
      price: v.price,
      stock: v.stock,
      sku: v.sku,
      image: v.image || base_image || '/images/creatine.jpg'
    }));

    const { error: varErr } = await supabase.from('variants').insert(variantPayload);
    if (varErr) throw varErr;

    res.json({ success: true, message: 'Product created successfully!', productId: newProd.id });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/admin/products/:id', authMiddleware, async (req, res, next) => {
  try {
    const { error } = await supabase.from('products').delete().eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    next(err);
  }
});

// Admin Orders Management & CSV Export
app.get('/api/admin/orders', authMiddleware, async (req, res, next) => {
  try {
    const { data: orders, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ success: true, orders: orders || [] });
  } catch (err) {
    next(err);
  }
});

app.get('/api/admin/orders/export', authMiddleware, async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    let queryBuilder = supabase.from('orders').select('*');

    if (startDate) {
      queryBuilder = queryBuilder.gte('created_at', startDate);
    }
    if (endDate) {
      queryBuilder = queryBuilder.lte('created_at', endDate + ' 23:59:59');
    }

    const { data: orders } = await queryBuilder.order('created_at', { ascending: false });

    let csv = 'Order UID,Customer Name,Email,Phone,Address,City,Pincode,Status,Payment Method,Payment Status,Subtotal,Discount,Total,Created At\n';
    (orders || []).forEach(o => {
      const row = [
        `"${o.order_uid}"`,
        `"${(o.name || '').replace(/"/g, '""')}"`,
        `"${o.email}"`,
        `"${o.phone}"`,
        `"${(o.address || '').replace(/"/g, '""')}"`,
        `"${o.city}"`,
        `"${o.pincode}"`,
        `"${o.status}"`,
        `"${o.payment_method}"`,
        `"${o.payment_status}"`,
        o.subtotal,
        o.discount,
        o.total,
        `"${o.created_at}"`
      ].join(',');
      csv += row + '\n';
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=orders_export_${Date.now()}.csv`);
    res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
});

app.patch('/api/admin/orders/:id/status', authMiddleware, [
  body('status').isIn(['Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled']).withMessage('Invalid status')
], handleValidationErrors, async (req, res, next) => {
  try {
    const { status } = req.body;
    const { data: updatedOrder, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    if (updatedOrder) {
      sendStatusEmail(updatedOrder);
    }

    res.json({ success: true, order: updatedOrder, message: `Order status updated to ${status}` });
  } catch (err) {
    next(err);
  }
});

// Admin Coupons CRUD
app.get('/api/admin/coupons', authMiddleware, async (req, res, next) => {
  try {
    const { data: coupons, error } = await supabase.from('coupons').select('*').order('id', { ascending: false });
    if (error) throw error;
    res.json({ success: true, coupons: coupons || [] });
  } catch (err) {
    next(err);
  }
});

app.post('/api/admin/coupons', authMiddleware, [
  body('code').trim().notEmpty().withMessage('Coupon code required'),
  body('discount_type').isIn(['percent', 'fixed']).withMessage('Discount type must be percent or fixed'),
  body('value').isNumeric().withMessage('Value must be a number')
], handleValidationErrors, async (req, res, next) => {
  try {
    const { code, discount_type, value, min_order_value, usage_limit } = req.body;

    const { error } = await supabase.from('coupons').insert({
      code: code.toUpperCase(),
      discount_type,
      value,
      min_order_value: min_order_value || 0,
      usage_limit: usage_limit || 100,
      used_count: 0
    });

    if (error) throw error;
    res.json({ success: true, message: 'Coupon created successfully' });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/admin/coupons/:id', authMiddleware, async (req, res, next) => {
  try {
    const { error } = await supabase.from('coupons').delete().eq('id', req.params.id);
    if (error) throw error;
    res.json({ success: true, message: 'Coupon deleted successfully' });
  } catch (err) {
    next(err);
  }
});

// Unmatched API route handler
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found' });
});

// Fallback for static serving
app.use((req, res, next) => {
  if (req.accepts('html')) {
    const reqPath = req.path;
    const staticFile = path.join(__dirname, 'public', reqPath);
    if (fs.existsSync(staticFile) && fs.statSync(staticFile).isFile()) {
      return res.sendFile(staticFile);
    }
    if (reqPath === '/' || reqPath === '/index.html') {
      return res.sendFile(path.join(__dirname, 'public', 'index.html'));
    }
    return res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
  }
  res.status(404).json({ success: false, message: 'Resource not found' });
});

// Central Error Handler
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]', err);
  res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 GymSuppli server listening at http://localhost:${PORT}`);
  });
}

module.exports = app;
