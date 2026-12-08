/**
 * AMRIT MILK — VERIFY LOCAL RULES RESOLVE ALL REPRODUCED FAILURES
 * 
 * Runs the identical registration steps against local firestore.rules
 * to prove that every single one of the 4 failure points is completely resolved.
 */

const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const fs = require('fs');
const path = require('path');

const localRules = fs.readFileSync(path.resolve('E:/Amrit/Amrit/firestore.rules'), 'utf8');

async function testLocalRules() {
  console.log("================================================================================");
  console.log("   STEP 2: VERIFY ALL FAILURES ARE RESOLVED UNDER LOCAL FIRESTORE RULES         ");
  console.log("================================================================================");

  const testEnv = await initializeTestEnvironment({
    projectId: 'demo-amrit-verify-fixes',
    firestore: {
      rules: localRules,
      host: '127.0.0.1',
      port: 8080
    }
  });

  const testUid = 'test_new_dist_user_99';
  const testEmail = 'newdist99@amritdairy.com';
  const distId = 'TEN-' + testUid;

  const authUserContext = testEnv.authenticatedContext(testUid, { email: testEmail });
  const db = authUserContext.firestore();

  // 1. Profile Creation
  console.log("\n[VERIFY 1] Create /users/{uid} Profile:");
  const userProfile = {
    uid: testUid,
    email: testEmail,
    username: 'newdist99',
    full_name: 'Ramesh Patel',
    business_name: 'Shivangi Milk Agency',
    mobile: '9825199999',
    role: 'distributor',
    distributor_id: distId,
    status: 'provisioning',
    provisioning_status: 'profile_created',
    provisioning_version: 1,
    delivery_route: 'Route 1',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  await assertSucceeds(db.collection('users').doc(testUid).set(userProfile));
  console.log("  Step 1 (Profile Creation): PASSED (Allowed by Branch B)");

  // 2. Customer Creation (29 customers)
  console.log("\n[VERIFY 2] Customer Creation (Customer 1 and 29):");
  await assertSucceeds(db.collection('distributor_customers').doc(`${distId}_1`).set({
    distributor_id: distId,
    customer_id: '1',
    customer_code: 'CUST-0001',
    name: 'Customer 1',
    mobile: '9825100001',
    village: 'Navagam',
    shift: 'both',
    opening_balance: 0,
    current_balance: 0,
    total_baki: 0,
    total_jama: 0,
    status: 'active',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }));

  await assertSucceeds(db.collection('distributor_customers').doc(`${distId}_29`).set({
    distributor_id: distId,
    customer_id: '29',
    customer_code: 'CUST-0029',
    name: 'Customer 29',
    mobile: '9825100029',
    village: 'Pipardi',
    shift: 'both',
    opening_balance: 0,
    current_balance: 0,
    total_baki: 0,
    total_jama: 0,
    status: 'active',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }));
  console.log("  Step 2 (Customer Creation): PASSED (Allowed by isProvisioningDistributor)");

  // 3. Product Creation (Product 1 and 30)
  console.log("\n[VERIFY 3] Product Creation (Product 1 and 30):");
  await assertSucceeds(db.collection('distributor_products').doc(`${distId}_1`).set({
    distributor_id: distId,
    product_id: '1',
    code: 'PROD_1',
    nameEn: 'Product 1',
    nameGu: 'પ્રોડક્ટ ૧',
    packet_size: 24,
    purchase_price: 30.0,
    selling_price: 32.0,
    status: 'active',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }));

  await assertSucceeds(db.collection('distributor_products').doc(`${distId}_30`).set({
    distributor_id: distId,
    product_id: '30',
    code: 'PROD_30',
    nameEn: 'Product 30',
    nameGu: 'પ્રોડક્ટ ૩૦',
    packet_size: 24,
    purchase_price: 30.0,
    selling_price: 32.0,
    status: 'active',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }));
  console.log("  Step 3 (Product Creation): PASSED (Allowed by isProvisioningDistributor)");

  // 4. Account Activation Status Update
  console.log("\n[VERIFY 4] Account Activation Status Update:");
  await assertSucceeds(db.collection('users').doc(testUid).update({
    status: 'active',
    provisioning_status: 'completed',
    updated_at: new Date().toISOString()
  }));
  console.log("  Step 4 (Account Activation): PASSED (Allowed by Controlled Activation Rule)");

  // 5. Anti-Tampering & Security Invariant Checks
  console.log("\n[VERIFY 5] Security Invariants & Anti-Tampering:");
  // A. User cannot change role to admin
  await assertFails(db.collection('users').doc(testUid).update({ role: 'admin' }));
  console.log("  Anti-Tampering 5A: Role change to admin is DENIED");

  // B. User cannot change distributor_id
  await assertFails(db.collection('users').doc(testUid).update({ distributor_id: 'DIST-01' }));
  console.log("  Anti-Tampering 5B: Distributor ID spoofing is DENIED");

  // C. Another user cannot read or tamper with this user's data
  const attackerContext = testEnv.authenticatedContext('attacker_uid', { email: 'attacker@dairy.com' });
  const dbAttacker = attackerContext.firestore();
  await assertFails(dbAttacker.collection('distributor_customers').doc(`${distId}_1`).get());
  await assertFails(dbAttacker.collection('distributor_products').doc(`${distId}_1`).get());
  console.log("  Anti-Tampering 5C: Cross-tenant read access is DENIED");

  await testEnv.cleanup();
  console.log("\n================================================================================");
  console.log("   ALL REPRODUCED FAILURES ARE 100% RESOLVED UNDER LOCAL RULES                  ");
  console.log("================================================================================");
}

testLocalRules().catch(console.error);
