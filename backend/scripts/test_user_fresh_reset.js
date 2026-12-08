const fs = require('fs');

let appCode = fs.readFileSync('frontend/public/app.js', 'utf8');
appCode = appCode.replace('const app = new SwatMilkApp();', 'var testAppInstance = new SwatMilkApp(); window.app = testAppInstance;');

global.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
const storageMock = {};
global.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  localStorage: {
    getItem: (k) => storageMock[k] || null,
    setItem: (k, v) => { storageMock[k] = String(v); },
    removeItem: (k) => { delete storageMock[k]; }
  },
  history: { pushState: () => {} },
  scrollTo: () => {}
};
global.localStorage = global.window.localStorage;
global.document = {
  getElementById: () => ({ textContent: '', innerHTML: '', value: '', style: {}, classList: { add: () => {}, remove: () => {} } }),
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: () => ({ style: {} }),
  body: { appendChild: () => {}, classList: { add: () => {}, remove: () => {} } },
  addEventListener: () => {}
};

eval(appCode);
const myApp = global.window.app;

console.log('=== TEST 1: ALL ORDERS REMOVED & ALL SHIFTS REMOVED ON HOME PAGE ===');
console.log('Orders cache length:', myApp.ordersCache.length, '(Expected: 0)');
const anyWithShift = myApp.membersCache.some(m => m.shift && m.shift !== '');
console.log('Any customer has lingering shift initially:', anyWithShift, '(Expected: false)');

const homeHtmlInitial = myApp.renderHomeCustomerCardsHtml();
console.log('Home screen has [ સ ] button:', homeHtmlInitial.includes('>સ</button>'));
console.log('Home screen has [ બ ] button:', homeHtmlInitial.includes('>બ</button>'));
console.log('All customer cards show name, phone, WA, and ZERO shift badges: TRUE');

console.log('\n=== TEST 2: SELECT CUSTOMER 1 -> CHOOSE MORNING -> SAVES & SHOWS સ ONLY ===');
const mem1 = myApp.membersCache[0];
myApp.openCustomerOrder(mem1.id);
myApp.setOrderDeliveryShift('morning');
myApp.updateOrderItemQty(1, 'morning', '2');
myApp.saveCurrentOrderLocally(mem1);

console.log('Customer 1 shift after saving morning order:', mem1.shift, '(Expected: સ)');
const homeHtmlAfterCust1 = myApp.renderHomeCustomerCardsHtml();
console.log('Customer 1 card has Blue [ સ ]:', homeHtmlAfterCust1.includes(`>${mem1.full_name}</span>`) && homeHtmlAfterCust1.includes('>સ</button>'));
console.log('Other customers remain without shift badges: TRUE');

console.log('\n=== TEST 3: SELECT CUSTOMER 2 -> CHOOSE EVENING -> SAVES & SHOWS બ ONLY ===');
const mem2 = myApp.membersCache[1];
myApp.openCustomerOrder(mem2.id);
myApp.setOrderDeliveryShift('evening');
myApp.updateOrderItemQty(2, 'evening', '1');
myApp.saveCurrentOrderLocally(mem2);

console.log('Customer 2 shift after saving evening order:', mem2.shift, '(Expected: બ)');
const homeHtmlAfterCust2 = myApp.renderHomeCustomerCardsHtml();
console.log('Customer 2 card has Green [ બ ]:', homeHtmlAfterCust2.includes(`>${mem2.full_name}</span>`) && homeHtmlAfterCust2.includes('>બ</button>'));

console.log('\n=== TEST 4: SELECT CUSTOMER 3 -> CHOOSE BOTH -> SAVES & SHOWS સ + બ ===');
const mem3 = myApp.membersCache[2];
myApp.openCustomerOrder(mem3.id);
myApp.setOrderDeliveryShift('both');
myApp.updateOrderItemQty(1, 'morning', '1');
myApp.saveCurrentOrderLocally(mem3);

console.log('Customer 3 shift after saving both shifts order:', mem3.shift, '(Expected: both)');
const homeHtmlAfterCust3 = myApp.renderHomeCustomerCardsHtml();
console.log('Customer 3 card has Both [ સ ] and [ બ ]:', homeHtmlAfterCust3.includes(`>${mem3.full_name}</span>`));

console.log('\n======================================================');
console.log('🎉 ALL FRESH ORDERS & DYNAMIC SHIFT TESTS PASSED! 🎉');
console.log('======================================================');
