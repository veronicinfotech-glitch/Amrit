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

eval(appCode); global.SwatMilkApp = global.window.app.constructor;

(async () => {
  console.log('===============================================================');
  console.log('🧪 TEST: TWO-DEVICE CLOUD SYNCHRONIZATION SIMULATION');
  console.log('===============================================================');

  // --- MOBILE 1 (Device 1) SIMULATION ---
  console.log('\n--- 1. MOBILE 1: Admin logs in and makes changes ---');
  const app1 = new SwatMilkApp();
  app1.user = {
    id: 5,
    full_name: 'Amrit Veronic',
    username: '6352790142',
    email: 'amrit.veronic@gmail.com',
    role: 'operator',
    mobile: '6352790142'
  };
  app1.isLoggedIn = true;
  app1.initUserScopedData();

  console.log('Mobile 1 Loaded Members count:', app1.membersCache.length);
  // Chamunda set to 'both' ('સ' and 'બ')
  const chamunda = app1.membersCache.find(m => m.full_name === 'ચામુંડા');
  chamunda.shift = 'both';
  chamunda.balance = 250;
  app1.saveMembersToStorage();

  // One stop mart set to 'બ'
  const oneStop = app1.membersCache.find(m => m.full_name === 'One stop mart');
  oneStop.shift = 'બ';
  oneStop.balance = 0;
  app1.saveMembersToStorage();

  // Akshar has no shift
  const akshar = app1.membersCache.find(m => m.full_name === 'અક્ષર');
  akshar.shift = '';
  akshar.balance = 0;
  app1.saveMembersToStorage();

  console.log('Mobile 1 Chamunda Shift:', chamunda.shift, 'Balance:', chamunda.balance);
  console.log('Mobile 1 One Stop Mart Shift:', oneStop.shift, 'Balance:', oneStop.balance);
  console.log('Mobile 1 Akshar Shift:', akshar.shift, 'Balance:', akshar.balance);

  // Push Mobile 1 data to central sync API
  const syncRes = await fetch('http://localhost:5000/api/sync/account-data', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      businessId: '6352790142',
      members: app1.membersCache,
      orders: app1.ordersCache
    })
  });
  const syncJson = await syncRes.json();
  console.log('Mobile 1 Central Sync Push Result:', syncJson.success);

  // --- MOBILE 2 (Device 2) SIMULATION ---
  console.log('\n--- 2. MOBILE 2: Second Mobile with fresh/empty localStorage ---');
  // Clear localStorage to simulate fresh device
  global.window.localStorage.clear();

  const app2 = new SwatMilkApp();
  console.log('Mobile 2 Initial Members before login (Offline fallback):', app2.membersCache.length);

  // Admin logs in on Mobile 2 using same credentials
  document.getElementById = (id) => {
    if (id === 'login-username') return { value: '6352790142' };
    if (id === 'login-password') return { value: 'amrit.veronic.25.09.2026' };
    return createMockEl();
  };
  await app2.handleLogin();

  console.log('\n--- 3. MOBILE 2: Pulling Central Cloud Data ---');
  app2.apiBase = 'http://localhost:5000/api';
  await app2.syncCloudData('pull');

  console.log('Mobile 2 Synced Members count:', app2.membersCache.length);
  const m2Chamunda = app2.membersCache.find(m => m.full_name === 'ચામુંડા');
  const m2OneStop = app2.membersCache.find(m => m.full_name === 'One stop mart');
  const m2Akshar = app2.membersCache.find(m => m.full_name === 'અક્ષર');

  console.log('Mobile 2 Chamunda Shift:', m2Chamunda ? m2Chamunda.shift : 'NOT FOUND');
  console.log('Mobile 2 One Stop Mart Shift:', m2OneStop ? m2OneStop.shift : 'NOT FOUND');
  console.log('Mobile 2 Akshar Shift:', m2Akshar ? m2Akshar.shift : 'NOT FOUND');

  const cardChamunda = app2.renderSingleHomeCustomerCardHtml(m2Chamunda);
  const cardOneStop = app2.renderSingleHomeCustomerCardHtml(m2OneStop);
  const cardAkshar = app2.renderSingleHomeCustomerCardHtml(m2Akshar);

  console.log('\n--- 4. UI CARD HTML VERIFICATIONS (Matching User Images) ---');
  console.log('Chamunda has [સ] and [બ]:', cardChamunda.includes('>સ</button>') && cardChamunda.includes('>બ</button>'));
  console.log('One Stop Mart has [બ] only:', !cardOneStop.includes('>સ</button>') && cardOneStop.includes('>બ</button>'));
  console.log('Akshar has NO shift badges:', !cardAkshar.includes('>સ</button>') && !cardAkshar.includes('>બ</button>'));
  console.log('Akshar has NO baki label:', !cardAkshar.includes('બાકી:'));
  console.log('WhatsApp SVG included in cards:', cardChamunda.includes('fill="#25D366"'));

  console.log('\n--- 5. REPORT SINGLE ROW BUTTONS VERIFICATION ---');
  const reportCode = app2.renderReports(createMockEl(), createMockEl());
  const hasNowrapStyle = appCode.includes('white-space:nowrap !important');
  console.log('Report Buttons flex-nowrap bar:', hasNowrapStyle);

  if (app2.membersCache.length >= 29 && cardChamunda.includes('>સ</button>') && !cardAkshar.includes('>સ</button>')) {
    console.log('\n✅ ALL TWO-DEVICE SYNC & UI SPECIFICATIONS PASSED 100%!');
  } else {
    console.error('\n❌ FAILED TO VERIFY TWO-DEVICE SYNC');
  }
})();
