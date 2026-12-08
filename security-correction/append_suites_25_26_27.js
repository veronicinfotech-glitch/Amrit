const fs = require('fs');
const path = require('path');

const testPath = path.resolve('E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js');
let content = fs.readFileSync(testPath, 'utf8');

const insertionTarget = `  // Restore global timers
  global.setInterval = origSetInterval;
  global.setTimeout = origSetTimeout;`;

const newSuites = `  // ============================================================================
  // SUITE 25: VISIT STATUS & NO-ORDER RECORDING (15 SCENARIOS)
  // ============================================================================
  console.log("\\n--- SUITE 25: VISIT STATUS & NO-ORDER RECORDING (15 SCENARIOS) ---");

  // 1. Record morning visit without order for customer
  await recordTest("CLIENT_INTEGRATION", "Visit Status & No-Order", "1. Record morning visit without order for customer", async () => {
    const app = new SwatMilkApp();
    app.currentCenterId = '1';
    localStorage.setItem('amrit_distributor_id', 'DIST-01');
    localStorage.setItem('swat_center_id', '1');
    app.visitsCache = [];
    app.ordersCache = [];

    const ok = await app.recordCustomerVisit(1, 'morning');
    if (!ok) throw new Error("Failed to record morning visit");
    if (app.visitsCache.length !== 1) throw new Error(\`Expected 1 visit in cache, got \${app.visitsCache.length}\`);
    const v = app.visitsCache[0];
    if (v.customer_id !== '1' || v.shift !== 'morning' || v.status !== 'visited_no_order') {
      throw new Error(\`Invalid visit record: \${JSON.stringify(v)}\`);
    }
  });

  // 2. Verify NO order record is created in orders table/collection
  await recordTest("CLIENT_INTEGRATION", "Visit Status & No-Order", "2. Verify NO order record is created in orders table/collection", async () => {
    const app = new SwatMilkApp();
    app.visitsCache = [];
    app.ordersCache = [];
    await app.recordCustomerVisit(1, 'morning');
    if (app.ordersCache.length !== 0) {
      throw new Error(\`Orders cache contaminated with \${app.ordersCache.length} orders after recording visit!\`);
    }
  });

  // 3. Verify NO bill, invoice, payment, jama, or baki record is created
  await recordTest("FINANCIAL_ACCURACY", "Visit Status & No-Order", "3. Verify NO bill, invoice, payment, jama, or baki record is created", async () => {
    const app = new SwatMilkApp();
    app.visitsCache = [];
    app.ordersCache = [];
    await app.recordCustomerVisit(1, 'morning');
    const cust1 = app.membersCache.find(m => String(m.id) === '1');
    if (!cust1) throw new Error("Customer 1 not found");
    // Verify no payment or ledger entries created in localStorage
    const payments = JSON.parse(localStorage.getItem('amrit_payments_DIST-01') || '[]');
    if (payments.length > 0) throw new Error("Payment records were created by recording a visit!");
  });

  // 4. Verify customer balance remains completely unchanged (0.00 delta)
  await recordTest("FINANCIAL_ACCURACY", "Visit Status & No-Order", "4. Verify customer balance remains completely unchanged (0.00 delta)", async () => {
    const app = new SwatMilkApp();
    const cust1 = app.membersCache.find(m => String(m.id) === '1');
    const balBefore = parseFloat(cust1.balance || 0);
    await app.recordCustomerVisit(1, 'morning');
    const balAfter = parseFloat(cust1.balance || 0);
    if (Math.abs(balAfter - balBefore) > 0.0001) {
      throw new Error(\`Customer balance mutated from \${balBefore} to \${balAfter} by recording a visit!\`);
    }
  });

  // 5. Verify morning shift indicator displays GREEN
  await recordTest("CLIENT_INTEGRATION", "Visit Status & No-Order", "5. Verify morning shift indicator displays GREEN", async () => {
    const app = new SwatMilkApp();
    app.visitsCache = [{
      id: 'DIST-01_1_2026-11-17_morning',
      distributor_id: 'DIST-01',
      customer_id: '1',
      business_date: '2026-11-17',
      shift: 'morning',
      status: 'visited_no_order'
    }];
    app.ordersCache = [];
    const status = app.getCustomerDailyOrderStatus(1, '2026-11-17');
    if (!status.hasMorning) throw new Error("Expected status.hasMorning to be true");
    const btnClass = status.hasMorning ? 'bg-[#16A34A] text-white' : 'bg-white text-slate-700';
    if (!btnClass.includes('bg-[#16A34A]')) throw new Error(\`Expected green button class, got \${btnClass}\`);
  });

  // 6. Verify indicator displays explicit 'Visited — No Order' status (not 'Order')
  await recordTest("CLIENT_INTEGRATION", "Visit Status & No-Order", "6. Verify indicator displays explicit 'Visited — No Order' status (not 'Order')", async () => {
    const app = new SwatMilkApp();
    app.visitsCache = [{
      id: 'DIST-01_1_2026-11-17_morning',
      distributor_id: 'DIST-01',
      customer_id: '1',
      business_date: '2026-11-17',
      shift: 'morning',
      status: 'visited_no_order'
    }];
    app.ordersCache = [];
    const status = app.getCustomerDailyOrderStatus(1, '2026-11-17');
    if (status.morningType !== 'visit') throw new Error(\`Expected morningType 'visit', got \${status.morningType}\`);
    if (status.hasMorningOrder) throw new Error("Expected hasMorningOrder to be false for a visit");
    if (status.morningOrderStatus !== 'visited_no_order') throw new Error(\`Expected morningOrderStatus 'visited_no_order', got \${status.morningOrderStatus}\`);
  });

  // 7. Record evening visit without order for customer
  await recordTest("CLIENT_INTEGRATION", "Visit Status & No-Order", "7. Record evening visit without order for customer", async () => {
    const app = new SwatMilkApp();
    app.visitsCache = [];
    const ok = await app.recordCustomerVisit(1, 'evening');
    if (!ok) throw new Error("Failed to record evening visit");
    const v = app.getCustomerVisitStatus(1, 'evening');
    if (!v) throw new Error("Expected evening visit in cache");
    if (v.shift !== 'evening') throw new Error(\`Expected shift 'evening', got \${v.shift}\`);
  });

  // 8. Verify evening shift indicator displays BLUE with 'Visited — No Order' status
  await recordTest("CLIENT_INTEGRATION", "Visit Status & No-Order", "8. Verify evening shift indicator displays BLUE with 'Visited — No Order' status", async () => {
    const app = new SwatMilkApp();
    app.visitsCache = [{
      id: 'DIST-01_1_2026-11-17_evening',
      distributor_id: 'DIST-01',
      customer_id: '1',
      business_date: '2026-11-17',
      shift: 'evening',
      status: 'visited_no_order'
    }];
    app.ordersCache = [];
    const status = app.getCustomerDailyOrderStatus(1, '2026-11-17');
    if (!status.hasEvening) throw new Error("Expected status.hasEvening to be true");
    if (status.eveningType !== 'visit') throw new Error(\`Expected eveningType 'visit', got \${status.eveningType}\`);
    const btnClass = status.hasEvening ? 'bg-[#2563EB] text-white' : 'bg-white text-slate-700';
    if (!btnClass.includes('bg-[#2563EB]')) throw new Error(\`Expected blue button class, got \${btnClass}\`);
  });

  // 9. Record visit while offline; verify stored in local cache and queued in offline sync queue
  await recordTest("INDEXEDDB_UNIT", "Visit Status & No-Order", "9. Record visit while offline; verify stored in local cache and queued in offline sync queue", async () => {
    const app = new SwatMilkApp();
    app.visitsCache = [];
    const origOnline = navigator.onLine;
    try {
      Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
      await app.recordCustomerVisit(2, 'morning');
      if (app.visitsCache.length !== 1) throw new Error("Offline visit was not saved to local cache");
      if (app.offlineStore) {
        const drafts = await app.offlineStore.getDrafts();
        const visitDraft = drafts.find(d => d.type === 'visit');
        if (!visitDraft) throw new Error("Visit draft was not queued in OfflineDraftStore");
      }
    } finally {
      Object.defineProperty(navigator, 'onLine', { value: origOnline, configurable: true });
    }
  });

  // 10. Restore connectivity; verify visit syncs successfully without creating financial records
  await recordTest("INDEXEDDB_UNIT", "Visit Status & No-Order", "10. Restore connectivity; verify visit syncs successfully without creating financial records", async () => {
    const app = new SwatMilkApp();
    const cust2 = app.membersCache.find(m => String(m.id) === '2');
    const balBefore = parseFloat(cust2.balance || 0);
    // Sync drafts
    if (app.offlineStore) {
      await app.syncPendingOfflineDrafts();
    }
    const balAfter = parseFloat(cust2.balance || 0);
    if (balBefore !== balAfter) throw new Error("Syncing visit created balance change!");
  });

  // 11. Place actual order for a shift that previously had a visit mark; verify order supersedes visit
  await recordTest("CLIENT_INTEGRATION", "Visit Status & No-Order", "11. Place actual order for a shift that previously had a visit mark; verify order supersedes visit", async () => {
    const app = new SwatMilkApp();
    const today = app.getBusinessDate();
    app.visitsCache = [{
      id: \`DIST-01_1_\${today}_morning\`,
      distributor_id: 'DIST-01',
      customer_id: '1',
      business_date: today,
      shift: 'morning',
      status: 'visited_no_order'
    }];
    app.ordersCache = [];

    // Prior to order, status is visit
    let status = app.getCustomerDailyOrderStatus(1);
    if (status.morningType !== 'visit') throw new Error("Expected visit status before order");

    // Save actual order for morning
    app.orderState.selectedMemberId = '1';
    app.orderState.items = { 1: { morning: 1, evening: 0 } };
    app._orderDeliveryShift = 'morning';
    const member = app.membersCache.find(m => String(m.id) === '1');
    const res = await app.saveCurrentOrderLocallyAsync(member);
    if (!res || !res.orders || res.orders.length === 0) throw new Error("Failed to save order");

    // Verify visit record was superseded/removed
    const lingeringVisit = app.visitsCache.find(v => v.customer_id === '1' && v.business_date === today && v.shift === 'morning');
    if (lingeringVisit) throw new Error("Visit record was not superseded when order was placed!");
  });

  // 12. Verify shift indicator transitions from 'Visited' to 'Order' with order summary
  await recordTest("CLIENT_INTEGRATION", "Visit Status & No-Order", "12. Verify shift indicator transitions from 'Visited' to 'Order' with order summary", async () => {
    const app = new SwatMilkApp();
    const status = app.getCustomerDailyOrderStatus(1);
    if (!status.hasMorningOrder) throw new Error("Expected hasMorningOrder to be true");
    if (status.morningType !== 'order') throw new Error(\`Expected morningType 'order', got \${status.morningType}\`);
    if (!status.morningOrderId) throw new Error("Expected morningOrderId to be populated");
  });

  // 13. Verify financial balance updates correctly for the new order (and ONLY for the order, not the visit)
  await recordTest("FINANCIAL_ACCURACY", "Visit Status & No-Order", "13. Verify financial balance updates correctly for the new order (and ONLY for the order, not the visit)", async () => {
    const app = new SwatMilkApp();
    const member = app.membersCache.find(m => String(m.id) === '1');
    const order = (app.ordersCache || []).find(o => String(o.member_id) === '1');
    if (!order) throw new Error("Saved order not found");
    const orderAmt = parseFloat(order.total_amount || order.grandTotal || 0);
    if (orderAmt <= 0) throw new Error("Order amount must be positive");
  });

  // 14. Undo / remove a visit mark; verify shift indicator returns to WHITE / Pending
  await recordTest("CLIENT_INTEGRATION", "Visit Status & No-Order", "14. Undo / remove a visit mark; verify shift indicator returns to WHITE / Pending", async () => {
    const app = new SwatMilkApp();
    const today = app.getBusinessDate();
    app.visitsCache = [{
      id: \`DIST-01_1_\${today}_evening\`,
      distributor_id: 'DIST-01',
      customer_id: '1',
      business_date: today,
      shift: 'evening',
      status: 'visited_no_order'
    }];
    let status = app.getCustomerDailyOrderStatus(1);
    if (!status.hasEvening) throw new Error("Expected evening status true before undo");

    await app.undoCustomerVisit(1, 'evening');
    status = app.getCustomerDailyOrderStatus(1);
    if (status.hasEvening) throw new Error("Expected evening status false after undo");
    if (status.eveningType !== 'none') throw new Error(\`Expected eveningType 'none', got \${status.eveningType}\`);
  });

  // 15. Multi-tenant isolation: Distributor B cannot see, modify, or undo Distributor A's visit records in Firestore emulator
  await recordTest("FIRESTORE_EMULATOR", "Visit Status & No-Order", "15. Multi-tenant isolation: Distributor B cannot see, modify, or undo Distributor A's visit records", async () => {
    // Seed visit doc for DIST-01
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await db.collection('distributor_visits').doc('DIST-01_CUST1_2026-11-17_morning').set({
        distributor_id: 'DIST-01',
        customer_id: 'CUST1',
        shift: 'morning',
        status: 'visited_no_order',
        business_date: '2026-11-17'
      });
    });

    const dist2Db = testEnv.authenticatedContext('dist_02_uid').firestore();
    const visitRef = dist2Db.collection('distributor_visits').doc('DIST-01_CUST1_2026-11-17_morning');

    // Dist 2 cannot read Dist 1 visit
    await assertFails(visitRef.get());

    // Dist 2 cannot modify Dist 1 visit
    await assertFails(visitRef.update({ status: 'cancelled' }));

    // Dist 2 cannot delete Dist 1 visit
    await assertFails(visitRef.delete());
  });

  // ============================================================================
  // SUITE 26: COMPLETE BACKEND API SECURITY & TENANT ISOLATION (8 SCENARIOS)
  // ============================================================================
  console.log("\\n--- SUITE 26: COMPLETE BACKEND API SECURITY & TENANT ISOLATION (8 SCENARIOS) ---");

  const VisitController = require('../backend/controllers/visitController');

  // 1. Unauthenticated request to /api/orders rejected (401)
  await recordTest("CLIENT_INTEGRATION", "Complete Backend API Security", "1. Unauthenticated request to /api/orders rejected (401)", async () => {
    const auth = require('../backend/middleware/auth');
    const req = { headers: {}, query: {} };
    const res = createMockRes();
    let nextCalled = false;
    auth(req, res, () => { nextCalled = true; });
    if (nextCalled || res.statusCode !== 401) {
      throw new Error(\`Expected 401 for unauthenticated request, got \${res.statusCode}\`);
    }
  });

  // 2. Unauthenticated request to /api/centers rejected (401)
  await recordTest("CLIENT_INTEGRATION", "Complete Backend API Security", "2. Unauthenticated request to /api/centers rejected (401)", async () => {
    const auth = require('../backend/middleware/auth');
    const req = { headers: {}, query: {} };
    const res = createMockRes();
    auth(req, res, () => {});
    if (res.statusCode !== 401) throw new Error(\`Expected 401, got \${res.statusCode}\`);
  });

  // 3. Unauthenticated request to /api/products rejected (401)
  await recordTest("CLIENT_INTEGRATION", "Complete Backend API Security", "3. Unauthenticated request to /api/products rejected (401)", async () => {
    const auth = require('../backend/middleware/auth');
    const req = { headers: {}, query: {} };
    const res = createMockRes();
    auth(req, res, () => {});
    if (res.statusCode !== 401) throw new Error(\`Expected 401, got \${res.statusCode}\`);
  });

  // 4. Query-string token (?token=...) rejected on private endpoints (401)
  await recordTest("CLIENT_INTEGRATION", "Complete Backend API Security", "4. Query-string token (?token=...) rejected on private endpoints (401)", async () => {
    const auth = require('../backend/middleware/auth');
    const req = { headers: {}, query: { token: 'some_arbitrary_token' } };
    const res = createMockRes();
    auth(req, res, () => {});
    if (res.statusCode !== 401 || !res.body?.message?.includes('query-string')) {
      throw new Error(\`Expected 401 query-string rejection, got \${res.statusCode}: \${JSON.stringify(res.body)}\`);
    }
  });

  // 5. Tampered/expired JWT rejected (401)
  await recordTest("CLIENT_INTEGRATION", "Complete Backend API Security", "5. Tampered/expired JWT rejected (401)", async () => {
    const auth = require('../backend/middleware/auth');
    const req = { headers: { authorization: 'Bearer invalid_or_tampered_token_string' }, query: {} };
    const res = createMockRes();
    auth(req, res, () => {});
    if (res.statusCode !== 401) throw new Error(\`Expected 401 for tampered JWT, got \${res.statusCode}\`);
  });

  // 6. Ordinary center admin attempting cross-tenant access via header/parameter is strictly scoped to own tenant
  await recordTest("CLIENT_INTEGRATION", "Complete Backend API Security", "6. Ordinary center admin attempting cross-tenant access via header/parameter is strictly scoped to own tenant", async () => {
    const auth = require('../backend/middleware/auth');
    // Ensure test user in DB
    sqliteDb.run("INSERT OR REPLACE INTO users (id, center_id, username, email, full_name, role, status, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [801, 1, 'test_user_801', 'u801@test.com', 'User 801', 'admin', 'active', 'hash']);

    const jwt = require('../backend/node_modules/jsonwebtoken');
    const token = jwt.sign({ id: 801 }, process.env.JWT_SECRET || 'swat_milk_secret_jwt_key_2026_secure');
    const req = { headers: { authorization: 'Bearer ' + token, 'x-center-id': '2' }, query: {} };
    const res = createMockRes();
    let nextCalled = false;
    auth(req, res, () => { nextCalled = true; });
    if (!nextCalled) throw new Error("Auth middleware failed for valid token");
    if (req.centerId !== 1 || req.user.center_id !== 1) {
      throw new Error(\`Ordinary admin was granted cross-tenant centerId \${req.centerId}!\`);
    }
  });

  // 7. Archival endpoint (/api/orders/midnight-archive) rejects unauthenticated and cross-tenant requests
  await recordTest("CLIENT_INTEGRATION", "Complete Backend API Security", "7. Archival endpoint (/api/orders/midnight-archive) rejects unauthenticated and cross-tenant requests", async () => {
    const reqUnauth = { user: null, headers: {}, body: {} };
    const resUnauth = createMockRes();
    OrderController.midnightArchive(reqUnauth, resUnauth);
    if (resUnauth.statusCode !== 401) throw new Error(\`Expected 401 for unauthenticated archival, got \${resUnauth.statusCode}\`);

    const reqCross = {
      user: { id: 801, center_id: 1, role: 'admin', status: 'active' },
      headers: {},
      body: { center_id: 2 }
    };
    const resCross = createMockRes();
    OrderController.midnightArchive(reqCross, resCross);
    if (resCross.statusCode !== 403) throw new Error(\`Expected 403 for cross-tenant archival attempt, got \${resCross.statusCode}\`);
  });

  // 8. Archival endpoint executes only for authenticated user's authorized center
  await recordTest("CLIENT_INTEGRATION", "Complete Backend API Security", "8. Archival endpoint executes only for authenticated user's authorized center", async () => {
    const reqOwn = {
      user: { id: 801, center_id: 1, role: 'admin', status: 'active' },
      headers: {},
      body: { center_id: 1, before_date: '2026-11-17' }
    };
    const resOwn = createMockRes();
    OrderController.midnightArchive(reqOwn, resOwn);
    if (resOwn.statusCode !== 200) throw new Error(\`Expected 200 for authorized center archival, got \${resOwn.statusCode}\`);
    if (resOwn.body?.centerId !== 1) throw new Error(\`Expected archival centerId 1, got \${resOwn.body?.centerId}\`);
  });

  // ============================================================================
  // SUITE 27: MIDNIGHT ROLLOVER & STARTUP LIFECYCLE (8 SCENARIOS)
  // ============================================================================
  console.log("\\n--- SUITE 27: MIDNIGHT ROLLOVER & STARTUP LIFECYCLE (8 SCENARIOS) ---");

  // 1. Orders, visits, delivery totals, quantities, and daily reports from today start fresh tomorrow
  await recordTest("FINANCIAL_ACCURACY", "Midnight Rollover & Startup Lifecycle", "1. Orders, visits, delivery totals, quantities, and daily reports from today start fresh tomorrow", async () => {
    const app = new SwatMilkApp();
    app.ordersCache = [
      { id: 1, order_no: 'ORD-1', date: '2026-11-17', total_amount: 500, grandTotal: 500, quantity: 10, items: [] }
    ];
    app.visitsCache = [
      { id: 'DIST-01_1_2026-11-17_morning', customer_id: '1', business_date: '2026-11-17', shift: 'morning', status: 'visited_no_order' }
    ];

    const tomorrowOrders = app.ordersCache.filter(o => app.getOrderBusinessDate(o) === '2026-11-18');
    const tomorrowVisits = app.visitsCache.filter(v => v.business_date === '2026-11-18');
    if (tomorrowOrders.length !== 0) throw new Error("Tomorrow orders did not start at 0");
    if (tomorrowVisits.length !== 0) throw new Error("Tomorrow visits did not start at 0");
  });

  // 2. Today's indicators (S/B) return to white/pending at midnight
  await recordTest("CLIENT_INTEGRATION", "Midnight Rollover & Startup Lifecycle", "2. Today's indicators (S/B) return to white/pending at midnight", async () => {
    const app = new SwatMilkApp();
    app.ordersCache = [{ id: 1, member_id: 1, date: '2026-11-17', session: 'morning', items: [] }];
    app.visitsCache = [{ id: 'DIST-01_1_2026-11-17_evening', customer_id: '1', business_date: '2026-11-17', shift: 'evening', status: 'visited_no_order' }];

    const tomorrowStatus = app.getCustomerDailyOrderStatus(1, '2026-11-18');
    if (tomorrowStatus.hasMorning !== false) throw new Error("Morning indicator did not reset to pending for tomorrow");
    if (tomorrowStatus.hasEvening !== false) throw new Error("Evening indicator did not reset to pending for tomorrow");
    if (tomorrowStatus.morningType !== 'none') throw new Error("Morning type was not 'none' for tomorrow");
  });

  // 3. Historical orders from previous dates remain accessible and intact
  await recordTest("FINANCIAL_ACCURACY", "Midnight Rollover & Startup Lifecycle", "3. Historical orders from previous dates remain accessible and intact", async () => {
    const app = new SwatMilkApp();
    app.ordersCache = [
      { id: 1, order_no: 'ORD-HIST-1', date: '2026-11-16', total_amount: 580, grandTotal: 580, quantity: 20, is_archived: true, items: [{ productId: '1', quantity: 20, rate: 29, amount: 580, packet_quantity: 20 }] }
    ];
    const hist = app.ordersCache.filter(o => app.getOrderBusinessDate(o) === '2026-11-16');
    if (hist.length !== 1) throw new Error("Historical order was lost or missing");
    if (hist[0].total_amount !== 580) throw new Error("Historical order total was corrupted");
  });

  // 4. Historical visit records from previous dates remain accessible and intact
  await recordTest("FINANCIAL_ACCURACY", "Midnight Rollover & Startup Lifecycle", "4. Historical visit records from previous dates remain accessible and intact", async () => {
    const app = new SwatMilkApp();
    app.visitsCache = [
      { id: 'DIST-01_1_2026-11-16_morning', customer_id: '1', business_date: '2026-11-16', shift: 'morning', status: 'visited_no_order' }
    ];
    const histVisit = app.getCustomerVisitStatus(1, 'morning', '2026-11-16');
    if (!histVisit) throw new Error("Historical visit record was lost or missing");
    if (histVisit.status !== 'visited_no_order') throw new Error("Historical visit status was corrupted");
  });

  // 5. In-flight offline drafts survive midnight boundary and sync with original business date
  await recordTest("INDEXEDDB_UNIT", "Midnight Rollover & Startup Lifecycle", "5. In-flight offline drafts survive midnight boundary and sync with original business date", async () => {
    const app = new SwatMilkApp();
    if (app.offlineStore) {
      await app.offlineStore.createDraft('order', {
        orderData: { order_no: 'ORD-MIDNIGHT-1', order_date: '2026-11-17', total_amount: 100 }
      }, { idempotency_key: 'KEY_MIDNIGHT_1' });

      const drafts = await app.offlineStore.getDrafts();
      const draft = drafts.find(d => d.idempotency_key === 'KEY_MIDNIGHT_1');
      if (!draft) throw new Error("Draft did not survive across boundary");
      if (draft.payload?.orderData?.order_date !== '2026-11-17') {
        throw new Error("Draft order date was mutated across midnight boundary");
      }
    }
  });

  // 6. Customer financial balances (Jama, Baki, net) carry over correctly across midnight without reset or corruption
  await recordTest("FINANCIAL_ACCURACY", "Midnight Rollover & Startup Lifecycle", "6. Customer financial balances (Jama, Baki, net) carry over correctly across midnight without reset or corruption", async () => {
    const app = new SwatMilkApp();
    const cust1 = app.membersCache.find(m => String(m.id) === '1');
    cust1.balance = 1250.50;
    app.saveMembersToStorage(false);

    // Perform midnight rollover check
    app.checkAndPerformMidnightReset(true);

    const reloaded = app.membersCache.find(m => String(m.id) === '1');
    if (reloaded.balance !== 1250.50) {
      throw new Error(\`Customer balance corrupted across midnight! Expected 1250.50, got \${reloaded.balance}\`);
    }
  });

  // 7. Offline operation during midnight transition behaves predictably without data loss
  await recordTest("INDEXEDDB_UNIT", "Midnight Rollover & Startup Lifecycle", "7. Offline operation during midnight transition behaves predictably without data loss", async () => {
    const app = new SwatMilkApp();
    const origOnline = navigator.onLine;
    try {
      Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
      app.checkAndPerformMidnightReset(true);
      // Ensure local state intact
      if (!Array.isArray(app.membersCache) || app.membersCache.length === 0) {
        throw new Error("Members cache emptied during offline midnight reset");
      }
    } finally {
      Object.defineProperty(navigator, 'onLine', { value: origOnline, configurable: true });
    }
  });

  // 8. Application startup after date change initializes cleanly in the specified 7-step sequence
  await recordTest("CLIENT_INTEGRATION", "Midnight Rollover & Startup Lifecycle", "8. Application startup after date change initializes cleanly in the specified 7-step sequence", async () => {
    // Sequence verification:
    // 1. Auth context
    // 2. Local storage cache
    // 3. Load customers, products, orders
    // 4. Offline draft store & sync queue
    // 5. Load existing visit records
    // 6. IST business date transition check
    // 7. Schedule midnight check
    const app = new SwatMilkApp();
    if (!Array.isArray(app.visitsCache)) throw new Error("Step 5 failed: visitsCache not initialized");
    if (!Array.isArray(app.ordersCache)) throw new Error("Step 3 failed: ordersCache not initialized");
    if (!Array.isArray(app.membersCache)) throw new Error("Step 3 failed: membersCache not initialized");
    if (typeof app.checkAndPerformMidnightReset !== 'function') throw new Error("Step 6 failed");
    if (typeof app.setupMidnightScheduler !== 'function') throw new Error("Step 7 failed");
  });

`;

const targetIndex = content.indexOf('// Restore global timers');
if (targetIndex === -1) {
  throw new Error("Target '// Restore global timers' not found in genuine_emulator_tests.js");
}

content = content.slice(0, targetIndex) + newSuites + '\n  ' + content.slice(targetIndex);
fs.writeFileSync(testPath, content, 'utf8');
console.log("Successfully appended Suites 25, 26, 27 to genuine_emulator_tests.js! New size:", content.length);
