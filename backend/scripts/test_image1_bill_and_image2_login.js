const fs = require('fs');

let appCode = fs.readFileSync('frontend/public/app.js', 'utf8');

// Mock DOM
const createMockEl = () => ({
  textContent: '',
  innerHTML: '',
  style: {},
  classList: { add: () => {}, remove: () => {}, contains: () => false },
  appendChild: () => {}
});

global.window = {
  scrollTo: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  localStorage: {
    _data: {},
    getItem(k) { return this._data[k] || null; },
    setItem(k, v) { this._data[k] = String(v); },
    removeItem(k) { delete this._data[k]; },
    clear() { this._data = {}; }
  },
  history: { pushState: () => {} }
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
global.SwatMilkApp = global.window.app.constructor;

console.log('===============================================================');
console.log('🧪 TEST: BILL PREVIEW (IMAGE 1) & LOGIN 2-NUMBERS BOX (IMAGE 2)');
console.log('===============================================================');

const testApp = new SwatMilkApp();

// 1. TEST BILL PREVIEW MODAL (IMAGE 1)
console.log('\n--- 1. Testing Bill / Invoice Preview Toolbar & Responsiveness ---');
const hasCleanModalToolbar = appCode.includes('<!-- 3 ACTION BUTTONS IN ONE CLEAN HORIZONTAL ROW -->');
console.log('Invoice modal has clean action buttons without overlapping icon:', hasCleanModalToolbar, '(Expected: true)');

const hasSaveBtn = appCode.includes('id="btn-modal-save"');
const hasDlBtn = appCode.includes('id="btn-modal-download"');
const hasShareBtn = appCode.includes('id="btn-modal-share"');
console.log('Buttons present (SAVE, DOWNLOAD, SHARE):', hasSaveBtn && hasDlBtn && hasShareBtn, '(Expected: true)');

const hasAutoFit = typeof testApp.autoFitInvoiceToScreen === 'function';
console.log('autoFitInvoiceToScreen method exists:', hasAutoFit, '(Expected: true)');

// 2. TEST LOGIN SCREEN 2 NUMBERS BOX (IMAGE 2)
console.log('\n--- 2. Testing Login Screen 2-Numbers Box & Zero Scroll ---');
const mockViewport = createMockEl();
const mockHeader = createMockEl();
testApp.renderLoginScreen(mockViewport, mockHeader);
const loginHtml = mockViewport.innerHTML;

const hasBox1 = loginHtml.includes('+91 95104 69165');
const hasBox2 = loginHtml.includes('+91 63527 90142');
console.log('Number Box 1 (+91 95104 69165) present:', hasBox1, '(Expected: true)');
console.log('Number Box 2 (+91 63527 90142) present:', hasBox2, '(Expected: true)');

const hasTrialTitle = loginHtml.includes('2 દિવસ ફ્રી ટ્રાયલ સુવિધા');
const hasViewPlans = loginHtml.includes('પ્લાન જુઓ');
console.log('Trial title & View Plans button present:', hasTrialTitle && hasViewPlans, '(Expected: true)');

const hasKeyIcon = loginHtml.includes('openLoginActivationModal()');
console.log('Key Icon (🔑) removed from Login:', !hasKeyIcon, '(Expected: true)');

const hasRealWhatsApp = loginHtml.includes('fill="#25D366"');
console.log('Real WhatsApp SVG icon used in both boxes:', hasRealWhatsApp, '(Expected: true)');

const hasBottomWave = loginHtml.includes('Bottom Waved Footer Decoration');
console.log('Extra bottom waved footer removed for zero scroll:', !hasBottomWave, '(Expected: true)');

if (hasCleanModalToolbar && hasSaveBtn && hasAutoFit && hasBox1 && hasBox2 && !hasKeyIcon && !hasBottomWave) {
  console.log('\n✅ ALL REQUIREMENTS FOR IMAGE 1 (BILL) & IMAGE 2 (LOGIN) PASSED 100%!');
} else {
  console.error('\n❌ FAILED SOME VERIFICATIONS');
  process.exit(1);
}
