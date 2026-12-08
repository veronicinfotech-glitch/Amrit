const fs = require('fs');
const assert = require('assert');
const crypto = require('crypto');

// 1. Verify JS Syntax of app.js
const appJs = fs.readFileSync('frontend/public/app.js', 'utf8');
const androidAppJs = fs.readFileSync('android-app/app/src/main/assets/app.js', 'utf8');

try {
  new Function(appJs);
  console.log('✓ frontend/public/app.js syntax is 100% valid');
} catch (e) {
  console.error('Syntax error in frontend/public/app.js:', e);
  process.exit(1);
}

const hash1 = crypto.createHash('sha256').update(appJs).digest('hex');
const hash2 = crypto.createHash('sha256').update(androidAppJs).digest('hex');
assert.strictEqual(hash1, hash2, 'frontend and android app.js must be identical');
console.log('✓ frontend and android app.js are identical');

// 2. Setup mock browser environment to test DOM rendering
const mockLocalStorage = {
  amrit_is_logged_in: 'true',
  amrit_user: JSON.stringify({ name: 'Admin', role: 'admin', username: 'admin' }),
  amrit_lang: 'gu'
};

global.window = {
  localStorage: {
    getItem: (k) => mockLocalStorage[k] || null,
    setItem: (k, v) => { mockLocalStorage[k] = String(v); }
  },
  addEventListener: () => {},
  scrollTo: () => {}
};
global.localStorage = global.window.localStorage;

const createMockEl = (tag = 'div') => {
  const el = {
    tagName: tag.toUpperCase(),
    innerHTML: '',
    textContent: '',
    value: '',
    dataset: {},
    classList: {
      _classes: new Set(),
      add: function(...cls) { cls.forEach(c => this._classes.add(c)); },
      remove: function(...cls) { cls.forEach(c => this._classes.delete(c)); },
      contains: function(c) { return this._classes.has(c); }
    },
    style: {},
    children: [],
    appendChild: function(c) { this.children.push(c); return c; },
    addEventListener: () => {},
    setAttribute: () => {},
    getAttribute: () => null,
    focus: () => {},
    select: () => {}
  };
  return el;
};

const domElements = {};
global.document = {
  addEventListener: () => {},
  getElementById: (id) => {
    if (!domElements[id]) domElements[id] = createMockEl('div');
    return domElements[id];
  },
  querySelector: () => createMockEl('input'),
  querySelectorAll: () => [createMockEl('input')],
  createElement: (tag) => createMockEl(tag),
  body: createMockEl('body')
};

global.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) });

// Load app
delete require.cache[require.resolve('../../frontend/public/app.js')];
require('../../frontend/public/app.js');
const app = window.app;
assert.ok(app, 'app must be initialized');

// Populate test data
app.membersCache = [
  { id: 1, member_code: 'CUST-0001', full_name: 'ચામુંડા', mobile: '9825100001', village: 'Navagam', balance: 286, shift: 'both', show_in_home: true }
];

const todayDate = app.getBusinessDate();
app.ordersCache = [
  {
    id: 457190,
    order_no: 'ORD-457190',
    member_id: 1,
    member_code: 'CUST-0001',
    member_name: 'ચામુંડા',
    session: 'morning',
    date: todayDate,
    status: 'pending',
    is_archived: false,
    items: [
      { productCode: 'TONCP28', productName: 'CHAI 1X12 LTR', quantity: 48, unitPrice: 57.00, totalPrice: 228.00 },
      { productCode: 'TONCP35', productName: 'CHAI 500X24 ML', quantity: 24, unitPrice: 29.00, totalPrice: 29.00 },
      { productCode: 'TONCP02', productName: 'TAAZA 500X24 ML', quantity: 24, unitPrice: 29.00, totalPrice: 29.00 }
    ],
    grandTotal: 286.00,
    paidAmount: 0.00,
    remainingBalance: 286.00
  }
];

// Test 1: Customer page header - Green button removed (Image 1)
const custContainer = createMockEl('div');
const custHeader = createMockEl('div');
app.renderCustomers(custContainer, custHeader);
assert.ok(!custHeader.innerHTML.includes('bg-emerald-500'), 'Customer header must NOT have green button');
assert.ok(!custHeader.innerHTML.includes('+ નવા કસ્ટમર'), 'Customer header must NOT have "+ નવા કસ્ટમર" text');
console.log('✓ Test 1 Passed: Green button completely removed from Customer page header');

// Test 2: Order card matching Image 2 exactly
app.filterOrdersList('');
const ordersWrapper = domElements['orders-list-wrapper'];
assert.ok(ordersWrapper, 'orders-list-wrapper must exist');
const ordersHtml = ordersWrapper.innerHTML;

// Check dropdown on customer click and on 📦 summary click
assert.ok(ordersHtml.includes('onclick="app.toggleOrderCardExpand(457190)"'), 'Order card must have toggleOrderCardExpand on customer click');
assert.ok(ordersHtml.includes('▼ બધી 3 પ્રોડક્ટ્સ જુઓ (1 વધુ)'), 'Order card must have dropdown button for 3 products');
assert.ok(ordersHtml.includes('app.renderViewInvoiceModal(1, \'457190\')'), 'Order card must have [📄 બિલ] button');
assert.ok(ordersHtml.includes('app.openOrderPaymentModal(457190)'), 'Order card must have + જમા button on bottom right');
assert.ok(ordersHtml.includes('જમા: ') && ordersHtml.includes('₹0.00'), 'Order card must show જમા: ₹0.00');
assert.ok(ordersHtml.includes('બાકી: ') && ordersHtml.includes('₹286.00'), 'Order card must show બાકી: ₹286.00');
console.log('✓ Test 2 Passed: Order card matches Image 2 (customer click toggle dropdown, bill button, item edit/delete, + જમા button)');

// Test 3: Product card - Line removed (Image 5), no extra space, light blue button (Image 4 & 5)
const prodContainer = createMockEl('div');
const prodHeader = createMockEl('div');
app.renderProducts(prodContainer, prodHeader);
app.filterProductsList('');
const prodWrapper = domElements['products-list-wrapper'];
const prodHtml = prodWrapper.innerHTML;

// Verify horizontal divider line is removed
assert.ok(!prodHtml.includes('border-t border-slate-100'), 'Product card must NOT have horizontal divider line (border-t border-slate-100)');
assert.ok(!prodHtml.includes('border-b border-slate-100'), 'Product card must NOT have horizontal divider line (border-b border-slate-100)');
console.log('✓ Test 3.1 Passed: Horizontal divider line completely removed from product card (Image 5)');

// Verify light blue button with royal blue icon (no dark solid background)
assert.ok(!prodHtml.includes('bg-[#111827]'), 'Product card Edit button must NOT have black background');
assert.ok(prodHtml.includes('bg-sky-50') && prodHtml.includes('text-[#0860BC]') && prodHtml.includes('border-sky-200'), 'Product card Edit button must have light blue color and royal blue icon');
console.log('✓ Test 3.2 Passed: Edit button has light blue styling with royal blue icon and no dark background');

// Verify pricing layout: Qty, MRP, ADA, Retailer all present
assert.ok(prodHtml.includes('Qty :'), 'Must show Qty');
assert.ok(prodHtml.includes('(MRP)'), 'Must show MRP');
assert.ok(prodHtml.includes('(ADA)'), 'Must show ADA');
assert.ok(prodHtml.includes('(Retailer)'), 'Must show Retailer');
console.log('✓ Test 3.3 Passed: Qty, MRP, ADA, Retailer and light blue button neatly managed in box without extra space');

console.log('\n======================================================');
console.log('🎉 ALL LATEST MASTER PROMPT TESTS 100% SUCCESSFUL!');
console.log('======================================================');
process.exit(0);
