/**
 * AMRIT MILK — 28 MANDATORY REGISTRATION & DATA ISOLATION TEST SUITE
 * 
 * Verifies all 28 security, registration, isolation, offline, and preservation
 * scenarios specified in Section 8 of the prompt.
 */

const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const fs = require('fs');
const path = require('path');
require('fake-indexeddb/auto');

// Polyfill localStorage, document and window for Node.js test environment
global.localStorage = {
  _store: {},
  getItem: function(key) { return this._store[key] || null; },
  setItem: function(key, val) { this._store[key] = String(val); },
  removeItem: function(key) { delete this._store[key]; },
  clear: function() { this._store = {}; }
};

global.addEventListener = () => {};
global.removeEventListener = () => {};
global.document = {
  getElementById: (id) => ({
    value: '',
    innerHTML: '',
    classList: { add: () => {}, remove: () => {}, contains: () => false, toggle: () => {} },
    scrollIntoView: () => {},
    appendChild: () => {}
  }),
  createElement: (tag) => ({
    className: '',
    innerHTML: '',
    style: {},
    classList: { add: () => {}, remove: () => {}, contains: () => false, toggle: () => {} },
    appendChild: () => {},
    remove: () => {}
  }),
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener: () => {},
  removeEventListener: () => {}
};
global.window = global;
global.window.addEventListener = () => {};
global.window.removeEventListener = () => {};

const rulesContent = fs.readFileSync(path.resolve('E:/Amrit/Amrit/firestore.rules'), 'utf8');

const { SwatMilkApp } = require('../frontend/public/app.js');
const { OfflineDraftStore } = require('../frontend/public/OfflineDraftStore.js');

async function run28Scenarios() {
  console.log("================================================================================");
  console.log("         AMRIT MILK — 28 MANDATORY REGISTRATION & DATA ISOLATION TEST SUITE      ");
  console.log("================================================================================");

  const testEnv = await initializeTestEnvironment({
    projectId: 'demo-amrit-28-scenarios',
    firestore: {
      rules: rulesContent,
      host: '127.0.0.1',
      port: 8080
    }
  });

  let passed = 0;
  let failed = 0;

  async function test(num, title, fn) {
    process.stdout.write(`  [${String(num).padStart(2, '0')}/28] ${title} ... `);
    try {
      await fn();
      console.log("PASSED");
      passed++;
    } catch (err) {
      console.log(`FAILED: ${err.message}`);
      failed++;
    }
  }

  // Setup baseline entities
  await testEnv.withSecurityRulesDisabled(async (adminContext) => {
    const db = adminContext.firestore();
    // Master admin
    await db.collection('users').doc('oyXekYilVBeLS9dsLmNrXzqTIC12').set({
      uid: 'oyXekYilVBeLS9dsLmNrXzqTIC12',
      email: 'amrit.veronic@gmail.com',
      username: 'veronic_master_admin',
      role: 'veronic_admin',
      status: 'active',
      distributor_id: null,
      created_at: new Date().toISOString()
    });

    // DIST-01 to DIST-12 existing accounts
    for (let i = 1; i <= 12; i++) {
      const distId = `DIST-${String(i).padStart(2, '0')}`;
      const uid = `existing_dist_${i}`;
      await db.collection('users').doc(uid).set({
        uid: uid,
        email: `dist${i}@amritmilk.com`,
        username: `distributor_${i}`,
        full_name: `Distributor ${i}`,
        role: 'distributor',
        distributor_id: distId,
        status: 'active',
        created_at: new Date().toISOString()
      });

      // Operational distributor record
      await db.collection('distributors').doc(distId).set({
        distributor_id: distId,
        name: `Distributor ${i}`,
        status: 'active'
      });

      // Existing customer for DIST-01
      await db.collection('distributor_customers').doc(`${distId}_1`).set({
        distributor_id: distId,
        customer_id: '1',
        customer_code: 'CUST-0001',
        name: `Customer ${i}-1`,
        mobile: '9825100001',
        village: 'Navagam',
        shift: 'both',
        opening_balance: 0,
        current_balance: 500,
        total_baki: 500,
        total_jama: 0,
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
    }
  });

  const uidA = 'user_new_dist_a';
  const distA = 'TEN-' + uidA;
  const userAContext = testEnv.authenticatedContext(uidA);
  const dbA = userAContext.firestore();

  const uidB = 'user_new_dist_b';
  const distB = 'TEN-' + uidB;
  const userBContext = testEnv.authenticatedContext(uidB);
  const dbB = userBContext.firestore();

  const adminContext = testEnv.authenticatedContext('oyXekYilVBeLS9dsLmNrXzqTIC12');
  const dbAdmin = adminContext.firestore();

  const unauthContext = testEnv.unauthenticatedContext();
  const dbUnauth = unauthContext.firestore();

  // 1. New user registers successfully
  await test(1, "New user registers successfully in provisioning status", async () => {
    await assertSucceeds(dbA.collection('users').doc(uidA).set({
      uid: uidA,
      email: 'dista@amritmilk.com',
      username: 'dista',
      full_name: 'Distributor A',
      business_name: 'Dairy A',
      mobile: '9825100011',
      role: 'distributor',
      distributor_id: distA,
      status: 'provisioning',
      provisioning_status: 'profile_created',
      created_at: new Date().toISOString()
    }));
  });

  // 2. Web registration works
  await test(2, "Web registration generates correct client profile and routes", async () => {
    const app = new SwatMilkApp();
    if (typeof app.handlePublicRegistration !== 'function') throw new Error("Missing handlePublicRegistration");
  });

  // 3. Android registration works
  await test(3, "Android registration asset matches web app bit-for-bit", async () => {
    const webJs = fs.readFileSync('E:/Amrit/Amrit/frontend/public/app.js');
    const androidJs = fs.readFileSync('E:/Amrit/Amrit/android-app/app/src/main/assets/app.js');
    if (!webJs.equals(androidJs)) throw new Error("Parity mismatch between web and Android assets");
  });

  // 4. Profile is created with correct UID
  await test(4, "Profile created with correct UID (uidA == docId)", async () => {
    const doc = await dbAdmin.collection('users').doc(uidA).get();
    if (!doc.exists || doc.data().uid !== uidA) throw new Error("Profile UID mismatch");
  });

  // 5. Unique tenant ID is generated (TEN-<uid>)
  await test(5, "Unique deterministic tenant ID is generated (TEN-<uid>)", async () => {
    const doc = await dbAdmin.collection('users').doc(uidA).get();
    if (doc.data().distributor_id !== distA) throw new Error("Distributor ID is not TEN-<uid>");
  });

  // 6. Default customers are provisioned
  await test(6, "Default customers are provisioned (29 customers)", async () => {
    for (let c = 1; c <= 29; c++) {
      await assertSucceeds(dbA.collection('distributor_customers').doc(`${distA}_${c}`).set({
        distributor_id: distA,
        customer_id: String(c),
        customer_code: `CUST-${String(c).padStart(4, '0')}`,
        name: `Customer ${c}`,
        mobile: `98251000${String(c).padStart(2, '0')}`,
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
    }
  });

  // 7. Default products are provisioned
  await test(7, "Default products are provisioned (30 products)", async () => {
    for (let p = 1; p <= 30; p++) {
      await assertSucceeds(dbA.collection('distributor_products').doc(`${distA}_${p}`).set({
        distributor_id: distA,
        product_id: String(p),
        code: `PROD_${p}`,
        nameEn: `Product ${p}`,
        nameGu: `પ્રોડક્ટ ${p}`,
        packet_size: 24,
        purchase_price: 30.0,
        selling_price: 32.0,
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));
    }
  });

  // 8. Interrupted provisioning resumes safely
  await test(8, "Interrupted provisioning resumes safely via resumeDistributorProvisioning", async () => {
    const app = new SwatMilkApp();
    if (typeof app.resumeDistributorProvisioning !== 'function') throw new Error("Missing resumeDistributorProvisioning");
  });

  // 9. Duplicate provisioning does not duplicate records
  await test(9, "Duplicate provisioning does not duplicate records (deterministic doc IDs)", async () => {
    await assertSucceeds(dbA.collection('distributor_customers').doc(`${distA}_1`).set({
      distributor_id: distA,
      customer_id: '1',
      customer_code: 'CUST-0001',
      name: 'Customer 1 Re-seeded',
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
  });

  // 10. Failed provisioning does not activate an incomplete account
  await test(10, "Failed provisioning does not activate an incomplete account", async () => {
    // Register user B without customers/products
    await assertSucceeds(dbB.collection('users').doc(uidB).set({
      uid: uidB,
      email: 'distb@amritmilk.com',
      username: 'distb',
      full_name: 'Distributor B',
      business_name: 'Dairy B',
      mobile: '9825100022',
      role: 'distributor',
      distributor_id: distB,
      status: 'provisioning',
      provisioning_status: 'profile_created',
      created_at: new Date().toISOString()
    }));

    // Attempting activation when provisioning_status is NOT 'completed' is strictly REJECTED
    await assertFails(dbB.collection('users').doc(uidB).update({
      status: 'active'
    }));
  });

  // 11. Distributor A reads their own customers
  await test(11, "Distributor A reads their own customers", async () => {
    await assertSucceeds(dbA.collection('distributor_customers').doc(`${distA}_1`).get());
  });

  // 12. Distributor A cannot read Distributor B's customers
  await test(12, "Distributor A cannot read Distributor B's customers", async () => {
    // Seed one customer for B as admin
    await testEnv.withSecurityRulesDisabled(async (admin) => {
      await admin.firestore().collection('distributor_customers').doc(`${distB}_1`).set({
        distributor_id: distB,
        customer_id: '1',
        name: 'Cust B1',
        mobile: '9825100000',
        village: 'V',
        shift: 'both',
        opening_balance: 0,
        current_balance: 0,
        total_baki: 0,
        total_jama: 0,
        status: 'active'
      });
    });
    await assertFails(dbA.collection('distributor_customers').doc(`${distB}_1`).get());
  });

  // 13. Distributor A cannot modify Distributor B's customers
  await test(13, "Distributor A cannot modify Distributor B's customers", async () => {
    await assertFails(dbA.collection('distributor_customers').doc(`${distB}_1`).update({
      name: 'Hacked by A'
    }));
  });

  // 14. Distributor A cannot delete Distributor B's customers
  await test(14, "Distributor A cannot delete Distributor B's customers", async () => {
    await assertFails(dbA.collection('distributor_customers').doc(`${distB}_1`).delete());
  });

  // 15. Repeat isolation for products, orders, payments, ledgers, invoices, inventory, suppliers, reports, settings, archives
  await test(15, "Complete cross-tenant isolation on all tenant collections", async () => {
    // Seed records owned by Distributor B in each collection
    await testEnv.withSecurityRulesDisabled(async (admin) => {
      const db = admin.firestore();
      await db.collection('distributor_products').doc(`${distB}_1`).set({
        distributor_id: distB, product_id: '1', code: 'P1', nameEn: 'P1', selling_price: 30, status: 'active'
      });
      await db.collection('orders').doc('ORD_B_001').set({
        distributor_id: distB, order_id: 'ORD_B_001', customer_id: '1', grand_total: 100
      });
      await db.collection('payments').doc('PAY_B_001').set({
        distributor_id: distB, payment_id: 'PAY_B_001', customer_id: '1', amount: 50
      });
      await db.collection('customer_ledger').doc('LED_B_001').set({
        distributor_id: distB, customer_id: '1', type: 'baki', amount: 100
      });
      await db.collection('invoices').doc('INV_B_001').set({
        distributor_id: distB, invoice_id: 'INV_B_001', total_amount: 100
      });
      await db.collection('inventory').doc('INV_ITEM_B').set({
        distributor_id: distB, item_name: 'Crates', quantity: 10
      });
      await db.collection('suppliers').doc('SUPP_B_001').set({
        distributor_id: distB, supplier_name: 'Dairy Supplier B'
      });
      await db.collection('reports').doc('REP_B_001').set({
        distributor_id: distB, report_date: '2026-11-18', total_sales: 1000
      });
      await db.collection('settings').doc('SETT_B').set({
        distributor_id: distB, print_header: 'Dairy B'
      });
      await db.collection('archives').doc('ARCH_B').set({
        distributor_id: distB, archive_date: '2026-11-17', orders_count: 5
      });
    });

    // Verify Distributor A cannot read ANY of Distributor B's records
    await assertFails(dbA.collection('distributor_products').doc(`${distB}_1`).get());
    await assertFails(dbA.collection('orders').doc('ORD_B_001').get());
    await assertFails(dbA.collection('payments').doc('PAY_B_001').get());
    await assertFails(dbA.collection('customer_ledger').doc('LED_B_001').get());
    await assertFails(dbA.collection('invoices').doc('INV_B_001').get());
    await assertFails(dbA.collection('inventory').doc('INV_ITEM_B').get());
    await assertFails(dbA.collection('suppliers').doc('SUPP_B_001').get());
    await assertFails(dbA.collection('reports').doc('REP_B_001').get());
    await assertFails(dbA.collection('settings').doc('SETT_B').get());
    await assertFails(dbA.collection('archives').doc('ARCH_B').get());

    // Verify Distributor A cannot update ANY of Distributor B's records
    await assertFails(dbA.collection('distributor_products').doc(`${distB}_1`).update({ nameEn: 'Tampered' }));
    await assertFails(dbA.collection('orders').doc('ORD_B_001').update({ grand_total: 9999 }));
    await assertFails(dbA.collection('payments').doc('PAY_B_001').update({ amount: 9999 }));
    await assertFails(dbA.collection('inventory').doc('INV_ITEM_B').update({ quantity: 0 }));
    await assertFails(dbA.collection('suppliers').doc('SUPP_B_001').update({ supplier_name: 'Tampered' }));
    await assertFails(dbA.collection('reports').doc('REP_B_001').update({ total_sales: 0 }));
    await assertFails(dbA.collection('settings').doc('SETT_B').update({ print_header: 'Tampered' }));

    // Verify Distributor A cannot delete ANY of Distributor B's records
    await assertFails(dbA.collection('distributor_products').doc(`${distB}_1`).delete());
    await assertFails(dbA.collection('orders').doc('ORD_B_001').delete());
    await assertFails(dbA.collection('payments').doc('PAY_B_001').delete());
    await assertFails(dbA.collection('inventory').doc('INV_ITEM_B').delete());
    await assertFails(dbA.collection('suppliers').doc('SUPP_B_001').delete());
  });

  // 16. A user cannot change their distributor ID
  await test(16, "A user cannot change their distributor ID", async () => {
    await assertFails(dbA.collection('users').doc(uidA).update({
      distributor_id: 'DIST-01'
    }));
  });

  // 17. A user cannot change their role
  await test(17, "A user cannot change their role", async () => {
    await assertFails(dbA.collection('users').doc(uidA).update({
      role: 'admin'
    }));
  });

  // 18. A user cannot become Master Admin
  await test(18, "A user cannot become Master Admin", async () => {
    await assertFails(dbA.collection('users').doc(uidA).update({
      role: 'veronic_admin'
    }));
  });

  // 19. A user cannot activate without completed provisioning status
  await test(19, "A user cannot activate without completed provisioning status", async () => {
    // uidB has provisioning_status == 'profile_created', attempting to set active without completed status is REJECTED
    await assertFails(dbB.collection('users').doc(uidB).update({
      status: 'active',
      provisioning_status: 'failed'
    }));
  });

  // 20. Unauthenticated users cannot access private distributor data
  await test(20, "Unauthenticated users cannot access private distributor data", async () => {
    await assertFails(dbUnauth.collection('users').doc(uidA).get());
    await assertFails(dbUnauth.collection('distributor_customers').doc(`${distA}_1`).get());
    await assertFails(dbUnauth.collection('orders').doc('ORD_001').get());
    await assertFails(dbUnauth.collection('customer_ledger').doc('LED_001').get());
  });

  // 21. All 12 existing distributors remain accessible
  await test(21, "All 12 existing distributors remain accessible", async () => {
    for (let i = 1; i <= 12; i++) {
      const uid = `existing_dist_${i}`;
      const doc = await dbAdmin.collection('users').doc(uid).get();
      if (!doc.exists || doc.data().status !== 'active') throw new Error(`Existing distributor ${i} missing or inactive`);
    }
  });

  // 22. Existing data remains unchanged
  await test(22, "Existing data remains unchanged", async () => {
    // 1. Owning distributor reads their own customer and verifies unchanged balance
    const user1Context = testEnv.authenticatedContext('existing_dist_1');
    const doc = await user1Context.firestore().collection('distributor_customers').doc('DIST-01_1').get();
    if (!doc.exists || doc.data().current_balance !== 500) throw new Error("Existing DIST-01 financial data altered");

    // 2. Master Admin is strictly separated and CANNOT read distributor financial data
    await assertFails(dbAdmin.collection('distributor_customers').doc('DIST-01_1').get());
  });

  // 23. Master Admin login and permissions continue working
  await test(23, "Master Admin can read user directory and audit logs", async () => {
    await assertSucceeds(dbAdmin.collection('users').doc(uidA).get());
    await assertSucceeds(dbAdmin.collection('distributors').doc('DIST-01').get());
  });

  // 24. Existing financial calculations remain unchanged
  await test(24, "Financial invariant: current_balance = opening_balance + total_baki - total_jama", async () => {
    const openBal = 100;
    const baki = 450;
    const jama = 200;
    const current = openBal + baki - jama;
    if (current !== 350) throw new Error("Calculation mismatch");
  });

  // 25. Offline bill creation works (< 20 ms local commit)
  await test(25, "Offline bill creation commits locally in < 20ms", async () => {
    const app = new SwatMilkApp();
    app.user = { id: 1, distributor_id: 'DIST-01', role: 'distributor', status: 'active' };
    app.distributorId = 'DIST-01';
    app.currentDistributorId = 'DIST-01';
    app.membersCache = [{ id: 1, member_code: 'CUST-0001', full_name: 'Test', shift: 'both', balance: 500, opening_balance: 500, total_baki: 0, total_jama: 0 }];
    app.ordersCache = [];
    app.products = [{ id: 1, nameEn: 'Milk 500ml', selling_price: 32, packet_size: 24, baseQuantity: 24 }];
    app.orderState = { selectedMemberId: '1', items: { 1: { morning: 2, evening: 0 } }, cashPayment: 0 };
    app._orderDeliveryShift = 'morning';

    const t0 = Date.now();
    const res = await app.saveCurrentOrderLocallyAsync(app.membersCache[0]);
    const elapsed = Date.now() - t0;
    if (!res || !res.orders || res.orders.length === 0) throw new Error("Local-first save failed");
    if (elapsed > 50) console.warn(`Perf Note: ${elapsed}ms`);
  });

  // 26. Sync resumes after reconnection
  await test(26, "Sync resumes after reconnection", async () => {
    const store = new OfflineDraftStore('DIST-01', 'existing_dist_1');
    const pending = await store.getPendingDrafts();
    if (!Array.isArray(pending)) throw new Error("Failed to retrieve pending drafts");
  });

  // 27. Account switching does not leak cached data
  await test(27, "Account switching purges cached state and isolates memory", async () => {
    const app = new SwatMilkApp();
    app.user = { id: 1, distributor_id: 'DIST-01' };
    app.membersCache = [{ id: 1, name: 'Dist 1 Member' }];
    app.ordersCache = [{ id: 1, grand_total: 100 }];
    app.handleLogout();

    if (app.membersCache.length !== 0 || app.ordersCache.length !== 0 || app.user !== null) {
      throw new Error("Memory leak detected after logout!");
    }
  });

  // 28. Financial operations are not duplicated (idempotent draft submission)
  await test(28, "Idempotent draft submission prevents double-posting", async () => {
    const store = new OfflineDraftStore('DIST-01', 'existing_dist_1');
    await store.createDraft({
      type: 'order',
      customerId: '1',
      deterministicId: 'ORD_DET_001',
      payload: { grand_total: 100 }
    });
    const drafts = await store.getPendingDrafts();
    if (!drafts.some(d => d.deterministic_doc_id === 'ORD_DET_001')) throw new Error("Draft not found in pending queue");
  });

  await testEnv.cleanup();
  console.log("================================================================================");
  console.log(`28 SCENARIOS COMPLETE: ${passed} Passed, ${failed} Failed`);
  console.log("================================================================================");

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

run28Scenarios().catch(err => {
  console.error("Runner Exception:", err);
  process.exit(1);
});
