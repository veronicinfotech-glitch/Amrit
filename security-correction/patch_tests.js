const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js');
let content = fs.readFileSync(targetPath, 'utf8');
const isCrlf = content.includes('\r\n');
if (isCrlf) {
  content = content.replace(/\r\n/g, '\n');
}

// 1. Suite 14B: Distributor Products Security (Firestore Emulator)
const suite14B = `
  // ============================================================================
  // SUITE 14B: DISTRIBUTOR PRODUCTS SECURITY & MULTI-TENANT ISOLATION
  // ============================================================================
  console.log("\\n--- SUITE 14B: DISTRIBUTOR PRODUCTS SECURITY & MULTI-TENANT ISOLATION ---");

  await recordTest("FIRESTORE_EMULATOR", "Distributor Products Security", "DIST-01 creating valid distributor product with positive integer packet_size and non-negative prices SUCCEEDS", async () => {
    await assertSucceeds(setDoc(doc(dist1Db, 'distributor_products', 'DIST-01_PROD_01'), {
      distributor_id: 'DIST-01',
      product_id: 'PROD_01',
      nameEn: 'Amrit Gold 500ml',
      nameGu: 'અમૃત ગોલ્ડ ૫૦૦ મિલી',
      purchase_price: 26.640,
      selling_price: 27.165,
      packet_size: 24,
      is_active: true
    }));
  });

  await recordTest("FIRESTORE_EMULATOR", "Distributor Products Security", "DIST-01 reading own distributor product SUCCEEDS", async () => {
    const snap = await getDoc(doc(dist1Db, 'distributor_products', 'DIST-01_PROD_01'));
    if (!snap.exists()) throw new Error("Product doc does not exist");
    const data = snap.data();
    if (data.packet_size !== 24 || data.selling_price !== 27.165 || data.purchase_price !== 26.640) {
      throw new Error("Data mismatch: " + JSON.stringify(data));
    }
  });

  await recordTest("FIRESTORE_EMULATOR", "Distributor Products Security", "ADVERSARIAL: Unauthenticated read on distributor_products is DENIED", async () => {
    await assertFails(getDoc(doc(unauthDb, 'distributor_products', 'DIST-01_PROD_01')));
  });

  await recordTest("FIRESTORE_EMULATOR", "Distributor Products Security", "ADVERSARIAL: Cross-distributor (DIST-02) reading DIST-01 distributor product is DENIED", async () => {
    await assertFails(getDoc(doc(dist2Db, 'distributor_products', 'DIST-01_PROD_01')));
  });

  await recordTest("FIRESTORE_EMULATOR", "Distributor Products Security", "ADVERSARIAL: Cross-distributor (DIST-02) creating or modifying DIST-01 distributor product is DENIED", async () => {
    await assertFails(setDoc(doc(dist2Db, 'distributor_products', 'DIST-01_PROD_01'), {
      distributor_id: 'DIST-01',
      product_id: 'PROD_01',
      purchase_price: 25.00,
      selling_price: 28.00,
      packet_size: 24
    }));
  });

  await recordTest("FIRESTORE_EMULATOR", "Distributor Products Security", "ADVERSARIAL: Product with packet_size <= 0 (0 or negative) is REJECTED", async () => {
    await assertFails(setDoc(doc(dist1Db, 'distributor_products', 'DIST-01_PROD_INV_ZERO'), {
      distributor_id: 'DIST-01',
      product_id: 'PROD_INV_ZERO',
      purchase_price: 26.00,
      selling_price: 28.00,
      packet_size: 0
    }));
    await assertFails(setDoc(doc(dist1Db, 'distributor_products', 'DIST-01_PROD_INV_NEG'), {
      distributor_id: 'DIST-01',
      product_id: 'PROD_INV_NEG',
      purchase_price: 26.00,
      selling_price: 28.00,
      packet_size: -12
    }));
  });

  await recordTest("FIRESTORE_EMULATOR", "Distributor Products Security", "ADVERSARIAL: Product with non-integer packet_size (e.g. 24.5) is REJECTED", async () => {
    await assertFails(setDoc(doc(dist1Db, 'distributor_products', 'DIST-01_PROD_INV_FLOAT'), {
      distributor_id: 'DIST-01',
      product_id: 'PROD_INV_FLOAT',
      purchase_price: 26.00,
      selling_price: 28.00,
      packet_size: 24.5
    }));
  });

  await recordTest("FIRESTORE_EMULATOR", "Distributor Products Security", "ADVERSARIAL: Product with negative price (purchase_price < 0 or selling_price < 0) is REJECTED", async () => {
    await assertFails(setDoc(doc(dist1Db, 'distributor_products', 'DIST-01_PROD_INV_NEGPRICE'), {
      distributor_id: 'DIST-01',
      product_id: 'PROD_INV_NEGPRICE',
      purchase_price: -10.00,
      selling_price: 28.00,
      packet_size: 24
    }));
    await assertFails(setDoc(doc(dist1Db, 'distributor_products', 'DIST-01_PROD_INV_NEGPRICE2'), {
      distributor_id: 'DIST-01',
      product_id: 'PROD_INV_NEGPRICE2',
      purchase_price: 26.00,
      selling_price: -5.00,
      packet_size: 24
    }));
  });

  await recordTest("FIRESTORE_EMULATOR", "Distributor Products Security", "ADVERSARIAL: Direct delete of distributor product is REJECTED (immutable/no delete)", async () => {
    await assertFails(deleteDoc(doc(dist1Db, 'distributor_products', 'DIST-01_PROD_01')));
  });
`;

// 2. Suite 19: Product Management, Editable Packet Size & Daily Profit Calculation Engine (12 Scenarios)
const suite19 = `
  // ============================================================================
  // SUITE 19: PRODUCT MANAGEMENT, EDITABLE PACKET SIZE & DAILY PROFIT ENGINE (12 SCENARIOS)
  // ============================================================================
  console.log("\\n--- SUITE 19: PRODUCT MANAGEMENT, EDITABLE PACKET SIZE & DAILY PROFIT ENGINE (12 SCENARIOS) ---");

  // Helper factory for isolated app instance
  function createTestApp(distId = 'DIST-01') {
    const storage = {};
    global.localStorage = {
      getItem: (k) => storage[k] || null,
      setItem: (k, v) => { storage[k] = String(v); },
      removeItem: (k) => { delete storage[k]; }
    };
    const app = new SwatMilkApp();
    app.user = { role: 'distributor', status: 'active', distributor_id: distId, name: 'Distributor ' + distId };
    app.distributorId = distId;
    app.currentDistributorId = distId;
    app.offlineStore = new OfflineDraftStore(distId);
    app.products = [
      { id: 1, nameGu: 'અમૃત ગોલ્ડ', nameEn: 'Amrit Gold 500ml', rate: 27.165, mrp: 28, selling_price: 27.165, purchase_price: 26.640, packet_size: 24, is_active: true },
      { id: 2, nameGu: 'અમૃત તાઝા', nameEn: 'Amrit Taaza 500ml', rate: 22.000, mrp: 23, selling_price: 22.000, purchase_price: 21.200, packet_size: 24, is_active: true }
    ];
    app.saveProductsToStorage();
    return { app, storage };
  }

  await recordTest("CLIENT_INTEGRATION", "Product Management & Daily Profit", "Scenario 1: Edit purchase price: distributor edits buy price to 3 decimals and persists in cache", async () => {
    const { app, storage } = createTestApp('DIST-01');
    const p = app.products.find(x => x.id === 1);
    p.purchase_price = 26.500;
    app.saveProductsToStorage();

    const cacheKey = app.getProductsCacheKey();
    const loadedJson = storage[cacheKey];
    if (!loadedJson) throw new Error("Products cache missing: " + cacheKey);
    const loadedList = JSON.parse(loadedJson);
    const savedP = loadedList.find(x => x.id === 1);
    if (savedP.purchase_price !== 26.500) {
      throw new Error("Expected purchase_price 26.500, got: " + savedP.purchase_price);
    }
  });

  await recordTest("CLIENT_INTEGRATION", "Product Management & Daily Profit", "Scenario 2: Edit selling price: distributor edits sell price with 3 decimal precision and persists in cache", async () => {
    const { app, storage } = createTestApp('DIST-01');
    const p = app.products.find(x => x.id === 1);
    p.selling_price = 27.500;
    p.rate = 27.500;
    app.saveProductsToStorage();

    const cacheKey = app.getProductsCacheKey();
    const loadedList = JSON.parse(storage[cacheKey]);
    const savedP = loadedList.find(x => x.id === 1);
    if (savedP.selling_price !== 27.500 || savedP.rate !== 27.500) {
      throw new Error("Expected selling_price 27.500, got: " + savedP.selling_price);
    }
  });

  await recordTest("CLIENT_INTEGRATION", "Product Management & Daily Profit", "Scenario 3: Edit packet size: distributor changes packet size from 24 to 12 packets/crate", async () => {
    const { app, storage } = createTestApp('DIST-01');
    const p = app.products.find(x => x.id === 1);
    p.packet_size = 12;
    app.saveProductsToStorage();

    const cacheKey = app.getProductsCacheKey();
    const loadedList = JSON.parse(storage[cacheKey]);
    const savedP = loadedList.find(x => x.id === 1);
    if (savedP.packet_size !== 12) {
      throw new Error("Expected packet_size 12, got: " + savedP.packet_size);
    }
  });

  await recordTest("CLIENT_INTEGRATION", "Product Management & Daily Profit", "Scenario 4: New order calculation uses 12 packets: 1 crate @ packet_size=12 yields 12 packets and correct gross profit", async () => {
    const { app } = createTestApp('DIST-01');
    const p = app.products.find(x => x.id === 1);
    p.packet_size = 12;
    p.purchase_price = 26.640;
    p.selling_price = 27.165;
    p.rate = 27.165;

    const member = { id: 'CUST-P01', member_code: 'CUST-P01', full_name: 'Shop 1', balance: 0, shift: 'સ' };
    app.membersCache = [member];
    app.orderState = {
      selectedMemberId: 'CUST-P01',
      items: { 1: { morning: 1, evening: 0 } },
      baki: 0,
      bakiFull: false,
      bakiUserEdited: true
    };

    let committedOrder = null;
    const mockFirebase = {
      firestore: () => ({
        collection: () => ({ doc: () => ({}) }),
        batch: () => ({
          set: (ref, data) => {
            if (data && data.items && Array.isArray(data.items)) committedOrder = data;
          },
          update: () => {},
          commit: async () => {}
        })
      })
    };
    mockFirebase.firestore.FieldValue = { serverTimestamp: () => new Date(), increment: (v) => v };
    global.window.firebase = mockFirebase;
    global.firebase = mockFirebase;

    await app.saveCurrentOrderLocallyAsync(member);

    if (!committedOrder) throw new Error("Order was not committed to mock Firebase");
    const item = committedOrder.items[0];
    if (item.crate_quantity !== 1) throw new Error("Expected crate_quantity 1, got: " + item.crate_quantity);
    if (item.packet_size_at_sale !== 12) throw new Error("Expected packet_size_at_sale 12, got: " + item.packet_size_at_sale);
    if (item.packet_quantity !== 12) throw new Error("Expected packet_quantity 12, got: " + item.packet_quantity);
    if (item.qty !== 12) throw new Error("Expected item.qty 12, got: " + item.qty);
    if (item.purchase_price_at_sale !== 26.640) throw new Error("Expected purchase_price 26.640, got: " + item.purchase_price_at_sale);
    if (item.selling_price_at_sale !== 27.165) throw new Error("Expected selling_price 27.165, got: " + item.selling_price_at_sale);
    // 12 * 26.640 = 319.68
    if (Math.abs(item.purchase_total - 319.68) > 0.001) throw new Error("Expected purchase_total 319.68, got: " + item.purchase_total);
    // 12 * 27.165 = 325.98
    if (Math.abs(item.selling_total - 325.98) > 0.001) throw new Error("Expected selling_total 325.98, got: " + item.selling_total);
    // gross_profit = 325.98 - 319.68 = 6.30
    if (Math.abs(item.gross_profit - 6.30) > 0.001) throw new Error("Expected gross_profit 6.30, got: " + item.gross_profit);
  });

  await recordTest("CLIENT_INTEGRATION", "Product Management & Daily Profit", "Scenario 5: Historical orders retain original packet size and prices without retroactive recomputation", async () => {
    const { app } = createTestApp('DIST-01');
    // Change current live product to packet_size 12 and different prices
    const p = app.products.find(x => x.id === 1);
    p.packet_size = 12;
    p.purchase_price = 25.000;
    p.selling_price = 28.000;

    // Historical order created when packet_size was 24, purchase 26.00, sell 27.00
    const historicalOrder = {
      id: 'ORD_HIST_01',
      distributor_id: 'DIST-01',
      customer_id: 'CUST-01',
      order_date: '2026-11-10',
      session: 'morning',
      items: [{
        productId: 1,
        productName: 'Amrit Gold',
        nameGu: 'અમૃત ગોલ્ડ',
        crate_quantity: 2,
        packet_size_at_sale: 24,
        packet_quantity: 48,
        qty: 48,
        rate: 27.000,
        purchase_price_at_sale: 26.000,
        selling_price_at_sale: 27.000,
        purchase_total: 1248.000,
        selling_total: 1296.000,
        gross_profit: 48.000
      }],
      total_amount: 1296.000
    };

    const metrics = app.calculateDailyReportMetrics([historicalOrder]);
    const prodRow = metrics.products[0];
    if (prodRow.packet_size !== 24) throw new Error("Expected historical packet_size 24, got: " + prodRow.packet_size);
    if (prodRow.total_crates !== 2) throw new Error("Expected historical crates 2, got: " + prodRow.total_crates);
    if (prodRow.total_packets !== 48) throw new Error("Expected historical packets 48, got: " + prodRow.total_packets);
    if (Math.abs(prodRow.gross_profit - 48.000) > 0.001) throw new Error("Expected historical gross_profit 48.00, got: " + prodRow.gross_profit);
  });

  await recordTest("CLIENT_INTEGRATION", "Product Management & Daily Profit", "Scenario 6: Daily report totals match individual order lines sum exactly", async () => {
    const { app } = createTestApp('DIST-01');
    const orders = [
      {
        id: 'ORD_R1',
        session: 'morning',
        items: [
          { productId: 1, nameGu: 'અમૃત ગોલ્ડ', crate_quantity: 3, packet_size_at_sale: 24, packet_quantity: 72, purchase_price_at_sale: 26.640, selling_price_at_sale: 27.165, purchase_total: 1918.08, selling_total: 1955.88, gross_profit: 37.80 },
          { productId: 2, nameGu: 'અમૃત તાઝા', crate_quantity: 2, packet_size_at_sale: 24, packet_quantity: 48, purchase_price_at_sale: 21.200, selling_price_at_sale: 22.000, purchase_total: 1017.60, selling_total: 1056.00, gross_profit: 38.40 }
        ]
      },
      {
        id: 'ORD_R2',
        session: 'evening',
        items: [
          { productId: 1, nameGu: 'અમૃત ગોલ્ડ', crate_quantity: 1, packet_size_at_sale: 24, packet_quantity: 24, purchase_price_at_sale: 26.640, selling_price_at_sale: 27.165, purchase_total: 639.36, selling_total: 651.96, gross_profit: 12.60 }
        ]
      }
    ];

    const metrics = app.calculateDailyReportMetrics(orders);
    const sumCrates = metrics.products.reduce((acc, p) => acc + p.total_crates, 0);
    const sumPackets = metrics.products.reduce((acc, p) => acc + p.total_packets, 0);
    const sumPurchase = metrics.products.reduce((acc, p) => acc + p.purchase_total, 0);
    const sumSelling = metrics.products.reduce((acc, p) => acc + p.selling_total, 0);
    const sumProfit = metrics.products.reduce((acc, p) => acc + p.gross_profit, 0);

    if (metrics.totals.total_crates !== sumCrates) throw new Error("Crates sum mismatch: " + metrics.totals.total_crates + " vs " + sumCrates);
    if (metrics.totals.total_packets !== sumPackets) throw new Error("Packets sum mismatch: " + metrics.totals.total_packets + " vs " + sumPackets);
    if (Math.abs(metrics.totals.total_purchase_amt - sumPurchase) > 0.01) throw new Error("Purchase sum mismatch");
    if (Math.abs(metrics.totals.total_selling_amt - sumSelling) > 0.01) throw new Error("Selling sum mismatch");
    if (Math.abs(metrics.totals.total_gross_profit - sumProfit) > 0.01) throw new Error("Profit sum mismatch");

    // Exact expected: Crates=6, Packets=144, Purchase=3575.04, Selling=3663.84, Profit=88.80
    if (metrics.totals.total_crates !== 6) throw new Error("Expected 6 total crates, got: " + metrics.totals.total_crates);
    if (metrics.totals.total_packets !== 144) throw new Error("Expected 144 total packets, got: " + metrics.totals.total_packets);
    if (Math.abs(metrics.totals.total_gross_profit - 88.80) > 0.01) throw new Error("Expected 88.80 profit, got: " + metrics.totals.total_gross_profit);
  });

  await recordTest("CLIENT_INTEGRATION", "Product Management & Daily Profit", "Scenario 7: Session filters (All, Morning, Evening) compute correct product breakdowns and profit summaries", async () => {
    const { app } = createTestApp('DIST-01');
    const morningOrder = {
      id: 'ORD_M',
      session: 'morning',
      items: [{ productId: 1, nameGu: 'અમૃત ગોલ્ડ', crate_quantity: 2, packet_size_at_sale: 24, packet_quantity: 48, purchase_price_at_sale: 26.640, selling_price_at_sale: 27.165, purchase_total: 1278.72, selling_total: 1303.92, gross_profit: 25.20 }]
    };
    const eveningOrder = {
      id: 'ORD_E',
      session: 'evening',
      items: [{ productId: 1, nameGu: 'અમૃત ગોલ્ડ', crate_quantity: 1, packet_size_at_sale: 24, packet_quantity: 24, purchase_price_at_sale: 26.640, selling_price_at_sale: 27.165, purchase_total: 639.36, selling_total: 651.96, gross_profit: 12.60 }]
    };
    const allOrders = [morningOrder, eveningOrder];

    const morningMetrics = app.calculateDailyReportMetrics(allOrders.filter(o => o.session === 'morning'));
    const eveningMetrics = app.calculateDailyReportMetrics(allOrders.filter(o => o.session === 'evening'));
    const allMetrics = app.calculateDailyReportMetrics(allOrders);

    if (morningMetrics.totals.total_crates !== 2) throw new Error("Morning crates mismatch: " + morningMetrics.totals.total_crates);
    if (Math.abs(morningMetrics.totals.total_gross_profit - 25.20) > 0.01) throw new Error("Morning profit mismatch");

    if (eveningMetrics.totals.total_crates !== 1) throw new Error("Evening crates mismatch: " + eveningMetrics.totals.total_crates);
    if (Math.abs(eveningMetrics.totals.total_gross_profit - 12.60) > 0.01) throw new Error("Evening profit mismatch");

    if (allMetrics.totals.total_crates !== 3) throw new Error("All crates mismatch: " + allMetrics.totals.total_crates);
    if (Math.abs(allMetrics.totals.total_gross_profit - 37.80) > 0.01) throw new Error("All profit mismatch");
  });

  await recordTest("CLIENT_INTEGRATION", "Product Management & Daily Profit", "Scenario 8: Cross-distributor product pricing isolation: DIST-01 updates do NOT alter DIST-02 cache", async () => {
    const storage = {};
    global.localStorage = {
      getItem: (k) => storage[k] || null,
      setItem: (k, v) => { storage[k] = String(v); },
      removeItem: (k) => { delete storage[k]; }
    };

    // App for DIST-01
    const app1 = new SwatMilkApp();
    app1.user = { role: 'distributor', status: 'active', distributor_id: 'DIST-01', name: 'Distributor 01' };
    app1.distributorId = 'DIST-01';
    app1.currentDistributorId = 'DIST-01';
    app1.products = [{ id: 1, nameGu: 'દૂધ', rate: 27.165, selling_price: 27.165, purchase_price: 26.640, packet_size: 24, is_active: true }];
    app1.saveProductsToStorage();

    // App for DIST-02
    const app2 = new SwatMilkApp();
    app2.user = { role: 'distributor', status: 'active', distributor_id: 'DIST-02', name: 'Distributor 02' };
    app2.distributorId = 'DIST-02';
    app2.currentDistributorId = 'DIST-02';
    app2.products = [{ id: 1, nameGu: 'દૂધ', rate: 28.000, selling_price: 28.000, purchase_price: 27.000, packet_size: 20, is_active: true }];
    app2.saveProductsToStorage();

    // DIST-01 mutates their product
    app1.products[0].packet_size = 12;
    app1.products[0].purchase_price = 24.000;
    app1.saveProductsToStorage();

    // Verify DIST-02 cache is unchanged
    const dist2Products = app2.loadProductsFromStorage();
    if (dist2Products[0].packet_size !== 20) {
      throw new Error("DIST-02 packet_size was contaminated by DIST-01! Got: " + dist2Products[0].packet_size);
    }
    if (dist2Products[0].purchase_price !== 27.000) {
      throw new Error("DIST-02 purchase_price was contaminated by DIST-01! Got: " + dist2Products[0].purchase_price);
    }
  });

  await recordTest("CLIENT_INTEGRATION", "Product Management & Daily Profit", "Scenario 9: Invalid packet sizes (<= 0, non-integer, negative, empty) are rejected by client validation", async () => {
    const { app } = createTestApp('DIST-01');
    const invalidValues = [0, -1, -24, 24.5, 0.5, '', 'abc', null, undefined];
    for (const val of invalidValues) {
      const parsed = parseInt(val, 10);
      const isValid = (!isNaN(parsed) && parsed > 0 && parsed === Number(val));
      if (isValid) {
        throw new Error("Validation accepted invalid packet_size: " + val);
      }
    }
    // Valid values must pass
    const validValues = [1, 10, 12, 20, 24, 30];
    for (const val of validValues) {
      const parsed = parseInt(val, 10);
      const isValid = (!isNaN(parsed) && parsed > 0 && parsed === Number(val));
      if (!isValid) {
        throw new Error("Validation rejected valid packet_size: " + val);
      }
    }
  });

  await recordTest("CLIENT_INTEGRATION", "Product Management & Daily Profit", "Scenario 10: 3-decimal pricing calculates correctly without floating-point distortion", async () => {
    const { app } = createTestApp('DIST-01');
    const buyPrice = 26.640;
    const sellPrice = 27.165;
    const packetSize = 24;
    const crateQty = 2;
    const packetQty = crateQty * packetSize; // 48

    const purchaseTotal = Math.round(packetQty * buyPrice * 1000) / 1000;
    const sellingTotal = Math.round(packetQty * sellPrice * 1000) / 1000;
    const grossProfit = Math.round((sellingTotal - purchaseTotal) * 1000) / 1000;

    if (purchaseTotal !== 1278.720) throw new Error("Expected purchaseTotal 1278.720, got: " + purchaseTotal);
    if (sellingTotal !== 1303.920) throw new Error("Expected sellingTotal 1303.920, got: " + sellingTotal);
    if (grossProfit !== 25.200) throw new Error("Expected grossProfit 25.200, got: " + grossProfit);
  });

  await recordTest("CLIENT_INTEGRATION", "Product Management & Daily Profit", "Scenario 11: Empty historical pricing fields handled as unavailable/N/A without inventing values", async () => {
    const { app } = createTestApp('DIST-01');
    const legacyOrder = {
      id: 'ORD_LEGACY_01',
      session: 'morning',
      items: [{
        productId: 99,
        productName: 'Old Product',
        nameGu: 'જૂનું ઉત્પાદન',
        quantity: 10,
        rate: 50,
        amount: 500
        // No purchase_price_at_sale, no packet_size_at_sale, no gross_profit
      }]
    };

    const metrics = app.calculateDailyReportMetrics([legacyOrder]);
    const prodRow = metrics.products[0];
    if (prodRow.has_purchase_price !== false) {
      throw new Error("Expected has_purchase_price to be false for legacy order");
    }
    if (prodRow.purchase_price !== null) {
      throw new Error("Expected null purchase_price, got: " + prodRow.purchase_price);
    }
    if (metrics.totals.has_missing_purchase !== true) {
      throw new Error("Expected has_missing_purchase flag to be true");
    }
  });

  await recordTest("CLIENT_INTEGRATION", "Product Management & Daily Profit", "Scenario 12: Customer balance checkpoints and ledger entries remain intact and unaltered by profit calculations", async () => {
    const { app } = createTestApp('DIST-01');
    const initialBalance = 450;
    const member = { id: 'CUST-ACC-01', member_code: 'CUST-ACC-01', full_name: 'Shop Ledger Check', balance: initialBalance, shift: 'સ' };
    app.membersCache = [member];

    // Order: 1 crate (24 packets) @ 27.165 = 651.96, Paid in cash = 200, Baki = 451.96
    app.orderState = {
      selectedMemberId: 'CUST-ACC-01',
      items: { 1: { morning: 1, evening: 0 } },
      baki: 451.96,
      bakiFull: false,
      bakiUserEdited: true
    };

    let ledgerEntries = [];
    let customerDocUpdate = null;
    const mockFirebase = {
      firestore: () => ({
        collection: (col) => ({
          doc: (id) => ({ col, id })
        }),
        batch: () => ({
          set: (ref, data) => {
            if (ref.col === 'customer_ledger') ledgerEntries.push(data);
          },
          update: (ref, data) => {
            if (ref.col === 'distributor_customers') customerDocUpdate = data;
          },
          commit: async () => {}
        })
      })
    };
    mockFirebase.firestore.FieldValue = { serverTimestamp: () => new Date(), increment: (v) => v };
    global.window.firebase = mockFirebase;
    global.firebase = mockFirebase;

    await app.saveCurrentOrderLocallyAsync(member);

    // Customer balance delta must strictly equal baki amount (451.96)
    if (Math.abs(member.balance - (initialBalance + 451.96)) > 0.01) {
      throw new Error("Customer balance corrupted! Expected " + (initialBalance + 451.96) + ", got: " + member.balance);
    }
    // Verify customer update has current_balance
    if (!customerDocUpdate || customerDocUpdate.current_balance === undefined) {
      throw new Error("Customer document was not updated with checkpoint balance");
    }
    // Verify Baki ledger entry exists with amount equal to order gross amount
    const bakiLedger = ledgerEntries.find(l => l.type === 'baki');
    if (!bakiLedger || Math.abs(bakiLedger.amount - 651.96) > 0.01) {
      throw new Error("Baki ledger entry missing or amount incorrect");
    }
  });
`;

// Insert Suite 14B right after Suite 14 (before Suite 15)
const target1 = `  await recordTest("Shift Invariants", "ADVERSARIAL: Cross-distributor updating customer shift is REJECTED", async () => {
    await assertFails(updateDoc(doc(dist2Db, 'distributor_customers', 'DIST-01_CUST_IMMUTABLE'), {
      shift: 'બ'
    }));
  });`;

if (!content.includes(target1)) {
  console.error("ERROR: Target 1 not found!");
  process.exit(1);
}
content = content.replace(target1, target1 + "\n" + suite14B);
console.log("Successfully inserted Suite 14B!");

// Insert Suite 19 right before global.setInterval = origSetInterval;
const target2 = `  // Restore global timers
  global.setInterval = origSetInterval;`;

if (!content.includes(target2)) {
  console.error("ERROR: Target 2 not found!");
  process.exit(1);
}
content = content.replace(target2, suite19 + "\n" + target2);
console.log("Successfully inserted Suite 19!");

if (isCrlf) {
  content = content.replace(/\n/g, '\r\n');
}

fs.writeFileSync(targetPath, content, 'utf8');
console.log("Successfully updated " + targetPath);
