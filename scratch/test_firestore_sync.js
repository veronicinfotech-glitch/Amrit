const fs = require('fs');
const vm = require('vm');
const path = require('path');

const code = fs.readFileSync(path.join(__dirname, '../frontend/public/app.js'), 'utf8');

function setupWithFirestoreListener(distId, firestoreDocs) {
  const store = {
    'amrit_user': JSON.stringify({ uid: distId.toLowerCase(), email: `${distId.toLowerCase()}@amritmilk.com`, role: 'distributor' }),
    'amrit_distributor_id': distId
  };

  let firestoreCallback = null;

  const mockDb = {
    collection: (colName) => {
      return {
        where: (field, op, val) => {
          return {
            onSnapshot: (cb) => {
              firestoreCallback = cb;
              return () => {};
            },
            get: () => Promise.resolve({ docs: [] })
          };
        },
        doc: () => ({ set: () => Promise.resolve(), get: () => Promise.resolve({ exists: false }) })
      };
    }
  };

  const sandbox = {
    window: {
      addEventListener: () => {},
      removeEventListener: () => {},
      location: { origin: 'http://localhost:5000', hash: '' },
      firebase: {
        firestore: () => mockDb
      }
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
  app.user = { uid: distId.toLowerCase(), email: `${distId.toLowerCase()}@amritmilk.com` };
  app.loadProductsFromStorage();

  // Now trigger the Firestore listener
  if (firestoreDocs && firestoreCallback) {
    firestoreCallback({
      empty: false,
      forEach: (fn) => {
        firestoreDocs.forEach(d => fn({ data: () => d }));
      }
    });
  }

  return { app, store };
}

// Case: Account 3 (DIST-03) where Firestore has distributor_products doc with purchase_price: 663.48
const { app: app3 } = setupWithFirestoreListener('DIST-03', [
  {
    distributor_id: 'DIST-03',
    product_id: 1,
    nameGu: 'TAAZA 500X24 ML',
    nameEn: 'Taaza 500ml x 24',
    packet_size: 24,
    purchase_price: 663.48,
    selling_price: 28.114
  }
]);

const taja3 = app3.products.find(p => p.id === 1);
console.log('Account 3 after Firestore sync:', {
  purchase_price: taja3.purchase_price,
  selling_price: taja3.selling_price,
  packet_size: taja3.packet_size
});
