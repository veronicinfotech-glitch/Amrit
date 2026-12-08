const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

// Mock DOM
global.window = {
  localStorage: {
    getItem: () => null,
    setItem: () => {}
  },
  location: { reload: () => {} },
  history: { pushState: () => {} }
};
global.localStorage = global.window.localStorage;
global.document = {
  getElementById: (id) => ({
    classList: { remove: () => {}, add: () => {}, contains: () => false },
    innerHTML: '',
    style: {}
  }),
  body: { classList: { add: () => {}, remove: () => {} } },
  addEventListener: () => {}
};

try {
  eval(code);
  console.log('Testing openTempoDeliveryModal()...');
  app.ordersCache = [];
  app.membersCache = [];
  app.products = [];
  app.openTempoDeliveryModal();
  console.log('✅ openTempoDeliveryModal() executed without error!');
} catch (e) {
  console.error('❌ Error during execution:', e);
}
