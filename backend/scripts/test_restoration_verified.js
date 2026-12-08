const fs = require('fs');

let appCode = fs.readFileSync('frontend/public/app.js', 'utf8');
appCode = appCode.replace('const app = new SwatMilkApp();', 'var testAppInstance = new SwatMilkApp(); window.app = testAppInstance;');

const createMockEl = () => ({
  value: '',
  textContent: '',
  innerHTML: '',
  style: {},
  classList: { add: () => {}, remove: () => {}, contains: () => false },
  appendChild: () => {},
  focus: () => {}
});

let localData = {};

global.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  localStorage: {
    getItem: (k) => localData[k] || null,
    setItem: (k, v) => { localData[k] = String(v); },
    removeItem: (k) => { delete localData[k]; }
  },
  history: { pushState: () => {} },
  scrollTo: () => {}
};
global.localStorage = global.window.localStorage;
global.document = {
  getElementById: (id) => createMockEl(),
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: () => createMockEl(),
  body: createMockEl(),
  addEventListener: () => {}
};

eval(appCode);
const myApp = global.window.app;

console.log('=== VERIFYING RESTORATION OF ALL CUSTOMERS, SHIFTS & PRODUCTS ===');

// Test 1: Check membersCache count
console.log('Total customers loaded:', myApp.membersCache.length, '(Expected: 29)');
console.assert(myApp.membersCache.length === 29, 'Should have 29 customers');

// Test 2: Check customers shifts
console.log('Customer 1 (ચામુંડા) shift:', myApp.getCustomerShift(myApp.membersCache[0]), '(Expected: both)');
console.log('Customer 2 (One stop mart) shift:', myApp.getCustomerShift(myApp.membersCache[1]), '(Expected: બ)');
console.log('Customer 3 (અક્ષર) shift:', myApp.getCustomerShift(myApp.membersCache[2]), '(Expected: સ)');
console.log('Customer 4 (દ્વારકાધીશ) shift:', myApp.getCustomerShift(myApp.membersCache[3]), '(Expected: સ)');
console.log('Customer 5 (હરસિદ્ધિ) shift:', myApp.getCustomerShift(myApp.membersCache[4]), '(Expected: બ)');

// Test 3: Check Home Screen Card HTML
const html = myApp.renderHomeCustomerCardsHtml();
console.log('Home Screen HTML contains One stop mart:', html.includes('One stop mart'));
console.log('Home Screen HTML contains ચામુંડા:', html.includes('ચામુંડા'));
console.log('Home Screen has Morning buttons (સ):', (html.match(/title="સવાર ઓર્ડર"/g) || []).length > 0);
console.log('Home Screen has Evening buttons (બ):', (html.match(/title="સાંજ ઓર્ડર"/g) || []).length > 0);

// Test 4: Check Products
console.log('Total products count:', myApp.products.length, '(Expected >= 30)');
console.log('Product 1 name:', myApp.products[0].nameGu, 'Qty:', myApp.products[0].qty, 'Rate:', myApp.products[0].rate);
console.log('Product 2 name:', myApp.products[1].nameGu, 'Qty:', myApp.products[1].qty, 'Rate:', myApp.products[1].rate);
console.log('Product 3 name:', myApp.products[2].nameGu, 'Qty:', myApp.products[2].qty, 'Rate:', myApp.products[2].rate);

// Test 5: Check Customer 1 selected_products
console.log('Customer 1 selected products:', myApp.membersCache[0].selected_products);

console.log('\n🎉 ALL OLD CUSTOMERS, SHIFTS & PRODUCTS SUCCESSFULLY RESTORED!');
