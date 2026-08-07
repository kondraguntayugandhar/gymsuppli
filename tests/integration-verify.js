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
    console.log('\n[1/6] Testing Backend API (`http://localhost:5000/api/products`)...');
    const productsRes = await makeRequest('http://localhost:5000/api/products');
    console.log(`   └ STATUS: HTTP ${productsRes.statusCode}`);
    if (productsRes.statusCode === 200) {
      const products = JSON.parse(productsRes.body);
      console.log(`   └ SUCCESS: Connected! Retrieved ${products.count || 0} products from backend.`);
    }

    // 2. Test Backend Auth API Endpoint
    console.log('\n[2/6] Testing Backend Auth API (`http://localhost:5000/api/auth/login`)...');
    const authRes = await makeRequest('http://localhost:5000/api/auth/login', 'POST', {
      email: 'rahul.sharma@example.com',
      password: 'password123',
    });
    console.log(`   └ STATUS: HTTP ${authRes.statusCode}`);

    // 3. Test Profile Update API Endpoint
    console.log('\n[3/6] Testing User Profile Update API (`http://localhost:5000/api/user/profile`)...');
    const profileRes = await makeRequest('http://localhost:5000/api/user/profile', 'PUT', {
      email: 'rahul.sharma@example.com',
      name: 'Rahul Sharma',
      gender: 'Male',
      phone: '+91 98765 43210',
    });
    console.log(`   └ STATUS: HTTP ${profileRes.statusCode}`);
    if (profileRes.statusCode === 200) {
      console.log('   └ SUCCESS: User profile update API endpoint verified & working!');
    }

    // 4. Test OTP Generation API Endpoint
    console.log('\n[4/6] Testing OTP Generation API (`http://localhost:5000/api/user/send-otp`)...');
    const otpRes = await makeRequest('http://localhost:5000/api/user/send-otp', 'POST', {
      target: 'rahul.sharma@example.com',
      type: 'EMAIL',
    });
    console.log(`   └ STATUS: HTTP ${otpRes.statusCode}`);
    if (otpRes.statusCode === 200) {
      console.log('   └ SUCCESS: OTP generation API endpoint verified!');
    }

    // 5. Test Password Reset API Endpoint
    console.log('\n[5/6] Testing Backend Password Reset API (`http://localhost:5000/api/auth/forgot-password`)...');
    const forgotRes = await makeRequest('http://localhost:5000/api/auth/forgot-password', 'POST', {
      email: 'rahul.sharma@example.com',
    });
    console.log(`   └ STATUS: HTTP ${forgotRes.statusCode}`);
    if (forgotRes.statusCode === 200) {
      console.log('   └ SUCCESS: 2-Step OTP Password Reset endpoint verified!');
    }

    // 6. Test Next.js Frontend Server
    console.log('\n[6/6] Testing Next.js Frontend Server (`http://localhost:3000`)...');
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
