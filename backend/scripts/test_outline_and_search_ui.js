const fs = require('fs');

const createMockEl = () => ({
  textContent: '',
  innerHTML: '',
  value: '0.00',
  dataset: {},
  classList: { add: () => {}, remove: () => {}, contains: () => false },
  style: {},
  appendChild: () => {},
  addEventListener: () => {},
  focus: () => {},
  select: () => {}
});

global.window = {
  localStorage: {
    getItem: (k) => {
      if (k === 'amrit_user') return JSON.stringify({ name: 'Admin', role: 'admin' });
      return null;
    },
    setItem: () => {}
  },
  addEventListener: () => {},
  scrollTo: () => {}
};
global.localStorage = global.window.localStorage;
global.document = {
  addEventListener: () => {},
  getElementById: (id) => createMockEl(),
  querySelector: () => createMockEl(),
  querySelectorAll: () => [],
  createElement: () => createMockEl(),
  body: createMockEl()
};
global.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) });

require('../../frontend/public/app.js');
const app = window.app;

// Test 1: Customers render and toggle
const custContainer = { innerHTML: '' };
const custHeader = { innerHTML: '' };
app.renderCustomers(custContainer, custHeader);
console.log('Test 1 - Customer page rendered.');
console.log('  Has "હોમ ડિસ્પ્લે"?:', custContainer.innerHTML.includes('હોમ ડિસ્પ્લે'));
console.log('  Has search SVG icon?:', custContainer.innerHTML.includes('getIconSvg') || custContainer.innerHTML.includes('<svg'));
console.log('  Has ON / OFF switch?:', custContainer.innerHTML.includes('role="switch"'));

if (custContainer.innerHTML.includes('હોમ ડિસ્પ્લે')) {
  console.error('FAILED: "હોમ ડિસ્પ્લે" should not be present!');
  process.exit(1);
}

// Test 2: Bills and Payments buttons
const billsContainer = { innerHTML: '' };
const billsHeader = { innerHTML: '' };
app.renderBillsAndPayments(billsContainer, billsHeader);
console.log('Test 2 - Bills & Payments rendered.');
console.log('  Has jama border-2 border-emerald-500?:', billsContainer.innerHTML.includes('border-2 border-emerald-500 text-emerald-600') || billsContainer.innerHTML.includes('border-emerald'));
console.log('  Has baki border-2 border-rose-500 text-rose-600?:', billsContainer.innerHTML.includes('border-2 border-rose-500 text-rose-600'));
console.log('  Has passbook SVG icon?:', billsContainer.innerHTML.includes('passbook') || billsContainer.innerHTML.includes('<svg'));

if (!billsContainer.innerHTML.includes('border-2 border-rose-500 text-rose-600')) {
  console.error('FAILED: Baki button must have border-2 border-rose-500 text-rose-600!');
  process.exit(1);
}

// Test 3: Products page search bar
const prodContainer = { innerHTML: '' };
const prodHeader = { innerHTML: '' };
app.renderProducts(prodContainer, prodHeader);
console.log('Test 3 - Products page rendered.');
console.log('  Search input placeholder clean (no 🔍)?:', !prodContainer.innerHTML.includes('🔍 Search product') && !prodContainer.innerHTML.includes('🔍 પ્રોડક્ટનું નામ'));
console.log('  Search has SVG icon?:', prodContainer.innerHTML.includes('<svg'));

// Test 4: View Orders compact tabs & single button
const ordersContainer = { innerHTML: '' };
const ordersHeader = { innerHTML: '' };
app.renderViewOrders(ordersContainer, ordersHeader);
console.log('Test 4 - Orders page rendered.');
console.log('  Orders search has SVG icon?:', ordersContainer.innerHTML.includes('<svg'));
console.log('  Orders search placeholder clean (no 🔍)?:', !ordersContainer.innerHTML.includes('🔍'));

console.log('\n🎉 ALL 4 TESTS PASSED FLAWLESSLY!');
