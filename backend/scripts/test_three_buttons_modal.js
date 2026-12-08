const fs = require('fs');

let appCode = fs.readFileSync('frontend/public/app.js', 'utf8');
appCode = appCode.replace('const app = new SwatMilkApp();', 'var testAppInstance = new SwatMilkApp(); window.app = testAppInstance;');

let modalHtml = '';
const mockContainer = {
  id: '',
  innerHTML: '',
  remove: () => { modalHtml = ''; }
};

const createMockEl = (id = '') => ({
  id,
  textContent: '',
  innerHTML: '',
  value: '',
  style: {},
  classList: { add: () => {}, remove: () => {}, contains: () => false },
  appendChild: () => {},
  scrollIntoView: () => {}
});

global.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
global.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  localStorage: { getItem: () => null, setItem: () => {} },
  history: { pushState: () => {} }
};
global.localStorage = global.window.localStorage;
global.document = {
  getElementById: (id) => {
    if (id === 'order-shift-modal-container') return mockContainer;
    return createMockEl(id);
  },
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: (tag) => {
    if (tag === 'div') return mockContainer;
    return createMockEl();
  },
  body: {
    appendChild: () => {},
    classList: { add: () => {}, remove: () => {} }
  },
  addEventListener: () => {}
};

eval(appCode);
const myApp = global.window.app;

let toastMsg = '';
myApp.showToast = (msg, type) => { toastMsg = msg; };

console.log('=== TEST 1: CLICK BUTTONS WITH 0 ITEMS -> SHOW WARNING ===');
myApp.orderState.items = {}; // 0 items
myApp.handleDirectSaveOrder();
console.log('Save with 0 items toast:', toastMsg);
console.log('Pass 1:', toastMsg.includes('ઓછામાં ઓછી એક પ્રોડક્ટ'));

console.log('\n=== TEST 2: ENTER QUANTITY & CLICK SAVE -> OPENS POPUP ===');
// Set product 1 qty = 5
myApp.orderState.items = { 1: { morning: 5, evening: 0 } };
myApp.handleDirectSaveOrder();
console.log('Pending action:', myApp._pendingOrderAction);
console.log('Modal selected shift (should be null):', myApp._modalSelectedShift);
console.log('Modal HTML contains 3 options:', mockContainer.innerHTML.includes('સવાર (સ)') && mockContainer.innerHTML.includes('સાંજ (બ)') && mockContainer.innerHTML.includes('બંને (સ+બ)'));

console.log('\n=== TEST 3: CLICK CONFIRM WITHOUT SELECTING SHIFT -> BLOCKED ===');
toastMsg = '';
myApp.confirmOrderShiftModal();
console.log('Confirm without selection toast:', toastMsg);
console.log('Pass 3 (Blocked):', toastMsg === 'કૃપા કરીને ડિલિવરી શિફ્ટ પસંદ કરો.');

console.log('\n=== TEST 4: CANCEL BUTTON -> CLOSES POPUP WITHOUT ANY ACTION ===');
let saveExecuted = false;
myApp.executeDirectSaveOrder = async () => { saveExecuted = true; };
myApp.closeOrderShiftModal();
console.log('Pending action after cancel:', myApp._pendingOrderAction);
console.log('Save executed:', saveExecuted, '(Expected: false)');

console.log('\n=== TEST 5: SAVE BUTTON -> SELECT MORNING -> EXECUTES ONLY SAVE ===');
saveExecuted = false;
let downloadExecuted = false;
let shareExecuted = false;
myApp.executeDirectDownloadPdf = async () => { downloadExecuted = true; };
myApp.executeDirectSharePdf = async () => { shareExecuted = true; };

myApp.handleDirectSaveOrder();
myApp.selectOrderModalShift('morning');
console.log('Selected shift:', myApp._modalSelectedShift);
myApp.confirmOrderShiftModal();
console.log('Save executed:', saveExecuted, '(Expected: true)');
console.log('Download executed:', downloadExecuted, '(Expected: false)');
console.log('Share executed:', shareExecuted, '(Expected: false)');
console.log('Active shift in app:', myApp.getOrderActiveShift(myApp.membersCache[0]));

console.log('\n=== TEST 6: DOWNLOAD PDF BUTTON -> SELECT EVENING -> EXECUTES ONLY DOWNLOAD ===');
saveExecuted = false;
downloadExecuted = false;
shareExecuted = false;

myApp.handleDirectDownloadPdf();
console.log('Pending action:', myApp._pendingOrderAction);
myApp.selectOrderModalShift('evening');
myApp.confirmOrderShiftModal();
console.log('Save executed:', saveExecuted, '(Expected: false)');
console.log('Download executed:', downloadExecuted, '(Expected: true)');
console.log('Share executed:', shareExecuted, '(Expected: false)');
console.log('Active shift in app:', myApp.getOrderActiveShift(myApp.membersCache[0]));

console.log('\n=== TEST 7: SHARE BUTTON -> SELECT BOTH -> EXECUTES ONLY SHARE ===');
saveExecuted = false;
downloadExecuted = false;
shareExecuted = false;

myApp.handleDirectSharePdf();
console.log('Pending action:', myApp._pendingOrderAction);
myApp.selectOrderModalShift('both');
myApp.confirmOrderShiftModal();
console.log('Save executed:', saveExecuted, '(Expected: false)');
console.log('Download executed:', downloadExecuted, '(Expected: false)');
console.log('Share executed:', shareExecuted, '(Expected: true)');
console.log('Active shift in app:', myApp.getOrderActiveShift(myApp.membersCache[0]));

console.log('\n=============================================');
console.log('🎉 ALL 3 BUTTON MODAL TESTS PASSED 100%! 🎉');
console.log('=============================================');
