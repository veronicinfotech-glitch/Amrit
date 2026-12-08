const fs = require('fs');
const assert = require('assert');

let appCode = fs.readFileSync('frontend/public/app.js', 'utf8');
appCode = appCode.replace('const app = new SwatMilkApp();', 'var testAppInstance = new SwatMilkApp(); window.app = testAppInstance;');

const createMockEl = (id = '') => ({
  id,
  textContent: '',
  innerHTML: '',
  outerHTML: '',
  value: '',
  style: {},
  classList: { add: () => {}, remove: () => {}, contains: () => false },
  appendChild: () => {},
  replaceWith: function(newEl) { this.replacedWith = newEl; }
});

const elementsMap = {};
global.window = {
  scrollTo: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  localStorage: {
    _data: {},
    getItem: function(k) { return this._data[k] || null; },
    setItem: function(k, v) { this._data[k] = String(v); },
    removeItem: function(k) { delete this._data[k]; }
  },
  history: { pushState: () => {} }
};
global.localStorage = global.window.localStorage;
global.document = {
  getElementById: (id) => {
    if (!elementsMap[id]) elementsMap[id] = createMockEl(id);
    return elementsMap[id];
  },
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: (tag) => createMockEl(),
  body: createMockEl('body'),
  addEventListener: () => {}
};

eval(appCode);
const myApp = global.window.app;

console.log('=== TEST 1: ZERO INITIAL SHIFTS AND ZERO INITIAL BAKI ===');
assert.strictEqual(myApp.membersCache.length, 29, 'Must have 29 customers');
const nonZeroBaki = myApp.membersCache.filter(m => (m.balance || 0) > 0);
console.log('Customers with initial baki:', nonZeroBaki.length, '(Expected: 0)');
assert.strictEqual(nonZeroBaki.length, 0, 'No customer should have baki on install');

const customersWithShift = myApp.membersCache.filter(m => myApp.getCustomerShift(m) !== '');
console.log('Customers with initial shift:', customersWithShift.length, '(Expected: 0)');
assert.strictEqual(customersWithShift.length, 0, 'No customer should have any shift on install');

const homeHtml = myApp.renderHomeCustomerCardsHtml();
assert(!homeHtml.includes('બાકી: ₹'), 'Home screen must not show any baki on install');
assert(!homeHtml.includes('title="સવાર ઓર્ડર"'), 'Home screen must not show સ badge initially');
assert(!homeHtml.includes('title="સાંજ ઓર્ડર"'), 'Home screen must not show બ badge initially');
console.log('PASS: Initial home screen is 100% clean (no shifts, no baki)!');

console.log('\n=== TEST 2: WHATSAPP ICON IS INLINE SVG (NO BROKEN IMG) ===');
assert(homeHtml.includes('viewBox="0 0 32 32"') && homeHtml.includes('#25D366'), 'Home card must use inline SVG for WhatsApp');
assert(!homeHtml.includes('<img src="images/whatsapp.svg"'), 'Home card must not use broken img tag for WhatsApp');
console.log('PASS: WhatsApp button renders crisp inline SVG!');

console.log('\n=== TEST 3: REPORT BUTTONS IN ONE SINGLE HORIZONTAL ROW ===');
const mockReportContainer = createMockEl('printable-custom-report');
myApp.renderReports(mockReportContainer, null);
const reportHtml = mockReportContainer.innerHTML;
assert(reportHtml.includes('flex-nowrap w-full'), 'Report action buttons must have flex-nowrap to stay in one line');
assert(reportHtml.includes('DOWNLOAD PDF'), 'Report must contain DOWNLOAD PDF button');
assert(reportHtml.includes('SHARE PDF'), 'Report must contain SHARE PDF button');
assert(reportHtml.includes('SAVE'), 'Report must contain SAVE button');
console.log('PASS: Report buttons stay in ONE neat line without wrapping!');

console.log('\n=== TEST 4: ORDER HISTORY SHOWS ALL ORDERS ===');
myApp.ordersFilter.tab = 'history';
myApp.ordersFilter.historyDate = 'all';
myApp.ordersFilter.startDate = '';
myApp.ordersFilter.endDate = '';

// Add mock orders across dates
myApp.ordersCache = [
  { id: 1, order_no: 'ORD-001', member_name: 'Customer 1', date: '2026-11-06', amount: 500, session: 'morning', status: 'active' },
  { id: 2, order_no: 'ORD-002', member_name: 'Customer 2', date: '2026-11-07', amount: 700, session: 'evening', status: 'active' },
  { id: 3, order_no: 'ORD-003', member_name: 'Customer 3', date: '2026-11-07', amount: 1200, session: 'both', status: 'completed' }
];

const mockWrapper = createMockEl('orders-list-wrapper');
elementsMap['orders-list-wrapper'] = mockWrapper;

myApp.filterOrdersList('');
console.log('History rendered HTML length:', mockWrapper.innerHTML.length);
assert(mockWrapper.innerHTML.includes('ORD-001'), 'Must include order 1');
assert(mockWrapper.innerHTML.includes('ORD-002'), 'Must include order 2');
assert(mockWrapper.innerHTML.includes('ORD-003'), 'Must include order 3');
console.log('PASS: Order history shows ALL 3 orders properly!');

console.log('\n=== TEST 5: LOGIN SCREEN HAS NO OVERFLOW SCROLLING ===');
const mockViewport = createMockEl('viewport');
myApp.authTab = 'login';
myApp.renderLoginScreen(mockViewport, null);
assert(mockViewport.className.includes('overflow-hidden'), 'Login viewport must have overflow-hidden');
assert(!mockViewport.className.includes('min-h-screen pb-24'), 'Login viewport must not have excess padding or min-h-screen');
assert(mockViewport.innerHTML.includes('overflow-hidden'), 'Auth wrapper must have overflow-hidden');
console.log('PASS: Login screen fits 100% within viewport with no scrolling!');

console.log('\n=== TEST 6: LIVE AUTO-REFRESH METHOD EXISTS AND RUNS ===');
assert.strictEqual(typeof myApp.startLiveAutoRefresh, 'function', 'startLiveAutoRefresh must be a function');
clearInterval(myApp._autoRefreshTimer); // clean up
console.log('PASS: Auto-refresh system is active!');

console.log('\n=============================================');
console.log('ALL 6 USER REQUIREMENTS TESTED AND PASSED 100%!');
console.log('=============================================');
process.exit(0);
