const assert = require('assert');
const path = require('path');
const fs = require('fs');

console.log('================================================================================');
console.log('   AMRIT MILK — DISTRIBUTOR PRODUCT ISOLATION VERIFICATION SUITE               ');
console.log('================================================================================');

// Mock browser environment for SwatMilkApp
const storage = {};
global.localStorage = {
  getItem: (k) => (storage[k] !== undefined ? storage[k] : null),
  setItem: (k, v) => { storage[k] = String(v); },
  removeItem: (k) => { delete storage[k]; },
  clear: () => { Object.keys(storage).forEach(k => delete storage[k]); },
  key: (i) => Object.keys(storage)[i] || null,
  get length() { return Object.keys(storage).length; }
};

global.window = {
  localStorage: global.localStorage,
  scrollTo: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  history: { pushState: () => {} },
  location: { reload: () => {} },
  firebase: null
};

global.document = {
  getElementById: (id) => ({
    value: '',
    checked: true,
    innerHTML: '',
    appendChild: () => {},
    classList: { add: () => {}, remove: () => {}, contains: () => false },
    style: {}
  }),
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: () => ({ style: {}, appendChild: () => {}, querySelector: () => null, innerHTML: '' }),
  addEventListener: () => {},
  removeEventListener: () => {},
  activeElement: null
};

// Require SwatMilkApp from app.js
const appJsPath = path.resolve(__dirname, '../frontend/public/app.js');
const { SwatMilkApp } = require(appJsPath);

if (!SwatMilkApp) {
  console.error('Failed to load SwatMilkApp from app.js');
  process.exit(1);
}

const app = new SwatMilkApp();
app.showToast = () => {};
console.log('✓ SwatMilkApp instantiated successfully');

let totalTests = 0;
let passedTests = 0;

async function runTest(name, fn) {
  totalTests++;
  try {
    await fn();
    passedTests++;
    console.log(`✅ Test #${totalTests} PASSED: ${name}`);
  } catch (err) {
    console.error(`❌ Test #${totalTests} FAILED: ${name}`);
    console.error('   ', err.stack || err.message);
  }
}

async function main() {
  // -----------------------------------------------------------------------------
  // TEST SUITE 1: Canonical Shared Default Catalog
  // -----------------------------------------------------------------------------
  console.log('\n--- SUITE 1: Canonical Shared Default Catalog ---');

  await runTest('getSharedDefaultProducts returns exactly 33 canonical products', () => {
    const prods = app.getSharedDefaultProducts();
    assert(Array.isArray(prods), 'Products must be an array');
    assert.strictEqual(prods.length, 33, `Expected 33 shared products, got ${prods.length}`);
  });

  await runTest('Canonical shared default products have is_custom === false', () => {
    const prods = app.getSharedDefaultProducts();
    const allNotCustom = prods.every(p => p.is_custom === false);
    assert(allNotCustom, 'All shared default products must have is_custom === false');
  });

  await runTest('getDefaultSampleProducts returns 33 shared defaults, independent of in-memory mutations', () => {
    const sampleProds = app.getDefaultSampleProducts();
    assert.strictEqual(sampleProds.length, 33, `Sample products must have 33 products, got ${sampleProds.length}`);
    
    // Mutate sampleProds copy
    sampleProds.push({ id: 999, nameEn: 'Mutated Fake' });
    const freshSample = app.getDefaultSampleProducts();
    assert.strictEqual(freshSample.length, 33, 'Subsequent call must return unmutated 33 products');
  });

  // -----------------------------------------------------------------------------
  // TEST SUITE 2: 12 Distributor Isolation Boundaries
  // -----------------------------------------------------------------------------
  console.log('\n--- SUITE 2: 12 Distributor Isolation Boundaries ---');

  const distributors = [
    'DIST-01', 'DIST-02', 'DIST-03', 'DIST-04', 'DIST-05', 'DIST-06',
    'DIST-07', 'DIST-08', 'DIST-09', 'DIST-10', 'DIST-11', 'DIST-12'
  ];

  await runTest('All 12 distributors start with identical 33 shared default products', () => {
    distributors.forEach(distId => {
      app.user = { role: 'distributor', distributor_id: distId, status: 'active', uid: 'uid_' + distId };
      app.loadProductsFromStorage();
      assert.strictEqual(app.products.length, 33, `Distributor ${distId} must have 33 default products`);
    });
  });

  await runTest('Distributor DIST-01 adds a custom product, visible ONLY to DIST-01', () => {
    // Login as DIST-01
    app.user = { role: 'distributor', distributor_id: 'DIST-01', status: 'active', uid: 'uid_DIST-01' };
    app.loadProductsFromStorage();
    
    // Mock form values for add product
    global.document.getElementById = (id) => {
      if (id === 'new-prod-name-gu') return { value: 'સ્પેશિયલ પનીર ૧ કિગ્રા' };
      if (id === 'new-prod-name-en') return { value: 'Special Paneer 1kg' };
      if (id === 'new-prod-packet-size') return { value: '14' };
      if (id === 'new-prod-purchase-price') return { value: '380.00' };
      if (id === 'new-prod-selling-price') return { value: '420.00' };
      if (id === 'new-prod-is-active') return { checked: true };
      return { value: '', checked: true, innerHTML: '', classList: { add: () => {}, remove: () => {} }, style: {} };
    };

    app.handleAddProductSubmit();

    // DIST-01 must have 34 products (33 defaults + 1 custom)
    assert.strictEqual(app.products.length, 34, `DIST-01 should have 34 products, got ${app.products.length}`);
    const customProd = app.products.find(p => p.nameEn === 'Special Paneer 1kg');
    assert(customProd, 'Custom product must be in DIST-01 catalog');
    assert.strictEqual(customProd.is_custom, true, 'Product must be flagged is_custom: true');
    assert.strictEqual(customProd.distributor_id, 'DIST-01', 'Product must belong to DIST-01');
    assert(customProd.id > 33, `Custom product ID must be > 33 (got ${customProd.id})`);

    // Verify custom product is saved in DIST-01 storage
    const savedDist01Custom = JSON.parse(storage['amrit_custom_products_DIST-01'] || '[]');
    assert.strictEqual(savedDist01Custom.length, 1, 'DIST-01 custom products storage should have 1 item');
  });

  await runTest('Distributors DIST-02 through DIST-12 CANNOT see DIST-01 custom product', () => {
    distributors.slice(1).forEach(distId => {
      app.user = { role: 'distributor', distributor_id: distId, status: 'active', uid: 'uid_' + distId };
      app.loadProductsFromStorage();
      assert.strictEqual(app.products.length, 33, `Distributor ${distId} must have only 33 products (got ${app.products.length})`);
      const found = app.products.find(p => p.nameEn === 'Special Paneer 1kg');
      assert(!found, `Distributor ${distId} must NOT see DIST-01 custom product`);
    });
  });

  await runTest('Distributor DIST-02 adds their own custom product, isolated from DIST-01 and others', () => {
    // Login as DIST-02
    app.user = { role: 'distributor', distributor_id: 'DIST-02', status: 'active', uid: 'uid_DIST-02' };
    app.loadProductsFromStorage();

    global.document.getElementById = (id) => {
      if (id === 'new-prod-name-gu') return { value: 'ગાયનું ઘી ૫૦૦ ગ્રા' };
      if (id === 'new-prod-name-en') return { value: 'Cow Ghee 500g' };
      if (id === 'new-prod-packet-size') return { value: '20' };
      if (id === 'new-prod-purchase-price') return { value: '290.00' };
      if (id === 'new-prod-selling-price') return { value: '330.00' };
      if (id === 'new-prod-is-active') return { checked: true };
      return { value: '', checked: true, innerHTML: '', classList: { add: () => {}, remove: () => {} }, style: {} };
    };

    app.handleAddProductSubmit();

    // DIST-02 must have 34 products (33 defaults + 1 custom Cow Ghee)
    assert.strictEqual(app.products.length, 34, `DIST-02 should have 34 products, got ${app.products.length}`);
    const gheeProd = app.products.find(p => p.nameEn === 'Cow Ghee 500g');
    assert(gheeProd, 'Cow Ghee must be in DIST-02 catalog');
    assert(!app.products.some(p => p.nameEn === 'Special Paneer 1kg'), 'DIST-02 must NOT have DIST-01 Special Paneer');

    // Switch back to DIST-01 and verify isolation
    app.user = { role: 'distributor', distributor_id: 'DIST-01', status: 'active', uid: 'uid_DIST-01' };
    app.loadProductsFromStorage();
    assert.strictEqual(app.products.length, 34, `DIST-01 should have 34 products, got ${app.products.length}`);
    assert(app.products.some(p => p.nameEn === 'Special Paneer 1kg'), 'DIST-01 must have Special Paneer');
    assert(!app.products.some(p => p.nameEn === 'Cow Ghee 500g'), 'DIST-01 must NOT have Cow Ghee');
  });

  // -----------------------------------------------------------------------------
  // TEST SUITE 3: Account Logout & In-Memory Purge
  // -----------------------------------------------------------------------------
  console.log('\n--- SUITE 3: Account Logout & In-Memory Purge ---');

  await runTest('handleLogout resets this.products to 33 pure defaults in memory', async () => {
    // Logged in as DIST-01 with 34 products
    app.user = { role: 'distributor', distributor_id: 'DIST-01', status: 'active', uid: 'uid_DIST-01' };
    app.loadProductsFromStorage();
    assert.strictEqual(app.products.length, 34);

    // Perform logout
    await app.handleLogout();

    // In-memory products must be reset to 33
    assert.strictEqual(app.products.length, 33, `After logout, in-memory products must be 33 (got ${app.products.length})`);
    assert(!app.products.some(p => p.is_custom), 'After logout, no custom products should remain in memory');
  });

  await runTest('handleLogout purges global un-scoped caches from localStorage', async () => {
    storage['amrit_products_cache'] = JSON.stringify([{ id: 888, nameEn: 'Leaked Global' }]);
    storage['amrit_products_active_state'] = JSON.stringify({ 888: true });

    await app.handleLogout();

    assert(!storage['amrit_products_cache'], 'amrit_products_cache must be removed');
    assert(!storage['amrit_products_active_state'], 'amrit_products_active_state must be removed');
  });

  // -----------------------------------------------------------------------------
  // TEST SUITE 4: Protection of Shared Default Products
  // -----------------------------------------------------------------------------
  console.log('\n--- SUITE 4: Protection of Shared Default Products ---');

  await runTest('Distributor cannot delete a shared default product (e.g. ID 1)', () => {
    app.user = { role: 'distributor', distributor_id: 'DIST-01', status: 'active', uid: 'uid_DIST-01' };
    app.loadProductsFromStorage();

    let alertMessage = '';
    global.alert = (msg) => { alertMessage = msg; };
    global.confirm = () => true;

    app.confirmDeleteProduct(1);

    assert(alertMessage.includes('cannot be deleted') || alertMessage.includes('ડિલીટ કરી શકાતી નથી'), 'Must show protection alert');
    assert(app.products.some(p => p.id === 1), 'Product 1 must remain in catalog');
  });

  await runTest('Distributor CAN remove their own custom product', () => {
    app.user = { role: 'distributor', distributor_id: 'DIST-01', status: 'active', uid: 'uid_DIST-01' };
    app.loadProductsFromStorage();
    
    const custom = app.products.find(p => p.is_custom);
    assert(custom, 'Custom product must exist');
    
    global.confirm = () => true;
    app.confirmDeleteProduct(custom.id);

    assert(!app.products.some(p => p.id === custom.id), 'Custom product must be removed from this.products');
    
    // Verify removed from storage
    const savedCustom = JSON.parse(storage['amrit_custom_products_DIST-01'] || '[]');
    assert(!savedCustom.some(p => p.id === custom.id), 'Custom product must be removed from storage');
  });

  // -----------------------------------------------------------------------------
  // TEST SUITE 5: Custom Product Deactivation & Isolation
  // -----------------------------------------------------------------------------
  console.log('\n--- SUITE 5: Custom Product Deactivation & Isolation ---');

  await runTest('Deactivating a custom product marks is_active: false for owner only', () => {
    // Re-add custom product for DIST-01
    app.user = { role: 'distributor', distributor_id: 'DIST-01', status: 'active', uid: 'uid_DIST-01' };
    app.loadProductsFromStorage();
    
    const customProd = {
      id: 105,
      nameGu: 'બાસુંદી ૫૦૦ ગ્રા',
      nameEn: 'Basundi 500g',
      packet_size: 12,
      baseQuantity: 12,
      qty: 12,
      purchase_price: 150,
      selling_price: 180,
      rate: 180,
      mrp: 180,
      is_active: true,
      is_custom: true,
      distributor_id: 'DIST-01'
    };
    storage['amrit_custom_products_DIST-01'] = JSON.stringify([customProd]);
    app.loadProductsFromStorage();
    assert(app.products.some(p => p.id === 105 && p.is_active === true));

    // Toggle active state
    app.toggleGlobalProductActive(105);
    const updated = app.products.find(p => p.id === 105);
    assert.strictEqual(updated.is_active, false, 'Product 105 should now be inactive');

    // Verify active state is saved in DIST-01 key
    const actStates = JSON.parse(storage['amrit_products_active_state_DIST-01'] || '{}');
    assert.strictEqual(actStates['105'], false, 'Active state must be recorded in tenant key');
  });

  // -----------------------------------------------------------------------------
  // TEST SUITE 6: Tempo Sheet & Order Integration
  // -----------------------------------------------------------------------------
  console.log('\n--- SUITE 6: Tempo Sheet & Order Integration ---');

  await runTest('Tempo Sheet collects only current distributor products (shared + custom)', () => {
    app.user = { role: 'distributor', distributor_id: 'DIST-01', status: 'active', uid: 'uid_DIST-01' };
    app.loadProductsFromStorage();

    const sheetData = app.generateCollectionSheetData('2026-11-20', 'all');
    assert(Array.isArray(sheetData.products), 'Sheet products must be an array');
    // Cow Ghee from DIST-02 must NEVER be in DIST-01 sheet
    assert(!sheetData.products.some(p => p.nameEn === 'Cow Ghee 500g'), 'DIST-02 Cow Ghee must not be in DIST-01 Tempo Sheet');
  });

  await runTest('Tempo Sheet preserves custom product if historical order exists on targetDate', () => {
    app.user = { role: 'distributor', distributor_id: 'DIST-01', status: 'active', uid: 'uid_DIST-01' };
    app.loadProductsFromStorage();

    // Product 105 is inactive, but has an order today
    app.ordersCache = [
      {
        id: 'ORD-101',
        order_no: 'ORD-101',
        member_name: 'Customer 1',
        session: 'morning',
        order_date: '2026-11-20',
        items: [
          { productId: 105, productName: 'Basundi 500g', quantity: 24, orderMultiplier: 2, baseQuantity: 12 }
        ]
      }
    ];

    const sheetData = app.generateCollectionSheetData('2026-11-20', 'all');
    const found = sheetData.products.find(p => p.id === 105);
    assert(found, 'Inactive custom product must be preserved on Tempo Sheet when ordered on that date');
    assert.strictEqual(sheetData.rows.length, 1, 'Row for Customer 1 must exist');
    assert.strictEqual(sheetData.rows[0].prodCrates[105], 2, 'Crate count for Product 105 must be 2');
  });

  // -----------------------------------------------------------------------------
  // SUMMARY
  // -----------------------------------------------------------------------------
  console.log('\n================================================================================');
  console.log(`RESULTS: ${passedTests}/${totalTests} TESTS PASSED (${((passedTests / totalTests) * 100).toFixed(1)}%)`);
  if (passedTests === totalTests) {
    console.log('🎉 ALL 14 DISTRIBUTOR PRODUCT ISOLATION TESTS PASSED WITH 0 FAILURES!');
    process.exit(0);
  } else {
    console.error(`❌ ${totalTests - passedTests} TESTS FAILED!`);
    process.exit(1);
  }
  console.log('================================================================================');
}

main().catch(err => {
  console.error('Unhandled main error:', err);
  process.exit(1);
});
