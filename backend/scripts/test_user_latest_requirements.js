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

console.log('=== TEST 1: INITIAL STATE - NO CUSTOMER SHOWS S OR B ===');
assert(Array.isArray(myApp.membersCache) && myApp.membersCache.length === 29, 'Must have 29 customers');
const initialWithShift = myApp.membersCache.filter(m => myApp.getCustomerShift(m) !== '');
console.log('Customers with initial shift:', initialWithShift.length, '(Expected: 0)');
assert.strictEqual(initialWithShift.length, 0, 'No customer should have any shift on initial load');

// Test Home screen HTML generation
const initialHomeHtml = myApp.renderHomeCustomerCardsHtml();
assert(!initialHomeHtml.includes('title="સવાર ઓર્ડર"'), 'Home HTML must not include morning badge initially');
assert(!initialHomeHtml.includes('title="સાંજ ઓર્ડર"'), 'Home HTML must not include evening badge initially');
console.log('PASS: Initial home screen contains 0 shift badges!');

console.log('\n=== TEST 2: SELECT S THEN B COMBINES TO BOTH ===');
const cust1 = myApp.membersCache[0]; // ચામુંડા
myApp._editingCustomer = {
  id: cust1.id,
  full_name: cust1.full_name,
  shift: '',
  selected_products: new Set()
};

// 1. Select 'સ'
myApp.setCustomerModalShift('સ');
assert.strictEqual(myApp._editingCustomer.shift, 'સ', 'Shift should be સ');
console.log('After selecting સ:', myApp._editingCustomer.shift);

// 2. Select 'બ'
myApp.setCustomerModalShift('બ');
assert.strictEqual(myApp._editingCustomer.shift, 'both', 'Selecting બ after સ must become both');
console.log('After selecting બ:', myApp._editingCustomer.shift);

// 3. Save modal changes
myApp.saveCustomerModalChanges();
assert.strictEqual(cust1.shift, 'both', 'Customer record must have shift = both');

// Check single card HTML for cust1
const cust1Html = myApp.renderSingleHomeCustomerCardHtml(cust1);
assert(cust1Html.includes('title="સવાર ઓર્ડર"'), 'Card must show સ badge');
assert(cust1Html.includes('title="સાંજ ઓર્ડર"'), 'Card must show બ badge');
assert(cust1Html.includes('>સ</button>'), 'Card must contain સ text');
assert(cust1Html.includes('>બ</button>'), 'Card must contain બ text');
console.log('PASS: Selecting સ then બ shows both સ and બ on customer card!');

console.log('\n=== TEST 3: AJAX IN-PLACE DOM REPLACEMENT ===');
const mockCard = createMockEl(`home-cust-card-${cust1.id}`);
elementsMap[`home-cust-card-${cust1.id}`] = mockCard;

myApp.updateHomeCustomerCardDom(cust1.id);
assert(mockCard.outerHTML.includes('home-cust-card-1') || mockCard.replacedWith, 'updateHomeCustomerCardDom must replace card in-place via DOM without reloading page');
console.log('PASS: AJAX in-place DOM update successfully replaces customer card without screen blink!');

console.log('\n=== TEST 4: USER LOGIN VIA amrit.veronic@gmail.com ===');
elementsMap['login-username'] = { value: 'amrit.veronic@gmail.com', focus: () => {} };
elementsMap['login-password'] = { value: 'amrit.veronic.25.09.2026', focus: () => {} };

myApp.handleLogin();
assert.strictEqual(myApp.isLoggedIn, true, 'User must be logged in');
assert.strictEqual(myApp.currentScreen, 'dashboard', 'User must navigate to dashboard');
assert.strictEqual(myApp.user.email, 'amrit.veronic@gmail.com', 'User email must match');
console.log('PASS: amrit.veronic@gmail.com logged in smoothly to dashboard!');

console.log('\n=== TEST 5: USER LOGIN VIA 6352790142 ===');
myApp.isLoggedIn = false;
myApp.currentScreen = 'login';
elementsMap['login-username'] = { value: '6352790142', focus: () => {} };
elementsMap['login-password'] = { value: 'amrit.veronic.25.09.2026', focus: () => {} };

myApp.handleLogin();
assert.strictEqual(myApp.isLoggedIn, true, 'Mobile user must be logged in');
assert.strictEqual(myApp.currentScreen, 'dashboard', 'Mobile user must navigate to dashboard');
console.log('PASS: 6352790142 logged in smoothly to dashboard!');

console.log('\n=== TEST 6: SUPER ADMIN LOGIN VIA VeronicByAmrit ===');
myApp.isLoggedIn = false;
myApp.currentScreen = 'login';
elementsMap['login-username'] = { value: 'VeronicByAmrit', focus: () => {} };
elementsMap['login-password'] = { value: 'VeronicByAmrit_8080', focus: () => {} };

myApp.handleLogin();
assert.strictEqual(myApp.isLoggedIn, true, 'Super Admin must be logged in');
assert.strictEqual(myApp.currentScreen, 'admin-portal', 'Super Admin must navigate to admin-portal');
console.log('PASS: VeronicByAmrit logged in to admin-portal!');

console.log('\n=============================================');
console.log('ALL VERIFICATION TESTS COMPLETED WITH 100% SUCCESS!');
console.log('=============================================');
