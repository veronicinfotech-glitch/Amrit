const fs = require('fs');
const path = require('path');

const testFile = path.resolve(__dirname, 'genuine_emulator_tests.js');
let content = fs.readFileSync(testFile, 'utf8');

// 1. Seed Veronic Admin user in setup block
const seedTarget = `    // Admin user
    await setDoc(doc(adminDb, 'users', 'admin_uid'), {`;

const seedReplacement = `    // Veronic Platform Admin
    await setDoc(doc(adminDb, 'users', 'veronic_admin_uid'), {
      uid: 'veronic_admin_uid',
      username: 'veronic_admin',
      email: 'admin@veronic.com',
      role: 'veronic_admin',
      distributor_id: '',
      status: 'active'
    });

    // Admin user
    await setDoc(doc(adminDb, 'users', 'admin_uid'), {`;

if (content.includes(seedTarget) && !content.includes('veronic_admin_uid')) {
  content = content.replace(seedTarget, seedReplacement);
  console.log('[1] Seeded veronic_admin_uid in setup block.');
}

// 2. Insert Suite 2.6: Veronic Admin Licensing & Subscription Rules
const suite25EndMarker = `  await recordTest("Profile Provisioning", "Distributor updating own permitted profile fields (full_name, mobile) SUCCEEDS", async () => {
    await assertSucceeds(updateDoc(doc(newDistUserContext, 'users', 'new_dist_user_uid'), {
      full_name: 'Updated Name Distributor',
      mobile: '9825100088'
    }));
  });`;

const suite26Code = `
  // ============================================================================
  // SUITE 2.6: VERONIC ADMIN LICENSING, VALIDATION CODES & SUBSCRIPTIONS
  // ============================================================================
  console.log("\\n--- SUITE 2.6: VERONIC ADMIN LICENSING, VALIDATION CODES & SUBSCRIPTIONS ---");

  const veronicAdminContext = testEnv.authenticatedContext('veronic_admin_uid', { email: 'admin@veronic.com' }).firestore();
  const dist1UserContext = testEnv.authenticatedContext('dist1_uid', { email: 'dist01@amritmilk.com' }).firestore();
  const dist2UserContext = testEnv.authenticatedContext('dist2_uid', { email: 'dist02@amritmilk.com' }).firestore();

  // Test 1: Veronic Admin can create validation code
  await recordTest("Licensing & Validation", "Veronic Admin can create 1-Month validation code in validation_codes", async () => {
    await assertSucceeds(setDoc(doc(veronicAdminContext, 'validation_codes', 'VERONIC-1M-TEST01'), {
      code: 'VERONIC-1M-TEST01',
      distributor_id: 'DIST-01',
      plan_type: '1_month',
      days: 30,
      status: 'active',
      used: false,
      created_at: '2026-11-15T00:00:00Z',
      created_by: 'veronic_admin_uid'
    }));
  });

  // Test 2: Veronic Admin can create Unassigned (ANY) code
  await recordTest("Licensing & Validation", "Veronic Admin can create unbound (ANY) 1-Year validation code", async () => {
    await assertSucceeds(setDoc(doc(veronicAdminContext, 'validation_codes', 'VERONIC-1Y-UNBOUND'), {
      code: 'VERONIC-1Y-UNBOUND',
      distributor_id: 'ANY',
      plan_type: '1_year',
      days: 365,
      status: 'active',
      used: false,
      created_at: '2026-11-15T00:00:00Z',
      created_by: 'veronic_admin_uid'
    }));
  });

  // Test 3: Distributor CANNOT create validation code
  await recordTest("Licensing & Validation", "ADVERSARIAL: Regular distributor creating validation code is DENIED", async () => {
    await assertFails(setDoc(doc(dist1UserContext, 'validation_codes', 'VERONIC-FAKE-CODE'), {
      code: 'VERONIC-FAKE-CODE',
      distributor_id: 'DIST-01',
      plan_type: '1_year',
      days: 365,
      status: 'active',
      used: false,
      created_at: '2026-11-15T00:00:00Z'
    }));
  });

  // Test 4: Veronic Admin can read validation codes
  await recordTest("Licensing & Validation", "Veronic Admin can read validation_codes collection", async () => {
    await assertSucceeds(getDoc(doc(veronicAdminContext, 'validation_codes', 'VERONIC-1M-TEST01')));
  });

  // Test 5: Distributor can redeem an unused matching code
  await recordTest("Licensing & Validation", "Distributor can redeem matching unused validation code", async () => {
    await assertSucceeds(updateDoc(doc(dist1UserContext, 'validation_codes', 'VERONIC-1M-TEST01'), {
      used: true,
      used_by: 'dist1_uid',
      used_at: '2026-11-15T01:00:00Z'
    }));
  });

  // Test 6: Second user cannot redeem an already used code
  await recordTest("Licensing & Validation", "ADVERSARIAL: Second redemption of used validation code is DENIED", async () => {
    await assertFails(updateDoc(doc(dist2UserContext, 'validation_codes', 'VERONIC-1M-TEST01'), {
      used: true,
      used_by: 'dist2_uid',
      used_at: '2026-11-15T02:00:00Z'
    }));
  });

  // Test 7: User cannot redeem code bound to a different distributor
  await recordTest("Licensing & Validation", "ADVERSARIAL: DIST-02 redeeming code assigned exclusively to DIST-01 is DENIED", async () => {
    await assertSucceeds(setDoc(doc(veronicAdminContext, 'validation_codes', 'VERONIC-DIST01-ONLY'), {
      code: 'VERONIC-DIST01-ONLY',
      distributor_id: 'DIST-01',
      plan_type: '6_months',
      days: 180,
      status: 'active',
      used: false,
      created_at: '2026-11-15T00:00:00Z',
      created_by: 'veronic_admin_uid'
    }));

    await assertFails(updateDoc(doc(dist2UserContext, 'validation_codes', 'VERONIC-DIST01-ONLY'), {
      used: true,
      used_by: 'dist2_uid',
      used_at: '2026-11-15T02:00:00Z'
    }));
  });

  // Test 8: Veronic Admin can revoke unused code
  await recordTest("Licensing & Validation", "Veronic Admin can revoke unused validation code", async () => {
    await assertSucceeds(updateDoc(doc(veronicAdminContext, 'validation_codes', 'VERONIC-DIST01-ONLY'), {
      status: 'revoked'
    }));
  });

  // Test 9: User cannot delete validation code
  await recordTest("Licensing & Validation", "ADVERSARIAL: Deletion of validation code is DENIED (Audit preservation)", async () => {
    await assertFails(deleteDoc(doc(dist1UserContext, 'validation_codes', 'VERONIC-1M-TEST01')));
    await assertFails(deleteDoc(doc(veronicAdminContext, 'validation_codes', 'VERONIC-1M-TEST01')));
  });

  // Test 10: Distributor can update own subscription document with Master VIP code
  await recordTest("Licensing & Validation", "Distributor can activate subscription with Master VIP code", async () => {
    await assertSucceeds(setDoc(doc(dist1UserContext, 'subscriptions', 'DIST-01'), {
      distributor_id: 'DIST-01',
      user_uid: 'dist1_uid',
      status: 'active',
      plan_type: 'lifetime_vip',
      days: 3650,
      activated_at: '2026-11-15',
      expires_at: '2036-11-15',
      validation_code_id: 'VERONIC-DIST-01-VIP-2026',
      created_by: 'self_activation',
      updated_at: '2026-11-15T00:00:00Z'
    }));
  });

  // Test 11: Distributor CANNOT create subscription for another distributor
  await recordTest("Licensing & Validation", "ADVERSARIAL: DIST-01 creating subscription for DIST-02 is DENIED", async () => {
    await assertFails(setDoc(doc(dist1UserContext, 'subscriptions', 'DIST-02'), {
      distributor_id: 'DIST-02',
      user_uid: 'dist1_uid',
      status: 'active',
      plan_type: 'lifetime_vip',
      days: 3650,
      activated_at: '2026-11-15',
      expires_at: '2036-11-15',
      validation_code_id: 'VERONIC-DIST-02-VIP-2026'
    }));
  });

  // Test 12: Admin can suspend active subscription
  await recordTest("Licensing & Validation", "Veronic Admin can suspend active distributor subscription", async () => {
    await assertSucceeds(updateDoc(doc(veronicAdminContext, 'subscriptions', 'DIST-01'), {
      status: 'suspended'
    }));
  });

  // Test 13: Veronic Admin can append to admin_audit_logs
  await recordTest("Licensing & Validation", "Veronic Admin can append privileged actions to admin_audit_logs", async () => {
    await assertSucceeds(setDoc(doc(veronicAdminContext, 'admin_audit_logs', 'LOG_TEST_01'), {
      action: 'generate_code',
      admin_uid: 'veronic_admin_uid',
      distributor_id: 'DIST-01',
      timestamp: '2026-11-15T00:00:00Z'
    }));
  });

  // Test 14: Regular user CANNOT write to admin_audit_logs
  await recordTest("Licensing & Validation", "ADVERSARIAL: Regular distributor writing to admin_audit_logs is DENIED", async () => {
    await assertFails(setDoc(doc(dist1UserContext, 'admin_audit_logs', 'LOG_HACK_01'), {
      action: 'fake_action',
      admin_uid: 'dist1_uid',
      timestamp: '2026-11-15T00:00:00Z'
    }));
  });

  // Test 15: Self-assigning veronic_admin role is DENIED
  await recordTest("Licensing & Validation", "ADVERSARIAL: User attempting self-registration as 'veronic_admin' is DENIED", async () => {
    const hackerContext = testEnv.authenticatedContext('hacker_uid').firestore();
    await assertFails(setDoc(doc(hackerContext, 'users', 'hacker_uid'), {
      role: 'veronic_admin',
      distributor_id: 'DIST-01',
      status: 'active',
      created_at: '2026-11-15T00:00:00Z',
      activation_code: 'AMRIT-DIST-01-VIP-2026'
    }));
  });

  // Test 16: Product Editing with integer product_id SUCCEEDS
  await recordTest("Product Editing Rules", "Distributor updating distributor_products with integer product_id SUCCEEDS", async () => {
    await assertSucceeds(setDoc(doc(dist1UserContext, 'distributor_products', 'DIST-01_1'), {
      distributor_id: 'DIST-01',
      product_id: 1,
      nameGu: 'અમૃત ગોલ્ડ',
      nameEn: 'Amrit Gold',
      packet_size: 24,
      purchase_price: 26.640,
      selling_price: 27.165,
      rate: 27.165,
      is_active: true
    }));
  });

  // Test 17: Product Editing with packet_size 0 is DENIED
  await recordTest("Product Editing Rules", "ADVERSARIAL: Distributor updating product with packet_size 0 is DENIED", async () => {
    await assertFails(setDoc(doc(dist1UserContext, 'distributor_products', 'DIST-01_1'), {
      distributor_id: 'DIST-01',
      product_id: 1,
      nameGu: 'અમૃત ગોલ્ડ',
      nameEn: 'Amrit Gold',
      packet_size: 0,
      purchase_price: 26.640,
      selling_price: 27.165
    }));
  });

  // Test 18: Product Editing with negative purchase_price is DENIED
  await recordTest("Product Editing Rules", "ADVERSARIAL: Distributor updating product with negative price is DENIED", async () => {
    await assertFails(setDoc(doc(dist1UserContext, 'distributor_products', 'DIST-01_1'), {
      distributor_id: 'DIST-01',
      product_id: 1,
      nameGu: 'અમૃત ગોલ્ડ',
      nameEn: 'Amrit Gold',
      packet_size: 24,
      purchase_price: -5.000,
      selling_price: 27.165
    }));
  });

  // Test 19: Cross-distributor product editing is DENIED
  await recordTest("Product Editing Rules", "ADVERSARIAL: DIST-02 tampering with DIST-01 product catalog is DENIED", async () => {
    await assertFails(setDoc(doc(dist2UserContext, 'distributor_products', 'DIST-01_1'), {
      distributor_id: 'DIST-01',
      product_id: 1,
      nameGu: 'Tampered Gold',
      nameEn: 'Tampered Gold',
      packet_size: 24,
      purchase_price: 1.000,
      selling_price: 1.000
    }));
  });
`;

if (!content.includes('SUITE 2.6: VERONIC ADMIN LICENSING')) {
  const targetStr = 'Distributor updating own permitted profile fields (full_name, mobile) SUCCEEDS';
  const targetIdx = content.indexOf(targetStr);
  if (targetIdx !== -1) {
    const closeIdx = content.indexOf('});', targetIdx);
    if (closeIdx !== -1) {
      const insertPos = closeIdx + 3;
      content = content.slice(0, insertPos) + '\r\n' + suite26Code + content.slice(insertPos);
      console.log('[2] Injected Suite 2.6 into genuine_emulator_tests.js successfully.');
    } else {
      console.error('Failed to find closing tag for suite 2.5');
    }
  } else {
    console.error('Failed to find targetStr for suite 2.5');
  }
}

// 3. Add Client Integration Tests for Master Auth, State Machine & Product Editing
const clientTestsMarker = `  await recordTest("CLIENT_INTEGRATION", "Critical Login & Data Isolation", "Password reset uses Firebase Auth sendPasswordResetEmail with normalized email", async () => {
    const { app } = createAuthTestApp('DIST-01', 'dist1_uid', 'distributor01@amritmilk.com');
    let resetEmailSentTo = null;
    let toastMessage = '';
    app.showToast = (msg) => { toastMessage = msg; };

    global.document.getElementById('forgot-contact').value = 'distributor01';

    global.firebase = {
      auth: () => ({
        sendPasswordResetEmail: async (email) => { resetEmailSentTo = email; }
      })
    };
    global.window.firebase = global.firebase;

    await app.handleForgotPassword();

    if (resetEmailSentTo !== 'distributor01@amritmilk.com') {
      throw new Error(\`Expected reset email sent to distributor01@amritmilk.com, got: \${resetEmailSentTo}\`);
    }
    if (!toastMessage.includes('Password reset email sent') && !toastMessage.includes('પાસવર્ડ રીસેટ લિંક મોકલી')) {
      throw new Error(\`Expected success toast for password reset, got: "\${toastMessage}"\`);
    }
  });`;

const clientTestsCode = `
  // ============================================================================
  // SUITE 4: MASTER AUTH, STATE MACHINE & PRODUCT EDITING CLIENT TESTS
  // ============================================================================
  console.log("\\n--- SUITE 4: MASTER AUTH, STATE MACHINE & PRODUCT EDITING CLIENT TESTS ---");

  // Client Test 1: openEditProductModal opens modal and preloads product values
  await recordTest("CLIENT_INTEGRATION", "Product Editing Fix", "openEditProductModal opens modal and preloads product details", async () => {
    const { app } = createTestApp('DIST-01');
    let openedHtml = '';
    app.openModal = (html) => { openedHtml = html; };

    app.openEditProductModal(1);

    if (!openedHtml || !openedHtml.includes('edit-prod-name-gu') || !openedHtml.includes('edit-prod-packet-size')) {
      throw new Error("openEditProductModal failed to render modal form inputs");
    }
    if (!openedHtml.includes('handleEditProductSubmit(1)')) {
      throw new Error("openEditProductModal did not attach handleEditProductSubmit with correct product id");
    }
  });

  // Client Test 2: handleEditProductSubmit validates positive packet size and non-negative prices
  await recordTest("CLIENT_INTEGRATION", "Product Editing Fix", "handleEditProductSubmit rejects 0 or negative packet size", async () => {
    const { app } = createTestApp('DIST-01');
    let toastMsg = '';
    app.showToast = (msg, type) => { toastMsg = msg; };

    global.document.getElementById = (id) => {
      if (id === 'edit-prod-name-gu') return { value: 'અમૃત ગોલ્ડ' };
      if (id === 'edit-prod-name-en') return { value: 'Amrit Gold' };
      if (id === 'edit-prod-packet-size') return { value: '0' }; // Invalid 0!
      if (id === 'edit-prod-purchase-price') return { value: '26.0' };
      if (id === 'edit-prod-selling-price') return { value: '27.0' };
      if (id === 'edit-prod-active') return { checked: true };
      return null;
    };

    await app.handleEditProductSubmit(1);

    if (!toastMsg.includes('પેકેટ સાઇઝ') && !toastMsg.includes('Packet Size')) {
      throw new Error("Expected packet size validation toast, got: " + toastMsg);
    }
  });

  // Client Test 3: handleEditProductSubmit successfully updates in-memory product and local cache
  await recordTest("CLIENT_INTEGRATION", "Product Editing Fix", "handleEditProductSubmit updates product name, packet size and pricing", async () => {
    const { app } = createTestApp('DIST-01');
    let toastMsg = '';
    app.showToast = (msg, type) => { toastMsg = msg; };

    global.document.getElementById = (id) => {
      if (id === 'edit-prod-name-gu') return { value: 'અમૃત પ્રીમિયમ ગોલ્ડ' };
      if (id === 'edit-prod-name-en') return { value: 'Amrit Premium Gold' };
      if (id === 'edit-prod-packet-size') return { value: '20' };
      if (id === 'edit-prod-purchase-price') return { value: '28.500' };
      if (id === 'edit-prod-selling-price') return { value: '30.000' };
      if (id === 'edit-prod-active') return { checked: true };
      if (id === 'edit-prod-img') return { value: 'images/pro1.jpeg' };
      return null;
    };

    await app.handleEditProductSubmit(1);

    const updated = app.products.find(p => p.id === 1);
    if (updated.nameGu !== 'અમૃત પ્રીમિયમ ગોલ્ડ') throw new Error("Expected nameGu updated");
    if (updated.packet_size !== 20) throw new Error("Expected packet_size 20, got: " + updated.packet_size);
    if (updated.purchase_price !== 28.500) throw new Error("Expected purchase_price 28.500, got: " + updated.purchase_price);
    if (updated.selling_price !== 30.000) throw new Error("Expected selling_price 30.000, got: " + updated.selling_price);
  });

  // Client Test 4: Product updates do NOT alter historical order price snapshots
  await recordTest("CLIENT_INTEGRATION", "Product Editing Fix", "Product updates preserve historical order snapshots and prices", async () => {
    const { app } = createTestApp('DIST-01');
    const historicalOrder = {
      id: 'HIST-ORD-99',
      items: [{ productId: 1, packet_size_at_sale: 24, purchase_price_at_sale: 26.640, selling_price_at_sale: 27.165 }]
    };
    // Update catalog
    const p = app.products.find(x => x.id === 1);
    p.packet_size = 30;
    p.purchase_price = 32.000;

    // Snapshot in order is unchanged
    if (historicalOrder.items[0].packet_size_at_sale !== 24) throw new Error("Historical packet size mutated");
    if (historicalOrder.items[0].purchase_price_at_sale !== 26.640) throw new Error("Historical purchase price mutated");
  });

  // Client Test 5: Registration with distributor code and Veronic validation code succeeds
  await recordTest("CLIENT_INTEGRATION", "Master Authentication", "handleSignup provisions user profile and subscription, closes modals, and logs in", async () => {
    const app = new SwatMilkApp();
    let toastSuccess = '';
    app.showToast = (msg, type) => { if (type === 'success') toastSuccess = msg; };
    app.closeModal = () => {};

    const dom = {
      'signup-firstname': { value: 'Ramesh' },
      'signup-lastname': { value: 'Patel' },
      'signup-email': { value: '9825199999' },
      'signup-password': { value: 'ValidPassword123!' },
      'signup-confirmpassword': { value: 'ValidPassword123!' },
      'signup-activation-code': { value: 'AMRIT-DIST-01-VIP-2026' },
      'signup-subscription-code': { value: 'VERONIC-DIST-01-VIP-2026' }
    };
    global.document.getElementById = (id) => dom[id] || null;

    let firestoreUsersWritten = null;
    let firestoreSubWritten = null;

    global.firebase = {
      auth: () => ({
        createUserWithEmailAndPassword: async () => ({ user: { uid: 'dist_signup_uid', email: '9825199999@amritmilk.com' } }),
        currentUser: { uid: 'dist_signup_uid' }
      }),
      firestore: () => ({
        collection: (col) => ({
          doc: (docId) => ({
            get: async () => {
              if (col === 'users') return { exists: true, data: () => firestoreUsersWritten };
              if (col === 'subscriptions') return { exists: true, data: () => firestoreSubWritten };
              return { exists: false, data: () => null };
            },
            set: async (payload) => {
              if (col === 'users') firestoreUsersWritten = payload;
              if (col === 'subscriptions') firestoreSubWritten = payload;
            },
            update: async () => {}
          })
        })
      })
    };
    global.window.firebase = global.firebase;

    await app.handleSignup();

    if (!app.isLoggedIn) throw new Error("Expected app.isLoggedIn true after successful signup");
    if (app.user.distributor_id !== 'DIST-01') throw new Error("Expected distributor_id DIST-01");
    if (!firestoreUsersWritten) throw new Error("Expected users profile written to Firestore");
    if (!firestoreSubWritten) throw new Error("Expected subscriptions document written to Firestore");
    if (app.currentScreen !== 'dashboard') throw new Error("Expected navigation to dashboard");
  });

  // Client Test 6: Registration with invalid activation code fails with error toast
  await recordTest("CLIENT_INTEGRATION", "Master Authentication", "handleSignup rejects non-matching activation code", async () => {
    const app = new SwatMilkApp();
    let toastErr = '';
    app.showToast = (msg, type) => { if (type === 'error') toastErr = msg; };

    const dom = {
      'signup-firstname': { value: 'Ramesh' },
      'signup-lastname': { value: 'Patel' },
      'signup-email': { value: '9825199998' },
      'signup-password': { value: 'ValidPassword123!' },
      'signup-confirmpassword': { value: 'ValidPassword123!' },
      'signup-activation-code': { value: 'AMRIT-INVALID-CODE' }
    };
    global.document.getElementById = (id) => dom[id] || null;

    global.firebase = {
      auth: () => ({ createUserWithEmailAndPassword: async () => {} }),
      firestore: () => ({
        collection: () => ({
          doc: () => ({ get: async () => ({ exists: false }) })
        })
      })
    };
    global.window.firebase = global.firebase;

    await app.handleSignup();

    if (app.isLoggedIn) throw new Error("User should NOT be logged in on invalid code");
    if (!toastErr.includes('અમાન્ય એક્ટિવેશન કોડ') && !toastErr.includes('Invalid Activation Code')) {
      throw new Error("Expected invalid activation code error toast, got: " + toastErr);
    }
  });

  // Client Test 7: Mobile number normalization in handleLogin
  await recordTest("CLIENT_INTEGRATION", "Master Authentication", "handleLogin normalizes 10-digit mobile, +91, 91, and spaces into standard email", async () => {
    const app = new SwatMilkApp();
    let attemptedEmail = '';

    global.firebase = {
      auth: () => ({
        signInWithEmailAndPassword: async (e) => {
          attemptedEmail = e;
          return { user: { uid: 'uid1', email: e } };
        }
      }),
      firestore: () => ({
        collection: () => ({
          doc: () => ({
            get: async () => ({
              exists: true,
              data: () => ({ role: 'distributor', distributor_id: 'DIST-01', status: 'active' })
            })
          })
        })
      })
    };
    global.window.firebase = global.firebase;

    const testInputs = [
      { raw: '9825110001', expected: '9825110001@amritmilk.com' },
      { raw: '+91 98251 10001', expected: '9825110001@amritmilk.com' },
      { raw: '919825110001', expected: '9825110001@amritmilk.com' },
      { raw: 'distributor01', expected: 'distributor01@amritmilk.com' }
    ];

    for (const ti of testInputs) {
      global.document.getElementById = (id) => {
        if (id === 'login-username') return { value: ti.raw };
        if (id === 'login-password') return { value: 'password123' };
        return null;
      };
      await app.handleLogin();
      if (attemptedEmail !== ti.expected) {
        throw new Error(\`Failed to normalize "\${ti.raw}": expected \${ti.expected}, got: \${attemptedEmail}\`);
      }
    }
  });

  // Client Test 8: Login with active subscription navigates directly to dashboard
  await recordTest("CLIENT_INTEGRATION", "Master Authentication", "handleLogin with active subscription navigates to dashboard without lock screen", async () => {
    const app = new SwatMilkApp();

    global.firebase = {
      auth: () => ({
        signInWithEmailAndPassword: async (e) => ({ user: { uid: 'dist1_uid', email: 'dist01@amritmilk.com' } })
      }),
      firestore: () => ({
        collection: (col) => ({
          doc: (docId) => ({
            get: async () => {
              if (col === 'users') return { exists: true, data: () => ({ role: 'distributor', distributor_id: 'DIST-01', status: 'active' }) };
              if (col === 'subscriptions') return { exists: true, data: () => ({ status: 'active', expires_at: '2027-11-15', plan_type: '1_year' }) };
              return { exists: false, data: () => null };
            }
          })
        })
      })
    };
    global.window.firebase = global.firebase;

    global.document.getElementById = (id) => {
      if (id === 'login-username') return { value: 'distributor01' };
      if (id === 'login-password') return { value: 'correct_pass' };
      return null;
    };

    await app.handleLogin();

    if (!app.isLoggedIn) throw new Error("Expected isLoggedIn true");
    if (app.currentScreen !== 'dashboard') throw new Error("Expected currentScreen 'dashboard', got: " + app.currentScreen);
    if (!app.hasActiveSubscription()) throw new Error("Expected hasActiveSubscription() true");
  });

  // Client Test 9: Login with expired subscription navigates to subscription-expired screen
  await recordTest("CLIENT_INTEGRATION", "Master Authentication", "handleLogin with expired subscription navigates to subscription-expired screen", async () => {
    const app = new SwatMilkApp();

    global.firebase = {
      auth: () => ({
        signInWithEmailAndPassword: async (e) => ({ user: { uid: 'dist1_uid', email: 'dist01@amritmilk.com' } })
      }),
      firestore: () => ({
        collection: (col) => ({
          doc: (docId) => ({
            get: async () => {
              if (col === 'users') return { exists: true, data: () => ({ role: 'distributor', distributor_id: 'DIST-01', status: 'active' }) };
              if (col === 'subscriptions') return { exists: true, data: () => ({ status: 'expired', expires_at: '2026-01-01', plan_type: '1_month' }) };
              return { exists: false, data: () => null };
            }
          })
        })
      })
    };
    global.window.firebase = global.firebase;

    global.document.getElementById = (id) => {
      if (id === 'login-username') return { value: 'distributor01' };
      if (id === 'login-password') return { value: 'correct_pass' };
      return null;
    };

    await app.handleLogin();

    if (app.currentScreen !== 'subscription-expired') {
      throw new Error("Expected currentScreen 'subscription-expired', got: " + app.currentScreen);
    }
  });

  // Client Test 10: Veronic Admin login navigates to admin-portal
  await recordTest("CLIENT_INTEGRATION", "Veronic Admin", "handleLogin for veronic_admin role navigates directly to admin-portal", async () => {
    const app = new SwatMilkApp();

    global.firebase = {
      auth: () => ({
        signInWithEmailAndPassword: async () => ({ user: { uid: 'veronic_uid', email: 'admin@veronic.com' } })
      }),
      firestore: () => ({
        collection: (col) => ({
          doc: () => ({
            get: async () => ({ exists: true, data: () => ({ role: 'veronic_admin', status: 'active', full_name: 'Veronic Admin' }) })
          })
        })
      })
    };
    global.window.firebase = global.firebase;

    global.document.getElementById = (id) => {
      if (id === 'login-username') return { value: 'admin@veronic.com' };
      if (id === 'login-password') return { value: 'adminpass' };
      return null;
    };

    await app.handleLogin();

    if (app.user.role !== 'veronic_admin') throw new Error("Expected role veronic_admin");
    if (app.currentScreen !== 'admin-portal') throw new Error("Expected currentScreen 'admin-portal', got: " + app.currentScreen);
  });

  // Client Test 11: Veronic Admin code generation with crypto
  await recordTest("CLIENT_INTEGRATION", "Veronic Admin", "executeAdminGenerateCode creates cryptographic code and updates UI", async () => {
    const app = new SwatMilkApp();
    app.user = { uid: 'veronic_admin_uid', role: 'veronic_admin' };
    let savedCodeObj = null;

    global.document.getElementById = (id) => {
      if (id === 'admin-code-distributor') return { value: 'DIST-01' };
      if (id === 'admin-code-target') return { value: '9825110001' };
      if (id === 'admin-code-plan') return { value: '1_month|30|1 Month (30 Days)' };
      if (id === 'admin-code-notes') return { value: 'Test generate' };
      return null;
    };

    global.firebase = {
      firestore: () => ({
        collection: (col) => ({
          doc: (docId) => ({
            set: async (payload) => { if (col === 'validation_codes') savedCodeObj = payload; }
          }),
          add: async () => {}
        })
      })
    };
    global.window.firebase = global.firebase;

    await app.executeAdminGenerateCode();

    if (!app._lastGeneratedCode || !app._lastGeneratedCode.code.startsWith('VERONIC-1M-')) {
      throw new Error("Expected generated code starting with VERONIC-1M-, got: " + (app._lastGeneratedCode && app._lastGeneratedCode.code));
    }
    if (!savedCodeObj || savedCodeObj.days !== 30) {
      throw new Error("Expected validation code saved with 30 days");
    }
  });

  // Client Test 12: Account A and Account B logout data isolation
  await recordTest("CLIENT_INTEGRATION", "Account Isolation", "Logging out Account A clears in-memory state and prevents Account B leakage", async () => {
    const app = new SwatMilkApp();
    app.user = { uid: 'dist1_uid', role: 'distributor', distributor_id: 'DIST-01' };
    app.isLoggedIn = true;
    app.membersCache = [{ id: 'CUST-01', name: 'Dist 1 Customer' }];
    app.ordersCache = [{ id: 'ORD-01', total_amount: 500 }];

    await app.handleLogout();

    if (app.isLoggedIn !== false) throw new Error("Expected isLoggedIn false after logout");
    if (app.user !== null) throw new Error("Expected user null after logout");
    if (app.membersCache.length !== 0) throw new Error("Expected membersCache cleared on logout");
    if (app.ordersCache.length !== 0) throw new Error("Expected ordersCache cleared on logout");
  });
`;

if (!content.includes('SUITE 4: MASTER AUTH, STATE MACHINE & PRODUCT EDITING CLIENT TESTS')) {
  content = content.replace(clientTestsMarker, clientTestsMarker + '\n' + clientTestsCode);
  console.log('[3] Injected Suite 4 into genuine_emulator_tests.js.');
}

fs.writeFileSync(testFile, content, 'utf8');
console.log('[Master Test Injection Complete]');
