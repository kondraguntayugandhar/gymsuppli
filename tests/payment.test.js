const assert = require('assert');
const http = require('http');
const crypto = require('crypto');
const supabase = require('../lib/supabaseClient');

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

  if (!process.env.SUPABASE_URL || process.env.SUPABASE_URL.includes('placeholder')) {
    console.log('⚠️ SUPABASE_URL not configured. Skipping active DB tests.');
    return;
  }

  // Create a pending order with order_items in Supabase
  const order_uid = 'GS-TEST-' + Math.floor(100000 + Math.random() * 900000);
  const rzpOrderId = 'order_test_' + Date.now();

  const { data: createdOrder, error: orderErr } = await supabase
    .from('orders')
    .insert({
      order_uid,
      name: 'Test User',
      email: 'testpay@example.com',
      phone: '9876543210',
      address: '123 Test St',
      city: 'Mumbai',
      pincode: '400001',
      payment_method: 'Razorpay',
      payment_status: 'Pending',
      razorpay_order_id: rzpOrderId,
      subtotal: 1000,
      discount: 0,
      total: 1000
    })
    .select()
    .single();

  if (orderErr) throw orderErr;

  const { data: variants } = await supabase.from('variants').select('id, price').limit(1);
  const variant = variants && variants.length > 0 ? variants[0] : null;

  if (variant) {
    await supabase.from('order_items').insert({
      order_id: createdOrder.id,
      variant_id: variant.id,
      quantity: 1,
      price_at_purchase: variant.price
    });
  }

  // Test 1: Tampered signature rejection
  const tamperedRes = await postJson('/api/payment/verify', {
    order_uid,
    razorpay_order_id: rzpOrderId,
    razorpay_payment_id: 'pay_tampered_123',
    razorpay_signature: 'invalid_signature_hex_code_123'
  });

  assert.strictEqual(tamperedRes.status, 400, 'Tampered signature should return 400');
  assert.strictEqual(tamperedRes.body.success, false);

  const { data: failedOrder } = await supabase.from('orders').select('payment_status').eq('id', createdOrder.id).single();
  assert.strictEqual(failedOrder.payment_status, 'Failed', 'Order payment_status should be marked Failed');
  console.log('✔ Tampered signature properly rejected and flagged as Failed.');

  // Test 2: Valid signature acceptance
  const validPaymentId = 'pay_valid_' + Date.now();
  const secret = process.env.RAZORPAY_KEY_SECRET || 'rzp_test_placeholder_key_secret';
  const validSignature = crypto.createHmac('sha256', secret).update(`${rzpOrderId}|${validPaymentId}`).digest('hex');

  await supabase.from('orders').update({ payment_status: 'Pending' }).eq('id', createdOrder.id);

  const validRes = await postJson('/api/payment/verify', {
    order_uid,
    razorpay_order_id: rzpOrderId,
    razorpay_payment_id: validPaymentId,
    razorpay_signature: validSignature
  });

  assert.strictEqual(validRes.status, 200, 'Valid signature should return 200');
  assert.strictEqual(validRes.body.success, true);

  const { data: paidOrder } = await supabase.from('orders').select('payment_status').eq('id', createdOrder.id).single();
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
