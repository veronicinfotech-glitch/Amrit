/**
 * test_tempo_sync_and_report_crate.js
 * Verification test suite for Tempo Sheet Product Synchronization & Report Crate Column.
 */

const fs = require('fs');
const path = require('path');

function runTests() {
  console.log("=== Testing Tempo Sheet Sync & Report Crate Column ===");

  // Set up Node globals before requiring app.js
  const storage = {};
  global.localStorage = {
    getItem: (k) => storage[k] !== undefined ? storage[k] : null,
    setItem: (k, v) => { storage[k] = String(v); },
    removeItem: (k) => { delete storage[k]; }
  };

  global.window = {
    localStorage: global.localStorage,
    scrollTo: () => {},
    addEventListener: () => {},
    location: { reload: () => {} },
    locationBar: {}
  };
  global.scrollTo = () => {};

  global.document = {
    getElementById: (id) => ({ innerHTML: '', value: '', appendChild: () => {}, style: {}, classList: { add: () => {}, remove: () => {} } }),
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => ({ style: {}, appendChild: () => {}, querySelector: () => null, innerHTML: '' }),
    addEventListener: () => {}
  };

  const { SwatMilkApp } = require(path.resolve(__dirname, '..', 'frontend', 'public', 'app.js'));
  if (!SwatMilkApp) {
    throw new Error("SwatMilkApp class not found in app.js");
  }

  const app = new SwatMilkApp();
  app.showToast = () => {};
  app.distributorId = 'DIST-01';
  app.user = { role: 'distributor', status: 'active', distributor_id: 'DIST-01', name: 'Distributor DIST-01' };

  let passed = 0;
  let total = 0;

  function assert(cond, msg) {
    total++;
    if (!cond) {
      console.error(`❌ Test #${total} FAILED: ${msg}`);
      throw new Error(msg);
    }
    passed++;
    console.log(`✅ Test #${total} PASSED: ${msg}`);
  }

  // 1. Authoritative catalogue check
  assert(Array.isArray(app.products) && app.products.length >= 30, `Authoritative catalogue has ${app.products ? app.products.length : 0} products (expected >= 30)`);

  // 2. Dynamic Tempo Sheet applicable products
  const sheetData = app.generateCollectionSheetData('2026-11-20', 'all');
  assert(Array.isArray(sheetData.products) && sheetData.products.length >= 30, `Tempo sheet dynamically collected ${sheetData.products.length} applicable products`);

  // 3. Deactivated product filtering
  const origActive = app.products[5].is_active;
  app.products[5].is_active = false; // deactivate product 6 (Gold 6L)
  const sheetDataDeact = app.generateCollectionSheetData('2026-11-20', 'all');
  assert(!sheetDataDeact.products.some(p => p.id === app.products[5].id), "Deactivated product not present when no orders exist for it");

  // 4. Historical ordering preserves deactivated product
  app.ordersCache = [
    {
      id: 501,
      member_name: 'Customer 1',
      date: '2026-11-20',
      session: 'morning',
      amount: 1000,
      items: [
        { productId: app.products[5].id, quantity: 4, orderMultiplier: 2, baseQuantity: 2 },
        { productId: 1, quantity: 24, orderMultiplier: 1, baseQuantity: 24 }
      ]
    }
  ];
  const sheetDataHist = app.generateCollectionSheetData('2026-11-20', 'all');
  assert(sheetDataHist.products.some(p => p.id === app.products[5].id), "Deactivated product is preserved on sheet when historical order exists for it on that date");
  assert(sheetDataHist.rows.length === 1, "Customer row generated for Customer 1");
  assert(sheetDataHist.rows[0].prodCrates[app.products[5].id] === 2, `Customer 1 ordered 2 crates of deactivated product (got ${sheetDataHist.rows[0].prodCrates[app.products[5].id]})`);
  assert(sheetDataHist.rows[0].prodCrates[1] === 1, `Customer 1 ordered 1 crate of product 1 (got ${sheetDataHist.rows[0].prodCrates[1]})`);
  assert(sheetDataHist.rows[0].cr === 3, `Customer 1 total crates is 3 (got ${sheetDataHist.rows[0].cr})`);
  assert(sheetDataHist.totalCrates === 3, `Sheet total crates is 3 (got ${sheetDataHist.totalCrates})`);

  // Restore product active state
  app.products[5].is_active = origActive;

  // 5. HTML generation with dynamic columns
  const html = app.generateCollectionSheetHtml('2026-11-20', 'all', sheetDataHist);
  assert(html.includes('width: 26%'), "Customer column header has width: 26%");
  assert(!html.includes('>Collection<'), "Collection column is not in HTML");
  assert(html.includes('Customer 1'), "Customer 1 name is in HTML");
  assert(html.includes('Total Bags'), "Summary row Total Bags is present");
  assert(html.includes('Total Caret'), "Summary row Total Caret is present");
  assert(html.includes('TOTAL'), "Summary row TOTAL is present");

  // 6. Backward-compatibility with legacy mockData
  const mockLegacyData = {
    rows: [
      { name: 'Customer Legacy', col: 500, s: 'સ', t5: 24, m5: 2, m1: 0, g5: 0, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 3.0 }
    ],
    totals: { t5: 24, m5: 2, m1: 0, g5: 0, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0 },
    grandTotalAmt: 500,
    totalCrates: 3.0,
    isCleared: false
  };
  const legacyHtml = app.generateCollectionSheetHtml('2026-11-20', 'all', mockLegacyData);
  assert(legacyHtml.includes('Customer Legacy'), "Legacy mock row renders Customer Legacy");
  assert(legacyHtml.includes('width: 26%'), "Legacy mock HTML maintains width: 26%");

  // 7. saveTempoDeliverySheet snapshot
  app.saveTempoDeliverySheet('2026-11-20');
  const savedKey = `amrit_saved_tempo_DIST-01_2026-11-20`;
  const savedRaw = global.localStorage.getItem(savedKey);
  assert(savedRaw !== null, `Snapshot saved to localStorage key ${savedKey}`);
  const parsedSnapshot = JSON.parse(savedRaw);
  assert(parsedSnapshot.totalCrates === 3, `Saved snapshot has totalCrates: 3`);
  assert(parsedSnapshot.rows.length === 1, `Saved snapshot has 1 row`);

  // 8. Crate Column in getOrderCrates helper
  const testOrder1 = { items: [{ productId: 1, quantity: 48, orderMultiplier: 2, baseQuantity: 24 }] };
  assert(app.getOrderCrates(testOrder1) === 2, `getOrderCrates returns 2 for orderMultiplier=2`);

  const testOrder2 = { items: [{ productId: 1, quantity: 24, baseQuantity: 24 }] };
  assert(app.getOrderCrates(testOrder2) === 1, `getOrderCrates returns 1 for quantity=24 / baseQuantity=24`);

  const testOrder3 = { product_id: 1, quantity: 48 };
  assert(app.getOrderCrates(testOrder3) === 2, `getOrderCrates returns 2 for flat order product_id 1 with 48 pkts`);

  // 9. Crate Column in renderReports
  app.reportsFilter = { startDate: '2026-11-20', endDate: '2026-11-20', shift: 'all' };
  app.ordersCache = [
    {
      id: 601,
      member_name: 'Bhavesh Bhai',
      date: '2026-11-20',
      session: 'morning',
      amount: 651.96,
      product_name: 'Amrit Gold',
      items: [
        { productId: 1, nameGu: 'અમૃત ગોલ્ડ', nameEn: 'Amrit Gold', quantity: 24, orderMultiplier: 1, baseQuantity: 24, purchase_price_at_sale: 26.640, selling_price_at_sale: 27.165, purchase_total: 639.36, selling_total: 651.96, gross_profit: 12.60 }
      ]
    }
  ];
  const reportContainer = { innerHTML: '' };
  app.renderReports(reportContainer);
  assert(reportContainer.innerHTML.includes('<th class="py-2 px-2 text-center whitespace-nowrap">Crate</th>'), "renderReports contains 'Crate' column header");
  assert(reportContainer.innerHTML.includes('text-amber-700') && reportContainer.innerHTML.includes('1'), "renderReports contains crate value in row");

  // 10. openAllOrdersReportModal contains Crate column
  let modalOpenedHtml = '';
  app.openModal = (mHtml) => { modalOpenedHtml = mHtml; };
  app.openAllOrdersReportModal('2026-11-20', 'all');
  assert(modalOpenedHtml.includes('<th style="padding: 4px 5px; width: 45px; border-right: 1px solid #000000; text-align: right;">Crate</th>'), "openAllOrdersReportModal contains 'Crate' column header");
  assert(modalOpenedHtml.includes('color: #854d0e;">') && modalOpenedHtml.includes('1'), "openAllOrdersReportModal contains crate quantity cell");

  console.log(`\n🎉 ALL ${passed}/${total} VERIFICATION TESTS PASSED SUCCESSFULLY!`);
  process.exit(0);
}

runTests();
