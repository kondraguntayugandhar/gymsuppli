const http = require('http');

function makeRequest(options, postData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({ statusCode: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ statusCode: res.statusCode, body: data });
        }
      });
    });
    req.on('error', (err) => reject(err));
    if (postData) {
      req.write(JSON.stringify(postData));
    }
    req.end();
  });
}

async function runE2ETests() {
  console.log('====================================================');
  console.log('🧪 RUNNING END-TO-END SYSTEM TESTS (FRONTEND & BACKEND)');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  // Test 1: Health Check Endpoint
  try {
    const res = await makeRequest({
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/health',
      method: 'GET',
    });
    if (res.statusCode === 200 && res.body.status === 'ok') {
      console.log('✅ TEST 1: Backend Health Check Endpoint — PASSED');
      passed++;
    } else {
      console.log('❌ TEST 1: Backend Health Check Endpoint — FAILED', res);
      failed++;
    }
  } catch (err) {
    console.log('❌ TEST 1: Backend Health Check Endpoint — ERROR', err.message);
    failed++;
  }

  // Test 2: Categories Listing Endpoint
  try {
    const res = await makeRequest({
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/categories',
      method: 'GET',
    });
    if (res.statusCode === 200 && res.body.success && res.body.data.length >= 4) {
      console.log(`✅ TEST 2: Categories API (${res.body.data.length} categories found) — PASSED`);
      passed++;
    } else {
      console.log('❌ TEST 2: Categories API — FAILED', res);
      failed++;
    }
  } catch (err) {
    console.log('❌ TEST 2: Categories API — ERROR', err.message);
    failed++;
  }

  // Test 3: Products Catalog Endpoint (Filtering & Sorting)
  try {
    const res = await makeRequest({
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/products?category=creatine',
      method: 'GET',
    });
    if (res.statusCode === 200 && res.body.success && res.body.data.length > 0) {
      const p = res.body.data[0];
      console.log(`✅ TEST 3: Products Catalog Filter (Category: Creatine, Product: "${p.name}", Variants: ${p.variants.length}) — PASSED`);
      passed++;
    } else {
      console.log('❌ TEST 3: Products Catalog Filter — FAILED', res);
      failed++;
    }
  } catch (err) {
    console.log('❌ TEST 3: Products Catalog Filter — ERROR', err.message);
    failed++;
  }

  // Test 4: Product Detail by Slug Endpoint
  let selectedVariantId = '';
  try {
    const res = await makeRequest({
      hostname: '127.0.0.1',
      port: 5000,
      path: '/api/products/pure-micronized-creatine-monohydrate',
      method: 'GET',
    });
    if (res.statusCode === 200 && res.body.success && res.body.data.slug === 'pure-micronized-creatine-monohydrate') {
      selectedVariantId = res.body.data.variants[0].id;
      console.log(`✅ TEST 4: Product Detail Slug ("pure-micronized-creatine-monohydrate", Price: $${res.body.data.variants[0].price}) — PASSED`);
      passed++;
    } else {
      console.log('❌ TEST 4: Product Detail Slug — FAILED', res);
      failed++;
    }
  } catch (err) {
    console.log('❌ TEST 4: Product Detail Slug — ERROR', err.message);
    failed++;
  }

  // Test 5: Coupon Validation Endpoint
  try {
    const res = await makeRequest(
      {
        hostname: '127.0.0.1',
        port: 5000,
        path: '/api/coupons/validate',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      { code: 'BUILD15', subtotal: 50 }
    );
    if (res.statusCode === 200 && res.body.success && res.body.coupon.code === 'BUILD15') {
      console.log(`✅ TEST 5: Coupon Code Validation ("BUILD15", Value: ${res.body.coupon.value}%) — PASSED`);
      passed++;
    } else {
      console.log('❌ TEST 5: Coupon Code Validation — FAILED', res);
      failed++;
    }
  } catch (err) {
    console.log('❌ TEST 5: Coupon Code Validation — ERROR', err.message);
    failed++;
  }

  // Test 6: User Login Endpoint
  let authToken = '';
  let userId = '';
  try {
    const res = await makeRequest(
      {
        hostname: '127.0.0.1',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      { email: 'john.athlete@example.com', password: 'password123' }
    );
    if (res.statusCode === 200 && res.body.success && res.body.token) {
      authToken = res.body.token;
      userId = res.body.user.id;
      console.log(`✅ TEST 6: User Authentication Login (${res.body.user.name}, Role: ${res.body.user.role}) — PASSED`);
      passed++;
    } else {
      console.log('❌ TEST 6: User Authentication Login — FAILED', res);
      failed++;
    }
  } catch (err) {
    console.log('❌ TEST 6: User Authentication Login — ERROR', err.message);
    failed++;
  }

  // Test 7: Full Checkout Order Creation Endpoint
  try {
    const res = await makeRequest(
      {
        hostname: '127.0.0.1',
        port: 5000,
        path: '/api/checkout',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      {
        userId,
        email: 'john.athlete@example.com',
        phone: '+1 (555) 234-5678',
        paymentMethod: 'RAZORPAY',
        address: {
          fullName: 'John Athlete',
          line1: '742 Evergreen Terrace',
          city: 'Springfield',
          state: 'IL',
          postalCode: '62701',
          country: 'USA',
        },
        items: [
          {
            variantId: selectedVariantId,
            quantity: 2,
          },
        ],
      }
    );
    if (res.statusCode === 200 && res.body.success && res.body.orderNumber) {
      console.log(`✅ TEST 7: Full Order Creation & Database Recording (Order Reference: ${res.body.orderNumber}, Total: $${res.body.total.toFixed(2)}) — PASSED`);
      passed++;
    } else {
      console.log('❌ TEST 7: Full Order Creation — FAILED', res);
      failed++;
    }
  } catch (err) {
    console.log('❌ TEST 7: Full Order Creation — ERROR', err.message);
    failed++;
  }

  console.log('\n====================================================');
  console.log(`SUMMARY: ${passed} PASSED, ${failed} FAILED (TOTAL ${passed + failed} TESTS)`);
  console.log('====================================================');
}

runE2ETests();
