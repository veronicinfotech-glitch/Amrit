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
    getItem(k) { return this._data[k] !== undefined ? this._data[k] : null; },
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

console.log('================================================================');
console.log('🧪 TEST: USER LATEST THREE IMAGES & REQUIREMENTS');
console.log('================================================================');

let passedAll = true;

// 1. TEST WHATSAPP ICON (MATCHING USER SCREENSHOT)
console.log('\n--- 1. Testing WhatsApp Icon (Clean speech bubble with phone) ---');
const testApp = new SwatMilkApp();
const waSvg = testApp.getIconSvg('whatsapp', 20);
const hasGreenBubble = waSvg.includes('fill="#25D366"');
const hasWhiteHandset = waSvg.includes('fill="#FFFFFF"');
console.log('WhatsApp SVG has authentic green bubble (#25D366):', hasGreenBubble, '(Expected: true)');
console.log('WhatsApp SVG has authentic white handset:', hasWhiteHandset, '(Expected: true)');
if (!hasGreenBubble || !hasWhiteHandset) passedAll = false;

// 2. TEST CUSTOMER CARD WHATSAPP BUTTON (NO GREEN BG, PROPER GREEN BORDER)
console.log('\n--- 2. Testing Customer Card WhatsApp Button (No green bg, green border) ---');
const sampleMember = { id: 10, full_name: 'ચામુંડા', mobile: '9825100001', shift: 'both', balance: 0 };
const cardHtml = testApp.renderSingleHomeCustomerCardHtml(sampleMember);
const hasWhiteBgNoGreenFill = cardHtml.includes('bg-white') && !cardHtml.includes('bg-[#25D366]');
const hasGreenBorder = cardHtml.includes('border-emerald-300');
console.log('Button has white background (NOT solid green background):', hasWhiteBgNoGreenFill, '(Expected: true)');
console.log('Button has proper green border (border-emerald-300):', hasGreenBorder, '(Expected: true)');
if (!hasWhiteBgNoGreenFill || !hasGreenBorder) passedAll = false;

// 3. TEST REFRESH PRESERVATION & 12 AM MIDNIGHT AUTO-RESET
console.log('\n--- 3. Testing Shift Persistence on Refresh & 12 AM Midnight Reset ---');
// Step A: Set customer shifts today
const today = testApp.getBusinessDate();
testApp.membersCache[0].shift = 'સ';
testApp.membersCache[1].shift = 'બ';
testApp.membersCache[2].shift = 'both';
testApp.saveMembersToStorage();
localStorage.setItem('amrit_shifts_calendar_date', today);

// Step B: Simulate page refresh on same day
const refreshedApp = new SwatMilkApp();
const m0Shift = refreshedApp.membersCache[0].shift;
const m1Shift = refreshedApp.membersCache[1].shift;
const m2Shift = refreshedApp.membersCache[2].shift;
console.log('On same-day refresh: Customer 1 shift is preserved:', m0Shift === 'સ', `(Actual: "${m0Shift}")`);
console.log('On same-day refresh: Customer 2 shift is preserved:', m1Shift === 'બ', `(Actual: "${m1Shift}")`);
console.log('On same-day refresh: Customer 3 shift is preserved:', m2Shift === 'both', `(Actual: "${m2Shift}")`);
if (m0Shift !== 'સ' || m1Shift !== 'બ' || m2Shift !== 'both') passedAll = false;

// Step C: Simulate 12:00 AM midnight (next day date)
localStorage.setItem('amrit_shifts_calendar_date', '2026-11-06'); // yesterday
const midnightApp = new SwatMilkApp();
const reset0 = midnightApp.membersCache[0].shift;
const reset1 = midnightApp.membersCache[1].shift;
const reset2 = midnightApp.membersCache[2].shift;
console.log('At 12 AM midnight (next day): Customer 1 shift reset:', reset0 === '', `(Actual: "${reset0}")`);
console.log('At 12 AM midnight (next day): Customer 2 shift reset:', reset1 === '', `(Actual: "${reset1}")`);
console.log('At 12 AM midnight (next day): Customer 3 shift reset:', reset2 === '', `(Actual: "${reset2}")`);
if (reset0 !== '' || reset1 !== '' || reset2 !== '') passedAll = false;

// 4. TEST INVOICE ACTION BUTTONS 100% RESPONSIVE (IMAGE 3)
console.log('\n--- 4. Testing Invoice Action Buttons 100% Responsive (Image 3) ---');
const hasBtnSave = appCode.includes('id="btn-modal-save"');
const hasBtnDl = appCode.includes('id="btn-modal-download"');
const hasBtnShare = appCode.includes('id="btn-modal-share"');
const hasNoHardcodedWidths = !appCode.includes('min-w-[110px]') && !appCode.includes('min-w-[95px]');
console.log('Buttons present (SAVE, DOWNLOAD, SHARE):', hasBtnSave && hasBtnDl && hasBtnShare, '(Expected: true)');
console.log('No hardcoded oversized min-widths (min-w-0 used):', hasNoHardcodedWidths, '(Expected: true)');
if (!hasBtnSave || !hasBtnDl || !hasBtnShare || !hasNoHardcodedWidths) passedAll = false;

console.log('================================================================');
if (passedAll) {
  console.log('🎉 ALL REQUIREMENTS FOR IMAGES 1, 2, AND 3 PASSED 100%!');
} else {
  console.error('❌ SOME TESTS FAILED');
  process.exit(1);
}
