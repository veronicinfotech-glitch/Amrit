const assert = require('assert');
const db = require('../db/db');
const AuthController = require('../controllers/authController');
const OrderController = require('../controllers/orderController');

async function runTests() {
  console.log('====================================================');
  console.log('🧪 TESTING: SAVE, DOWNLOAD/SHARE PDF & ADMIN CODE ENGINE');
  console.log('====================================================');

  // TEST 1: Activation code generation with 10-minute validity
  console.log('\n--- Test 1: Activation Code with 10-minute Validity ---');
  let genResCode = null;
  const mockReq = {
    body: {
      target_user: 'TestDairy9825',
      plan_key: '1_month',
      plan_name: '1 Month (૧ મહિનો) - ₹699',
      days: 30
    }
  };
  const mockRes = {
    json: (data) => {
      genResCode = data;
    },
    status: (code) => mockRes
  };

  await AuthController.generateCode(mockReq, mockRes);
  assert(genResCode && genResCode.success, 'Failed to generate code');
  assert(genResCode.code.expires_at, 'expires_at must be present');
  assert.strictEqual(genResCode.code.validity_minutes, 10, 'validity must be 10 minutes');
  
  const genExpiryTime = new Date(genResCode.code.expires_at).getTime();
  const diffMinutes = Math.round((genExpiryTime - Date.now()) / (60 * 1000));
  console.log(`Generated Code: ${genResCode.code.code}, Expires In: ${diffMinutes} minutes`);
  assert(diffMinutes >= 9 && diffMinutes <= 11, 'Expiry must be approximately 10 minutes');
  console.log('✓ Test 1 Passed: 10-minute validity verified');

  // TEST 2: Other user restriction (Other person cannot use it)
  console.log('\n--- Test 2: Target User Restriction ---');
  let verifyErrStatus = null;
  let verifyErrMsg = null;
  const otherUserReq = {
    body: {
      code: genResCode.code.code,
      username: 'StrangerUser9999'
    }
  };
  const otherUserRes = {
    status: (s) => { verifyErrStatus = s; return otherUserRes; },
    json: (d) => { verifyErrMsg = d.message; }
  };

  await AuthController.verifyCode(otherUserReq, otherUserRes);
  assert.strictEqual(verifyErrStatus, 403, 'Should return 403 Forbidden for unauthorized user');
  console.log('Target restriction message:', verifyErrMsg);
  assert(verifyErrMsg.includes('માન્ય છે'), 'Should indicate code is valid only for target user');
  console.log('✓ Test 2 Passed: Other users correctly blocked from using targeted code');

  // TEST 3: Authorized User Activation
  console.log('\n--- Test 3: Authorized User Activation & Single-Use ---');
  let validVerifyRes = null;
  const authUserReq = {
    body: {
      code: genResCode.code.code,
      username: 'TestDairy9825'
    }
  };
  const authUserRes = {
    status: (s) => authUserRes,
    json: (d) => { validVerifyRes = d; }
  };

  await AuthController.verifyCode(authUserReq, authUserRes);
  assert(validVerifyRes && validVerifyRes.success, 'Authorized user should activate successfully');
  console.log('Activation successful:', validVerifyRes.message, 'Expiry:', validVerifyRes.expiry);

  // Attempt reuse (Second time must fail)
  let reuseStatus = null;
  let reuseMsg = null;
  const reuseRes = {
    status: (s) => { reuseStatus = s; return reuseRes; },
    json: (d) => { reuseMsg = d.message; }
  };
  await AuthController.verifyCode(authUserReq, reuseRes);
  assert.strictEqual(reuseStatus, 400, 'Reusing code must fail with 400');
  console.log('Re-use blocked message:', reuseMsg);
  console.log('✓ Test 3 Passed: Code works for authorized user and single-use is strictly enforced');

  // TEST 4: Expired Code Check (>10 minutes)
  console.log('\n--- Test 4: Expiry after 10 minutes ---');
  const expiredCodeStr = 'AMRIT-EXP-TEST-' + Math.floor(1000 + Math.random() * 9000);
  const pastTime = new Date(Date.now() - 15 * 60 * 1000).toISOString(); // 15 mins ago
  db.run(`
    INSERT INTO activation_codes (code, target_user, plan_key, plan_name, days, is_used, created_at, expires_at)
    VALUES (?, 'TestUser', '1_month', '1 Month', 30, 0, ?, ?)
  `, [expiredCodeStr, pastTime, pastTime]);

  let expStatus = null;
  let expMsg = null;
  await AuthController.verifyCode({ body: { code: expiredCodeStr, username: 'TestUser' } }, {
    status: (s) => { expStatus = s; return { json: (d) => { expMsg = d.message; } }; },
    json: (d) => {}
  });
  assert.strictEqual(expStatus, 400, 'Expired code must return 400');
  console.log('Expired error message:', expMsg);
  assert(expMsg.includes('સમાપ્ત') || expMsg.includes('Expired'), 'Must state code is expired');
  console.log('✓ Test 4 Passed: Codes older than 10 minutes are rejected');

  // TEST 5: Order Controller Save with Multi-Items
  console.log('\n--- Test 5: Order Save & Firebase Confirmation ---');
  const testOrderNo = 'ORD-TEST-' + Date.now().toString().slice(-6);
  let orderCreated = null;
  const orderReq = {
    body: {
      order_no: testOrderNo,
      member_id: 1,
      member_name: 'ચામુંડા',
      session: 'morning',
      shift: 'Morning',
      items: [
        { productCode: 'TAAZA', productName: 'TAAZA 500X24 ML', quantity: 48, unitPrice: 29, totalPrice: 1392 },
        { productCode: 'CHAI', productName: 'CHAI 500X24 ML', quantity: 24, unitPrice: 29, totalPrice: 696 }
      ],
      totalItems: 2,
      grandTotal: 2088,
      paidAmount: 2088,
      remainingBalance: 0,
      status: 'completed'
    }
  };
  const orderRes = {
    json: (d) => { orderCreated = d; },
    status: (s) => orderRes
  };

  await OrderController.create(orderReq, orderRes);
  assert(orderCreated && orderCreated.success, 'Order creation must succeed');
  assert.strictEqual(orderCreated.order.grand_total, 2088, 'Grand total must be 2088');
  assert(orderCreated.firebaseSaved, 'Firebase live save must be confirmed');
  console.log('Order successfully created:', orderCreated.order.order_no, 'Total:', orderCreated.order.grand_total, 'Firebase Saved:', orderCreated.firebaseSaved);
  console.log('✓ Test 5 Passed: Order saved with multiple items & Firebase sync confirmed');

  console.log('\n====================================================');
  console.log('🎉 ALL 5 BACKEND & AUTH TESTS PASSED PERFECTLY!');
  console.log('====================================================');
}

runTests().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
