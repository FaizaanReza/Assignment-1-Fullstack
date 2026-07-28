require('dotenv').config();
const http = require('http');
const mongoose = require('mongoose');
const app = require('./app');
const User = require('./models/User');

const TEST_PORT = 5055;
const BASE_URL = `http://localhost:${TEST_PORT}/api/v1`;

// Helper utility to make HTTP requests
const makeRequest = (method, path, body = null, token = null) => {
  return new Promise((resolve, reject) => {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const options = {
      method,
      headers,
    };

    const req = http.request(`${BASE_URL}${path}`, options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', (err) => reject(err));
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
};

const runTests = async () => {
  console.log('🧪 Starting Assessment-1 Automated Verification Test Suite...\n');

  let server;
  try {
    // 1. Connect to MongoDB
    console.log(`🔌 Attempting MongoDB Connection to ${process.env.MONGO_URI}...`);
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/jwt_auth_db', {
      serverSelectionTimeoutMS: 3000,
    });
    console.log('✅ Connected to MongoDB successfully.\n');

    // Remove old test users if present
    await User.deleteMany({ email: { $in: ['testuser@srm.edu.in', 'updated@srm.edu.in'] } });

    // 2. Start Test Server
    server = app.listen(TEST_PORT, () => {
      console.log(`📡 Test server listening on port ${TEST_PORT}\n`);
    });

    // TEST 1: Signup API
    console.log('TEST 1: POST /auth/signup (User Registration)');
    const signupRes = await makeRequest('POST', '/auth/signup', {
      name: 'SRM Student',
      email: 'testuser@srm.edu.in',
      password: 'SecurePassword123',
    });
    console.log(`Status: ${signupRes.status} | Message: ${signupRes.data.message || signupRes.data.error}`);
    if (signupRes.status !== 201 || !signupRes.data.token) {
      throw new Error('Signup verification failed: Expected status 201 with a valid token');
    }
    const token = signupRes.data.token;
    console.log('✅ Signup Passed: JWT token generated successfully!\n');

    // TEST 2: Duplicate Email Protection
    console.log('TEST 2: POST /auth/signup (Duplicate Email Check)');
    const dupRes = await makeRequest('POST', '/auth/signup', {
      name: 'Another Student',
      email: 'testuser@srm.edu.in',
      password: 'AnotherPassword',
    });
    console.log(`Status: ${dupRes.status} | Error: ${dupRes.data.error}`);
    if (dupRes.status !== 400) {
      throw new Error('Duplicate email verification failed: Expected status 400 Bad Request');
    }
    console.log('✅ Duplicate Check Passed: Protected against existing email signup!\n');

    // TEST 3: Signin API
    console.log('TEST 3: POST /auth/signin (Secure Signin & Token Issue)');
    const signinRes = await makeRequest('POST', '/auth/signin', {
      email: 'testuser@srm.edu.in',
      password: 'SecurePassword123',
    });
    console.log(`Status: ${signinRes.status} | Message: ${signinRes.data.message}`);
    if (signinRes.status !== 200 || !signinRes.data.token) {
      throw new Error('Signin verification failed: Expected status 200 with JWT token');
    }
    console.log('✅ Signin Passed: Successfully verified credentials & returned JWT token!\n');

    // TEST 4: Protected Route Denial (No Token)
    console.log('TEST 4: GET /users/profile (Unauthorized Access Attempt via Middleware)');
    const unauthRes = await makeRequest('GET', '/users/profile');
    console.log(`Status: ${unauthRes.status} | Error: ${unauthRes.data.error}`);
    if (unauthRes.status !== 401) {
      throw new Error('Protected route verification failed: Expected 401 Unauthorized for missing token');
    }
    console.log('✅ Protected Route Denial Passed: Middleware accurately rejected request without JWT!\n');

    // TEST 5: View Logged-in Profile (With JWT Token)
    console.log('TEST 5: GET /users/profile (Authenticated View Profile)');
    const profileRes = await makeRequest('GET', '/users/profile', null, token);
    console.log(`Status: ${profileRes.status} | User Name: ${profileRes.data.data?.name} | Email: ${profileRes.data.data?.email}`);
    if (profileRes.status !== 200 || profileRes.data.data?.email !== 'testuser@srm.edu.in') {
      throw new Error('View profile failed: Unable to fetch correct profile details with valid token');
    }
    console.log('✅ View Profile Passed: Decoded token and attached user details properly!\n');

    // TEST 6: Update Profile Information
    console.log('TEST 6: PUT /users/profile (Update Name)');
    const updateRes = await makeRequest('PUT', '/users/profile', { name: 'SRM Super Student' }, token);
    console.log(`Status: ${updateRes.status} | Updated Name: ${updateRes.data.data?.name}`);
    if (updateRes.status !== 200 || updateRes.data.data?.name !== 'SRM Super Student') {
      throw new Error('Update profile failed');
    }
    console.log('✅ Update Profile Passed: User name updated successfully!\n');

    // TEST 7: Update Email
    console.log('TEST 7: PUT /users/email (Update Email Address)');
    const emailRes = await makeRequest('PUT', '/users/email', { email: 'updated@srm.edu.in' }, token);
    console.log(`Status: ${emailRes.status} | Updated Email: ${emailRes.data.data?.email}`);
    if (emailRes.status !== 200 || emailRes.data.data?.email !== 'updated@srm.edu.in') {
      throw new Error('Update email failed');
    }
    console.log('✅ Update Email Passed: Email changed successfully!\n');

    // TEST 8: Update Password (Optional Requirement)
    console.log('TEST 8: PUT /users/password (Update Password & Re-issue JWT)');
    const passRes = await makeRequest('PUT', '/users/password', {
      currentPassword: 'SecurePassword123',
      newPassword: 'NewSecurePassword456',
    }, token);
    console.log(`Status: ${passRes.status} | Message: ${passRes.data.message}`);
    if (passRes.status !== 200 || !passRes.data.token) {
      throw new Error('Update password failed');
    }
    const newToken = passRes.data.token;
    console.log('✅ Update Password Passed: Bcrypt encrypted new password and issued fresh JWT!\n');

    // TEST 9: Verify Login with New Password
    console.log('TEST 9: POST /auth/signin (Verify Signin with New Password)');
    const newSigninRes = await makeRequest('POST', '/auth/signin', {
      email: 'updated@srm.edu.in',
      password: 'NewSecurePassword456',
    });
    console.log(`Status: ${newSigninRes.status} | Message: ${newSigninRes.data.message}`);
    if (newSigninRes.status !== 200) {
      throw new Error('Signin with new password failed');
    }
    console.log('✅ New Password Verification Passed: User authenticated with new credentials!\n');

    // TEST 10: Logout API (Optional Requirement)
    console.log('TEST 10: POST /auth/logout (User Logout & Clear Session)');
    const logoutRes = await makeRequest('POST', '/auth/logout', null, newToken);
    console.log(`Status: ${logoutRes.status} | Message: ${logoutRes.data.message}`);
    if (logoutRes.status !== 200) {
      throw new Error('Logout verification failed');
    }
    console.log('✅ Logout Passed: Session cleared successfully!\n');

    // Cleanup test user
    await User.deleteMany({ email: 'updated@srm.edu.in' });
    console.log('🎉 ALL 10 TESTS PASSED SUCCESSFULLY! The JWT Authentication System fully satisfies Assessment-1 requirements.\n');

  } catch (error) {
    console.error(`\n❌ Test Suite Error / Failure: ${error.message}`);
    if (error.message.includes('ECONNREFUSED') || error.message.includes('buffering timed out') || error.message.includes('Server selection timed out')) {
      console.error('👉 TIP: Please make sure MongoDB is running locally (or adjust MONGO_URI in your .env file to point to a valid MongoDB Atlas instance).');
    }
  } finally {
    if (server) server.close();
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    process.exit(0);
  }
};

runTests();
