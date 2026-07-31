const assert = require('assert');
const http = require('http');
const crypto = require('crypto');
const db = require('../db');

const BASE_URL = 'http://localhost:3000';

function postJson(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }, res => {
      let raw = '';
      res.on('data', chunk => raw += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(raw) });
        } catch (e) {
          resolve({ status: res.statusCode, raw });
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function runPaymentTests() {
  console.log('--- RUNNING PAYMENT TESTS ---');

  // Create a pending order with order_items in DB for payment testing
  const order_uid = 'GS-TEST-' + Math.floor(100000 + Math.random() * 900000);
  const rzpOrderId = 'order_test_' + Date.now();
  const info = db.prepare(`
    INSERT INTO orders (order_uid, name, email, phone, address, city, pincode, payment_method, payment_status, razorpay_order_id, subtotal, discount, total)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(order_uid, 'Test User', 'testpay@example.com', '9876543210', '123 Test St', 'Mumbai', '400001', 'Razorpay', 'Pending', rzpOrderId, 1000, 0, 1000);

  const orderId = info.lastInsertRowid;
  const variant = db.prepare('SELECT id, price FROM variants LIMIT 1').get();
  db.prepare('INSERT INTO order_items (order_id, variant_id, quantity, price_at_purchase) VALUES (?, ?, 1, ?)').run(orderId, variant.id, variant.price);

  // Test 1: Tampered signature rejection
  const tamperedRes = await postJson('/api/payment/verify', {
    order_uid,
    razorpay_order_id: rzpOrderId,
    razorpay_payment_id: 'pay_tampered_123',
    razorpay_signature: 'invalid_signature_hex_code_123'
  });

  assert.strictEqual(tamperedRes.status, 400, 'Tampered signature should return 400');
  assert.strictEqual(tamperedRes.body.success, false);

  const failedOrder = db.prepare('SELECT payment_status FROM orders WHERE id = ?').get(orderId);
  assert.strictEqual(failedOrder.payment_status, 'Failed', 'Order payment_status should be marked Failed');
  console.log('✔ Tampered signature properly rejected and flagged as Failed.');

  // Test 2: Valid signature acceptance
  const validPaymentId = 'pay_valid_' + Date.now();
  const secret = process.env.RAZORPAY_KEY_SECRET || 'rzp_test_placeholder_key_secret';
  const validSignature = crypto.createHmac('sha256', secret).update(`${rzpOrderId}|${validPaymentId}`).digest('hex');

  // Reset order payment_status to Pending for valid test
  db.prepare("UPDATE orders SET payment_status = 'Pending' WHERE id = ?").run(orderId);

  const validRes = await postJson('/api/payment/verify', {
    order_uid,
    razorpay_order_id: rzpOrderId,
    razorpay_payment_id: validPaymentId,
    razorpay_signature: validSignature
  });

  assert.strictEqual(validRes.status, 200, 'Valid signature should return 200');
  assert.strictEqual(validRes.body.success, true);

  const paidOrder = db.prepare('SELECT payment_status FROM orders WHERE id = ?').get(orderId);
  assert.strictEqual(paidOrder.payment_status, 'Paid', 'Order payment_status should be updated to Paid');
  console.log('✔ Valid HMAC SHA256 payment signature verified and marked Paid.');

  console.log('✔ Payment test suite completed successfully.\n');
}

if (require.main === module) {
  runPaymentTests().catch(err => {
    console.error('Payment test failed:', err);
    process.exit(1);
  });
}

module.exports = runPaymentTests;
