const assert = require('assert');
const http = require('http');
const db = require('../db');

const BASE_URL = 'http://localhost:3000';

function postJson(path, body) {
  return new Promise((resolve) => {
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
    req.on('error', err => resolve({ status: 500, error: err.message }));
    req.write(data);
    req.end();
  });
}

async function runStockConcurrencyTests() {
  console.log('--- RUNNING STOCK CONCURRENCY RACE CONDITION TESTS ---');

  // Set up a test variant with stock = 1
  const testVariant = db.prepare('SELECT id FROM variants LIMIT 1').get();
  assert.ok(testVariant, 'A variant must exist in DB for concurrency test');
  const variantId = testVariant.id;

  // Set stock to exactly 1
  db.prepare('UPDATE variants SET stock = 1 WHERE id = ?').run(variantId);

  const initialStock = db.prepare('SELECT stock FROM variants WHERE id = ?').get(variantId).stock;
  assert.strictEqual(initialStock, 1, 'Initial stock should be set to 1');

  const orderPayload = {
    name: 'Concurrent Tester',
    email: 'race@example.com',
    phone: '9876543210',
    address: 'Concurrency St',
    city: 'Mumbai',
    pincode: '400001',
    payment_method: 'COD',
    items: [{ variant_id: variantId, quantity: 1 }]
  };

  // Launch 10 concurrent HTTP POST requests
  const promises = [];
  for (let i = 0; i < 10; i++) {
    promises.push(postJson('/api/orders', orderPayload));
  }

  const results = await Promise.all(promises);

  const successfulOrders = results.filter(r => r.status === 200 && r.body.success);
  const failedOrders = results.filter(r => r.status === 400 || (r.body && !r.body.success));

  console.log(`Concurrent order results: ${successfulOrders.length} Succeeded, ${failedOrders.length} Failed`);

  assert.strictEqual(successfulOrders.length, 1, 'EXACTLY 1 order must succeed when stock is 1');
  assert.strictEqual(failedOrders.length, 9, 'EXACTLY 9 orders must fail with stock error');

  const finalStock = db.prepare('SELECT stock FROM variants WHERE id = ?').get(variantId).stock;
  assert.strictEqual(finalStock, 0, 'Final stock in DB must be exactly 0 (never negative)');

  console.log('✔ Stock race condition prevention test passed! No overselling occurred under high concurrency.\n');

  // Restore stock to healthy level
  db.prepare('UPDATE variants SET stock = 50 WHERE id = ?').run(variantId);
}

if (require.main === module) {
  runStockConcurrencyTests().catch(err => {
    console.error('Stock concurrency test failed:', err);
    process.exit(1);
  });
}

module.exports = runStockConcurrencyTests;
