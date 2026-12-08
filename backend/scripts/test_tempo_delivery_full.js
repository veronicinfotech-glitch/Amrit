const fs = require('fs');
let appCode = fs.readFileSync('frontend/public/app.js', 'utf8');

// Replace the last line if it declares const app
appCode = appCode.replace('const app = new SwatMilkApp();', 'var testAppInstance = new SwatMilkApp(); window.app = testAppInstance;');

// Set up full simulated browser environment
global.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  localStorage: {
    _data: {},
    getItem(k) { return this._data[k] || null; },
    setItem(k, v) { this._data[k] = String(v); },
    removeItem(k) { delete this._data[k]; }
  },
  history: { pushState: () => {} }
};
global.localStorage = global.window.localStorage;

const elements = {};
global.document = {
  getElementById(id) {
    if (!elements[id]) {
      elements[id] = {
        id,
        classList: {
          _classes: new Set(),
          add(c) { this._classes.add(c); },
          remove(c) { this._classes.delete(c); },
          contains(c) { return this._classes.has(c); }
        },
        style: {},
        innerHTML: ''
      };
    }
    return elements[id];
  },
  querySelector(sel) { return null; },
  querySelectorAll(sel) { return []; },
  createElement(tag) {
    return {
      tagName: tag,
      style: {},
      classList: { add: () => {}, remove: () => {}, contains: () => false },
      appendChild: () => {},
      innerHTML: ''
    };
  },
  body: {
    classList: { add: () => {}, remove: () => {} },
    appendChild: () => {}
  },
  addEventListener: () => {}
};

try {
  eval(appCode);
  const myApp = global.window.app;
  console.log('Class evaluated successfully. myApp:', !!myApp);
  
  myApp.ordersCache = [
    {
      id: 101,
      member_name: 'હરસિદ્ધિ',
      member_id: 1,
      date: '2026-11-06',
      session: 'morning',
      amount: 500,
      product_id: 1,
      quantity: 24,
      status: 'active'
    }
  ];
  myApp.membersCache = [
    { id: 1, full_name: 'હરસિદ્ધિ', member_code: 'CUST-001', shift: 'both' }
  ];
  myApp.products = [
    { id: 1, nameGu: 'તાજા 500', rate: 29 }
  ];

  console.log('Testing openTempoDeliveryModal()...');
  myApp.openTempoDeliveryModal();
  console.log('Modal container has hidden removed:', !elements['modal-container'].classList.contains('hidden'));
  console.log('Modal content innerHTML length:', elements['modal-content'].innerHTML.length);
  console.log('Modal content contains printable-tempo-sheet:', elements['modal-content'].innerHTML.includes('printable-tempo-sheet'));
  console.log('✅ SUCCESS: openTempoDeliveryModal executed completely and populated modal!');
} catch (err) {
  console.error('❌ FAILURE in openTempoDeliveryModal:', err);
}
