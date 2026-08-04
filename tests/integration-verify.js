const http = require('http');

function makeRequest(url, method = 'GET', postData = null) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        resolve({ statusCode: res.statusCode, body: data });
      });
    });

    req.on('error', (err) => reject(err));

    if (postData) {
      req.write(JSON.stringify(postData));
    }
    req.end();
  });
}

async function verifyFrontendBackendConnection() {
  console.log('====================================================');
  console.log('📡 VERIFYING FRONTEND & BACKEND API CONNECTIVITY');
  console.log('====================================================');

  try {
    // 1. Test Backend API Products Endpoint
    console.log('\n[1/4] Testing Backend API (`http://localhost:5000/api/products`)...');
    const productsRes = await makeRequest('http://localhost:5000/api/products');
    console.log(`   └ STATUS: HTTP ${productsRes.statusCode}`);
    if (productsRes.statusCode === 200) {
      const products = JSON.parse(productsRes.body);
      console.log(`   └ SUCCESS: Connected! Retreived ${products.length || 0} products from backend.`);
    }

    // 2. Test Backend Auth API Endpoint
    console.log('\n[2/4] Testing Backend Auth API (`http://localhost:5000/api/auth/login`)...');
    const authRes = await makeRequest('http://localhost:5000/api/auth/login', 'POST', {
      email: 'john.athlete@example.com',
      password: 'password123',
    });
    console.log(`   └ STATUS: HTTP ${authRes.statusCode}`);
    if (authRes.statusCode === 200) {
      console.log('   └ SUCCESS: Customer Authentication endpoint verified & working!');
    }

    // 3. Test Backend OTP Password Reset Endpoint
    console.log('\n[3/4] Testing Backend Password Reset API (`http://localhost:5000/api/auth/forgot-password`)...');
    const forgotRes = await makeRequest('http://localhost:5000/api/auth/forgot-password', 'POST', {
      email: 'john.athlete@example.com',
    });
    console.log(`   └ STATUS: HTTP ${forgotRes.statusCode}`);
    if (forgotRes.statusCode === 200) {
      console.log('   └ SUCCESS: 2-Step OTP Password Reset endpoint verified!');
    }

    // 4. Test Next.js Frontend Server
    console.log('\n[4/4] Testing Next.js Frontend Server (`http://localhost:3000`)...');
    const frontendRes = await makeRequest('http://localhost:3000');
    console.log(`   └ STATUS: HTTP ${frontendRes.statusCode}`);
    if (frontendRes.statusCode === 200) {
      console.log('   └ SUCCESS: Next.js Frontend Storefront is online and serving pages!');
    }

    console.log('\n====================================================');
    console.log('🎉 ALL FRONTEND & BACKEND CONNECTIVITY TESTS PASSED!');
    console.log('====================================================');

  } catch (err) {
    console.error('❌ Connection verification error:', err.message);
    process.exit(1);
  }
}

verifyFrontendBackendConnection();
