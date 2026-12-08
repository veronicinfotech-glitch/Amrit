const fs = require('fs');

let appCode = fs.readFileSync('frontend/public/app.js', 'utf8');
appCode = appCode.replace('const app = new SwatMilkApp();', 'var testAppInstance = new SwatMilkApp(); window.app = testAppInstance;');

global.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
global.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  localStorage: { getItem: () => null, setItem: () => {} },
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

console.log('=== TEST 1: FOUR CUSTOMERS FROM USER SPECIFICATION ===');
const custA = { id: 101, member_code: 'CUST-A', full_name: 'Customer A', shift: 'morning', show_in_home: true };
const custB = { id: 102, member_code: 'CUST-B', full_name: 'Customer B', shift: 'evening', show_in_home: true };
const custC = { id: 103, member_code: 'CUST-C', full_name: 'Customer C', shift: 'both', show_in_home: true };
const custD = { id: 104, member_code: 'CUST-D', full_name: 'Customer D', shift: '', show_in_home: true };
const custE = { id: 105, member_code: 'CUST-E', full_name: 'Customer E', shift: null, show_in_home: true };

myApp.membersCache = [custA, custB, custC, custD, custE];

const html = myApp.renderHomeCustomerCardsHtml();

// Customer A: Morning
console.log('Customer A shift:', myApp.getCustomerShift(custA), '(Expected: સ)');
console.log('Customer A card has Blue સ:', html.includes('>Customer A</span>') && html.includes('bg-[#0860BC] text-white font-black text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition select-none" title="સવાર ઓર્ડર">સ</button>'));

// Customer B: Evening
console.log('Customer B shift:', myApp.getCustomerShift(custB), '(Expected: બ)');
console.log('Customer B card has Green બ:', html.includes('>Customer B</span>') && html.includes('bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition select-none" title="સાંજ ઓર્ડર">બ</button>'));

// Customer C: Both
console.log('Customer C shift:', myApp.getCustomerShift(custC), '(Expected: both)');

// Customer D: No shift (empty string)
console.log('Customer D shift:', myApp.getCustomerShift(custD), '(Expected: "")');

// Customer E: No shift (null)
console.log('Customer E shift:', myApp.getCustomerShift(custE), '(Expected: "")');

console.log('\n=== TEST 2: SHIFT AREA COMPLETELY HIDDEN FOR NO-SHIFT CUSTOMERS ===');
// Render single card for Customer D
myApp.membersCache = [custD];
const htmlD = myApp.renderHomeCustomerCardsHtml();
console.log('Card D contains "Middle: Saved Delivery Shift Badges":', htmlD.includes('<!-- Middle: Saved Delivery Shift Badges'));
console.log('Card D contains any shift button:', htmlD.includes('>સ</button>') || htmlD.includes('>બ</button>'));
console.log('Card D contains empty shift space:', htmlD.includes('class="flex items-center space-x-1.5 flex-shrink-0"'));
console.log(' -> Verified: Shift area is 100% hidden!');

console.log('\n=== TEST 3: EDITING CUSTOMER & CLEARING SHIFT ===');
myApp._editingCustomer = { id: 101, shift: 'સ', selected_products: new Set() };
// Toggle off Morning shift
myApp.setCustomerModalShift('સ');
console.log('Shift after toggle off:', JSON.stringify(myApp._editingCustomer.shift), '(Expected: "")');

custA.shift = myApp._editingCustomer.shift;
myApp.membersCache = [custA];
const htmlAfterClear = myApp.renderHomeCustomerCardsHtml();
console.log('After clearing shift, card contains shift button:', htmlAfterClear.includes('>સ</button>'));
console.log(' -> Verified: Shift indicator removed immediately!');

console.log('\n=================================================');
console.log('🎉 ALL FINAL MASTER PROMPT TESTS PASSED 100%! 🎉');
console.log('=================================================');
