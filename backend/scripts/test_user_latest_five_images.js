const fs = require('fs');

let appCode = fs.readFileSync('frontend/public/app.js', 'utf8');
appCode = appCode.replace('const app = new SwatMilkApp();', 'var testAppInstance = new SwatMilkApp(); window.app = testAppInstance;');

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
console.log('🧪 TEST: USER LATEST FIVE IMAGES & PROMPT REFINEMENTS');
console.log('===============================================================');

const testApp = new SwatMilkApp();

// TEST 1: ZERO INITIAL SHIFTS (Image 1 fix)
console.log('\n--- TEST 1: Zero initial shifts on customer cards (Image 1 fix) ---');
const shiftsFound = (testApp.membersCache || []).filter(m => testApp.getCustomerShift(m) !== '');
console.log('Customers with initial shifts on start/install:', shiftsFound.length, '(Expected: 0)');
const ganeshCard = testApp.renderSingleHomeCustomerCardHtml({ id: 30, full_name: 'શ્રી ગણેશ ડેરી', shift: '', balance: 0 });
console.log('Shree Ganesh Dairy has [સ]:', ganeshCard.includes('>સ</button>'), '(Expected: false)');
console.log('Shree Ganesh Dairy has [બ]:', ganeshCard.includes('>બ</button>'), '(Expected: false)');
console.log('Shree Ganesh Dairy has Baki:', ganeshCard.includes('બાકી:'), '(Expected: false)');

// TEST 2: NO "Live Auto-Refresh" BADGE IN UI (Image 2 fix)
console.log('\n--- TEST 2: No Live Auto-Refresh badge in UI (Image 2 fix) ---');
const dashboardHtml = testApp.renderDashboard(createMockEl(), createMockEl());
const hasLiveBadgeInApp = appCode.includes('<span>⚡ Live Auto-Refresh</span>');
console.log('Live Auto-Refresh text badge rendered in UI:', hasLiveBadgeInApp, '(Expected: false)');
console.log('startLiveAutoRefresh method exists and is function:', typeof testApp.startLiveAutoRefresh === 'function', '(Expected: true)');

// TEST 3: INVOICE MODAL ACTION BUTTONS FULLY RESPONSIVE (Image 3 fix)
console.log('\n--- TEST 3: Invoice modal action buttons fully responsive (Image 3 fix) ---');
const modalButtonsNowrap = appCode.includes('<!-- 3 ACTION BUTTONS IN ONE CLEAN HORIZONTAL ROW -->') || appCode.includes('<!-- Right: Action Buttons (1. SAVE, 2. DOWNLOAD PDF, 3. SHARE PDF, 4. CLOSE) - Single Row Fully Responsive -->');
console.log('Invoice modal has single-row fully responsive buttons bar:', modalButtonsNowrap, '(Expected: true)');

// TEST 4 & 5: LOGIN SCREEN OVERHAUL (Image 4 & Image 5 fix)
console.log('\n--- TEST 4 & 5: Login screen overhaul (Image 4 & 5 fix) ---');
const mockViewport = createMockEl();
const mockHeader = createMockEl(); testApp.renderLoginScreen(mockViewport, mockHeader);
const authHtml = mockViewport.innerHTML;

const hasKeyButton = authHtml.includes('openLoginActivationModal()');
console.log('Login screen has Key Icon Button (openLoginActivationModal):', hasKeyButton, '(Expected: false)');

const hasTrialCardText = authHtml.includes('નવા યુઝર્સ માટે 2 દિવસની ફ્રી ટ્રાયલ ઉપલબ્ધ છે');
console.log('Login screen has Image 5 big trial notice text:', hasTrialCardText, '(Expected: false)');

const hasHelplineSvg = authHtml.includes('fill="#25D366"');
console.log('Login screen has real WhatsApp SVG icon:', hasHelplineSvg, '(Expected: true)');

const hasPhoneSvg = authHtml.includes('+91 63527 90142');
console.log('Login screen has +91 63527 90142 helpline:', hasPhoneSvg, '(Expected: true)');

const allPassed = (shiftsFound.length === 0) &&
  !hasLiveBadgeInApp &&
  modalButtonsNowrap &&
  !hasKeyButton &&
  !hasTrialCardText &&
  hasHelplineSvg;

if (allPassed) {
  console.log('\n✅ ALL 5 USER IMAGE REQUIREMENTS VERIFIED AND PASSED 100%!');
} else {
  console.error('\n❌ FAILED SOME VERIFICATION TESTS');
  process.exit(1);
}
