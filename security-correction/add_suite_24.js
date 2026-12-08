const fs = require('fs');

const suite24Code = `
  // ============================================================================
  // SUITE 24: BACKEND TENANT SECURITY & STARTUP ROLLOVER (11 SCENARIOS)
  // ============================================================================
  console.log("\\n--- SUITE 24: BACKEND TENANT SECURITY & STARTUP ROLLOVER (11 SCENARIOS) ---");

  const OrderController = require('../backend/controllers/orderController');
  const sqliteDb = require('../backend/db/db');

  function createMockRes() {
    return {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        this.body = data;
        return this;
      }
    };
  }

  function insertTestOrder(id, orderNo, centerId, orderDate, amount, isArchived = 0) {
    sqliteDb.run('INSERT OR IGNORE INTO milk_centers (id, name, center_code) VALUES (?, ?, ?)', [centerId, 'Center ' + centerId, 'DIST-' + centerId]);
    sqliteDb.run(
      'INSERT OR REPLACE INTO tempo_orders (id, order_no, center_id, member_id, product_id, member_name, product_name, shift, order_date, amount, grand_total, quantity, pouches, crates, rate, is_archived, is_deleted) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, orderNo, centerId, 1, 1, 'Test Member', 'Test Product', 'Morning', orderDate, amount, amount, 10, 10, 1, amount / 10, isArchived, 0]
    );
  }

  // 1. Unauthenticated archival request is rejected
  await recordTest("CLIENT_INTEGRATION", "Backend Security & Startup Rollover", "1. Unauthenticated archival request is rejected", async () => {
    const req = { user: null, headers: {}, body: { before_date: '2026-11-17' } };
    const res = createMockRes();
    OrderController.midnightArchive(req, res);
    if (res.statusCode !== 401) {
      throw new Error(\`Expected HTTP 401 for unauthenticated request, got \${res.statusCode}: \${JSON.stringify(res.body)}\`);
    }
    if (res.body?.success !== false) {
      throw new Error("Expected success: false in response");
    }
  });

  // 2. Distributor A cannot archive Distributor B's records by changing request headers
  await recordTest("CLIENT_INTEGRATION", "Backend Security & Startup Rollover", "2. Distributor A cannot archive Distributor B's records by changing request headers", async () => {
    insertTestOrder(90001, 'TEST-ORD-B1', 2, '2026-11-15', 500, 0);
    
    const req = {
      user: { id: 10, username: 'dist_a', center_id: 1, role: 'operator', status: 'active' },
      headers: { 'x-center-id': '2' },
      body: { before_date: '2026-11-17' }
    };
    const res = createMockRes();
    OrderController.midnightArchive(req, res);
    if (res.statusCode !== 403) {
      throw new Error(\`Expected HTTP 403 Forbidden for cross-tenant header spoofing, got \${res.statusCode}: \${JSON.stringify(res.body)}\`);
    }
    
    const ordB = sqliteDb.get('SELECT is_archived FROM tempo_orders WHERE id = 90001');
    if (ordB && ordB.is_archived === 1) {
      throw new Error("Distributor B's order was archived by Distributor A header tampering!");
    }
  });

  // 3. Distributor A cannot archive Distributor B's records by changing the request body
  await recordTest("CLIENT_INTEGRATION", "Backend Security & Startup Rollover", "3. Distributor A cannot archive Distributor B's records by changing the request body", async () => {
    insertTestOrder(90002, 'TEST-ORD-B2', 2, '2026-11-15', 600, 0);
    
    const req = {
      user: { id: 10, username: 'dist_a', center_id: 1, role: 'operator', status: 'active' },
      headers: {},
      body: { center_id: 2, before_date: '2026-11-17' }
    };
    const res = createMockRes();
    OrderController.midnightArchive(req, res);
    if (res.statusCode !== 403) {
      throw new Error(\`Expected HTTP 403 Forbidden for cross-tenant body tampering, got \${res.statusCode}: \${JSON.stringify(res.body)}\`);
    }
    
    const ordB = sqliteDb.get('SELECT is_archived FROM tempo_orders WHERE id = 90002');
    if (ordB && ordB.is_archived === 1) {
      throw new Error("Distributor B's order was archived by Distributor A body tampering!");
    }
  });

  // 4. Missing tenant identity causes rejection, not global archival
  await recordTest("CLIENT_INTEGRATION", "Backend Security & Startup Rollover", "4. Missing tenant identity causes rejection, not global archival", async () => {
    const req = {
      user: { id: 11, username: 'no_tenant', center_id: null, role: 'operator', status: 'active' },
      headers: {},
      body: { before_date: '2026-11-17' }
    };
    const res = createMockRes();
    OrderController.midnightArchive(req, res);
    if (res.statusCode !== 400) {
      throw new Error(\`Expected HTTP 400 Bad Request for missing tenant, got \${res.statusCode}: \${JSON.stringify(res.body)}\`);
    }

    let directError = null;
    try {
      OrderController.archivePreviousDayOrders(null, '2026-11-17');
    } catch (e) {
      directError = e;
    }
    if (!directError) {
      throw new Error("Expected archivePreviousDayOrders(null) to throw error rejecting global archival");
    }
  });

  // 5. Correct distributor archival succeeds
  await recordTest("CLIENT_INTEGRATION", "Backend Security & Startup Rollover", "5. Correct distributor archival succeeds", async () => {
    insertTestOrder(90003, 'TEST-ORD-A1', 1, '2026-11-15', 300, 0);
    insertTestOrder(90004, 'TEST-ORD-B3', 2, '2026-11-15', 400, 0);
    
    const req = {
      user: { id: 10, username: 'dist_a', center_id: 1, role: 'operator', status: 'active' },
      headers: {},
      body: { before_date: '2026-11-17' }
    };
    const res = createMockRes();
    OrderController.midnightArchive(req, res);
    if (res.statusCode !== 200 || !res.body?.success) {
      throw new Error(\`Expected HTTP 200 success, got \${res.statusCode}: \${JSON.stringify(res.body)}\`);
    }
    if (res.body?.centerId !== 1) {
      throw new Error(\`Expected centerId: 1, got \${res.body?.centerId}\`);
    }
    
    const ordA = sqliteDb.get('SELECT is_archived FROM tempo_orders WHERE id = 90003');
    if (!ordA || ordA.is_archived !== 1) {
      throw new Error("Center 1 order was not archived!");
    }
    const ordB = sqliteDb.get('SELECT is_archived FROM tempo_orders WHERE id = 90004');
    if (!ordB || ordB.is_archived !== 0) {
      throw new Error("Center 2 order was improperly archived during Center 1 archival!");
    }
  });

  // 6. Repeated archival requests do not corrupt data
  await recordTest("CLIENT_INTEGRATION", "Backend Security & Startup Rollover", "6. Repeated archival requests do not corrupt data", async () => {
    const req = {
      user: { id: 10, username: 'dist_a', center_id: 1, role: 'operator', status: 'active' },
      headers: {},
      body: { before_date: '2026-11-17' }
    };
    const res = createMockRes();
    OrderController.midnightArchive(req, res);
    if (res.statusCode !== 200 || !res.body?.success) {
      throw new Error(\`Repeated archival failed: \${res.statusCode}\`);
    }
    if (res.body.archivedCount !== 0) {
      throw new Error(\`Expected 0 newly archived orders on repeat, got \${res.body.archivedCount}\`);
    }
    const count = sqliteDb.get('SELECT COUNT(*) as c FROM tempo_orders WHERE id IN (90001, 90002, 90003, 90004)');
    if (count.c !== 4) {
      throw new Error(\`Orders were lost or deleted during archival! Expected 4, got \${count.c}\`);
    }
  });

  // 7. Startup after midnight loads local historical orders before rollover
  await recordTest("CLIENT_INTEGRATION", "Backend Security & Startup Rollover", "7. Startup after midnight loads local historical orders before rollover", async () => {
    const storage = {};
    const origLocalStorage = global.localStorage;
    global.localStorage = {
      getItem: (k) => storage[k] !== undefined ? storage[k] : null,
      setItem: (k, v) => { storage[k] = String(v); },
      removeItem: (k) => { delete storage[k]; },
      clear: () => { Object.keys(storage).forEach(k => delete storage[k]); }
    };
    try {
      const pastOrder = { id: 501, order_no: 'ORD-YEST', date: '2026-11-16', amount: 450, grandTotal: 450, is_archived: false };
      const userKey = 'dist_01';
      storage['swat_milk_user'] = JSON.stringify({ id: 1, username: 'dist_01', uid: 'uid_01', distributor_id: 'DIST-01', role: 'operator' });
      storage['amrit_distributor_id'] = 'DIST-01';
      storage['amrit_is_logged_in'] = 'true';
      storage[\`amrit_orders_user_\${userKey}\`] = JSON.stringify([pastOrder]);
      storage['amrit_current_business_date'] = '2026-11-16';

      const app = new SwatMilkApp();
      app.getBusinessDate = () => '2026-11-17';
      app.checkAndPerformMidnightReset(false);

      if (!app.ordersCache || app.ordersCache.length === 0) {
        throw new Error("Orders cache was empty after startup rollover!");
      }
      const o = app.ordersCache.find(x => x.order_no === 'ORD-YEST');
      if (!o) throw new Error("Past order ORD-YEST not found in orders cache!");
      if (!o.is_archived) throw new Error("Past order ORD-YEST was not marked is_archived!");
      if (storage['amrit_current_business_date'] !== '2026-11-17') {
        throw new Error("Business date was not advanced to today");
      }
    } finally {
      global.localStorage = origLocalStorage;
    }
  });

  // 8. Offline startup preserves pending previous-day orders
  await recordTest("INDEXEDDB_UNIT", "Backend Security & Startup Rollover", "8. Offline startup preserves pending previous-day orders", async () => {
    const store = new OfflineDraftStore('DIST-01', 'uid_01');
    const draft = await store.createDraft({
      type: 'order',
      customerId: 'CUST-01',
      deterministicId: 'ORD_DIST01_YEST_01',
      payload: { total_amount: 350, order_date: '2026-11-16' }
    });

    const app = new SwatMilkApp();
    app.offlineStore = store;
    app.getBusinessDate = () => '2026-11-17';
    app.checkAndPerformMidnightReset(false);

    const pending = await store.getPendingDrafts();
    const found = pending.find(d => d.draft_id === draft.draft_id);
    if (!found) throw new Error("Offline pending draft was lost or deleted during startup rollover!");
    if (found.payload?.total_amount !== 350) throw new Error(\`Draft amount altered: \${found.payload?.total_amount}\`);
  });

  // 9. Reconnection archives only the authenticated tenant's past orders
  await recordTest("CLIENT_INTEGRATION", "Backend Security & Startup Rollover", "9. Reconnection archives only the authenticated tenant's past orders", async () => {
    insertTestOrder(90005, 'TEST-ORD-A2', 1, '2026-11-16', 250, 0);
    insertTestOrder(90006, 'TEST-ORD-C1', 3, '2026-11-16', 350, 0);

    const res = OrderController.archivePreviousDayOrders(1, '2026-11-17');
    if (!res.success) throw new Error(\`Archival failed: \${res.error}\`);
    if (res.centerId !== 1) throw new Error(\`Archival executed for wrong center: \${res.centerId}\`);

    const ordA = sqliteDb.get('SELECT is_archived FROM tempo_orders WHERE id = 90005');
    const ordC = sqliteDb.get('SELECT is_archived FROM tempo_orders WHERE id = 90006');
    if (!ordA || ordA.is_archived !== 1) throw new Error("Center 1 past order was not archived on reconnection");
    if (!ordC || ordC.is_archived !== 0) throw new Error("Center 3 order was improperly archived on Center 1 reconnection!");
  });

  // 10. Current-day orders remain unarchived
  await recordTest("FINANCIAL_ACCURACY", "Backend Security & Startup Rollover", "10. Current-day orders remain unarchived", async () => {
    insertTestOrder(90007, 'TEST-ORD-TODAY', 1, '2026-11-17', 700, 0);

    OrderController.archivePreviousDayOrders(1, '2026-11-17');

    const ordToday = sqliteDb.get('SELECT is_archived FROM tempo_orders WHERE id = 90007');
    if (!ordToday || ordToday.is_archived !== 0) {
      throw new Error(\`Current-day order was incorrectly archived! Expected is_archived: 0, got: \${ordToday?.is_archived}\`);
    }

    const app = new SwatMilkApp();
    app.getBusinessDate = () => '2026-11-17';
    app.ordersCache = [
      { id: 90007, order_no: 'TEST-ORD-TODAY', date: '2026-11-17', total_amount: 700, grandTotal: 700, is_archived: false }
    ];
    app.archivePreviousDayOrders();
    if (app.ordersCache[0].is_archived) {
      throw new Error("Client archivePreviousDayOrders archived current-day order!");
    }
  });

  // 11. Historical reports still include archived orders
  await recordTest("FINANCIAL_ACCURACY", "Backend Security & Startup Rollover", "11. Historical reports still include archived orders", async () => {
    const app = new SwatMilkApp();
    app.ordersCache = [
      { id: 1, order_no: 'ORD-HIST-01', date: '2026-11-15', total_amount: 500, grandTotal: 500, quantity: 10, is_archived: true, items: [{ productId: '1', quantity: 10, rate: 50, amount: 500, packet_quantity: 10 }] },
      { id: 2, order_no: 'ORD-HIST-02', date: '2026-11-15', total_amount: 300, grandTotal: 300, quantity: 6, is_archived: true, items: [{ productId: '1', quantity: 6, rate: 50, amount: 300, packet_quantity: 6 }] },
      { id: 3, order_no: 'ORD-TODAY-01', date: '2026-11-17', total_amount: 400, grandTotal: 400, quantity: 8, is_archived: false, items: [{ productId: '1', quantity: 8, rate: 50, amount: 400, packet_quantity: 8 }] }
    ];

    const histOrders = (app.ordersCache || []).filter(o => app.getOrderBusinessDate(o) === '2026-11-15');
    if (histOrders.length !== 2) throw new Error(\`Expected 2 archived orders for 2026-11-15, got \${histOrders.length}\`);

    const metrics = app.calculateDailyReportMetrics(histOrders);
    if (metrics.totals.total_selling_amt !== 800) {
      throw new Error(\`Expected historical report selling total 800, got \${metrics.totals.total_selling_amt}\`);
    }
    if (metrics.totals.total_packets !== 16) {
      throw new Error(\`Expected historical total packets 16, got \${metrics.totals.total_packets}\`);
    }
  });
`;

let testContent = fs.readFileSync('E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js', 'utf8');

// Replace the previous Suite 24 implementation with the new perfected one
const suite24Start = '  // ============================================================================\n  // SUITE 24: BACKEND TENANT SECURITY & STARTUP ROLLOVER (11 SCENARIOS)';
const targetComment = '  // Restore global timers';

if (testContent.includes(suite24Start)) {
  const partsBefore = testContent.split(suite24Start);
  const partsAfter = partsBefore[1].split(targetComment);
  testContent = partsBefore[0] + suite24Code.trim() + '\n\n' + targetComment + partsAfter[1];
} else if (testContent.includes('// Restore global timers')) {
  const parts = testContent.split('// Restore global timers');
  testContent = parts[0] + suite24Code + '\n  // Restore global timers' + parts[1];
}

fs.writeFileSync('E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js', testContent, 'utf8');
fs.writeFileSync('E:/Amrit/Amrit/docs/security-final/genuine_emulator_tests.js', testContent, 'utf8');

console.log("Successfully updated Suite 24 in genuine_emulator_tests.js and synced docs!");
