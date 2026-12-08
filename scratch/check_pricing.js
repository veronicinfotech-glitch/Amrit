const fs = require('fs');
const vm = require('vm');
const path = require('path');

const code = fs.readFileSync(path.join(__dirname, '../frontend/public/app.js'), 'utf8');

const store = {};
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

const app = sandbox.app || new sandbox.SwatMilkApp();
console.log('App initialized successfully!');
const prods = app.getSharedDefaultProducts();
console.log('Total shared default products:', prods.length);
console.log('Sample product 1 (TAZA):', prods[0]);
