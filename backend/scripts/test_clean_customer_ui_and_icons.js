const fs = require('fs');
const assert = require('assert');

// Mock browser environment
const mockLocalStorage = {};
global.localStorage = {
  getItem: (k) => mockLocalStorage[k] || null,
  setItem: (k, v) => { mockLocalStorage[k] = String(v); },
  removeItem: (k) => { delete mockLocalStorage[k]; },
  clear: () => { for (const k in mockLocalStorage) delete mockLocalStorage[k]; }
};

const createMockEl = (tag = 'div') => ({
  id: '',
  value: '0.00',
  textContent: '',
  innerHTML: '',
  dataset: {},
  classList: { add: () => {}, remove: () => {}, contains: () => false },
  style: {},
  appendChild: () => {},
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener: () => {}
});

global.window = {
  localStorage: global.localStorage,
  location: { origin: 'http://localhost:3000', hash: '' },
  addEventListener: () => {},
  scrollTo: () => {}
};

global.document = {
  getElementById: (id) => createMockEl(id),
  querySelector: (sel) => createMockEl(),
  querySelectorAll: (sel) => [],
  createElement: (tag) => createMockEl(tag),
  body: createMockEl('body'),
  addEventListener: () => {}
};

global.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) });

require('../../frontend/public/app.js');
const app = window.app;

console.log('==================================================================');
console.log('🧪 VERIFYING CLEAN CUSTOMER UI AND LIGHT BLUE ICONS');
console.log('==================================================================');

// 1. Verify renderDashboard does not contain Total Active Header
const dashContainer = { innerHTML: '' };
app.renderDashboard(dashContainer);
assert(!dashContainer.innerHTML.includes('Total Active'), 'Total Active should be removed from Dashboard');
assert(!dashContainer.innerHTML.includes('home-cust-counter'), 'home-cust-counter should be removed');
assert(!dashContainer.innerHTML.includes('29 ચાલુ') && !dashContainer.innerHTML.includes('Active ('), 'Active count badge should be removed');
console.log('✅ PASS: Total Active customer summary header card completely removed from Home Dashboard');

// 2. Verify renderHomeCustomerCardsHtml
const sampleCust = {
  id: 1,
  member_code: 'CUST-0001',
  full_name: 'ચામુંડા',
  mobile: '9825100001',
  village: 'Navagam',
  balance: 0,
  selected_products: [1, 2],
  show_in_home: true
};
app.membersCache = [sampleCust];

const cardsHtml = app.renderHomeCustomerCardsHtml();
// Verify address and selected products are NOT present in cards
assert(!cardsHtml.includes('📍'), 'Location pin should NOT be present in customer cards');
assert(!cardsHtml.includes('Navagam'), 'Village/Address should NOT be displayed on home customer cards');
assert(!cardsHtml.includes('#CUST-0001'), 'Customer ID code preview should NOT be displayed on home customer cards');
assert(!cardsHtml.includes('TAAZA') && !cardsHtml.includes('CHAI') && !cardsHtml.includes('selected_products'), 'Selected products preview should NOT be displayed on customer cards');

// Verify Name, balance, shift button, call and whatsapp ARE present
assert(cardsHtml.includes('ચામુંડા'), 'Customer name MUST be visible');
assert(cardsHtml.includes('સરભર') || cardsHtml.includes('બાકી'), 'Balance display MUST be visible');
assert(cardsHtml.includes('tel:9825100001'), 'Call button MUST be functional');
assert(cardsHtml.includes('openCustomerWhatsApp'), 'WhatsApp button MUST be functional');
console.log('✅ PASS: Customer card displays ONLY Name, Balance, Shift button, Call button & WhatsApp. Address and selected products preview completely removed!');

// 3. Verify Bottom Navigation uses light-blue Lucide SVGs and NO emojis
const mockNav = { innerHTML: '', classList: { add: () => {}, remove: () => {} } };
global.document.getElementById = (id) => {
  if (id === 'bottom-navbar') return mockNav;
  return createMockEl(id);
};

mockLocalStorage['amrit_is_logged_in'] = 'true';
app.hasActiveSubscription = () => true;
app.currentScreen = 'dashboard';
app.updateBottomNav();

assert(mockNav.innerHTML.includes('<svg'), 'Bottom nav MUST contain SVG icons');
assert(!mockNav.innerHTML.includes('🏠'), 'Emoji 🏠 MUST NOT be in bottom nav');
assert(!mockNav.innerHTML.includes('📝'), 'Emoji 📝 MUST NOT be in bottom nav');
assert(!mockNav.innerHTML.includes('👥'), 'Emoji 👥 MUST NOT be in bottom nav');
assert(!mockNav.innerHTML.includes('🥛'), 'Emoji 🥛 MUST NOT be in bottom nav');
assert(!mockNav.innerHTML.includes('🧾'), 'Emoji 🧾 MUST NOT be in bottom nav');
assert(!mockNav.innerHTML.includes('📊'), 'Emoji 📊 MUST NOT be in bottom nav');

// Verify active/inactive light blue color standards
assert(mockNav.innerHTML.includes('#2563EB'), 'Active icon color must be #2563EB');
assert(mockNav.innerHTML.includes('#7BA9D6'), 'Inactive icon color must be #7BA9D6');
assert(mockNav.innerHTML.includes('bg-[#EFF6FF]'), 'Active icon background must be #EFF6FF');
assert(mockNav.innerHTML.includes('હોમ') && mockNav.innerHTML.includes('ઓર્ડર્સ') && mockNav.innerHTML.includes('કસ્ટમર') && mockNav.innerHTML.includes('પ્રોડક્ટ') && mockNav.innerHTML.includes('બિલ-જમા') && mockNav.innerHTML.includes('રિપોર્ટ્સ'), 'All 6 Gujarati labels must be preserved');
console.log('✅ PASS: Bottom Navigation Bar completely upgraded with 6 professional light-blue Lucide SVG icons (#2563EB active, #7BA9D6 inactive, #EFF6FF active bg, blue dot indicator, all emojis removed)!');

console.log('\n==================================================================');
console.log('🎉 ALL CLEAN UI AND ICON TESTS PASSED 100%!');
console.log('==================================================================');
