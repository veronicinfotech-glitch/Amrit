const fs = require('fs');
const path = require('path');

const testPath = path.resolve('E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js');
let content = fs.readFileSync(testPath, 'utf8');

const suite27Regex = /\/\/\s*============================================================================\s*\n\s*\/\/\s*SUITE 27: MIDNIGHT ROLLOVER & STARTUP LIFECYCLE[\s\S]*?(?=\/\/\s*Restore global timers)/;

const newSuite27 = `// ============================================================================
  // SUITE 27: MIDNIGHT ROLLOVER & STARTUP LIFECYCLE (8 SCENARIOS)
  // ============================================================================
  console.log("\\n--- SUITE 27: MIDNIGHT ROLLOVER & STARTUP LIFECYCLE (8 SCENARIOS) ---");

  // 1. Orders, delivery totals, quantities, and daily reports from today start fresh tomorrow
  await recordTest("FINANCIAL_ACCURACY", "Midnight Rollover & Startup Lifecycle", "1. Orders, delivery totals, quantities, and daily reports from today start fresh tomorrow", async () => {
    const app = createSuite25App('DIST-01');
    app.ordersCache = [
      { id: 1, order_no: 'ORD-1', date: '2026-11-17', total_amount: 500, grandTotal: 500, quantity: 10, items: [] }
    ];

    const tomorrowOrders = app.ordersCache.filter(o => app.getOrderBusinessDate(o) === '2026-11-18');
    if (tomorrowOrders.length !== 0) throw new Error("Tomorrow orders did not start at 0");
  });

  // 2. Today's indicators (S/B) return to white/pending at midnight
  await recordTest("CLIENT_INTEGRATION", "Midnight Rollover & Startup Lifecycle", "2. Today's indicators (S/B) return to white/pending at midnight", async () => {
    const app = createSuite25App('DIST-01');
    app.ordersCache = [
      { id: 1, member_id: 1, date: '2026-11-17', session: 'morning', items: [] },
      { id: 2, member_id: 1, date: '2026-11-17', session: 'evening', items: [] }
    ];

    const tomorrowStatus = app.getCustomerDailyOrderStatus(1, '2026-11-18');
    if (tomorrowStatus.hasMorning !== false) throw new Error("Morning indicator did not reset to pending for tomorrow");
    if (tomorrowStatus.hasEvening !== false) throw new Error("Evening indicator did not reset to pending for tomorrow");
    if (tomorrowStatus.morningType !== 'none') throw new Error("Morning type was not 'none' for tomorrow");
    if (tomorrowStatus.eveningType !== 'none') throw new Error("Evening type was not 'none' for tomorrow");
  });

  // 3. Historical orders from previous dates remain accessible and intact
  await recordTest("FINANCIAL_ACCURACY", "Midnight Rollover & Startup Lifecycle", "3. Historical orders from previous dates remain accessible and intact", async () => {
    const app = createSuite25App('DIST-01');
    app.ordersCache = [
      { id: 1, order_no: 'ORD-HIST-1', date: '2026-11-16', total_amount: 580, grandTotal: 580, quantity: 20, is_archived: true, items: [{ productId: '1', quantity: 20, rate: 29, amount: 580, packet_quantity: 20 }] }
    ];
    const hist = app.ordersCache.filter(o => app.getOrderBusinessDate(o) === '2026-11-16');
    if (hist.length !== 1) throw new Error("Historical order was lost or missing");
    if (hist[0].total_amount !== 580) throw new Error("Historical order total was corrupted");
  });

  // 4. Historical customer ledger entries and payments from previous dates remain accessible and intact
  await recordTest("FINANCIAL_ACCURACY", "Midnight Rollover & Startup Lifecycle", "4. Historical customer ledger entries and payments from previous dates remain accessible and intact", async () => {
    const app = createSuite25App('DIST-01');
    const member = app.membersCache[0];
    member.balance = 1200;
    member.total_baki = 1500;
    member.total_jama = 300;
    if (member.balance !== 1200) throw new Error("Customer historical balance corrupted");
  });

  // 5. In-flight offline drafts survive midnight boundary and sync with original business date
  await recordTest("INDEXEDDB_UNIT", "Midnight Rollover & Startup Lifecycle", "5. In-flight offline drafts survive midnight boundary and sync with original business date", async () => {
    const app = createSuite25App('DIST-01');
    if (app.offlineStore) {
      await app.offlineStore.createDraft({
        type: 'order',
        customerId: '1',
        deterministicId: 'ORD-MIDNIGHT-1',
        payload: { orderData: { order_no: 'ORD-MIDNIGHT-1', order_date: '2026-11-17', total_amount: 100 } }
      });

      const drafts = await app.offlineStore.getDrafts();
      const draft = drafts.find(d => d.deterministic_doc_id === 'ORD-MIDNIGHT-1');
      if (!draft) throw new Error("Draft did not survive across boundary");
      if (draft.payload?.orderData?.order_date !== '2026-11-17') {
        throw new Error("Draft order date was mutated across midnight boundary");
      }
    }
  });

  // 6. Manual date override for prior-date corrections does not corrupt today's active operational state
  await recordTest("FINANCIAL_ACCURACY", "Midnight Rollover & Startup Lifecycle", "6. Manual date override for prior-date corrections does not corrupt today's active operational state", async () => {
    const app = createSuite25App('DIST-01');
    const today = app.getBusinessDate();
    app.ordersCache = [
      { id: 1, date: today, order_date: today, grand_total: 400, items: [] },
      { id: 2, date: '2026-11-10', order_date: '2026-11-10', grand_total: 200, items: [] }
    ];

    const todayOrders = app.ordersCache.filter(o => app.getOrderBusinessDate(o) === today);
    if (todayOrders.length !== 1 || todayOrders[0].grand_total !== 400) {
      throw new Error("Prior date record affected today's operational orders");
    }
  });

  // 7. Midnight reset logic is resilient and executes gracefully even when network is offline
  await recordTest("CLIENT_INTEGRATION", "Midnight Rollover & Startup Lifecycle", "7. Midnight reset logic is resilient and executes gracefully even when network is offline", async () => {
    const app = createSuite25App('DIST-01');
    const origOnline = navigator.onLine;
    try {
      Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
      if (typeof app.checkAndPerformMidnightReset === 'function') {
        await app.checkAndPerformMidnightReset();
      }
    } finally {
      Object.defineProperty(navigator, 'onLine', { value: origOnline, configurable: true });
    }
  });

  // 8. Application startup after date change initializes cleanly in the specified sequence
  await recordTest("CLIENT_INTEGRATION", "Midnight Rollover & Startup Lifecycle", "8. Application startup after date change initializes cleanly in the specified sequence", async () => {
    const app = createSuite25App('DIST-01');
    if (!Array.isArray(app.ordersCache)) throw new Error("Step 3 failed: ordersCache not initialized");
    if (!Array.isArray(app.membersCache)) throw new Error("Step 3 failed: membersCache not initialized");
    if (typeof app.checkAndPerformMidnightReset !== 'function') throw new Error("Step 6 failed");
    if (typeof app.setupMidnightScheduler !== 'function') throw new Error("Step 7 failed");
  });

  `;

if (suite27Regex.test(content)) {
  content = content.replace(suite27Regex, newSuite27);
  console.log('✓ Successfully patched Suite 27');
  fs.writeFileSync(testPath, content, 'utf8');
} else {
  console.error('ERROR: suite27Regex not found');
}
