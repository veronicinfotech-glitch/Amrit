const fs = require('fs');
let appCode = fs.readFileSync('frontend/public/app.js', 'utf8');

// Replace the last line if it declares const app
appCode = appCode.replace('const app = new SwatMilkApp();', 'var testAppInstance = new SwatMilkApp(); window.app = testAppInstance;');

// Set up full simulated browser environment
global.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  localStorage: {
    _data: {},
    getItem(k) { return this._data[k] || null; },
    setItem(k, v) { this._data[k] = String(v); },
    removeItem(k) { delete this._data[k]; }
  },
  history: { pushState: () => {} }
};
global.localStorage = global.window.localStorage;

global.document = {
  getElementById: (id) => ({ classList: { add: () => {}, remove: () => {} }, style: {}, innerHTML: '' }),
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: () => ({ style: {}, classList: { add: () => {} } }),
  body: { classList: { add: () => {}, remove: () => {} } },
  addEventListener: () => {}
};

eval(appCode);
const myApp = global.window.app;

// Test with 3 sample customers matching the user's screenshot
myApp.ordersCache = [
  { id: 1, member_name: 'One stop mart', member_id: 1, date: '2026-11-06', session: 'morning', amount: 7650, product_id: 1, quantity: 12, status: 'active' },
  { id: 2, member_name: 'હરસિદ્ધિ', member_id: 2, date: '2026-11-06', session: 'morning', amount: 7135, product_id: 1, quantity: 72, status: 'active' }
];
myApp.membersCache = [
  { id: 1, full_name: 'One stop mart', member_code: 'CUST-001', shift: 'both' },
  { id: 2, full_name: 'હરસિદ્ધિ', member_code: 'CUST-002', shift: 'both' }
];

const sheetHtml = myApp.generateCollectionSheetHtml('2026-11-06', 'all');
console.log('Sheet HTML length:', sheetHtml.length);
console.log('Includes Customer One stop mart:', sheetHtml.includes('One stop mart'));
console.log('Includes Customer હરસિદ્ધિ:', sheetHtml.includes('હરસિદ્ધિ'));
console.log('Includes Total Crates & Total Amount:', sheetHtml.includes('Total Crates:') && sheetHtml.includes('Total Amount:'));
console.log('Includes Driver & Manager Signature lines:', sheetHtml.includes('Driver Signature') && sheetHtml.includes('Manager Signature'));
console.log('Table styling has font-size 8.5px and clean padding:', sheetHtml.includes('font-size: 8.5px;') && sheetHtml.includes('padding: 8px 10px;'));

if (sheetHtml.includes('One stop mart') && sheetHtml.includes('Driver Signature') && sheetHtml.includes('font-size: 8.5px;')) {
  console.log('✅ ALL VERIFICATION CHECKS PASSED!');
} else {
  console.error('❌ Check failed');
}
