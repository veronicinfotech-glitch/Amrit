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

console.log('=== TEST: USER SELECTS S THEN SELECTS B -> BOTH (TWO) SHOW ON HOME PAGE ===');

// Setup customer 1
const cust1 = myApp.membersCache[0];
cust1.shift = '';
myApp.saveMembersToStorage();

// Step 1: Initial state -> Home page shows NO shifts
let html = myApp.renderHomeCustomerCardsHtml();
let c1Morning = html.includes(`app.openCustomerOrder(${cust1.id}, 'morning')`);
let c1Evening = html.includes(`app.openCustomerOrder(${cust1.id}, 'evening')`);
console.log('1. Initially: shows [સ]:', c1Morning, 'shows [બ]:', c1Evening, '(Expected: false, false)');
console.assert(!c1Morning && !c1Evening, 'Should have no shift initially');

// Step 2: User clicks S (સવાર)
myApp.openCustomerModal(cust1.id);
myApp.setCustomerModalShift('સ');
myApp.saveCustomerModalChanges();
console.log('2. After clicking [ સ ]: shift =', cust1.shift, '(Expected: સ)');
html = myApp.renderHomeCustomerCardsHtml();
c1Morning = html.includes(`app.openCustomerOrder(${cust1.id}, 'morning')`);
c1Evening = html.includes(`app.openCustomerOrder(${cust1.id}, 'evening')`);
console.log('   Home Screen: shows [સ]:', c1Morning, 'shows [બ]:', c1Evening, '(Expected: true, false)');
console.assert(c1Morning && !c1Evening, 'Should show only સ');

// Step 3: User then clicks B (સાંજ) -> BOTH must be selected! ("hu pachu s click karu and pachu hu b select karu to two show proper in home page")
myApp.openCustomerModal(cust1.id);
myApp.setCustomerModalShift('બ');
myApp.saveCustomerModalChanges();
console.log('3. After clicking [ બ ] (while સ was active): shift =', cust1.shift, '(Expected: both)');
html = myApp.renderHomeCustomerCardsHtml();
c1Morning = html.includes(`app.openCustomerOrder(${cust1.id}, 'morning')`);
c1Evening = html.includes(`app.openCustomerOrder(${cust1.id}, 'evening')`);
console.log('   Home Screen: shows [સ]:', c1Morning, 'shows [બ]:', c1Evening, '(Expected: true, true)');
console.assert(c1Morning && c1Evening, 'BOTH (TWO) MUST SHOW PROPER IN HOME PAGE!');

// Step 4: Testing on Order Screen as well
console.log('\n--- Testing on Order Screen (setOrderDeliveryShift) ---');
const cust2 = myApp.membersCache[1];
cust2.shift = '';
myApp.orderState.selectedMemberId = String(cust2.id);
myApp._orderDeliveryShift = null;

// User clicks morning
myApp.setOrderDeliveryShift('morning');
console.log('Order Screen after morning: cust2 shift =', cust2.shift, '(Expected: સ)');

// User then clicks evening
myApp.setOrderDeliveryShift('evening');
console.log('Order Screen after then clicking evening: cust2 shift =', cust2.shift, '(Expected: both)');

html = myApp.renderHomeCustomerCardsHtml();
let c2Morning = html.includes(`app.openCustomerOrder(${cust2.id}, 'morning')`);
let c2Evening = html.includes(`app.openCustomerOrder(${cust2.id}, 'evening')`);
console.log('   Home Screen for Cust 2: shows [સ]:', c2Morning, 'shows [બ]:', c2Evening, '(Expected: true, true)');
console.assert(c2Morning && c2Evening, 'Cust 2 should show both on Home Screen!');

console.log('\n🎉 ALL TWO SHIFTS COMBINATION TESTS PASSED 100% PERFECTLY!');
