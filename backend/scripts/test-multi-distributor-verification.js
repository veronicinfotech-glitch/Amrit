// Multi-Distributor System Verification Test Suite
// Verifies 100% preservation, tenant isolation, shift rules, and admin monitoring

const fs = require('fs');
const path = require('path');
const vm = require('vm');

console.log('=== AMRIT MULTI-DISTRIBUTOR AUTOMATED VERIFICATION SUITE ===\n');

// Mock Browser Environment
const localStorageData = {};
const mockLocalStorage = {
  getItem: (k) => (localStorageData[k] !== undefined ? localStorageData[k] : null),
  setItem: (k, v) => { localStorageData[k] = String(v); },
  removeItem: (k) => { delete localStorageData[k]; },
  clear: () => { Object.keys(localStorageData).forEach(k => delete localStorageData[k]); }
};

const mockFirestoreDocs = {};
const mockFirestore = {
  collection: (collName) => ({
    doc: (docId) => ({
      set: async (data, opts) => {
        mockFirestoreDocs[`${collName}/${docId}`] = { ...(opts && opts.merge ? mockFirestoreDocs[`${collName}/${docId}`] : {}), ...data };
        return { id: docId };
      },
      update: async (data) => {
        mockFirestoreDocs[`${collName}/${docId}`] = { ...mockFirestoreDocs[`${collName}/${docId}`], ...data };
        return { id: docId };
      },
      get: async () => ({
        exists: !!mockFirestoreDocs[`${collName}/${docId}`],
        data: () => mockFirestoreDocs[`${collName}/${docId}`]
      })
    }),
    where: function(field, op, val) {
      return {
        where: function(f2, op2, v2) {
          return {
            get: async () => {
              const docs = [];
              Object.keys(mockFirestoreDocs).forEach(k => {
                if (k.startsWith(`${collName}/`)) {
                  const d = mockFirestoreDocs[k];
                  if (d && d[field] === val && d[f2] === v2) {
                    docs.push({ data: () => d, id: k.split('/')[1] });
                  }
                }
              });
              return { empty: docs.length === 0, forEach: (cb) => docs.forEach(cb), docs };
            },
            onSnapshot: (cb) => { return () => {}; }
          };
        },
        get: async () => {
          const docs = [];
          Object.keys(mockFirestoreDocs).forEach(k => {
            if (k.startsWith(`${collName}/`)) {
              const d = mockFirestoreDocs[k];
              if (d && d[field] === val) {
                docs.push({ data: () => d, id: k.split('/')[1] });
              }
            }
          });
          return { empty: docs.length === 0, forEach: (cb) => docs.forEach(cb), docs };
        },
        limit: function(n) {
          return {
            get: async () => {
              const docs = [];
              Object.keys(mockFirestoreDocs).forEach(k => {
                if (k.startsWith(`${collName}/`)) {
                  const d = mockFirestoreDocs[k];
                  if (d && d[field] === val) {
                    docs.push({ data: () => d, id: k.split('/')[1] });
                  }
                }
              });
              return { empty: docs.length === 0, forEach: (cb) => docs.slice(0, n).forEach(cb), docs: docs.slice(0, n) };
            }
          };
        },
        onSnapshot: (cb) => { return () => {}; }
      };
    },
    add: async (data) => {
      const id = 'auto_' + Math.random().toString(36).slice(2);
      mockFirestoreDocs[`${collName}/${id}`] = data;
      return { id };
    },
    batch: () => ({
      set: (ref, data) => {},
      commit: async () => {}
    })
  })
};

const mockFirebase = {
  auth: () => ({
    signInWithEmailAndPassword: async (email, pass) => ({
      user: { uid: 'uid_' + email.split('@')[0], email }
    }),
    signOut: async () => {}
  }),
  firestore: () => mockFirestore
};
mockFirebase.firestore.FieldValue = {
  serverTimestamp: () => new Date().toISOString(),
  increment: (n) => n
};

const sandbox = {
  window: {},
  document: {
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => ({ style: {}, appendChild: () => {}, innerHTML: '', addEventListener: () => {} }),
    body: { appendChild: () => {} },
    activeElement: null,
    addEventListener: () => {},
    removeEventListener: () => {}
  },
  localStorage: mockLocalStorage,
  sessionStorage: mockLocalStorage,
  firebase: mockFirebase,
  _firebaseAuth: mockFirebase.auth(),
  _firebaseDb: mockFirestore,
  navigator: { userAgent: 'NodeTest', onLine: true },
  location: { hash: '', hostname: 'localhost', search: '' },
  fetch: async () => ({ ok: true, json: async () => ({ success: true }) }),
  console: console,
  setTimeout: setTimeout,
  clearTimeout: clearTimeout,
  setInterval: setInterval,
  clearInterval: clearInterval,
  alert: (msg) => console.log('[Alert]', msg),
  confirm: (msg) => true,
  scrollTo: () => {},
  addEventListener: () => {},
  removeEventListener: () => {}
};
sandbox.window = sandbox;

// Load app.js into sandbox
const appCode = fs.readFileSync('e:/Amrit/Amrit/frontend/public/app.js', 'utf8');
vm.createContext(sandbox);
vm.runInContext(appCode, sandbox);

const app = sandbox.app;
let testsPassed = 0;
let testsFailed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    testsPassed++;
  } else {
    console.error(`  ❌ FAIL: ${testName}`);
    testsFailed++;
  }
}

async function runTests() {
  console.log('--- TEST GROUP 1: CATALOGUE PRESERVATION (33 PRODUCTS & 33 SHOPS) ---');
  
  // 1.1 Product Catalogue
  assert(Array.isArray(app.products) && app.products.length === 33, `App loads exactly 33 approved dairy products (found ${app.products.length})`);
  const taaza500 = app.products.find(p => p.code === 'TONCP02');
  assert(taaza500 && taaza500.baseQuantity === 24 && (taaza500.retailer === 29 || taaza500.retailer === 674.76 || taaza500.rate === 29), 'Product TAAZA 500ml contains explicit base quantity 24');
  
  // 1.2 Master Default Retail Shops
  const defaultShops = app.getDefaultSampleMembers();
  assert(Array.isArray(defaultShops) && defaultShops.length === 33, `Default sample shops contains exactly 33 retail shops (found ${defaultShops.length})`);
  const shop1 = defaultShops.find(s => s.member_code === 'CUST-0001');
  const shop33 = defaultShops.find(s => s.member_code === 'CUST-0033');
  assert(shop1 && shop1.full_name === 'ચામુંડા' && shop1.shift === 'both', 'CUST-0001 (ચામુંડા) verified with shift: both');
  assert(shop33 && shop33.full_name === 'ગોકુલ સ્વીટ & મિલ્ક' && shop33.shift === 'both', 'CUST-0033 (ગોકુલ સ્વીટ & મિલ્ક) verified');
  const harsiddhi = defaultShops.find(s => s.member_code === 'CUST-0005');
  assert(harsiddhi && harsiddhi.balance === 0 && harsiddhi.has_unresolved_financial_conflict, 'Harsiddhi (CUST-0005) opening balance isolated at 0 with conflict flag');

  console.log('\n--- TEST GROUP 2: MULTI-DISTRIBUTOR ACCOUNT REGISTRY ---');
  const registeredUsers = app.getRegisteredUsers();
  assert(registeredUsers.length >= 13, `Registered users contains Admin and all 12 Distributors (found ${registeredUsers.length})`);
  
  const adminAcc = registeredUsers.find(u => u.username === 'admin');
  assert(adminAcc && adminAcc.role === 'admin' && adminAcc.email === 'admin@amritmilk.com', 'Admin account verified (admin@amritmilk.com / role: admin)');
  
  for (let i = 1; i <= 12; i++) {
    const num = String(i).padStart(2, '0');
    const distAcc = registeredUsers.find(u => u.username === `distributor${num}`);
    assert(distAcc && distAcc.distributor_id === `DIST-${num}` && distAcc.role === 'distributor', `Distributor ${num} verified with ID: DIST-${num}`);
  }

  console.log('\n--- TEST GROUP 3: TENANT ISOLATION (DIST-01 vs DIST-02) ---');
  
  // Login as DIST-01
  app.user = {
    username: 'distributor01',
    role: 'distributor',
    distributor_id: 'DIST-01',
    full_name: 'ડિસ્ટ્રિબ્યુટર ૧ (Navagam Route)'
  };
  app.isLoggedIn = true;
  app.initUserScopedData();
  
  assert(app.getDistributorId() === 'DIST-01', 'getDistributorId() returns DIST-01');
  assert(app.membersCache.length === 33, `DIST-01 starts with all 33 default retail shops (found ${app.membersCache.length})`);
  
  // DIST-01 adds a private customer
  const initialDist1Count = app.membersCache.length;
  const privateCustId = 999901;
  const privateCust = {
    id: privateCustId,
    member_code: 'PVT-9901',
    full_name: 'શ્રી ગણેશ ડેરી (ખાનગી)',
    mobile: '9825199999',
    village: 'Navagam',
    shift: 'સ',
    balance: 0,
    total_jama: 0,
    total_baki: 0,
    selected_products: [1, 2],
    show_in_home: true,
    is_private: true,
    status: 'active'
  };
  app.membersCache.push(privateCust);
  app.saveMembersToStorage(false);
  assert(app.membersCache.length === initialDist1Count + 1, 'DIST-01 successfully added private customer');

  // DIST-01 deactivates CUST-0002
  const cust2 = app.membersCache.find(c => c.member_code === 'CUST-0002');
  if (cust2) cust2.status = 'inactive';
  app.membersCache = app.membersCache.filter(c => c.status === 'active');
  app.saveMembersToStorage(false);
  assert(!app.membersCache.some(c => c.member_code === 'CUST-0002'), 'CUST-0002 removed from DIST-01 active roster');

  // Now Switch to DIST-02
  app.user = {
    username: 'distributor02',
    role: 'distributor',
    distributor_id: 'DIST-02',
    full_name: 'ડિસ્ટ્રિબ્યુટર ૨ (Gadhada Route)'
  };
  app.initUserScopedData();
  
  assert(app.getDistributorId() === 'DIST-02', 'Switched to DIST-02: getDistributorId() returns DIST-02');
  assert(app.membersCache.some(c => c.member_code === 'CUST-0002'), 'ISOLATION VERIFIED: CUST-0002 is still ACTIVE in DIST-02 list!');
  assert(!app.membersCache.some(c => c.member_code === 'PVT-9901'), 'ISOLATION VERIFIED: DIST-01 private customer (PVT-9901) is INVISIBLE to DIST-02!');

  console.log('\n--- TEST GROUP 4: PERMANENT SHIFT ENFORCEMENT ON ORDER PLACEMENT ---');
  // Switch back to DIST-01
  app.user = {
    username: 'distributor01',
    role: 'distributor',
    distributor_id: 'DIST-01',
    full_name: 'ડિસ્ટ્રિબ્યુટર ૧ (Navagam Route)'
  };
  app.initUserScopedData();

  // Test Shop 3 (Akshar) - Permanent shift is 'સ' (Morning only)
  const akshar = app.membersCache.find(c => c.member_code === 'CUST-0003');
  assert(akshar && akshar.shift === 'સ', 'Akshar permanent shift is confirmed as Morning (સ)');

  // Attempt Evening order on Morning customer
  app.orderState = {
    selectedMemberId: akshar.id,
    activeShift: 'evening',
    items: { [taaza500.id]: { morning: 0, evening: 1 } },
    baki: 0
  };
  app.getOrderActiveShift = () => 'evening';
  let orderResult = app.saveCurrentOrderLocally(akshar);
  assert(orderResult.length === 0, 'Shift Rule: Evening order for Morning-only customer was REJECTED');

  // Attempt Morning order on Morning customer
  app.getOrderActiveShift = () => 'morning';
  orderResult = app.saveCurrentOrderLocally(akshar);
  assert(orderResult.length === 1 && orderResult[0].distributor_id === 'DIST-01', 'Shift Rule: Morning order for Morning customer SUCCEEDED with distributor_id = DIST-01');

  // Test Shop 7 (Tulsi) - Permanent shift is 'બ' (Evening only)
  const tulsi = app.membersCache.find(c => c.member_code === 'CUST-0007');
  assert(tulsi && tulsi.shift === 'બ', 'Tulsi permanent shift is confirmed as Evening (બ)');

  // Attempt Morning order on Evening customer
  app.getOrderActiveShift = () => 'morning';
  orderResult = app.saveCurrentOrderLocally(tulsi);
  assert(orderResult.length === 0, 'Shift Rule: Morning order for Evening-only customer was REJECTED');

  // Attempt Evening order on Evening customer
  app.getOrderActiveShift = () => 'evening';
  orderResult = app.saveCurrentOrderLocally(tulsi);
  assert(orderResult.length === 1 && orderResult[0].distributor_id === 'DIST-01', 'Shift Rule: Evening order for Evening customer SUCCEEDED');

  console.log('\n--- TEST GROUP 5: MIDNIGHT ROLLOVER CUSTOMER SHIFT PRESERVATION ---');
  const aksharShiftBefore = akshar.shift;
  const tulsiShiftBefore = tulsi.shift;
  
  // Call midnight reset check
  if (typeof app.checkAndPerformMidnightReset === 'function') {
    app.checkAndPerformMidnightReset(false);
  }
  
  const aksharAfter = app.membersCache.find(c => c.member_code === 'CUST-0003');
  const tulsiAfter = app.membersCache.find(c => c.member_code === 'CUST-0007');
  assert(aksharAfter && aksharAfter.shift === aksharShiftBefore, 'Midnight Safety: Akshar shift (સ) preserved intact after midnight');
  assert(tulsiAfter && tulsiAfter.shift === tulsiShiftBefore, 'Midnight Safety: Tulsi shift (બ) preserved intact after midnight');

  console.log('\n--- TEST GROUP 6: ADMIN PORTAL DISTRIBUTOR OVERSIGHT ---');
  app.user = {
    username: 'admin',
    email: 'admin@amritmilk.com',
    role: 'admin',
    full_name: 'Swat Milk Admin (મુખ્ય એડમિન)',
    distributor_id: null
  };
  assert(app.isAdminUser() === true, 'isAdminUser() returns true for admin');
  const distList = app.getDistributorsList();
  assert(Array.isArray(distList) && distList.length === 12, 'Admin can access registry of all 12 distributors');

  console.log('\n--- TEST GROUP 7: CLEAN LOGOUT STATE PURGE ---');
  await app.handleLogout();
  assert(app.isLoggedIn === false && app.user === null, 'handleLogout() clears logged in state and user object');
  assert(app.membersCache.length === 0 && app.ordersCache.length === 0, 'handleLogout() purges in-memory customer and order caches');
  assert(app.currentScreen === 'login', 'handleLogout() sets screen to login');

  console.log('\n--- TEST GROUP 8: CREDENTIAL SECURITY & AUTH PURGE ---');
  const appJsCode = fs.readFileSync(path.resolve(__dirname, '../../frontend/public/app.js'), 'utf8');
  const androidAppJsCode = fs.readFileSync(path.resolve(__dirname, '../../android-app/app/src/main/assets/app.js'), 'utf8');
  const compromised = ['Admin@123', 'Distributor@123', 'VeronicByAmrit_8080', 'amrit.veronic.25.09.2026'];
  let compFound = false;
  compromised.forEach(pwd => {
    if (appJsCode.includes(pwd) || androidAppJsCode.includes(pwd)) {
      compFound = true;
    }
  });
  assert(!compFound, 'No compromised default passwords present in frontend or android assets');

  const regUsers = app.getRegisteredUsers();
  const pwdFoundInReg = regUsers.some(u => u.password !== undefined || u.password_hash !== undefined);
  assert(!pwdFoundInReg, 'All passwords purged from client-side getRegisteredUsers() registry');

  // Attempt offline login with invalid credentials -> MUST FAIL
  app.isLoggedIn = false;
  app.user = null;
  const mockUserEl = { value: 'distributor01', focus: () => {} };
  const mockPassEl = { value: 'WrongPassword123!', focus: () => {} };
  sandbox.document.getElementById = (id) => {
    if (id === 'login-username') return mockUserEl;
    if (id === 'login-password') return mockPassEl;
    return null;
  };
  // Mock Firebase rejecting invalid password
  sandbox.firebase.auth = () => ({
    signInWithEmailAndPassword: async () => {
      const err = new Error('Wrong password');
      err.code = 'auth/wrong-password';
      throw err;
    },
    signOut: async () => {}
  });
  await app.handleLogin();
  assert(app.isLoggedIn === false && app.user === null, 'Offline auth bypass is strictly blocked for invalid credentials');

  console.log('\n--- TEST GROUP 9: FINANCIAL CONFLICT LOCKDOWN (HARSIDDHI) ---');
  // Re-login as DIST-01 for test
  app.user = { id: 11, username: 'distributor01', role: 'distributor', distributor_id: 'DIST-01', full_name: 'ડિસ્ટ્રિબ્યુટર ૧' };
  app.isLoggedIn = true;
  app.initUserScopedData();
  const harsiddhiCust = app.membersCache.find(c => c.member_code === 'CUST-0005');
  assert(harsiddhiCust && harsiddhiCust.has_unresolved_financial_conflict === true, 'Harsiddhi (CUST-0005) marked with unresolved financial conflict flag');

  // Verify conflict notice in card rendering
  const cardHtml = app.renderSingleHomeCustomerCardHtml(harsiddhiCust);
  assert(cardHtml.includes('વિવાદિત હિસાબ') || cardHtml.includes('Under Audit'), 'Customer card renders explicit conflict under audit notice');

  // Verify Baki order creation is strictly blocked for Harsiddhi
  app.orderState.selectedMemberId = String(harsiddhiCust.id);
  app._orderDeliveryShift = 'evening';
  app.orderState.items = { 1: { evening: 1 } }; // 24 pouches = ₹696
  app.orderState.bakiFull = true; // Attempt full credit/baki order
  const bakiOrderResult = app.saveCurrentOrderLocally(harsiddhiCust);
  assert(Array.isArray(bakiOrderResult) && bakiOrderResult.length === 0, 'Credit/Baki order creation for conflicting customer is STRICTLY BLOCKED');

  // Verify payment recording is strictly blocked for Harsiddhi
  const initialBal = harsiddhiCust.balance || 0;
  sandbox.document.getElementById = (id) => {
    if (id === 'pay-amt-input') return { value: '100' };
    return null;
  };
  app.handlePaymentSubmit(harsiddhiCust.id, 'jama');
  assert(harsiddhiCust.balance === initialBal, 'Payment submission for conflicting customer is STRICTLY BLOCKED');

  console.log('\n--- TEST GROUP 10: ADMIN READ-ONLY PREVIEW MODE ---');
  // Switch to admin
  app.user = { id: 1, username: 'admin', role: 'admin', full_name: 'Admin' };
  app.isLoggedIn = true;
  mockLocalStorage.setItem('amrit_is_logged_in', 'true');
  mockLocalStorage.setItem('swat_milk_user', JSON.stringify(app.user));
  app.adminPreviewMode = false;
  app.adminPreviewDistributorId = null;

  app.startAdminDistributorPreview('DIST-03');
  assert(app.adminPreviewMode === true, 'startAdminDistributorPreview sets adminPreviewMode = true');
  assert(app.adminPreviewDistributorId === 'DIST-03', 'adminPreviewDistributorId is set to DIST-03');
  assert(app.getDistributorId() === 'DIST-03', 'getDistributorId() returns DIST-03 during preview');

  // Attempt mutations while in admin preview mode -> MUST BE BLOCKED
  const previewOrderResult = app.saveCurrentOrderLocally(app.membersCache[0]);
  assert(Array.isArray(previewOrderResult) && previewOrderResult.length === 0, 'Order creation is BLOCKED in admin preview mode');

  const beforeDeactCount = app.membersCache.length;
  await app.deactivateCustomer(app.membersCache[0].id);
  assert(app.membersCache.length === beforeDeactCount, 'Customer deactivation is BLOCKED in admin preview mode');

  // Exit preview mode
  app.exitAdminPreviewMode();
  assert(app.adminPreviewMode === false, 'exitAdminPreviewMode sets adminPreviewMode = false');
  assert(app.adminPreviewDistributorId === null, 'adminPreviewDistributorId is cleared');
  assert(app.currentScreen === 'admin-portal', 'exitAdminPreviewMode returns to admin-portal');

  console.log('\n======================================================');
  console.log(`TOTAL TESTS: ${testsPassed + testsFailed} | PASSED: ${testsPassed} | FAILED: ${testsFailed}`);
  if (testsFailed === 0) {
    console.log('🎉 ALL MULTI-DISTRIBUTOR & SECURITY AUDIT REQUIREMENTS PASSED PERFECTLY!');
    process.exit(0);
  } else {
    console.error(`⚠️ ${testsFailed} test(s) failed.`);
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});
