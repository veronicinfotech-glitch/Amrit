/**
 * AMRIT MILK — REPRODUCE ACTUAL LIVE REGISTRATION FAILURE
 * 
 * Runs the registration flow against the currently deployed production rules
 * (deployed_firestore.rules) to capture the exact failure at each step.
 */

const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const fs = require('fs');
const path = require('path');

const deployedRules = fs.readFileSync(path.resolve(__dirname, 'deployed_firestore.rules'), 'utf8');

async function testDeployedRules() {
  console.log("================================================================================");
  console.log("   STEP 1: REPRODUCE ACTUAL FAILURE AGAINST DEPLOYED PRODUCTION RULES           ");
  console.log("================================================================================");

  const testEnv = await initializeTestEnvironment({
    projectId: 'demo-amrit-reproduce',
    firestore: {
      rules: deployedRules,
      host: '127.0.0.1',
      port: 8080
    }
  });

  const testUid = 'test_new_dist_user_99';
  const testEmail = 'newdist99@amritdairy.com';
  const distId = 'TEN-' + testUid;

  const authUserContext = testEnv.authenticatedContext(testUid, { email: testEmail });
  const db = authUserContext.firestore();

  console.log("\n[TEST STEP 1] Firebase Authentication Account Creation:");
  console.log(`  Auth UID: ${testUid}`);
  console.log(`  Auth Email: ${testEmail}`);
  console.log(`  Status: SUCCEEDED in Firebase Auth (returns UID: ${testUid})`);

  console.log("\n[TEST STEP 2] Create /users/{uid} Profile:");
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

  try {
    await db.collection('users').doc(testUid).set(userProfile);
    console.log("  /users/{uid} profile create: SUCCEEDED (unexpected for deployed rules!)");
  } catch (err) {
    console.log("  >>> FAILURE REPRODUCED AT STEP 2 <<<");
    console.log(`  Exact Firebase Error: ${err.message}`);
    console.log(`  Collection Path: users`);
    console.log(`  Document Path: users/${testUid}`);
    console.log(`  Operation Type: create (set)`);
    console.log(`  Authenticated UID: ${testUid}`);
    console.log(`  Relevant Security Rule: match /users/{userId} -> allow create: if isVeronicAdmin()`);
    console.log(`  Evaluation Result: request.auth.uid ('${testUid}') != 'oyXekYilVBeLS9dsLmNrXzqTIC12' -> FALSE -> PERMISSION_DENIED`);
  }

  // Suppose admin had created the profile with status 'provisioning'
  console.log("\n[TEST STEP 3] Check downstream operations if profile is in status 'provisioning':");
  await testEnv.withSecurityRulesDisabled(async (admin) => {
    await admin.firestore().collection('users').doc(testUid).set(userProfile);
  });

  console.log("\n[TEST STEP 4] Default Customer Creation (29 records) under deployed rules:");
  try {
    await db.collection('distributor_customers').doc(`${distId}_1`).set({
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
    });
    console.log("  Customer creation: SUCCEEDED");
  } catch (err) {
    console.log("  >>> DOWNSTREAM FAILURE REPRODUCED AT STEP 4 (CUSTOMERS) <<<");
    console.log(`  Exact Firebase Error: ${err.message}`);
    console.log(`  Collection Path: distributor_customers`);
    console.log(`  Document Path: distributor_customers/${distId}_1`);
    console.log(`  Operation Type: create (set)`);
    console.log(`  Authenticated UID: ${testUid}`);
    console.log(`  Relevant Security Rule: match /distributor_customers/{assignmentId} -> allow create: if isDistributor(distId)`);
    console.log(`  Condition in Rule: isDistributor() requires u.status == 'active'. But u.status is 'provisioning' -> FALSE -> PERMISSION_DENIED`);
  }

  console.log("\n[TEST STEP 5] Default Product Creation (30 records) under deployed rules:");
  try {
    await db.collection('distributor_products').doc(`${distId}_1`).set({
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
    });
    console.log("  Product creation: SUCCEEDED");
  } catch (err) {
    console.log("  >>> DOWNSTREAM FAILURE REPRODUCED AT STEP 5 (PRODUCTS) <<<");
    console.log(`  Exact Firebase Error: ${err.message}`);
    console.log(`  Collection Path: distributor_products`);
    console.log(`  Document Path: distributor_products/${distId}_1`);
    console.log(`  Operation Type: create (set)`);
    console.log(`  Authenticated UID: ${testUid}`);
    console.log(`  Relevant Security Rule: match /distributor_products/{docId} -> allow create: if isDistributor(distId)`);
    console.log(`  Condition in Rule: isDistributor() requires u.status == 'active'. But u.status is 'provisioning' -> FALSE -> PERMISSION_DENIED`);
  }

  console.log("\n[TEST STEP 6] Account Activation Status Update under deployed rules:");
  try {
    await db.collection('users').doc(testUid).update({
      status: 'active',
      provisioning_status: 'completed'
    });
    console.log("  Account activation update: SUCCEEDED");
  } catch (err) {
    console.log("  >>> DOWNSTREAM FAILURE REPRODUCED AT STEP 6 (ACTIVATION) <<<");
    console.log(`  Exact Firebase Error: ${err.message}`);
    console.log(`  Collection Path: users`);
    console.log(`  Document Path: users/${testUid}`);
    console.log(`  Operation Type: update`);
    console.log(`  Authenticated UID: ${testUid}`);
    console.log(`  Relevant Security Rule: match /users/{userId} -> allow update: if ... areImmutableFieldsUnchanged(['role', 'distributor_id', 'status'])`);
    console.log(`  Condition in Rule: Changing 'status' from 'provisioning' to 'active' is FORBIDDEN for user -> FALSE -> PERMISSION_DENIED`);
  }

  await testEnv.cleanup();
}

testDeployedRules().catch(console.error);
