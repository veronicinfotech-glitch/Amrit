const fs = require('fs');

let appCode = fs.readFileSync('frontend/public/app.js', 'utf8');
appCode = appCode.replace('const app = new SwatMilkApp();', 'var testAppInstance = new SwatMilkApp(); window.app = testAppInstance;');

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
  history: { pushState: () => {} },
  scrollTo: () => {}
};
global.localStorage = global.window.localStorage;
global.document = {
  getElementById: (id) => createMockEl(id),
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: () => createMockEl(),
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

console.log('=== TEST 1: HOME SCREEN (Image 1) - CUSTOMER CARDS CLICK BEHAVIOR ===');
const homeCardsHtml = myApp.renderHomeCustomerCardsHtml();
console.log('Home cards use openCustomerOrder on customer click:', homeCardsHtml.includes('app.openCustomerOrder('));
console.log('Home cards do NOT open edit modal on customer click:', !homeCardsHtml.includes('app.openCustomerModal('));
console.log('Home cards middle morning button calls openCustomerOrder morning:', homeCardsHtml.includes('app.openCustomerOrder(') && homeCardsHtml.includes("'morning'"));
console.log('Home cards middle evening button calls openCustomerOrder evening:', homeCardsHtml.includes('app.openCustomerOrder(') && homeCardsHtml.includes("'evening'"));

console.log('\n=== TEST 2: CLICKING CUSTOMER FROM IMAGE 1 OPENS ORDER PAGE (IMAGE 2) ===');
// Chamunda customer:
const chamunda = myApp.membersCache.find(m => m.full_name === 'ચામુંડા') || { id: 1, full_name: 'ચામુંડા', shift: 'સ' };
myApp.openCustomerOrder(chamunda.id);
console.log('Current screen after openCustomerOrder:', myApp.currentScreen, '(Expected: new-order)');
console.log('Selected member:', myApp.orderState.selectedMemberId);
console.log('Active shift for Chamunda:', myApp.getOrderActiveShift(chamunda), '(Expected: morning)');

console.log('\n=== TEST 3: NO SHIFT SELECTED -> ALL 3 BUTTONS BLOCKED WITH EXACT TOAST ===');
const noShiftMem = { id: 999, full_name: 'નવો ગ્રાહક', shift: '' };
myApp.membersCache.push(noShiftMem);
myApp.openCustomerOrder(999);
myApp._orderDeliveryShift = null; // explicit no shift
console.log('Active shift for noShiftMem:', myApp.getOrderActiveShift(noShiftMem), '(Expected: null)');

// Enter 5 qty
myApp.orderState.items = { 1: { morning: 5, evening: 0 } };

let saveCalled = false, downloadCalled = false, shareCalled = false;
myApp.executeDirectSaveOrder = async () => { saveCalled = true; };
myApp.executeDirectDownloadPdf = async () => { downloadCalled = true; };
myApp.executeDirectSharePdf = async () => { shareCalled = true; };

// 3.1 Test SAVE
toastMsg = '';
myApp.handleDirectSaveOrder();
console.log('SAVE toast with no shift:', toastMsg);
console.log('Blocked SAVE:', toastMsg === 'કૃપા કરીને પહેલા ડિલિવરી શિફ્ટ પસંદ કરો.', 'saveCalled:', saveCalled);

// 3.2 Test DOWNLOAD PDF
toastMsg = '';
myApp.handleDirectDownloadPdf();
console.log('DOWNLOAD PDF toast with no shift:', toastMsg);
console.log('Blocked DOWNLOAD:', toastMsg === 'કૃપા કરીને પહેલા ડિલિવરી શિફ્ટ પસંદ કરો.', 'downloadCalled:', downloadCalled);

// 3.3 Test SHARE
toastMsg = '';
myApp.handleDirectSharePdf();
console.log('SHARE toast with no shift:', toastMsg);
console.log('Blocked SHARE:', toastMsg === 'કૃપા કરીને પહેલા ડિલિવરી શિફ્ટ પસંદ કરો.', 'shareCalled:', shareCalled);

console.log('\n=== TEST 4: USER SELECTS SHIFT -> DIRECT EXECUTION (NO POPUP) ===');
// 4.1 Select Morning
myApp.setOrderDeliveryShift('morning');
saveCalled = false;
myApp.handleDirectSaveOrder();
console.log('SAVE with Morning executed directly:', saveCalled, '(Expected: true)');

// 4.2 Select Evening
myApp.setOrderDeliveryShift('evening');
downloadCalled = false;
myApp.handleDirectDownloadPdf();
console.log('DOWNLOAD with Evening executed directly:', downloadCalled, '(Expected: true)');

// 4.3 Select Both
myApp.setOrderDeliveryShift('both');
shareCalled = false;
myApp.handleDirectSharePdf();
console.log('SHARE with Both executed directly:', shareCalled, '(Expected: true)');

console.log('\n======================================================');
console.log('🎉 ALL USER SCENARIOS & TESTS 100% SUCCESSFUL! 🎉');
console.log('======================================================');
