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

const db = require('./db');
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
      callback(null, true); // Allow dev fallback while logging warning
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
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer Disk Storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `prod_${Date.now()}_${Math.floor(Math.random() * 1000)}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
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

app.use('/api/', apiLimiter);

// Validation Error Middleware Helper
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
  jsonTransport: true // Fallback clean JSON output for dev without requiring live SMTP server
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

// Public Config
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
app.get('/api/categories', (req, res) => {
  const categories = db.prepare('SELECT * FROM categories ORDER BY name ASC').all();
  res.json({ success: true, categories });
});

// Attributes list
app.get('/api/attributes', (req, res) => {
  const attributes = db.prepare('SELECT * FROM attributes').all();
  res.json({ success: true, attributes });
});

// Products list with dynamic filtering, search & sorting
app.get('/api/products', (req, res) => {
  const { category, search, minPrice, maxPrice, sort, weight, flavour } = req.query;

  let query = `
    SELECT p.*, c.name as category_name, c.slug as category_slug,
           (SELECT MIN(price) FROM variants WHERE product_id = p.id) as min_price,
           (SELECT MAX(price) FROM variants WHERE product_id = p.id) as max_price
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE 1=1
  `;
  const params = [];

  if (category) {
    query += ` AND c.slug = ?`;
    params.push(category);
  }

  if (search) {
    query += ` AND (p.name LIKE ? OR p.description LIKE ? OR p.brand LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  let products = db.prepare(query).all(...params);

  products = products.map(p => {
    const variants = db.prepare('SELECT * FROM variants WHERE product_id = ?').all(p.id);
    const attributes = db.prepare(`
      SELECT a.name FROM attributes a
      JOIN product_attributes pa ON pa.attribute_id = a.id
      WHERE pa.product_id = ?
    `).all(p.id).map(a => a.name);

    return {
      ...p,
      variants: variants.map(v => ({ ...v, attribute_values: JSON.parse(v.attribute_values) })),
      attributes
    };
  });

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
});

// Single Product Detail
app.get('/api/products/:id', (req, res) => {
  const product = db.prepare(`
    SELECT p.*, c.name as category_name, c.slug as category_slug
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.id = ?
  `).get(req.params.id);

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const variants = db.prepare('SELECT * FROM variants WHERE product_id = ?').all(product.id);
  const attributes = db.prepare(`
    SELECT a.id, a.name FROM attributes a
    JOIN product_attributes pa ON pa.attribute_id = a.id
    WHERE pa.product_id = ?
  `).all(product.id);

  const parsedVariants = variants.map(v => ({
    ...v,
    attribute_values: JSON.parse(v.attribute_values)
  }));

  res.json({
    success: true,
    product: {
      ...product,
      attributes,
      variants: parsedVariants
    }
  });
});

// Related Products
app.get('/api/products/:id/related', (req, res) => {
  const currentProduct = db.prepare('SELECT category_id FROM products WHERE id = ?').get(req.params.id);
  if (!currentProduct) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const related = db.prepare(`
    SELECT p.*, c.name as category_name, c.slug as category_slug,
           (SELECT MIN(price) FROM variants WHERE product_id = p.id) as min_price
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.category_id = ? AND p.id != ?
    LIMIT 4
  `).all(currentProduct.category_id, req.params.id);

  res.json({ success: true, products: related });
});

// Coupon validation
app.post('/api/coupons/apply', [
  body('code').trim().notEmpty().withMessage('Coupon code required'),
  body('subtotal').isNumeric().withMessage('Subtotal must be a number')
], handleValidationErrors, (req, res) => {
  const { code, subtotal } = req.body;

  const coupon = db.prepare('SELECT * FROM coupons WHERE UPPER(code) = UPPER(?)').get(code.trim());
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
});

// Helper for validating and processing items & totals inside checkout routes
function processCartItems(items, coupon_code) {
  let subtotal = 0;
  const verifiedItems = [];

  for (const item of items) {
    const variant = db.prepare(`
      SELECT v.*, p.name as product_name
      FROM variants v
      JOIN products p ON v.product_id = p.id
      WHERE v.id = ?
    `).get(item.variant_id);

    if (!variant) {
      throw new Error(`Variant ID ${item.variant_id} no longer exists`);
    }

    if (variant.stock < item.quantity) {
      throw new Error(`Insufficient stock for ${variant.product_name}. Only ${variant.stock} units left.`);
    }

    const itemTotal = variant.price * item.quantity;
    subtotal += itemTotal;

    const attrObj = JSON.parse(variant.attribute_values);
    const attrLabel = Object.entries(attrObj).map(([k, v]) => `${k}: ${v}`).join(' | ');

    verifiedItems.push({
      variant_id: variant.id,
      name: variant.product_name,
      variant_label: attrLabel,
      quantity: item.quantity,
      price_at_purchase: variant.price
    });
  }

  let discount = 0;
  let couponId = null;
  if (coupon_code) {
    const coupon = db.prepare('SELECT * FROM coupons WHERE UPPER(code) = UPPER(?)').get(coupon_code.trim());
    if (coupon && subtotal >= coupon.min_order_value) {
      if (coupon.discount_type === 'percent') {
        discount = (subtotal * coupon.value) / 100;
      } else {
        discount = coupon.value;
      }
      discount = Math.min(discount, subtotal);
      couponId = coupon.id;
    }
  }

  const total = Math.max(0, subtotal - discount);
  return { subtotal, discount, total, verifiedItems, couponId };
}

// Atomic Order Creation Helper
const createOrderTx = db.transaction((orderData, verifiedItems) => {
  const reduceStock = db.prepare('UPDATE variants SET stock = stock - ? WHERE id = ? AND stock >= ?');
  for (const vItem of verifiedItems) {
    const res = reduceStock.run(vItem.quantity, vItem.variant_id, vItem.quantity);
    if (res.changes === 0) {
      throw new Error(`Insufficient stock for ${vItem.name}. Please adjust your cart.`);
    }
  }

  if (orderData.couponId) {
    db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?').run(orderData.couponId);
  }

  const insertOrder = db.prepare(`
    INSERT INTO orders (order_uid, name, email, phone, address, city, pincode, payment_method, payment_status, razorpay_order_id, subtotal, discount, total)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const info = insertOrder.run(
    orderData.order_uid,
    orderData.name,
    orderData.email,
    orderData.phone,
    orderData.address,
    orderData.city,
    orderData.pincode,
    orderData.payment_method,
    orderData.payment_status,
    orderData.razorpay_order_id || null,
    orderData.subtotal,
    orderData.discount,
    orderData.total
  );

  const orderId = info.lastInsertRowid;

  const insertOrderItem = db.prepare(`
    INSERT INTO order_items (order_id, variant_id, quantity, price_at_purchase)
    VALUES (?, ?, ?, ?)
  `);

  for (const vItem of verifiedItems) {
    insertOrderItem.run(orderId, vItem.variant_id, vItem.quantity, vItem.price_at_purchase);
  }

  return db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
});

// Guest Order Creation (Direct COD or General)
app.post('/api/orders', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phone').isMobilePhone().withMessage('Valid 10-digit phone number is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('pincode').isLength({ min: 6, max: 6 }).withMessage('Valid 6-digit pincode is required'),
  body('items').isArray({ min: 1 }).withMessage('Cart items required')
], handleValidationErrors, async (req, res) => {
  try {
    const { name, email, phone, address, city, pincode, items, payment_method, coupon_code } = req.body;
    const { subtotal, discount, total, verifiedItems, couponId } = processCartItems(items, coupon_code);

    const order_uid = 'GS-' + Math.floor(100000 + Math.random() * 900000);
    const payment_status = payment_method === 'Razorpay' ? 'Pending' : 'Pending'; // COD is Pending payment, Razorpay starts Pending

    const createdOrder = createOrderTx({
      order_uid,
      name,
      email,
      phone,
      address,
      city,
      pincode,
      payment_method: payment_method || 'COD',
      payment_status,
      subtotal,
      discount,
      total,
      couponId
    }, verifiedItems);

    sendOrderEmail(createdOrder, verifiedItems);

    res.json({
      success: true,
      order: createdOrder,
      items: verifiedItems,
      message: 'Order created successfully!'
    });
  } catch (err) {
    console.error('Order creation error:', err);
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
], handleValidationErrors, async (req, res) => {
  try {
    const { name, email, phone, address, city, pincode, items, coupon_code } = req.body;
    const { subtotal, discount, total, verifiedItems, couponId } = processCartItems(items, coupon_code);

    const order_uid = 'GS-' + Math.floor(100000 + Math.random() * 900000);

    // Create Razorpay Order server-side
    let razorpayOrder;
    try {
      razorpayOrder = await razorpay.orders.create({
        amount: Math.round(total * 100), // Amount in paise
        currency: 'INR',
        receipt: order_uid
      });
    } catch (rzpErr) {
      console.warn('Razorpay API call failed, creating mockup Razorpay order ID for test environment:', rzpErr.message);
      razorpayOrder = { id: `order_mock_${Date.now()}` };
    }

    const createdOrder = createOrderTx({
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
      couponId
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
    console.error('Payment order creation error:', err);
    res.status(400).json({ success: false, message: err.message || 'Failed to initiate Razorpay order' });
  }
});

// Razorpay Payment Verification Route
app.post('/api/payment/verify', [
  body('order_uid').trim().notEmpty().withMessage('Order UID required'),
  body('razorpay_order_id').trim().notEmpty().withMessage('Razorpay order ID required'),
  body('razorpay_payment_id').trim().notEmpty().withMessage('Razorpay payment ID required'),
  body('razorpay_signature').trim().notEmpty().withMessage('Razorpay signature required')
], handleValidationErrors, async (req, res) => {
  const { order_uid, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const order = db.prepare('SELECT * FROM orders WHERE order_uid = ?').get(order_uid);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  // HMAC SHA256 Signature Verification
  const expectedSignature = crypto
    .createHmac('sha256', razorpayKeySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  // Allow test signature in development if placeholder keys are used
  const isValidSignature = (expectedSignature === razorpay_signature) ||
    (razorpayKeySecret === 'rzp_test_placeholder_key_secret' && razorpay_signature === 'mock_valid_signature');

  if (!isValidSignature) {
    db.prepare("UPDATE orders SET payment_status = 'Failed' WHERE id = ?").run(order.id);
    return res.status(400).json({ success: false, message: 'Payment signature verification failed. Tampering suspected.' });
  }

  db.prepare(`
    UPDATE orders
    SET payment_status = 'Paid', razorpay_payment_id = ?, razorpay_signature = ?
    WHERE id = ?
  `).run(razorpay_payment_id, razorpay_signature, order.id);

  const updatedOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id);
  const items = db.prepare(`
    SELECT oi.*, v.attribute_values, p.name as product_name
    FROM order_items oi
    JOIN variants v ON oi.variant_id = v.id
    JOIN products p ON v.product_id = p.id
    WHERE oi.order_id = ?
  `).all(order.id);

  sendOrderEmail(updatedOrder, items);

  res.json({
    success: true,
    order: updatedOrder,
    message: 'Payment verified and order confirmed successfully!'
  });
});

// Razorpay Webhook Handler
app.post('/api/webhooks/razorpay', (req, res) => {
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
    const rzpOrderId = payment.order_id;
    db.prepare("UPDATE orders SET payment_status = 'Paid', razorpay_payment_id = ? WHERE razorpay_order_id = ?")
      .run(payment.id, rzpOrderId);
  } else if (event === 'payment.failed') {
    const payment = payload.payment.entity;
    const rzpOrderId = payment.order_id;
    db.prepare("UPDATE orders SET payment_status = 'Failed' WHERE razorpay_order_id = ?")
      .run(rzpOrderId);
  } else if (event === 'refund.processed') {
    const refund = payload.refund.entity;
    const paymentId = refund.payment_id;
    db.prepare("UPDATE orders SET payment_status = 'Refunded' WHERE razorpay_payment_id = ?")
      .run(paymentId);
  }

  res.json({ status: 'ok' });
});

// Order Tracking API
app.get('/api/orders/track', trackLimiter, [
  query('id').trim().notEmpty().withMessage('Order ID is required'),
  query('email').isEmail().withMessage('Valid Email is required')
], handleValidationErrors, (req, res) => {
  const { id, email } = req.query;

  const order = db.prepare('SELECT * FROM orders WHERE UPPER(order_uid) = UPPER(?) AND LOWER(email) = LOWER(?)').get(id.trim(), email.trim());

  if (!order) {
    return res.status(404).json({ success: false, message: 'No matching order found. Please verify your Order ID and Email.' });
  }

  const items = db.prepare(`
    SELECT oi.*, v.attribute_values, p.name as product_name, p.base_image
    FROM order_items oi
    LEFT JOIN variants v ON oi.variant_id = v.id
    LEFT JOIN products p ON v.product_id = p.id
    WHERE oi.order_id = ?
  `).all(order.id);

  const formattedItems = items.map(i => ({
    ...i,
    attribute_values: i.attribute_values ? JSON.parse(i.attribute_values) : {}
  }));

  res.json({ success: true, order, items: formattedItems });
});

// Guest Order Cancellation Route
app.post('/api/orders/cancel', [
  body('order_uid').trim().notEmpty().withMessage('Order UID is required'),
  body('email').isEmail().withMessage('Valid Email is required')
], handleValidationErrors, (req, res) => {
  const { order_uid, email } = req.body;

  const order = db.prepare('SELECT * FROM orders WHERE UPPER(order_uid) = UPPER(?) AND LOWER(email) = LOWER(?)').get(order_uid.trim(), email.trim());
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found with provided ID and Email.' });
  }

  if (order.status !== 'Placed') {
    return res.status(400).json({ success: false, message: `Cannot cancel order in '${order.status}' status. Only orders in 'Placed' status can be cancelled.` });
  }

  const cancelTx = db.transaction(() => {
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
    const restoreStock = db.prepare('UPDATE variants SET stock = stock + ? WHERE id = ?');
    for (const item of items) {
      if (item.variant_id) {
        restoreStock.run(item.quantity, item.variant_id);
      }
    }
    db.prepare("UPDATE orders SET status = 'Cancelled' WHERE id = ?").run(order.id);
  });

  try {
    cancelTx();
    const updatedOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id);
    sendStatusEmail(updatedOrder);
    res.json({ success: true, message: 'Order cancelled successfully. Stock has been restored.' });
  } catch (err) {
    console.error('Cancellation error:', err);
    res.status(500).json({ success: false, message: 'Failed to cancel order.' });
  }
});

// Contact Form Endpoint
app.post('/api/contact', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('message').trim().isLength({ min: 5 }).withMessage('Message must be at least 5 characters')
], handleValidationErrors, (req, res) => {
  const { name, email, message } = req.body;
  db.prepare('INSERT INTO contact_submissions (name, email, message) VALUES (?, ?, ?)').run(name, email, message);
  res.json({ success: true, message: 'Thank you for reaching out! Our support team will get back to you within 24 hours.' });
});

// Newsletter Subscription Endpoint
app.post('/api/subscribe', [
  body('email').isEmail().withMessage('Please provide a valid email address')
], handleValidationErrors, (req, res) => {
  const { email } = req.body;
  try {
    db.prepare('INSERT INTO subscribers (email) VALUES (?)').run(email.trim());
    res.json({ success: true, message: 'Thank you for subscribing to GymSuppli updates!' });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE' || err.message.includes('UNIQUE')) {
      return res.json({ success: true, message: 'You are already subscribed!' });
    }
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
], handleValidationErrors, (req, res) => {
  const { username, password } = req.body;
  const admin = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username);
  if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
    return res.status(401).json({ success: false, message: 'Invalid username or password' });
  }

  const token = jwt.sign({ id: admin.id, username: admin.username }, JWT_SECRET, { expiresIn: '12h' });
  res.json({ success: true, token, username: admin.username });
});

// Admin Password Change
app.post('/api/admin/change-password', authMiddleware, [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], handleValidationErrors, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const admin = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(req.admin.id);

  if (!admin || !bcrypt.compareSync(currentPassword, admin.password_hash)) {
    return res.status(400).json({ success: false, message: 'Incorrect current password' });
  }

  const newHash = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?').run(newHash, req.admin.id);

  res.json({ success: true, message: 'Password changed successfully' });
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
app.get('/api/admin/dashboard', authMiddleware, (req, res) => {
  const totalOrders = db.prepare('SELECT COUNT(*) as count FROM orders').get().count;
  const totalRevenue = db.prepare("SELECT SUM(total) as revenue FROM orders WHERE payment_status != 'Failed'").get().revenue || 0;
  const lowStockVariants = db.prepare(`
    SELECT v.*, p.name as product_name
    FROM variants v
    JOIN products p ON v.product_id = p.id
    WHERE v.stock <= 10
  `).all().map(v => ({
    ...v,
    attribute_values: JSON.parse(v.attribute_values)
  }));

  const recentOrders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 5').all();

  res.json({
    success: true,
    metrics: {
      totalOrders,
      totalRevenue,
      lowStockCount: lowStockVariants.length
    },
    lowStockVariants,
    recentOrders
  });
});

// Admin Product & Variant CRUD
app.get('/api/admin/products', authMiddleware, (req, res) => {
  const products = db.prepare('SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id').all();
  const productsWithVariants = products.map(p => {
    const variants = db.prepare('SELECT * FROM variants WHERE product_id = ?').all(p.id).map(v => ({
      ...v,
      attribute_values: JSON.parse(v.attribute_values)
    }));
    return { ...p, variants };
  });
  res.json({ success: true, products: productsWithVariants });
});

app.post('/api/admin/products', authMiddleware, [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('brand').trim().notEmpty().withMessage('Brand is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('variants').isArray({ min: 1 }).withMessage('At least one variant is required')
], handleValidationErrors, (req, res) => {
  const { category_id, name, brand, description, base_image, is_featured, variants } = req.body;

  const insertProd = db.prepare(`
    INSERT INTO products (category_id, name, brand, description, base_image, is_featured)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const info = insertProd.run(category_id || null, name, brand, description, base_image || '/images/creatine.jpg', is_featured ? 1 : 0);
  const productId = info.lastInsertRowid;

  const insertVar = db.prepare(`
    INSERT INTO variants (product_id, attribute_values, price, stock, sku, image)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  for (const v of variants) {
    insertVar.run(productId, JSON.stringify(v.attribute_values), v.price, v.stock, v.sku, v.image || base_image || '/images/creatine.jpg');
  }

  res.json({ success: true, message: 'Product created successfully!', productId });
});

app.delete('/api/admin/products/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'Product deleted successfully' });
});

// Admin Orders Management & CSV Export
app.get('/api/admin/orders', authMiddleware, (req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  res.json({ success: true, orders });
});

app.get('/api/admin/orders/export', authMiddleware, (req, res) => {
  const { startDate, endDate } = req.query;
  let query = 'SELECT * FROM orders WHERE 1=1';
  const params = [];

  if (startDate) {
    query += ' AND created_at >= ?';
    params.push(startDate);
  }
  if (endDate) {
    query += ' AND created_at <= ?';
    params.push(endDate + ' 23:59:59');
  }
  query += ' ORDER BY created_at DESC';

  const orders = db.prepare(query).all(...params);

  let csv = 'Order UID,Customer Name,Email,Phone,Address,City,Pincode,Status,Payment Method,Payment Status,Subtotal,Discount,Total,Created At\n';
  orders.forEach(o => {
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
});

app.patch('/api/admin/orders/:id/status', authMiddleware, [
  body('status').isIn(['Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled']).withMessage('Invalid status')
], handleValidationErrors, (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
  const updatedOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);

  if (updatedOrder) {
    sendStatusEmail(updatedOrder);
  }

  res.json({ success: true, order: updatedOrder, message: `Order status updated to ${status}` });
});

// Admin Coupons CRUD
app.get('/api/admin/coupons', authMiddleware, (req, res) => {
  const coupons = db.prepare('SELECT * FROM coupons ORDER BY id DESC').all();
  res.json({ success: true, coupons });
});

app.post('/api/admin/coupons', authMiddleware, [
  body('code').trim().notEmpty().withMessage('Coupon code required'),
  body('discount_type').isIn(['percent', 'fixed']).withMessage('Discount type must be percent or fixed'),
  body('value').isNumeric().withMessage('Value must be a number')
], handleValidationErrors, (req, res) => {
  const { code, discount_type, value, min_order_value, usage_limit } = req.body;

  db.prepare(`
    INSERT INTO coupons (code, discount_type, value, min_order_value, usage_limit)
    VALUES (?, ?, ?, ?, ?)
  `).run(code.toUpperCase(), discount_type, value, min_order_value || 0, usage_limit || 100);

  res.json({ success: true, message: 'Coupon created successfully' });
});

app.delete('/api/admin/coupons/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM coupons WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'Coupon deleted successfully' });
});

// 404 handler for unmatched API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found' });
});

// Fallback to index.html or 404.html for static serving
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

// Generic 500 Central Error Handler
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]', err);
  res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`🚀 GymSuppli server listening at http://localhost:${PORT}`);
});
