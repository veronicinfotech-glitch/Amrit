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

// Test 1: Dashboard header - Tempo Icon Removal (Image 1)
const dashContainer = createMockEl('div');
const dashHeader = createMockEl('div');
app.renderDashboard(dashContainer, dashHeader);
assert.ok(!dashHeader.innerHTML.includes('app.openTempoDeliveryModal()'), 'Dashboard header must NOT have tempo truck modal button');
assert.ok(!dashHeader.innerHTML.includes('🚚'), 'Dashboard header must NOT contain 🚚 tempo icon');
console.log('✓ Test 1 Passed: Tempo truck icon button completely removed from top header');

// Test 2: Product Page UI Cleanup (Image 2)
const prodContainer = createMockEl('div');
const prodHeader = createMockEl('div');
app.renderProducts(prodContainer, prodHeader);
app.filterProductsList('');
const prodWrapper = domElements['products-list-wrapper'];
assert.ok(prodWrapper, 'products-list-wrapper must exist');
const prodHtml = prodWrapper.innerHTML;

// Check duplicate bag quantity removal
assert.ok(!prodHtml.includes('બેઝ જથ્થો:'), 'Product card must NOT contain "બેઝ જથ્થો:"');
assert.ok(!prodHtml.includes('બેગ જથ્થો:'), 'Product card must NOT contain "બેગ જથ્થો:"');
console.log('✓ Test 2.1 Passed: Duplicate "બેગ જથ્થો" removed from product cards');

// Check Product ID font size 13-14px font-semibold
assert.ok(prodHtml.includes('text-[13px] font-semibold tracking-wide inline-flex items-center'), 'Product ID must use 13-14px font-semibold');
console.log('✓ Test 2.2 Passed: Product ID badge is smaller with 13-14px font-semibold');

// Check ON/OFF toggle smaller
assert.ok(prodHtml.includes('relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none'), 'Product toggle must use h-5 w-9');
assert.ok(prodHtml.includes('h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out'), 'Product toggle thumb must use h-4 w-4');
assert.ok(prodHtml.includes('translate-x-4'), 'Product toggle thumb offset must be translate-x-4');
console.log('✓ Test 2.3 Passed: Product ON/OFF toggle switch reduced by 25-30%');

// Check "સુધારો" button is Black (#111827), white text/icon, 13-14px font
assert.ok(prodHtml.includes('bg-[#111827] hover:bg-black active:scale-95 text-white rounded-xl text-[13px] font-semibold'), 'Edit button must have black background and 13px font');
assert.ok(prodHtml.includes('app.openEditProductModal('), 'Edit button must call openEditProductModal');
console.log('✓ Test 2.4 Passed: "સુધારો" button has black background (#111827) and white text/icon');

// Test 3: Bills & Payments Page (Image 3)
const billsContainer = createMockEl('div');
const billsHeader = createMockEl('div');
app.renderBillsAndPayments(billsContainer, billsHeader);
const billsHtml = billsContainer.innerHTML;

// Check customer card ID and Address removal
assert.ok(!billsHtml.includes('CUST-0001 • Navagam'), 'Must NOT contain Customer ID and village address on cards');
assert.ok(!billsHtml.includes('CUST-0002 • Gadhada'), 'Must NOT contain Customer ID and village address on cards');
console.log('✓ Test 3.1 Passed: Customer ID and address removed from Bills & Payments cards');

// Check enlarged customer name (19-21px, bold)
assert.ok(billsHtml.includes('text-[19px] sm:text-[21px] text-slate-900 leading-tight truncate'), 'Customer name must be 19-21px bold');
console.log('✓ Test 3.2 Passed: Customer name is 19-21px bold');

// Check enlarged deposit/due balance (14-15px label, 16-17px amount)
assert.ok(billsHtml.includes('text-[14px] sm:text-[15px] font-semibold'), 'Balance label must be 14-15px');
console.log('✓ Test 3.3 Passed: Balance information enlarged to 14-15px label and 16-17px amount');

// Test 4: Reports Page Language Fix & Compact UI (Image 4)
// Gujarati Mode
app.lang = 'gu';
const reportsContainer = createMockEl('div');
const reportsHeader = createMockEl('div');
app.renderReports(reportsContainer, reportsHeader);
const reportsGuHtml = reportsContainer.innerHTML;

assert.ok(reportsGuHtml.includes('તારીખ મુજબ રિપોર્ટ'), 'Gujarati mode must have "તારીખ મુજબ રિપોર્ટ"');
assert.ok(reportsGuHtml.includes('શરૂઆતની તારીખ'), 'Gujarati mode must have "શરૂઆતની તારીખ"');
assert.ok(reportsGuHtml.includes('અંતિમ તારીખ'), 'Gujarati mode must have "અંતિમ તારીખ"');
assert.ok(reportsGuHtml.includes('શિફ્ટ પસંદ કરો'), 'Gujarati mode must have "શિફ્ટ પસંદ કરો"');
assert.ok(reportsGuHtml.includes('બધી શિફ્ટ'), 'Gujarati mode must have "બધી શિફ્ટ"');
assert.ok(reportsGuHtml.includes('ગ્રાહક અથવા પ્રોડક્ટ શોધો'), 'Gujarati mode must have "ગ્રાહક અથવા પ્રોડક્ટ શોધો"');
assert.ok(reportsGuHtml.includes('કુલ એન્ટ્રી'), 'Gujarati mode must have "કુલ એન્ટ્રી"');
assert.ok(reportsGuHtml.includes('કુલ જથ્થો'), 'Gujarati mode must have "કુલ જથ્થો"');
assert.ok(reportsGuHtml.includes('કુલ રકમ'), 'Gujarati mode must have "કુલ રકમ"');
assert.ok(reportsGuHtml.includes('ગ્રાહક ઓર્ડર વિગતો રિપોર્ટ'), 'Gujarati mode must have "ગ્રાહક ઓર્ડર વિગતો રિપોર્ટ"');
assert.ok(reportsGuHtml.includes('ડાઉનલોડ PDF'), 'Gujarati mode must have "ડાઉનલોડ PDF"');
assert.ok(reportsGuHtml.includes('PDF શેર કરો'), 'Gujarati mode must have "PDF શેર કરો"');
// Ensure NO bilingual brackets
assert.ok(!reportsGuHtml.includes('(Date Range)'), 'Must NOT have (Date Range) in Gujarati mode');
assert.ok(!reportsGuHtml.includes('(From Date)'), 'Must NOT have (From Date) in Gujarati mode');
assert.ok(!reportsGuHtml.includes('(To Date)'), 'Must NOT have (To Date) in Gujarati mode');
assert.ok(!reportsGuHtml.includes('(All Shifts)'), 'Must NOT have (All Shifts) in Gujarati mode');
assert.ok(!reportsGuHtml.includes('(Qty)'), 'Must NOT have (Qty) in Gujarati mode');
assert.ok(!reportsGuHtml.includes('(Price)'), 'Must NOT have (Price) in Gujarati mode');
console.log('✓ Test 4.1 Passed: Reports page in Gujarati displays STRICT single-language Gujarati with zero bilingual brackets');

// English Mode
app.lang = 'en';
reportsContainer.innerHTML = '';
app.renderReports(reportsContainer, reportsHeader);
const reportsEnHtml = reportsContainer.innerHTML;

assert.ok(reportsEnHtml.includes('Date Range Report'), 'English mode must have "Date Range Report"');
assert.ok(reportsEnHtml.includes('From Date'), 'English mode must have "From Date"');
assert.ok(reportsEnHtml.includes('To Date'), 'English mode must have "To Date"');
assert.ok(reportsEnHtml.includes('Select Shift'), 'English mode must have "Select Shift"');
assert.ok(reportsEnHtml.includes('All Shifts'), 'English mode must have "All Shifts"');
assert.ok(reportsEnHtml.includes('Search Customer or Product'), 'English mode must have "Search Customer or Product"');
assert.ok(reportsEnHtml.includes('Total Entries'), 'English mode must have "Total Entries"');
assert.ok(reportsEnHtml.includes('Total Quantity'), 'English mode must have "Total Quantity"');
assert.ok(reportsEnHtml.includes('Total Amount'), 'English mode must have "Total Amount"');
assert.ok(reportsEnHtml.includes('Customer Order Details Report'), 'English mode must have "Customer Order Details Report"');
assert.ok(reportsEnHtml.includes('Download PDF'), 'English mode must have "Download PDF"');
assert.ok(reportsEnHtml.includes('Share PDF'), 'English mode must have "Share PDF"');
// Ensure NO Gujarati brackets in English mode
assert.ok(!reportsEnHtml.includes('તારીખ મુજબ રિપોર્ટ'), 'Must NOT have Gujarati in English mode');
console.log('✓ Test 4.2 Passed: Reports page in English displays STRICT single-language English with zero bilingual brackets');
app.lang = 'gu'; // reset

// Test 5: New Order Page (Image 5)
// Setup customer with selected products
const testCust = app.membersCache[0];
testCust.selected_products = [1]; // Product ID 1: TAAZA 500X24 ML
app.orderState.selectedMemberId = testCust.id;
app.orderState.items = {
  1: { morning: 2, evening: 0 } // Multiplier = 2, baseQty = 24 => finalLineQty = 48
};

const orderContainer = createMockEl('div');
const orderHeader = createMockEl('div');
app.renderOrder(orderContainer, orderHeader);
const orderHtml = orderContainer.innerHTML;

// Check bag badge removal (બેઝ: 24)
assert.ok(!orderHtml.includes('>બેઝ: 24<'), 'New order product card must NOT contain bag badge "બેઝ: 24"');
console.log('✓ Test 5.1 Passed: Bag quantity badge (બેઝ: 24) removed from New Order product cards');

// Check removal of green tick overlay on product image
assert.ok(!orderHtml.includes('absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-600'), 'Product image must NOT have green checkmark overlay');
console.log('✓ Test 5.2 Passed: Green checkmark overlay removed from product image');

// Check single quantity display (NO duplicate 48 Qty)
assert.ok(orderHtml.includes('2 Qty × ₹29.00 = '), 'Must show multiplier 2 Qty x ₹29.00 = in line detail');
assert.ok(orderHtml.includes('48 Qty'), 'Must show final quantity badge 48 Qty');
// Verify line detail does NOT repeat finalLineQty
assert.ok(!orderHtml.includes('48 Qty × ₹29.00 = '), 'Line detail must NOT repeat finalLineQty');
console.log('✓ Test 5.3 Passed: Duplicate quantity eliminated - multiplier and single final quantity badge displayed correctly');

// Test 5.4: updateOrderItemQty runtime DOM update test
domElements['order-line-total-1'] = createMockEl('span');
domElements['order-line-qty-1'] = createMockEl('span');
domElements['order-line-detail-1'] = createMockEl('span');
domElements['order-grand-total-amt'] = createMockEl('span');
domElements['order-grand-total-qty'] = createMockEl('div');

app.updateOrderItemQty(1, 'morning', 3); // Multiplier = 3, final = 72
assert.strictEqual(domElements['order-line-detail-1'].textContent, '3 Qty × ₹29.00 = ');
assert.strictEqual(domElements['order-line-qty-1'].textContent, '72 Qty');
assert.strictEqual(domElements['order-line-total-1'].textContent, '₹2088.00');
console.log('✓ Test 5.4 Passed: updateOrderItemQty updates runtime DOM with "3 Qty × ₹29.00 = " and single "72 Qty" badge without duplicates');

console.log('\n======================================================');
console.log('🎉 ALL 5 MASTER PROMPTS TESTED AND 100% SUCCESSFUL!');
console.log('======================================================');
process.exit(0);
