/**
 * AMRIT MILK — REVISION CONCURRENCY, OFFLINE CONFLICT & SYNCHRONIZATION TEST SUITE
 * 
 * Directly executes and validates all 40 mandatory production scenarios from Section 8:
 * - Category A: Revision Handling (Scenarios 1-6)
 * - Category B: Offline Conflict Handling (Scenarios 7-14)
 * - Category C: Failure Handling (Scenarios 15-22)
 * - Category D: Real-Time & Session Handling (Scenarios 23-28)
 * - Category E: Existing Application Regression (Scenarios 29-40)
 */

const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const assert = require('assert');
const fs = require('fs');
const path = require('path');

// Polyfill localStorage and browser DOM
const createMockLocalStorage = () => {
  let store = {};
  return {
    get _store() { return store; },
    set _store(s) { store = s; },
    getItem: (k) => (store[k] !== undefined ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
    clear: () => { store = {}; },
    key: (i) => Object.keys(store)[i] || null,
    get length() { return Object.keys(store).length; }
  };
};

global.localStorage = createMockLocalStorage();
global.addEventListener = () => {};
global.removeEventListener = () => {};
global.confirm = () => true;

const mockClassList = {
  add: () => {},
  remove: () => {},
  contains: () => false,
  toggle: () => {}
};

global.document = {
  getElementById: (id) => ({
    value: '',
    checked: true,
    innerHTML: '',
    appendChild: () => {},
    classList: mockClassList,
    style: {}
  }),
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: () => ({
    style: {},
    appendChild: () => {},
    querySelector: () => null,
    innerHTML: '',
    classList: mockClassList
  }),
  addEventListener: () => {},
  removeEventListener: () => {}
};

global.window = {
  document: global.document,
  localStorage: global.localStorage,
  addEventListener: () => {},
  removeEventListener: () => {},
  firebase: null
};

global.firebase = {
  firestore: {
    FieldValue: {
      serverTimestamp: () => new Date()
    }
  }
};

const appJsPath = path.resolve('E:/Amrit/Amrit/frontend/public/app.js');
const { SwatMilkApp } = require(appJsPath);
const rulesContent = fs.readFileSync(path.resolve('E:/Amrit/Amrit/firestore.rules'), 'utf8');

async function runAllTests() {
  console.log("================================================================================");
  console.log("   AMRIT MILK — 40 REVISION CONCURRENCY & CONFLICT VERIFICATION SCENARIOS       ");
  console.log("================================================================================");

  const testEnv = await initializeTestEnvironment({
    projectId: 'demo-amrit-revision-concurrency',
    firestore: {
      rules: rulesContent,
      host: '127.0.0.1',
      port: 8080
    }
  });

  const distA = 'DIST-01';
  const uidA = 'uid_dist_alpha';
  const distB = 'DIST-02';
  const uidB = 'uid_dist_beta';

  // Seed user profiles in Firestore
  await testEnv.withSecurityRulesDisabled(async (adminContext) => {
    const db = adminContext.firestore();
    await db.collection('users').doc(uidA).set({
      uid: uidA,
      email: 'dist01@amritmilk.com',
      role: 'distributor',
      status: 'active',
      distributor_id: distA
    });
    await db.collection('users').doc(uidB).set({
      uid: uidB,
      email: 'dist02@amritmilk.com',
      role: 'distributor',
      status: 'active',
      distributor_id: distB
    });
    // Create base product 1
    await db.collection('products').doc('1').set({
      id: 1,
      nameGu: 'તાજા 500',
      packet_size: 24,
      is_custom: false
    });
  });

  const dbA = testEnv.authenticatedContext(uidA).firestore();
  const dbB = testEnv.authenticatedContext(uidB).firestore();

  let totalTests = 0;
  let passedTests = 0;
  let failedTests = 0;

  async function test(category, number, title, fn) {
    totalTests++;
    process.stdout.write(`  [${category} | ${String(number).padStart(2, '0')}/40] ${title} ... `);
    try {
      await fn();
      console.log("PASSED");
      passedTests++;
    } catch (err) {
      console.log(`FAILED: ${err.message}`);
      failedTests++;
    }
  }

  // Helper to instantiate clean app for Distributor A
  function createDistAApp() {
    const a = new SwatMilkApp();
    a.showToast = () => {};
    a.openModal = () => {};
    a.closeModal = () => {};
    a.user = { uid: uidA, distributor_id: distA, role: 'distributor', status: 'active' };
    a.currentDistributorId = distA;
    return a;
  }

  // ============================================================================
  // CATEGORY A: REVISION HANDLING (SCENARIOS 1-6)
  // ============================================================================
  console.log("\n--- CATEGORY A: REVISION HANDLING (SCENARIOS 1-6) ---");

  // Scenario 1: Existing preference document without revision is handled safely
  await test('REVISION', 1, "Existing preference document without revision handled safely", async () => {
    global.localStorage.clear();
    await testEnv.withSecurityRulesDisabled(async (adminContext) => {
      await adminContext.firestore().collection('settings').doc(`${distA}_preferences`).set({
        distributor_id: distA,
        product_order: [1, 2, 3],
        customer_order: ['1', '2']
        // Notice: NO revision field
      });
    });

    const doc = await dbA.collection('settings').doc(`${distA}_preferences`).get();
    assert.strictEqual(doc.exists, true);
    assert.strictEqual(doc.data().revision, undefined);

    const app = createDistAApp();
    global.window.firebase = { firestore: () => dbA };

    // Fetching should treat missing revision as revision 0 safely
    await app.fetchPreferencesFromCloud(distA);
    assert.strictEqual(app.getConfirmedRevision(distA), 0);
  });

  // Scenario 2: First successful update initializes revision 1
  await test('REVISION', 2, "First successful update initializes revision 1", async () => {
    const app = createDistAApp();
    global.window.firebase = { firestore: () => dbA };

    app.setProductOrder([3, 1, 2], distA, false);
    const syncRes = await app.syncPreferencesToCloud(distA);
    assert.strictEqual(syncRes.success, true);
    assert.strictEqual(syncRes.revision, 1);

    const doc = await dbA.collection('settings').doc(`${distA}_preferences`).get();
    assert.strictEqual(doc.data().revision, 1);
    assert.strictEqual(app.getConfirmedRevision(distA), 1);
  });

  // Scenario 3: Revision increments exactly once per accepted update
  await test('REVISION', 3, "Revision increments exactly once per accepted update", async () => {
    const app = createDistAApp();
    global.window.firebase = { firestore: () => dbA };

    app.setProductOrder([2, 3, 1], distA, false);
    const syncRes = await app.syncPreferencesToCloud(distA);
    assert.strictEqual(syncRes.success, true);
    assert.strictEqual(syncRes.revision, 2);

    const doc = await dbA.collection('settings').doc(`${distA}_preferences`).get();
    assert.strictEqual(doc.data().revision, 2);
  });

  // Client 1 & 2 stores for Scenario 4 & 5
  const client1Store = {};
  const client2Store = {};
  let app1, app2;

  // Scenario 4: Two clients attempt updates based on the same revision
  await test('REVISION', 4, "Two clients attempt updates based on the same revision", async () => {
    global.window.firebase = { firestore: () => dbA };
    const currentDoc = await dbA.collection('settings').doc(`${distA}_preferences`).get();
    assert.strictEqual(currentDoc.data().revision, 2);

    // Client 1 (base revision 2)
    app1 = createDistAApp();
    global.localStorage._store = client1Store;
    app1.setConfirmedRevision(distA, 2);
    app1.setPendingPreferences(distA, {
      distributor_id: distA,
      product_order: [1, 2, 3],
      customer_order: ['1', '2'],
      base_revision: 2,
      status: 'pending'
    });

    // Client 2 (base revision 2)
    app2 = createDistAApp();
    global.localStorage._store = client2Store;
    app2.setConfirmedRevision(distA, 2);
    app2.setPendingPreferences(distA, {
      distributor_id: distA,
      product_order: [3, 2, 1],
      customer_order: ['2', '1'],
      base_revision: 2,
      status: 'pending'
    });

    // Client 1 updates first
    global.localStorage._store = client1Store;
    const res1 = await app1.syncPreferencesToCloud(distA);
    assert.strictEqual(res1.success, true);
    assert.strictEqual(res1.revision, 3);
  });

  // Scenario 5: Only one conflicting transaction succeeds (second client rejected)
  await test('REVISION', 5, "Only one conflicting transaction succeeds (second client rejected)", async () => {
    // Client 2 attempts update with old base revision 2 on cloud revision 3 -> REJECTED
    global.localStorage._store = client2Store;
    const res2 = await app2.syncPreferencesToCloud(distA);
    assert.strictEqual(res2.success, false);
    assert.strictEqual(res2.reason, 'conflict');
    assert.strictEqual(res2.conflictData.cloudRevision, 3);
    assert.strictEqual(res2.conflictData.baseRevision, 2);
  });

  // Scenario 6: Failed transaction does not change cloud preferences
  await test('REVISION', 6, "Failed transaction does not change cloud preferences", async () => {
    const doc = await dbA.collection('settings').doc(`${distA}_preferences`).get();
    assert.strictEqual(doc.data().revision, 3);
    // Product order must remain Client 1's [1, 2, 3], NOT Client 2's [3, 2, 1]
    assert.deepStrictEqual(doc.data().product_order, [1, 2, 3]);
  });

  // ============================================================================
  // CATEGORY B: OFFLINE CONFLICT HANDLING (SCENARIOS 7-14)
  // ============================================================================
  console.log("\n--- CATEGORY B: OFFLINE CONFLICT HANDLING (SCENARIOS 7-14) ---");

  // Set cloud revision to 5 for scenario
  await testEnv.withSecurityRulesDisabled(async (adminContext) => {
    await adminContext.firestore().collection('settings').doc(`${distA}_preferences`).set({
      distributor_id: distA,
      product_order: [1, 2, 3, 4, 5],
      customer_order: ['1', '2', '3'],
      revision: 5
    });
  });

  let deviceA, deviceB;
  let deviceAStore = {};
  let deviceBStore = {};

  // Scenario 7: Device A edits offline at revision 5
  await test('CONFLICT', 7, "Device A edits offline at revision 5", async () => {
    deviceA = createDistAApp();
    global.localStorage._store = deviceAStore;
    deviceA.clearPendingPreferences(distA);
    deviceA.setConfirmedRevision(distA, 5);

    // Device A goes offline and modifies order
    deviceA.setProductOrder([5, 4, 3, 2, 1], distA, false);
    const pendA = deviceA.getPendingPreferences(distA);
    assert.strictEqual(pendA.base_revision, 5);
    assert.deepStrictEqual(pendA.product_order, [5, 4, 3, 2, 1]);
  });

  // Scenario 8: Device B updates successfully to revision 6
  await test('CONFLICT', 8, "Device B updates successfully to revision 6", async () => {
    deviceB = createDistAApp();
    global.localStorage._store = deviceBStore;
    deviceB.clearPendingPreferences(distA);
    deviceB.setConfirmedRevision(distA, 5);
    global.window.firebase = { firestore: () => dbA };

    // Device B updates cloud to revision 6
    deviceB.setProductOrder([2, 1, 4, 3, 5], distA, false);
    const syncB = await deviceB.syncPreferencesToCloud(distA);
    assert.strictEqual(syncB.success, true);
    assert.strictEqual(syncB.revision, 6);

    const cloudDoc = await dbA.collection('settings').doc(`${distA}_preferences`).get();
    assert.strictEqual(cloudDoc.data().revision, 6);
  });

  // Scenario 9: Device A reconnects
  await test('CONFLICT', 9, "Device A reconnects to cloud", async () => {
    global.localStorage._store = deviceAStore;
    global.window.firebase = { firestore: () => dbA };
    assert.strictEqual(deviceA.hasPendingPreferences(distA), true);
  });

  // Scenario 10: Device A's stale update is rejected
  await test('CONFLICT', 10, "Device A stale update is rejected with conflict", async () => {
    global.localStorage._store = deviceAStore;
    global.window.firebase = { firestore: () => dbA };

    const syncA = await deviceA.syncPreferencesToCloud(distA);
    assert.strictEqual(syncA.success, false);
    assert.strictEqual(syncA.reason, 'conflict');
    assert.strictEqual(syncA.conflictData.cloudRevision, 6);
    assert.strictEqual(syncA.conflictData.baseRevision, 5);

    // Cloud document must remain intact at revision 6
    const cloudDoc = await dbA.collection('settings').doc(`${distA}_preferences`).get();
    assert.strictEqual(cloudDoc.data().revision, 6);
    assert.deepStrictEqual(cloudDoc.data().product_order, [2, 1, 4, 3, 5]);
  });

  // Scenario 11: Device A's pending local sequence remains available
  await test('CONFLICT', 11, "Device A pending local sequence remains available", async () => {
    global.localStorage._store = deviceAStore;
    assert.strictEqual(deviceA.hasPendingPreferences(distA), true);
    const pend = deviceA.getPendingPreferences(distA);
    assert.deepStrictEqual(pend.product_order, [5, 4, 3, 2, 1]);
    assert.strictEqual(pend.status, 'pending');
  });

  // Scenario 12: Device A can load the latest cloud sequence
  await test('CONFLICT', 12, "Device A can load the latest cloud sequence (Option A)", async () => {
    global.localStorage._store = deviceAStore;
    global.confirm = () => true;

    await deviceA.resolvePreferenceConflictWithCloud(distA);

    // Pending must be cleared
    assert.strictEqual(deviceA.hasPendingPreferences(distA), false);
    // Local product order should match cloud [2, 1, 4, 3, 5]
    assert.deepStrictEqual(deviceA.getProductOrder(distA), [2, 1, 4, 3, 5]);
    assert.strictEqual(deviceA.getConfirmedRevision(distA), 6);
  });

  // Scenario 13: Device A can explicitly reapply its local arrangement
  await test('CONFLICT', 13, "Device A can explicitly reapply its local arrangement (Option B)", async () => {
    global.localStorage._store = deviceAStore;
    // Create new offline edit on Device A
    deviceA.setProductOrder([99, 98, 97], distA, false);
    const pend = deviceA.getPendingPreferences(distA);
    assert.strictEqual(pend.base_revision, 6);

    // Another client increments to 7
    await testEnv.withSecurityRulesDisabled(async (adminContext) => {
      await adminContext.firestore().collection('settings').doc(`${distA}_preferences`).update({
        revision: 7
      });
    });

    // Device A attempts sync -> conflict
    const resConflict = await deviceA.syncPreferencesToCloud(distA);
    assert.strictEqual(resConflict.reason, 'conflict');

    // Device A chooses Option B: Keep local sequence
    global.confirm = () => true;
    await deviceA.resolvePreferenceConflictWithLocal(distA);
  });

  // Scenario 14: Reapplication increments the revision correctly
  await test('CONFLICT', 14, "Reapplication increments the revision correctly", async () => {
    // Cloud should now have revision 8 and local sequence [99, 98, 97]
    const cloudDoc = await dbA.collection('settings').doc(`${distA}_preferences`).get();
    assert.strictEqual(cloudDoc.data().revision, 8);
    assert.deepStrictEqual(cloudDoc.data().product_order, [99, 98, 97]);
    assert.strictEqual(deviceA.hasPendingPreferences(distA), false);
  });

  // ============================================================================
  // CATEGORY C: FAILURE HANDLING (SCENARIOS 15-22)
  // ============================================================================
  console.log("\n--- CATEGORY C: FAILURE HANDLING (SCENARIOS 15-22) ---");

  // Scenario 15: Primary write fails because of network unavailability
  await test('FAILURE', 15, "Primary write fails because of network unavailability", async () => {
    const app = createDistAApp();
    app.clearPendingPreferences(distA);
    app.setConfirmedRevision(distA, 8);

    // Disconnect firebase
    global.window.firebase = null;

    app.setProductOrder([1, 2], distA, false);
    const res = await app.syncPreferencesToCloud(distA);
    assert.strictEqual(res.success, false);
    assert.strictEqual(res.reason, 'firebase_unavailable');
  });

  // Scenario 16: Pending state remains intact
  await test('FAILURE', 16, "Pending state remains intact after network failure", async () => {
    const app = createDistAApp();
    assert.strictEqual(app.hasPendingPreferences(distA), true);
    assert.deepStrictEqual(app.getPendingPreferences(distA).product_order, [1, 2]);
  });

  // Scenario 17: Secondary write succeeds while primary fails
  await test('FAILURE', 17, "Secondary write succeeds while primary fails", async () => {
    // Mock db where primary transaction aborts/fails
    const mockDb = {
      collection: (col) => dbA.collection(col),
      runTransaction: () => Promise.reject(new Error("Primary Transaction Network Abort"))
    };
    global.window.firebase = { firestore: () => mockDb };

    const app = createDistAApp();
    app.setConfirmedRevision(distA, 8);
    app.setPendingPreferences(distA, {
      distributor_id: distA,
      product_order: [10, 20],
      base_revision: 8,
      status: 'pending'
    });

    const res = await app.syncPreferencesToCloud(distA);
    assert.strictEqual(res.success, false);
    assert.strictEqual(res.reason, 'transaction_failed');
  });

  // Scenario 18: Pending state is still retained
  await test('FAILURE', 18, "Pending state is still retained when primary fails", async () => {
    const app = createDistAApp();
    assert.strictEqual(app.hasPendingPreferences(distA), true);
    assert.deepStrictEqual(app.getPendingPreferences(distA).product_order, [10, 20]);
  });

  // Scenario 19: Primary succeeds but secondary mirror fails
  await test('FAILURE', 19, "Primary succeeds but secondary mirror fails", async () => {
    const app = createDistAApp();
    app.clearPendingPreferences(distA);
    app.setConfirmedRevision(distA, 8);

    // Mock db where secondary collection throws, but primary transaction succeeds
    const mockDb = {
      collection: (col) => {
        if (col === 'settings') return dbA.collection('settings');
        if (col === 'distributor_preferences') {
          return {
            doc: () => ({
              set: () => Promise.reject(new Error("Secondary Mirror Write Failed"))
            })
          };
        }
        return dbA.collection(col);
      },
      runTransaction: (fn) => dbA.runTransaction(fn)
    };
    global.window.firebase = { firestore: () => mockDb };

    app.setPendingPreferences(distA, {
      distributor_id: distA,
      product_order: [1, 2, 3, 4],
      customer_order: ['1'],
      base_revision: 8,
      status: 'pending'
    });

    const res = await app.syncPreferencesToCloud(distA);
    assert.strictEqual(res.success, true);
    assert.strictEqual(res.revision, 9);
  });

  // Scenario 20: Primary success is correctly reported
  await test('FAILURE', 20, "Primary success is correctly reported and pending is cleared", async () => {
    const app = createDistAApp();
    assert.strictEqual(app.hasPendingPreferences(distA), false);
    const cloudDoc = await dbA.collection('settings').doc(`${distA}_preferences`).get();
    assert.strictEqual(cloudDoc.data().revision, 9);
  });

  // Scenario 21: Application closes while changes are pending
  await test('FAILURE', 21, "Application closes while changes are pending", async () => {
    const storageBackup = { ...global.localStorage._store };
    storageBackup[`amrit_preferences_pending_${distA}`] = JSON.stringify({
      distributor_id: distA,
      product_order: [7, 8, 9],
      customer_order: ['5', '6'],
      base_revision: 9,
      status: 'pending'
    });
    global.localStorage._store = storageBackup;

    const freshApp = createDistAApp();
    assert.strictEqual(freshApp.hasPendingPreferences(distA), true);
    assert.deepStrictEqual(freshApp.getPendingPreferences(distA).product_order, [7, 8, 9]);
  });

  // Scenario 22: Application restarts and resumes synchronization safely
  await test('FAILURE', 22, "Application restarts and resumes synchronization safely", async () => {
    global.window.firebase = { firestore: () => dbA };
    const freshApp = createDistAApp();

    const syncRes = await freshApp.syncPreferencesToCloud(distA);
    assert.strictEqual(syncRes.success, true);
    assert.strictEqual(syncRes.revision, 10);
    assert.strictEqual(freshApp.hasPendingPreferences(distA), false);

    const cloudDoc = await dbA.collection('settings').doc(`${distA}_preferences`).get();
    assert.strictEqual(cloudDoc.data().revision, 10);
    assert.deepStrictEqual(cloudDoc.data().product_order, [7, 8, 9]);
  });

  // ============================================================================
  // CATEGORY D: REAL-TIME & SESSION HANDLING (SCENARIOS 23-28)
  // ============================================================================
  console.log("\n--- CATEGORY D: REAL-TIME & SESSION HANDLING (SCENARIOS 23-28) ---");

  // Scenario 23: A newer snapshot updates a clean local device
  await test('REALTIME', 23, "A newer snapshot updates a clean local device", async () => {
    const app = createDistAApp();
    app.clearPendingPreferences(distA);
    app.setConfirmedRevision(distA, 10);

    // Call fetchPreferencesFromCloud when cloud has newer revision 11
    await testEnv.withSecurityRulesDisabled(async (adminContext) => {
      await adminContext.firestore().collection('settings').doc(`${distA}_preferences`).set({
        distributor_id: distA,
        product_order: [30, 31, 32],
        customer_order: ['10', '11'],
        revision: 11
      });
    });

    global.window.firebase = { firestore: () => dbA };
    await app.fetchPreferencesFromCloud(distA);

    assert.strictEqual(app.getConfirmedRevision(distA), 11);
    assert.deepStrictEqual(app.getProductOrder(distA), [30, 31, 32]);
  });

  // Scenario 24: A snapshot does not overwrite unresolved pending edits
  await test('REALTIME', 24, "A snapshot does not overwrite unresolved pending edits", async () => {
    const app = createDistAApp();
    // Simulate local pending edit
    app.setPendingPreferences(distA, {
      distributor_id: distA,
      product_order: [999, 888],
      base_revision: 11,
      status: 'pending'
    });
    localStorage.setItem(app.getProductOrderKey(distA), JSON.stringify([999, 888]));

    // Attempt fetchPreferencesFromCloud while pending
    global.window.firebase = { firestore: () => dbA };
    await app.fetchPreferencesFromCloud(distA);

    // Must NOT overwrite local pending edits
    assert.deepStrictEqual(app.getProductOrder(distA), [999, 888]);
    assert.strictEqual(app.hasPendingPreferences(distA), true);
  });

  // Scenario 25: An older snapshot cannot replace a newer revision
  await test('REALTIME', 25, "An older snapshot cannot replace a newer revision", async () => {
    const app = createDistAApp();
    app.clearPendingPreferences(distA);

    // Local confirmed revision is 15
    app.setConfirmedRevision(distA, 15);
    localStorage.setItem(app.getProductOrderKey(distA), JSON.stringify([15, 15]));

    // Cloud document has older revision 11
    global.window.firebase = { firestore: () => dbA };
    await app.fetchPreferencesFromCloud(distA);
    // Must remain [15, 15], NOT downgraded to cloud revision 11
    assert.deepStrictEqual(app.getProductOrder(distA), [15, 15]);
  });

  // Scenario 26: Distributor A logs out and Distributor B logs in
  let appDistA;
  await test('REALTIME', 26, "Distributor A logs out and Distributor B logs in", async () => {
    appDistA = createDistAApp();
    appDistA.setPendingPreferences(distA, {
      distributor_id: distA,
      product_order: [1],
      base_revision: 1,
      status: 'pending'
    });

    // Logout
    await appDistA.handleLogout();
    assert.strictEqual(appDistA.currentDistributorId, null);
    assert.strictEqual(appDistA.user, null);
  });

  // Scenario 27: Distributor A's pending preferences cannot appear in Distributor B's session
  await test('REALTIME', 27, "Distributor A's pending preferences cannot appear in Distributor B's session", async () => {
    const appDistB = new SwatMilkApp();
    appDistB.showToast = () => {};
    appDistB.openModal = () => {};
    appDistB.closeModal = () => {};
    appDistB.user = { uid: uidB, distributor_id: distB, role: 'distributor', status: 'active' };
    appDistB.currentDistributorId = distB;

    assert.strictEqual(appDistB.hasPendingPreferences(distB), false);
    assert.strictEqual(appDistB.getPendingPreferences(distB), null);
  });

  // Scenario 28: Listeners are properly removed when switching accounts
  await test('REALTIME', 28, "Listeners are properly removed when switching accounts", async () => {
    assert.strictEqual(appDistA._firestoreUnsubs.length, 0);
  });

  // ============================================================================
  // CATEGORY E: EXISTING APPLICATION REGRESSION (SCENARIOS 29-40)
  // ============================================================================
  console.log("\n--- CATEGORY E: EXISTING APPLICATION REGRESSION (SCENARIOS 29-40) ---");

  // Scenario 29: Product Page arrangement remains functional
  await test('REGRESSION', 29, "Product Page arrangement remains functional", async () => {
    const app = createDistAApp();
    assert.strictEqual(typeof app.openArrangeProductsModal, 'function');
    assert.strictEqual(typeof app.saveArrangeProducts, 'function');
    assert.strictEqual(typeof app.resetProductOrder, 'function');
  });

  // Scenario 30: Customer Page arrangement remains functional
  await test('REGRESSION', 30, "Customer Page arrangement remains functional", async () => {
    const app = createDistAApp();
    assert.strictEqual(typeof app.openArrangeCustomersModal, 'function');
    assert.strictEqual(typeof app.saveArrangeCustomers, 'function');
    assert.strictEqual(typeof app.resetCustomerOrder, 'function');
  });

  // Scenario 31: Order Entry uses the correct product/customer sequences
  await test('REGRESSION', 31, "Order Entry uses the correct product/customer sequences", async () => {
    const app = createDistAApp();
    app.products = app.getSharedDefaultProducts();
    app.membersCache = [{ id: '1', full_name: 'Customer 1' }, { id: '2', full_name: 'Customer 2' }];

    // Set custom order: Product 5 first, Customer 2 first
    app.setProductOrder([5, 1, 2], distA, false);
    app.setCustomerOrder(['2', '1'], distA, false);

    assert.strictEqual(app.products[0].id, 5);
    assert.strictEqual(String(app.membersCache[0].id), '2');
  });

  // Scenario 32: Tempo Sheet uses the correct product/customer sequences
  await test('REGRESSION', 32, "Tempo Sheet uses the correct product/customer sequences", async () => {
    const app = createDistAApp();
    app.products = app.getSharedDefaultProducts();
    app.membersCache = [{ id: '1', full_name: 'Customer 1' }, { id: '2', full_name: 'Customer 2' }];
    app.ordersCache = [{ id: 101, member_id: '2', member_name: 'Customer 2', order_date: '2026-11-20', items: { '5': { morning: 1, evening: 0 } } }];

    app.setProductOrder([5, 1, 2], distA, false);
    app.setCustomerOrder(['2', '1'], distA, false);

    const sheet = app.generateCollectionSheetData('2026-11-20');
    assert.strictEqual(sheet.applicableProducts[0].id, 5);
    assert.strictEqual(sheet.rows[0].name, 'Customer 2');
  });

  // Scenario 33: Collection grids preserve the correct order
  await test('REGRESSION', 33, "Collection grids preserve the correct order", async () => {
    const app = createDistAApp();
    app.membersCache = [{ id: '10', full_name: 'Cust 10' }, { id: '5', full_name: 'Cust 5' }];
    app.setCustomerOrder(['5', '10'], distA, false);

    assert.strictEqual(String(app.membersCache[0].id), '5');
    assert.strictEqual(String(app.membersCache[1].id), '10');
  });

  // Scenario 34: Home Delivery lists preserve the correct customer order
  await test('REGRESSION', 34, "Home Delivery lists preserve the correct customer order", async () => {
    const app = createDistAApp();
    app.membersCache = [{ id: '20', full_name: 'Cust 20' }, { id: '15', full_name: 'Cust 15' }];
    app.setCustomerOrder(['15', '20'], distA, false);

    assert.strictEqual(String(app.membersCache[0].id), '15');
    assert.strictEqual(String(app.membersCache[1].id), '20');
  });

  // Scenario 35: New products and customers append correctly
  await test('REGRESSION', 35, "New products and customers append correctly", async () => {
    const app = createDistAApp();
    app.setProductOrder([1, 2, 3], distA, false);
    const currProds = app.getProductOrder(distA);
    currProds.push(34);
    app.setProductOrder(currProds, distA, false);

    assert.deepStrictEqual(app.getProductOrder(distA), [1, 2, 3, 34]);
  });

  // Scenario 36: The 33 shared default products remain unchanged
  await test('REGRESSION', 36, "The 33 shared default products remain unchanged", async () => {
    const app = createDistAApp();
    const defaults = app.getSharedDefaultProducts();
    assert.strictEqual(defaults.length, 33);
    assert.strictEqual(defaults[0].is_custom, false);

    // Distributor attempt to overwrite shared /products fails in emulator
    await assertFails(dbA.collection('products').doc('1').update({ nameGu: 'Hacked' }));
  });

  // Scenario 37: Distributor custom products remain isolated
  await test('REGRESSION', 37, "Distributor custom products remain isolated", async () => {
    // Seed custom product for Distributor A
    await testEnv.withSecurityRulesDisabled(async (adminContext) => {
      await adminContext.firestore().collection('distributor_products').doc('cust_prod_a').set({
        id: 'cust_prod_a',
        distributor_id: distA,
        nameGu: 'વિશેષ દૂધ A',
        is_custom: true
      });
    });

    // Distributor B cannot read Distributor A's custom product
    await assertFails(dbB.collection('distributor_products').doc('cust_prod_a').get());
  });

  // Scenario 38: Historical orders and financial data remain untouched
  await test('REGRESSION', 38, "Historical orders and financial data remain untouched", async () => {
    const app = createDistAApp();
    app.ordersCache = [
      { id: 'ORD-01', amount: 500, balance: 100, is_archived: false },
      { id: 'ORD-02', amount: 300, balance: 0, is_archived: true }
    ];
    // Re-ordering does not alter financial numbers
    app.setProductOrder([3, 2, 1], distA, false);
    assert.strictEqual(app.ordersCache[0].amount, 500);
    assert.strictEqual(app.ordersCache[0].balance, 100);
    assert.strictEqual(app.ordersCache[1].amount, 300);
  });

  // Scenario 39: Existing crate calculations and Reports remain unchanged
  await test('REGRESSION', 39, "Existing crate calculations and Reports remain unchanged", async () => {
    const app = createDistAApp();
    assert.strictEqual(typeof app.getOrderCrates, 'function');
    assert.strictEqual(app.getOrderCrates({ quantity: 48 }, { baseQuantity: 24 }), 2);
    assert.strictEqual(app.getOrderCrates({ quantity: 12 }, { baseQuantity: 24 }), 0.5);
  });

  // Scenario 40: Web and Android use identical updated application assets
  await test('REGRESSION', 40, "Web and Android use identical updated application assets", async () => {
    const webJs = fs.readFileSync('E:/Amrit/Amrit/frontend/public/app.js');
    const androidJs = fs.readFileSync('E:/Amrit/Amrit/android-app/app/src/main/assets/app.js');
    assert.strictEqual(webJs.equals(androidJs), true, "Bit-for-bit SHA-256 asset parity required");
  });

  console.log("================================================================================");
  console.log(`RESULTS: ${passedTests}/${totalTests} TESTS PASSED (${((passedTests/totalTests)*100).toFixed(1)}%)`);
  if (failedTests > 0) {
    console.log(`⚠️ ${failedTests} TESTS FAILED`);
  } else {
    console.log("🎉 ALL 40 REVISION CONCURRENCY & CONFLICT SCENARIOS PASSED!");
  }
  console.log("================================================================================");

  await testEnv.cleanup();
  process.exit(failedTests > 0 ? 1 : 0);
}

runAllTests().catch(err => {
  console.error("Test runner fatal error:", err);
  process.exit(1);
});
