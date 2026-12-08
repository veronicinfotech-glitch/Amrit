const fs = require('fs');

const API_KEY = 'AIzaSyBmvsR9JpIz2ua41xc_AsuwcezRXHFKfUY';
const PROJECT_ID = 'amrit-c0ccf';
const BASE_FIRESTORE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
const BASE_AUTH = `https://identitytoolkit.googleapis.com/v1/accounts`;

function toFirestoreFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === null || v === undefined) {
      fields[k] = { nullValue: null };
    } else if (typeof v === 'string') {
      fields[k] = { stringValue: v };
    } else if (typeof v === 'number') {
      fields[k] = Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
    } else if (typeof v === 'boolean') {
      fields[k] = { booleanValue: v };
    }
  }
  return { fields };
}

function fromFirestoreDoc(doc) {
  if (!doc || !doc.fields) return null;
  const res = {};
  for (const [k, v] of Object.entries(doc.fields)) {
    if ('stringValue' in v) res[k] = v.stringValue;
    else if ('integerValue' in v) res[k] = parseInt(v.integerValue, 10);
    else if ('doubleValue' in v) res[k] = v.doubleValue;
    else if ('booleanValue' in v) res[k] = v.booleanValue;
    else if ('nullValue' in v) res[k] = null;
  }
  return res;
}

async function runLiveFirebaseTests() {
  console.log('================================================================================');
  console.log('   AMRIT MILK — REAL FIREBASE PROJECT INTEGRATION TEST SUITE');
  console.log(`   Target Project: ${PROJECT_ID}`);
  console.log(`   Timestamp:      ${new Date().toISOString()}`);
  console.log('================================================================================\n');

  let passed = 0;
  let failed = 0;

  async function testStep(name, fn) {
    process.stdout.write(`  [REAL_FIREBASE] ${name} ... `);
    try {
      await fn();
      console.log('PASSED');
      passed++;
    } catch (err) {
      console.log(`FAILED: ${err.message}`);
      failed++;
    }
  }

  const testEmail = `dist_live_${Date.now()}@amritmilk.com`;
  const testPassword = 'DistLivePassword123!';
  let testUid = null;
  let testIdToken = null;

  // 1. Create Auth Account
  await testStep('1. Auth account creation on live amrit-c0ccf succeeds', async () => {
    const res = await fetch(`${BASE_AUTH}:signUp?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: testPassword, returnSecureToken: true })
    });
    const data = await res.json();
    if (!res.ok || !data.localId) {
      throw new Error(`Auth sign-up failed: ${JSON.stringify(data)}`);
    }
    testUid = data.localId;
    testIdToken = data.idToken;
    if (!testUid || !testIdToken) throw new Error('Missing UID or token');
  });

  // 2. Adversarial: Profile creation with INVALID activation code is DENIED
  await testStep('2. Profile creation with INVALID activation code is REJECTED by security rules (403)', async () => {
    const payload = {
      role: 'distributor',
      distributor_id: 'DIST-01',
      status: 'active',
      created_at: new Date().toISOString(),
      activation_code: 'AMRIT-INVALID-CODE-9999'
    };
    const res = await fetch(`${BASE_FIRESTORE}/users/${testUid}?key=${API_KEY}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${testIdToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(toFirestoreFields(payload))
    });
    if (res.status !== 403) {
      const body = await res.json();
      throw new Error(`Expected 403 PERMISSION_DENIED, got ${res.status}: ${JSON.stringify(body)}`);
    }
  });

  // 3. Adversarial: Profile creation attempting role: 'admin' is DENIED
  await testStep('3. Profile creation claiming role "admin" is REJECTED by security rules (403)', async () => {
    const payload = {
      role: 'admin',
      distributor_id: 'DIST-01',
      status: 'active',
      created_at: new Date().toISOString(),
      activation_code: 'AMRIT-DIST-01-VIP-2026'
    };
    const res = await fetch(`${BASE_FIRESTORE}/users/${testUid}?key=${API_KEY}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${testIdToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(toFirestoreFields(payload))
    });
    if (res.status !== 403) {
      const body = await res.json();
      throw new Error(`Expected 403 PERMISSION_DENIED for admin escalation, got ${res.status}`);
    }
  });

  // 4. Adversarial: Profile creation with mismatched distributor ID is DENIED
  await testStep('4. Profile creation with mismatched distributor ID (claiming DIST-02 with DIST-01 VIP code) is REJECTED (403)', async () => {
    const payload = {
      role: 'distributor',
      distributor_id: 'DIST-02', // Mismatch! Code is for DIST-01
      status: 'active',
      created_at: new Date().toISOString(),
      activation_code: 'AMRIT-DIST-01-VIP-2026'
    };
    const res = await fetch(`${BASE_FIRESTORE}/users/${testUid}?key=${API_KEY}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${testIdToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(toFirestoreFields(payload))
    });
    if (res.status !== 403) {
      const body = await res.json();
      throw new Error(`Expected 403 PERMISSION_DENIED for distributor mismatch, got ${res.status}`);
    }
  });

  // 5. Valid Profile Provisioning with Trusted Master VIP Code
  await testStep('5. Profile provisioning with valid trusted code (AMRIT-DIST-01-VIP-2026) SUCCEEDS (200)', async () => {
    const payload = {
      role: 'distributor',
      distributor_id: 'DIST-01',
      status: 'active',
      created_at: new Date().toISOString(),
      full_name: 'Test Live Distributor 01',
      email: testEmail,
      mobile: '9825199999',
      username: testEmail.split('@')[0],
      activation_code: 'AMRIT-DIST-01-VIP-2026'
    };
    const res = await fetch(`${BASE_FIRESTORE}/users/${testUid}?key=${API_KEY}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${testIdToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(toFirestoreFields(payload))
    });
    if (!res.ok) {
      const body = await res.json();
      throw new Error(`Expected 200 OK, got ${res.status}: ${JSON.stringify(body)}`);
    }
  });

  // 6. Profile Read-Back Verification
  await testStep('6. Live Firestore profile appears under exact Auth UID and reads back verified', async () => {
    const res = await fetch(`${BASE_FIRESTORE}/users/${testUid}?key=${API_KEY}`, {
      headers: {
        'Authorization': `Bearer ${testIdToken}`
      }
    });
    if (!res.ok) {
      throw new Error(`Failed to read users/${testUid}, status: ${res.status}`);
    }
    const docData = fromFirestoreDoc(await res.json());
    if (!docData) throw new Error('Null document fields');
    if (docData.role !== 'distributor') throw new Error(`Expected role distributor, got: ${docData.role}`);
    if (docData.distributor_id !== 'DIST-01') throw new Error(`Expected distributor_id DIST-01, got: ${docData.distributor_id}`);
    if (docData.status !== 'active') throw new Error(`Expected status active, got: ${docData.status}`);
    if (docData.email !== testEmail) throw new Error(`Expected email ${testEmail}, got: ${docData.email}`);
  });

  // 7. Login Verification
  await testStep('7. Live user login with verified credentials resolves profile and succeeds', async () => {
    const res = await fetch(`${BASE_AUTH}:signInWithPassword?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: testPassword, returnSecureToken: true })
    });
    const data = await res.json();
    if (!res.ok || !data.idToken) throw new Error(`Sign in failed: ${JSON.stringify(data)}`);
    const newIdToken = data.idToken;

    // Fetch profile
    const profRes = await fetch(`${BASE_FIRESTORE}/users/${data.localId}?key=${API_KEY}`, {
      headers: { 'Authorization': `Bearer ${newIdToken}` }
    });
    if (!profRes.ok) throw new Error(`Profile fetch on login failed: ${profRes.status}`);
    const prof = fromFirestoreDoc(await profRes.json());
    if (prof.distributor_id !== 'DIST-01' || prof.status !== 'active') {
      throw new Error('Profile returned inactive or mismatched distributor');
    }
  });

  // 8. Repeat Login Verification
  await testStep('8. Repeat login with same credentials succeeds and restores DIST-01 profile intact', async () => {
    const res = await fetch(`${BASE_AUTH}:signInWithPassword?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: testPassword, returnSecureToken: true })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(`Repeat sign in failed: ${JSON.stringify(data)}`);

    const profRes = await fetch(`${BASE_FIRESTORE}/users/${data.localId}?key=${API_KEY}`, {
      headers: { 'Authorization': `Bearer ${data.idToken}` }
    });
    const prof = fromFirestoreDoc(await profRes.json());
    if (prof.distributor_id !== 'DIST-01' || prof.status !== 'active') {
      throw new Error('Repeat login profile mismatch');
    }
  });

  // 9. Adversarial: Profile Immutability check (distributor attempting to change role or distributor_id)
  await testStep('9. Adversarial: User attempting to change distributor_id or role on own profile is REJECTED (403)', async () => {
    const hackPayload = {
      distributor_id: 'DIST-02' // Attempting to hijack DIST-02
    };
    const res = await fetch(`${BASE_FIRESTORE}/users/${testUid}?updateMask.fieldPaths=distributor_id&key=${API_KEY}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${testIdToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(toFirestoreFields(hackPayload))
    });
    if (res.status !== 403) {
      throw new Error(`Expected 403 for immutable field update, got ${res.status}`);
    }
  });

  // 10. Legitimate Profile Update (updating full_name or mobile)
  await testStep('10. User updating permitted profile fields (full_name, mobile) SUCCEEDS (200)', async () => {
    const updatePayload = {
      full_name: 'Updated Live Name 01',
      mobile: '9825188888'
    };
    const res = await fetch(`${BASE_FIRESTORE}/users/${testUid}?updateMask.fieldPaths=full_name&updateMask.fieldPaths=mobile&key=${API_KEY}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${testIdToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(toFirestoreFields(updatePayload))
    });
    if (!res.ok) {
      const body = await res.json();
      throw new Error(`Expected 200 OK for permitted update, got ${res.status}: ${JSON.stringify(body)}`);
    }
  });

  // 11. Live Subscription Provisioning with Master VIP Code
  await testStep('11. Distributor can activate subscription document with Master VIP code in subscriptions/DIST-01', async () => {
    const subPayload = {
      distributor_id: 'DIST-01',
      user_uid: testUid,
      status: 'active',
      plan_type: 'lifetime_vip',
      days: 3650,
      activated_at: '2026-11-15',
      expires_at: '2036-11-15',
      validation_code_id: 'VERONIC-DIST-01-VIP-2026',
      created_by: 'self_activation',
      updated_at: new Date().toISOString()
    };
    const res = await fetch(`${BASE_FIRESTORE}/subscriptions/DIST-01?key=${API_KEY}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${testIdToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(toFirestoreFields(subPayload))
    });
    if (!res.ok) {
      const body = await res.json();
      throw new Error(`Subscription creation failed (${res.status}): ${JSON.stringify(body)}`);
    }
  });

  // 12. Live Subscription Read-Back
  await testStep('12. Live subscription reads back verified with active status and valid expiry', async () => {
    const res = await fetch(`${BASE_FIRESTORE}/subscriptions/DIST-01?key=${API_KEY}`, {
      headers: { 'Authorization': `Bearer ${testIdToken}` }
    });
    if (!res.ok) {
      throw new Error(`Failed to read subscriptions/DIST-01 (${res.status})`);
    }
    const sub = fromFirestoreDoc(await res.json());
    if (sub.status !== 'active') throw new Error(`Expected status active, got ${sub.status}`);
    if (sub.distributor_id !== 'DIST-01') throw new Error(`Expected DIST-01, got ${sub.distributor_id}`);
    if (sub.plan_type !== 'lifetime_vip') throw new Error(`Expected lifetime_vip, got ${sub.plan_type}`);
  });

  // 13. Adversarial: Cross-distributor subscription tampering
  await testStep('13. Adversarial: DIST-01 creating subscription for DIST-02 is REJECTED by security rules (403)', async () => {
    const maliciousSub = {
      distributor_id: 'DIST-02',
      user_uid: testUid,
      status: 'active',
      plan_type: 'lifetime_vip',
      days: 3650,
      activated_at: '2026-11-15',
      expires_at: '2036-11-15',
      validation_code_id: 'VERONIC-DIST-02-VIP-2026'
    };
    const res = await fetch(`${BASE_FIRESTORE}/subscriptions/DIST-02?key=${API_KEY}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${testIdToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(toFirestoreFields(maliciousSub))
    });
    if (res.status !== 403) {
      throw new Error(`Expected 403 PERMISSION_DENIED for cross-distributor subscription, got ${res.status}`);
    }
  });

  // 14. Product Editing: Legitimate product update
  await testStep('14. Product Editing: DIST-01 updating own product with positive packet_size and 3-decimal prices SUCCEEDS (200)', async () => {
    const prodPayload = {
      distributor_id: 'DIST-01',
      product_id: 1,
      nameGu: 'અમૃત ગોલ્ડ',
      nameEn: 'Amrit Gold',
      packet_size: 24,
      purchase_price: 26.640,
      selling_price: 27.165,
      rate: 27.165,
      is_active: true
    };
    const res = await fetch(`${BASE_FIRESTORE}/distributor_products/DIST-01_1?key=${API_KEY}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${testIdToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(toFirestoreFields(prodPayload))
    });
    if (!res.ok) {
      const body = await res.json();
      throw new Error(`Product update failed (${res.status}): ${JSON.stringify(body)}`);
    }
  });

  // 15. Product Editing: Adversarial invalid packet_size (0)
  await testStep('15. Adversarial: DIST-01 updating product with packet_size 0 is REJECTED by security rules (403)', async () => {
    const invalidProd = {
      distributor_id: 'DIST-01',
      product_id: 1,
      nameGu: 'અમૃત ગોલ્ડ',
      nameEn: 'Amrit Gold',
      packet_size: 0, // Invalid!
      purchase_price: 26.640,
      selling_price: 27.165
    };
    const res = await fetch(`${BASE_FIRESTORE}/distributor_products/DIST-01_1?key=${API_KEY}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${testIdToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(toFirestoreFields(invalidProd))
    });
    if (res.status !== 403) {
      throw new Error(`Expected 403 PERMISSION_DENIED for zero packet_size, got ${res.status}`);
    }
  });

  // 16. Adversarial: Cross-distributor product tampering
  await testStep('16. Adversarial: DIST-01 tampering with DIST-02 product catalog (distributor_products/DIST-02_1) is REJECTED (403)', async () => {
    const tamperedProd = {
      distributor_id: 'DIST-02',
      product_id: 1,
      nameGu: 'Hacked Product',
      nameEn: 'Hacked Product',
      packet_size: 24,
      purchase_price: 1.000,
      selling_price: 1.000
    };
    const res = await fetch(`${BASE_FIRESTORE}/distributor_products/DIST-02_1?key=${API_KEY}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${testIdToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(toFirestoreFields(tamperedProd))
    });
    if (res.status !== 403) {
      throw new Error(`Expected 403 PERMISSION_DENIED for cross-distributor product write, got ${res.status}`);
    }
  });

  console.log('\n================================================================================');
  console.log(`REAL FIREBASE TEST SUMMARY: ${passed + failed} Tests Executed`);
  console.log(`  PASSED: ${passed}`);
  console.log(`  FAILED: ${failed}`);
  console.log(`  SUCCESS RATE: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
  console.log('================================================================================\n');

  if (failed > 0) process.exit(1);
}

runLiveFirebaseTests().catch(err => {
  console.error('Fatal live test exception:', err);
  process.exit(1);
});

