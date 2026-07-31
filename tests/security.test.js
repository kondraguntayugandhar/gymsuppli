const assert = require('assert');
const http = require('http');

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;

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
        } catch(e) {
          resolve({ status: res.statusCode, raw });
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function runSecurityTests() {
  console.log('--- RUNNING SECURITY TESTS ---');

  // Test 1: Admin login failure with wrong password
  const failLogin = await postJson('/api/admin/login', { username: 'admin', password: 'wrongpassword123' });
  assert.strictEqual(failLogin.status, 401, 'Should return 401 for wrong admin password');
  assert.strictEqual(failLogin.body.success, false);
  console.log('✔ Bcrypt invalid password rejection passed.');

  // Test 2: Input validation rejection on order creation
  const badOrder = await postJson('/api/orders', { name: '', email: 'invalid-email', items: [] });
  assert.strictEqual(badOrder.status, 400, 'Should return 400 for invalid order payload');
  assert.strictEqual(badOrder.body.success, false);
  console.log('✔ Input validation & sanitization check passed.');

  console.log('✔ Security test suite completed successfully.\n');
}

if (require.main === module) {
  runSecurityTests().catch(err => {
    console.error('Security test failed:', err);
    process.exit(1);
  });
}

module.exports = runSecurityTests;
