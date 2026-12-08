const fs = require('fs');

const testPath = 'E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js';
let content = fs.readFileSync(testPath, 'utf8');

console.log('[Update Genuine Tests] Updating Suite 2.5 and Client Integration tests...');

// 1. Update Suite 2.5
const suite25Start = content.indexOf('// SUITE 2.5: USER PROFILE PROVISIONING & ACTIVATION SECURITY RULES');
const suite26Start = content.indexOf('// SUITE 2.6: VERONIC ADMIN LICENSING, VALIDATION CODES & SUBSCRIPTIONS');

if (suite25Start === -1 || suite26Start === -1) {
  console.error('Could not locate Suite 2.5 or Suite 2.6 bounds');
  process.exit(1);
}

const newSuite25 = `// SUITE 2.5: USER PROFILE PROVISIONING & ACTIVATION SECURITY RULES
  // ============================================================================
  console.log("\\n--- SUITE 2.5: PRIVATE USER PROFILE PROVISIONING & SECURITY RULES ---");

  const veronicAdminContext = testEnv.authenticatedContext('veronic_admin_uid', { email: 'admin@veronic.com' }).firestore();
  const newDistUserContext = testEnv.authenticatedContext('new_dist_user_uid').firestore();
  const badCodeUserContext = testEnv.authenticatedContext('bad_code_user_uid').firestore();
  const unauthContext = testEnv.unauthenticatedContext().firestore();

  // Test 1: Veronic Admin can provision new distributor account
  await recordTest("Profile Provisioning", "Veronic Admin can provision new distributor user profile", async () => {
    await assertSucceeds(setDoc(doc(veronicAdminContext, 'users', 'new_dist_user_uid'), {
      role: 'distributor',
      distributor_id: 'DIST-01',
      status: 'active',
      created_at: '2026-11-15T00:00:00Z',
      full_name: 'New Distributor User',
      email: 'newdist@amritmilk.com',
      mobile: '9825100099',
      username: 'newdist'
    }));
  });

  // Test 2: Unauthenticated user attempting profile creation is DENIED
  await recordTest("Profile Provisioning", "ADVERSARIAL: Unauthenticated profile creation is DENIED", async () => {
    await assertFails(setDoc(doc(unauthContext, 'users', 'anon_uid'), {
      role: 'distributor',
      distributor_id: 'DIST-01',
      status: 'active',
      created_at: '2026-11-15T00:00:00Z'
    }));
  });

  // Test 3: Regular user self-registration without Veronic Admin privilege is DENIED
  await recordTest("Profile Provisioning", "ADVERSARIAL: User self-registration without Veronic Admin privilege is DENIED", async () => {
    await assertFails(setDoc(doc(badCodeUserContext, 'users', 'bad_code_user_uid'), {
      role: 'distributor',
      distributor_id: 'DIST-01',
      status: 'active',
      created_at: '2026-11-15T00:00:00Z',
      full_name: 'Adversarial Self Register'
    }));
  });

  // Test 4: Self-registration attempting role 'admin' is DENIED
  await recordTest("Profile Provisioning", "ADVERSARIAL: Self-registration attempting role 'admin' is DENIED", async () => {
    await assertFails(setDoc(doc(badCodeUserContext, 'users', 'bad_code_user_uid'), {
      role: 'admin',
      distributor_id: 'DIST-01',
      status: 'active',
      created_at: '2026-11-15T00:00:00Z'
    }));
  });

  // Test 5: User attempting to write to another user's profile UID is DENIED
  await recordTest("Profile Provisioning", "ADVERSARIAL: User attempting to write to another user's profile UID is DENIED", async () => {
    await assertFails(setDoc(doc(badCodeUserContext, 'users', 'other_user_uid'), {
      role: 'distributor',
      distributor_id: 'DIST-01',
      status: 'active',
      created_at: '2026-11-15T00:00:00Z'
    }));
  });

  // Test 6: Distributor attempting to modify own distributor_id or role or status is DENIED
  await recordTest("Profile Provisioning", "ADVERSARIAL: Distributor attempting to modify own distributor_id or role is DENIED", async () => {
    await assertFails(updateDoc(doc(newDistUserContext, 'users', 'new_dist_user_uid'), {
      distributor_id: 'DIST-02'
    }));
    await assertFails(updateDoc(doc(newDistUserContext, 'users', 'new_dist_user_uid'), {
      role: 'admin'
    }));
    await assertFails(updateDoc(doc(newDistUserContext, 'users', 'new_dist_user_uid'), {
      status: 'suspended'
    }));
  });

  // Test 7: Distributor updating own permitted profile fields (full_name, mobile) SUCCEEDS
  await recordTest("Profile Provisioning", "Distributor updating own permitted profile fields (full_name, mobile) SUCCEEDS", async () => {
    await assertSucceeds(updateDoc(doc(newDistUserContext, 'users', 'new_dist_user_uid'), {
      full_name: 'Updated Name Distributor',
      mobile: '9825100088'
    }));
  });

  // Test 8: Veronic Admin can suspend distributor account
  await recordTest("Profile Provisioning", "Veronic Admin can suspend distributor account (status: 'suspended')", async () => {
    await assertSucceeds(updateDoc(doc(veronicAdminContext, 'users', 'new_dist_user_uid'), {
      status: 'suspended'
    }));
  });

  // Test 9: Veronic Admin can provision default customer in distributor_customers
  await recordTest("Profile Provisioning", "Veronic Admin can provision default customer in distributor_customers", async () => {
    await assertSucceeds(setDoc(doc(veronicAdminContext, 'distributor_customers', 'DIST-01_1'), {
      distributor_id: 'DIST-01',
      customer_id: '1',
      status: 'active',
      created_at: '2026-11-15T00:00:00Z'
    }));
  });

  `;

content = content.slice(0, suite25Start) + newSuite25 + content.slice(suite26Start);
console.log('✓ Updated Suite 2.5');

// In Suite 2.6, make sure veronicAdminContext is not re-declared if already declared
content = content.replace("const veronicAdminContext = testEnv.authenticatedContext('veronic_admin_uid', { email: 'admin@veronic.com' }).firestore();\n  const dist1UserContext", "const dist1UserContext");

// 2. Update Client Integration Tests (handleSignup, handleLogin, default customers, tombstones)
const clientStart = content.indexOf('// Client Test 5: Registration with distributor code');
const clientEnd = content.indexOf('// Client Test 10: Veronic Admin login navigates to admin-portal');

if (clientStart !== -1 && clientEnd !== -1) {
  const newClientTests = `// Client Test 5: Public self-registration is decommissioned
  await recordTest("CLIENT_INTEGRATION", "Master Authentication", "Public self-registration is decommissioned: login screen has no signup tab or form", async () => {
    const app = new SwatMilkApp();
    const viewport = { className: '', innerHTML: '' };
    app.renderLoginScreen(viewport, null);
    if (viewport.innerHTML.includes('auth-wave-header-signup') || viewport.innerHTML.includes('app.handleSignup()')) {
      throw new Error("Expected login screen to have NO signup form or registration button");
    }
    if (!viewport.innerHTML.includes('Login') || !viewport.innerHTML.includes('login-username')) {
      throw new Error("Expected login screen to render secure login form");
    }
  });

  // Client Test 6: Direct Private Authentication: handleLogin loads trusted profile and navigates directly to dashboard
  await recordTest("CLIENT_INTEGRATION", "Master Authentication", "Direct Private Authentication: handleLogin loads profile and navigates directly to dashboard without subscription checks", async () => {
    const app = new SwatMilkApp();
    let currentNav = '';
    app.navigate = (screen) => { currentNav = screen; app.currentScreen = screen; };

    global.firebase = {
      auth: () => ({
        signInWithEmailAndPassword: async (e) => ({ user: { uid: 'dist1_uid', email: 'dist01@amritmilk.com' } })
      }),
      firestore: () => ({
        collection: (col) => ({
          doc: (docId) => ({
            get: async () => ({
              exists: true,
              data: () => ({ role: 'distributor', distributor_id: 'DIST-01', status: 'active', full_name: 'Distributor 01' })
            })
          })
        })
      })
    };
    global.window.firebase = global.firebase;

    global.document.getElementById = (id) => {
      if (id === 'login-username') return { value: 'distributor01' };
      if (id === 'login-password') return { value: 'secure_password' };
      return null;
    };

    await app.handleLogin();

    if (!app.isLoggedIn) throw new Error("Expected isLoggedIn true");
    if (app.distributorId !== 'DIST-01') throw new Error("Expected distributorId DIST-01");
    if (currentNav !== 'dashboard' && app.currentScreen !== 'dashboard') {
      throw new Error("Expected navigation to dashboard, got: " + (currentNav || app.currentScreen));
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

  // Client Test 8: Customer Auto-Provisioning: ensureDefaultCustomersForDistributor provisions 29 verified default customers
  await recordTest("CLIENT_INTEGRATION", "Master Authentication", "Customer Auto-Provisioning: ensureDefaultCustomersForDistributor provisions 29 verified default customers", async () => {
    const app = new SwatMilkApp();
    const result = await app.ensureDefaultCustomersForDistributor('DIST-01', true);
    if (!result || !result.activeMembers || result.activeMembers.length !== 29) {
      throw new Error("Expected 29 active default customers, got: " + (result?.activeMembers?.length));
    }
    const c1 = result.activeMembers.find(m => m.id === 1);
    const c29 = result.activeMembers.find(m => m.id === 29);
    if (!c1 || c1.full_name !== 'ચામુંડા' || c1.member_code !== 'CUST-0001') {
      throw new Error("Customer 1 mismatch: " + JSON.stringify(c1));
    }
    if (!c29 || c29.full_name !== 'જેકે મોલ' || c29.member_code !== 'CUST-0029') {
      throw new Error("Customer 29 mismatch: " + JSON.stringify(c29));
    }
  });

  // Client Test 9: Customer Soft-Delete Tombstone prevents recreation
  await recordTest("CLIENT_INTEGRATION", "Master Authentication", "Customer Soft-Delete Tombstone: soft-deleted customer is not resurrected by ensureDefaultCustomersForDistributor", async () => {
    const app = new SwatMilkApp();
    const mockDb = {
      'DIST-01_5': { distributor_id: 'DIST-01', customer_id: '5', status: 'inactive' }
    };
    global.firebase = {
      firestore: () => ({
        collection: (col) => ({
          where: () => ({
            get: async () => ({
              empty: false,
              docs: [
                { id: 'DIST-01_5', data: () => mockDb['DIST-01_5'] }
              ]
            })
          }),
          doc: (docId) => ({
            get: async () => ({
              exists: Boolean(mockDb[docId]),
              data: () => mockDb[docId]
            }),
            set: async (data) => { mockDb[docId] = data; }
          })
        })
      })
    };
    global.window.firebase = global.firebase;

    const res = await app.ensureDefaultCustomersForDistributor('DIST-01', false);
    if (res.tombstoned !== 1) {
      throw new Error("Expected exactly 1 tombstoned customer detected, got: " + res.tombstoned);
    }
    if (res.activeMembers.some(m => m.id === 5)) {
      throw new Error("Deleted customer 5 should NOT be present in active members");
    }
    if (res.activeMembers.length !== 28) {
      throw new Error("Expected 28 active members (29 - 1 deleted), got: " + res.activeMembers.length);
    }
  });

  `;

  content = content.slice(0, clientStart) + newClientTests + content.slice(clientEnd);
  console.log('✓ Updated Client Integration Tests');
}

fs.writeFileSync(testPath, content, 'utf8');

// Also sync to docs/security-final/genuine_emulator_tests.js
const docTestPath = 'E:/Amrit/Amrit/docs/security-final/genuine_emulator_tests.js';
fs.copyFileSync(testPath, docTestPath);
console.log('✓ Synced genuine_emulator_tests.js to docs/security-final/');
