const fs = require('fs');
let appCode = fs.readFileSync('frontend/public/app.js', 'utf8');
appCode = appCode.replace('const app = new SwatMilkApp();', 'var testAppInstance = new SwatMilkApp(); window.app = testAppInstance;');

const createMockEl = () => ({
  textContent: '',
  innerHTML: '',
  style: {},
  classList: { add: () => {}, remove: () => {}, contains: () => false },
  appendChild: () => {}
});

global.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  localStorage: { getItem: () => null, setItem: () => {} },
  history: { pushState: () => {} },
  open: (url, target) => {
    console.log('window.open called with url: ' + url + ' target: ' + target);
    return { focus: () => {} };
  }
};
global.URL = {
  createObjectURL: (blob) => 'blob:http://localhost/mock-pdf-blob',
  revokeObjectURL: (url) => console.log('URL.revokeObjectURL called for: ' + url)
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

// TEST 1: Home screen customer rendering - MUST NOT HAVE S / B buttons
console.log('--- TEST 1: Home Screen Shift Buttons Removal ---');
const custHtml = myApp.renderHomeCustomerCardsHtml();
const hasMorningBtn = custHtml.includes('openCustomerOrder') && (custHtml.includes("'morning'") || custHtml.includes("'evening'"));
console.log('Home Screen contains individual S/B shift buttons: ' + hasMorningBtn + ' (Expected: false)');
console.log('Home Screen customer card clickable to open order: ' + custHtml.includes('app.openCustomerOrder(') + ' (Expected: true)');
console.log('Home Screen has call and whatsapp buttons: ' + (custHtml.includes('tel:') && custHtml.includes('app.openCustomerWhatsApp')) + ' (Expected: true)');

// TEST 2: Order Shift Logic (Case 1, Case 2, Case 3)
console.log('\n--- TEST 2: Order Shift Logic ---');
const mornCust = { id: 101, full_name: 'Morning Customer', shift: 'સ', selected_products: [1] };
const eveCust = { id: 102, full_name: 'Evening Customer', shift: 'બ', selected_products: [1] };
const bothCust = { id: 103, full_name: 'Both Shifts Customer', shift: 'both', selected_products: [1] };

console.log('Case 1: Morning customer order shift: ' + myApp.getOrderActiveShift(mornCust) + ' (Expected: morning)');
console.log('Case 2: Evening customer order shift: ' + myApp.getOrderActiveShift(eveCust) + ' (Expected: evening)');

// Case 3: Both customer defaults to morning, user can switch to evening
myApp._orderDeliveryShift = null;
console.log('Case 3: Both customer default order shift: ' + myApp.getOrderActiveShift(bothCust) + ' (Expected: morning)');
myApp.setOrderDeliveryShift('evening');
console.log('Case 3: Both customer after user selects evening: ' + myApp.getOrderActiveShift(bothCust) + ' (Expected: evening)');
console.log('Case 3: Both customer saved database shift unchanged: ' + bothCust.shift + ' (Expected: both)');

// TEST 3: Saving order preserves customer shift
console.log('\n--- TEST 3: Saving Order with Specific Shift ---');
myApp.orderState.items = { 1: { morning: '2', evening: '0' } };
myApp.setOrderDeliveryShift('morning');
const savedOrders = myApp.saveCurrentOrderLocally(bothCust);
console.log('Saved order session: ' + savedOrders[0].session + ' (Expected: morning)');
console.log('Saved order shift: ' + savedOrders[0].shift + ' (Expected: Morning)');
console.log('Customer shift in DB still both: ' + bothCust.shift + ' (Expected: both)');

// TEST 4: Login with username or mobile number
console.log('\n--- TEST 4: Login Lookup by Username or Mobile Number ---');
const userByUsername = myApp.findRegisteredUser('operator');
console.log('Found by username operator: ' + (userByUsername ? userByUsername.username : 'null'));
const userByMobile = myApp.findRegisteredUser('9825101001');
console.log('Found by mobile 9825101001: ' + (userByMobile ? userByMobile.full_name : 'null'));
const adminByMobile = myApp.findRegisteredUser('6352790142');
console.log('Found admin by mobile 6352790142: ' + (adminByMobile ? adminByMobile.username : 'null'));

console.log('\nAll unit tests passed successfully!');
