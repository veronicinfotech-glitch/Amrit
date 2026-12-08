const fs = require('fs');
const vm = require('vm');
const path = require('path');

const code = fs.readFileSync(path.join(__dirname, '../frontend/public/app.js'), 'utf8');

function setupTest(distId, overrides = null) {
  const store = {
    'amrit_user': JSON.stringify({ uid: distId.toLowerCase(), email: `${distId.toLowerCase()}@amritmilk.com`, role: 'distributor' }),
    'amrit_distributor_id': distId
  };
  if (overrides) {
    store[`amrit_product_overrides_${distId}`] = JSON.stringify(overrides);
  }

  const sandbox = {
    window: {
      addEventListener: () => {},
      removeEventListener: () => {},
      location: { origin: 'http://localhost:5000', hash: '' }
    },
    document: {
      readyState: 'complete',
      addEventListener: () => {},
      removeEventListener: () => {},
      getElementById: () => ({
        addEventListener: () => {},
        removeEventListener: () => {},
        classList: { add: () => {}, remove: () => {}, contains: () => false },
        style: {}
      }),
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => ({
        classList: { add: () => {}, remove: () => {}, contains: () => false },
        appendChild: () => {},
        style: {}
      }),
      body: { classList: { add: () => {}, remove: () => {} } }
    },
    localStorage: {
      getItem: (k) => store[k] || null,
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
      clear: () => { Object.keys(store).forEach(k => delete store[k]); }
    },
    location: { origin: 'http://localhost:5000', hash: '' },
    console: console,
    navigator: { userAgent: 'Node' },
    setTimeout: setTimeout,
    clearTimeout: clearTimeout,
    setInterval: () => 123,
    clearInterval: () => {},
    fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) })
  };
  sandbox.window.localStorage = sandbox.localStorage;
  sandbox.window.document = sandbox.document;

  vm.runInNewContext(code, sandbox);
  const app = sandbox.app;
  app.distributorId = distId;
  app.loadProductsFromStorage();
  return { app, store };
}

// Case 1: Account 1 (DIST-01) - normal
const { app: app1 } = setupTest('DIST-01');
const taja1 = app1.products.find(p => p.id === 1);
console.log('Account 1 (DIST-01) TAJA:', {
  pp: taja1.purchase_price,
  sp: taja1.selling_price,
  qty: taja1.packet_size
});

// Case 2: Account 2 (DIST-02) - normal
const { app: app2 } = setupTest('DIST-02');
const taja2 = app2.products.find(p => p.id === 1);
console.log('Account 2 (DIST-02) TAJA:', {
  pp: taja2.purchase_price,
  sp: taja2.selling_price,
  qty: taja2.packet_size
});

// Case 3: Account 3 (DIST-03) with legacy crate price in overrides
const { app: app3 } = setupTest('DIST-03', {
  "1": {
    purchase_price: 663.48,
    selling_price: 28.114,
    packet_size: 24
  }
});
const taja3 = app3.products.find(p => p.id === 1);
console.log('Account 3 (DIST-03) TAJA with crate override:', {
  pp: taja3.purchase_price,
  sp: taja3.selling_price,
  qty: taja3.packet_size
});
