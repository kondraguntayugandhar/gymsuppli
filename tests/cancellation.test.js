const assert = require('assert');
const http = require('http');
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

async function runCancellationTests() {
  console.log('--- RUNNING GUEST ORDER CANCELLATION TESTS ---');

  const variant = db.prepare('SELECT id, stock FROM variants LIMIT 1').get();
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

  const stockAfterOrder = db.prepare('SELECT stock FROM variants WHERE id = ?').get(variant.id).stock;
  assert.strictEqual(stockAfterOrder, initialStock - 2, 'Stock should be reduced by 2');

  // Step 2: Cancel Order
  const cancelRes = await postJson('/api/orders/cancel', {
    order_uid: orderUid,
    email: 'cancel@example.com'
  });

  assert.strictEqual(cancelRes.status, 200, 'Cancellation should succeed');
  assert.strictEqual(cancelRes.body.success, true);

  const cancelledOrder = db.prepare('SELECT status FROM orders WHERE order_uid = ?').get(orderUid);
  assert.strictEqual(cancelledOrder.status, 'Cancelled', 'Order status should be updated to Cancelled');

  const stockAfterCancel = db.prepare('SELECT stock FROM variants WHERE id = ?').get(variant.id).stock;
  assert.strictEqual(stockAfterCancel, initialStock, 'Stock should be restored to initial level');

  console.log('✔ Guest order cancellation test passed! Stock restored and status updated.\n');
}

if (require.main === module) {
  runCancellationTests().catch(err => {
    console.error('Cancellation test failed:', err);
    process.exit(1);
  });
}

module.exports = runCancellationTests;
