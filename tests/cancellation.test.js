const assert = require('assert');
const http = require('http');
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

async function runCancellationTests() {
  console.log('--- RUNNING GUEST ORDER CANCELLATION TESTS ---');

  if (!process.env.SUPABASE_URL || process.env.SUPABASE_URL.includes('placeholder')) {
    console.log('⚠️ SUPABASE_URL not configured. Skipping active DB tests.');
    return;
  }

  const { data: variants } = await supabase.from('variants').select('id, stock').limit(1);
  const variant = variants && variants.length > 0 ? variants[0] : null;
  assert.ok(variant, 'A variant must exist in DB for cancellation test');
  const initialStock = variant.stock;

  // Step 1: Create Order
  const createRes = await postJson('/api/orders', {
    name: 'Cancel Test Customer',
    email: 'cancel@example.com',
    phone: '9876543210',
    address: '456 Cancel Ave',
    city: 'Mumbai',
    pincode: '400001',
    payment_method: 'COD',
    items: [{ variant_id: variant.id, quantity: 2 }]
  });

  assert.strictEqual(createRes.status, 200, 'Order creation should succeed');
  const orderUid = createRes.body.order.order_uid;

  const { data: varAfterOrder } = await supabase.from('variants').select('stock').eq('id', variant.id).single();
  assert.strictEqual(varAfterOrder.stock, initialStock - 2, 'Stock should be reduced by 2');

  // Step 2: Cancel Order
  const cancelRes = await postJson('/api/orders/cancel', {
    order_uid: orderUid,
    email: 'cancel@example.com'
  });

  assert.strictEqual(cancelRes.status, 200, 'Cancellation should succeed');
  assert.strictEqual(cancelRes.body.success, true);

  const { data: cancelledOrder } = await supabase.from('orders').select('status').eq('order_uid', orderUid).single();
  assert.strictEqual(cancelledOrder.status, 'Cancelled', 'Order status should be updated to Cancelled');

  const { data: varAfterCancel } = await supabase.from('variants').select('stock').eq('id', variant.id).single();
  assert.strictEqual(varAfterCancel.stock, initialStock, 'Stock should be restored to initial level');

  console.log('✔ Guest order cancellation test passed! Stock restored and status updated.\n');
}

if (require.main === module) {
  runCancellationTests().catch(err => {
    console.error('Cancellation test failed:', err);
    process.exit(1);
  });
}

module.exports = runCancellationTests;
