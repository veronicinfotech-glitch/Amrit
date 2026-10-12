const fs = require('fs');
const vm = require('vm');

const code = fs.readFileSync('../frontend/public/app.js', 'utf8');

// Mock browser globals
const sandbox = {
  window: {},
  document: {
    readyState: 'complete',
    addEventListener: () => {},
    getElementById: () => ({ addEventListener: () => {}, classList: { add: () => {}, remove: () => {} } }),
    querySelector: () => null,
    createElement: () => ({ classList: { add: () => {}, remove: () => {} } })
  },
  localStorage: {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {}
  },
  location: { origin: 'http://localhost:5000' },
  console: console,
  navigator: {},
  setTimeout: setTimeout,
  clearTimeout: clearTimeout,
  fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) })
};
sandbox.window = sandbox;

try {
  vm.runInNewContext(code, sandbox);
  console.log('✅ app.js parsed and executed with ZERO errors!');
} catch (err) {
  console.error('❌ Syntax or runtime error in app.js:', err);
}
