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
    getAttribute: () => null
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
  querySelector: () => null,
  querySelectorAll: () => [],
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
  { id: 1, member_code: 'CUST-0001', full_name: 'ચામુંડા', mobile: '9825100001', village: 'Navagam', balance: 0, shift: 'both', show_in_home: true },
  { id: 2, member_code: 'CUST-0002', full_name: 'One stop mart', mobile: '9825100002', village: 'Gadhada', balance: -500, shift: 'સ', show_in_home: true },
  { id: 3, member_code: 'CUST-0003', full_name: 'અક્ષર', mobile: '9825100003', village: 'Pipardi', balance: 1000, shift: 'બ', show_in_home: false }
];

const todayDate = app.getBusinessDate();
app.ordersCache = [
  {
    id: 101,
    order_no: 'ORD-112076-209',
    member_id: 1,
    member_code: 'CUST-0001',
    member_name: 'ચામુંડા',
    session: 'morning',
    date: todayDate,
    status: 'pending',
    is_archived: false,
    items: [
      { productCode: 'TONCP02', productName: 'TAAZA 500X24 ML', quantity: 288, unitPrice: 29.00, totalPrice: 8352.00 },
      { productCode: 'TONCP35', productName: 'CHAI 500X24 ML', quantity: 120, unitPrice: 29.00, totalPrice: 3480.00 }
    ],
    grandTotal: 11832.00,
    paidAmount: 11832.00,
    remainingBalance: 0.00
  }
];

// Test 1: renderViewOrders (Compact Top Tabs)
const ordersContainer = createMockEl('div');
const ordersHeader = createMockEl('div');
app.renderViewOrders(ordersContainer, ordersHeader);

assert.ok(ordersContainer.innerHTML.includes('Switcher: Active (Today) vs Order History (Compact Top Tabs)'), 'Must include compact tabs comment');
assert.ok(ordersContainer.innerHTML.includes('flex items-center gap-1.5 p-1 bg-[#EFF0F0] rounded-xl border border-[#C6D6E4] mb-2'), 'Tabs container must have compact height and padding');
assert.ok(ordersContainer.innerHTML.includes('flex-1 py-1.5 px-2 rounded-lg font-black text-xs'), 'Tabs buttons must have compact py-1.5 px-2');
assert.ok(!ordersContainer.innerHTML.includes('<span>⚡</span>'), 'Tabs must not contain cartoon⚡ emoji');
assert.ok(!ordersContainer.innerHTML.includes('<span>📜</span>'), 'Tabs must not contain cartoon📜 emoji');
console.log('✓ Test 1 Passed: renderViewOrders compact tabs rendered with reduced height/padding and without emojis');

// Test 2: filterOrdersList Order Cards
app.filterOrdersList('');
const ordersWrapper = domElements['orders-list-wrapper'];
assert.ok(ordersWrapper, 'orders wrapper must exist');
const ordersHtml = ordersWrapper.innerHTML;

// Check LIVE badge removal
assert.ok(!ordersHtml.includes('>Live<') && !ordersHtml.includes('>લાઈવ<') && !ordersHtml.includes('>Archived<') && !ordersHtml.includes('>સંગ્રહિત<'), 'Order card must NOT contain Live or Archived badge');
console.log('✓ Test 2.1 Passed: LIVE badge completely removed from order cards');

// Check Single Bill Action Button (and removal of separate thermal slip & WhatsApp buttons)
assert.ok(ordersHtml.includes('app.renderViewInvoiceModal(1, \'101\')'), 'Must have single bill action button calling renderViewInvoiceModal');
assert.ok(!ordersHtml.includes('app.openThermalReceiptModal(101)'), 'Must NOT have separate thermal slip button on order card');
assert.ok(!ordersHtml.includes('app.shareOrderWhatsApp(101)'), 'Must NOT have separate WhatsApp button on order card');
console.log('✓ Test 2.2 Passed: 3 action buttons replaced with 1 single Bill button');

// Check Product Typography (16-17px product name, 13-14px qty/price)
assert.ok(ordersHtml.includes('text-slate-900 text-[16px] sm:text-[17px] leading-snug truncate">TAAZA 500X24 ML</div>'), 'Product name must use 16px-17px font');
assert.ok(ordersHtml.includes('text-[13px] sm:text-[14px] text-slate-600 font-medium mt-0.5'), 'Product quantity and price must use 13px-14px font');
assert.ok(ordersHtml.includes('288 Qty × ₹29.00 = <span class="text-slate-900 font-black">₹8352.00</span>'), 'Quantity x rate = total must be properly formatted');
console.log('✓ Test 2.3 Passed: Product typography is 16px-17px for name and 13px-14px for qty/price');

// Test 3: Customer Page (filterCustomers)
const custContainer = createMockEl('div');
const custHeader = createMockEl('div');
app.renderCustomers(custContainer, custHeader);
app.filterCustomers();
const custWrapper = domElements['customers-list-wrapper'];
const custHtml = custWrapper.innerHTML;

// Check removal of Customer ID, Phone number, and Balance preview
assert.ok(!custHtml.includes('ID: #CUST-0001'), 'Must NOT display Customer ID');
assert.ok(!custHtml.includes('9825100001'), 'Must NOT display Customer Phone number');
assert.ok(!custHtml.includes('₹0 સરભર'), 'Must NOT display Balance preview ₹0 સરભર');
assert.ok(!custHtml.includes('બાકી:'), 'Must NOT display Balance preview બાકી');
console.log('✓ Test 3.1 Passed: Customer ID, Phone number, and Balance preview completely removed from cards');

// Check large customer name font size 19px - 21px
assert.ok(custHtml.includes('text-slate-900 text-[19px] sm:text-[21px] leading-tight truncate'), 'Customer name must use 19px-21px bold font');
console.log('✓ Test 3.2 Passed: Customer name font size is 19px-21px');

// Check removal of Sun and Moon emojis
assert.ok(!custHtml.includes('☀️'), 'Must NOT contain sun emoji ☀️');
assert.ok(!custHtml.includes('🌙'), 'Must NOT contain moon emoji 🌙');
assert.ok(custHtml.includes('સ+બ') && custHtml.includes('સવાર') && custHtml.includes('સાંજ'), 'Must contain clean Gujarati timing badges (સ+બ, સવાર, સાંજ)');
console.log('✓ Test 3.3 Passed: Sun & Moon emojis removed, clean Gujarati timing badges displayed');

// Check smaller ON/OFF toggle switch (h-5 w-9 with h-4 w-4 thumb)
assert.ok(custHtml.includes('h-5 w-9'), 'Toggle switch must use compact h-5 w-9');
assert.ok(custHtml.includes('h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out'), 'Toggle thumb must use compact h-4 w-4');
assert.ok(custHtml.includes('translate-x-4'), 'Toggle thumb active offset must be translate-x-4');
console.log('✓ Test 3.4 Passed: Toggle switch reduced by 25-30% to h-5 w-9 with h-4 w-4 thumb');

// Check underlying customer data remains intact
assert.strictEqual(app.membersCache[0].member_code, 'CUST-0001', 'Underlying member_code preserved');
assert.strictEqual(app.membersCache[0].mobile, '9825100001', 'Underlying mobile preserved');
assert.strictEqual(app.membersCache[1].balance, -500, 'Underlying balance preserved');
console.log('✓ Test 3.5 Passed: Underlying customer data and balance completely preserved');

console.log('\n========================================');
console.log('ALL COMPACT ORDERS & CUSTOMER TESTS PASSED 100%!');
console.log('========================================');
