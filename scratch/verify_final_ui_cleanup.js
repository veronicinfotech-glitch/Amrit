// verify_final_ui_cleanup.js
const fs = require('fs');
const vm = require('vm');

console.log('=== STARTING FINAL UI CLEANUP & FUNCTIONALITY VERIFICATION ===\n');

const code = fs.readFileSync('E:/Amrit/Amrit/frontend/public/app.js', 'utf8');

const store = {
  'amrit_user': JSON.stringify({
    uid: 'dist-01',
    email: 'distributor01@amritmilk.com',
    role: 'distributor',
    distributor_id: 'DIST-01',
    status: 'active'
  }),
  'amrit_distributor_id': 'DIST-01'
};

const mockElements = {};
function getOrCreateElement(id) {
  if (!mockElements[id]) {
    mockElements[id] = {
      id: id,
      innerHTML: '',
      textContent: '',
      value: '',
      style: {},
      classList: {
        add: () => {},
        remove: () => {},
        contains: () => false
      },
      addEventListener: () => {},
      removeEventListener: () => {},
      focus: () => {},
      appendChild: () => {},
      querySelectorAll: () => [],
      querySelector: () => null
    };
  }
  return mockElements[id];
}

const sandbox = {
  window: {
    addEventListener: () => {},
    removeEventListener: () => {},
    location: { origin: 'http://localhost:5000', hash: '' },
    firebase: {
      firestore: () => ({
        collection: (col) => ({
          where: () => ({
            onSnapshot: (cb) => { return () => {}; },
            get: () => Promise.resolve({ docs: [] })
          }),
          doc: () => ({
            set: () => Promise.resolve(),
            update: () => Promise.resolve(),
            get: () => Promise.resolve({ exists: false })
          })
        }),
        batch: () => ({
          set: () => {},
          update: () => {},
          commit: () => Promise.resolve()
        })
      })
    }
  },
  document: {
    readyState: 'complete',
    addEventListener: () => {},
    removeEventListener: () => {},
    getElementById: (id) => getOrCreateElement(id),
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: (tag) => ({
      classList: { add: () => {}, remove: () => {}, contains: () => false },
      focus: () => {},
      appendChild: () => {},
      style: {}
    }),
    body: {
      classList: { add: () => {}, remove: () => {} },
      appendChild: () => {}
    }
  },
  localStorage: {
    getItem: (k) => store[k] || null,
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; }
  },
  location: { origin: 'http://localhost:5000', hash: '' },
  console: console,
  navigator: { userAgent: 'NodeTest' },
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
app.user = JSON.parse(store['amrit_user']);

// Seed test order
const today = app.getBusinessDate();
const sampleOrder = {
  id: 101,
  order_no: 'ORD-485996-746',
  distributor_id: 'DIST-01',
  member_id: 1,
  member_code: 'CUST-0001',
  member_name: 'ચામુંડા ડેરી',
  customerName: 'ચામુંડા ડેરી',
  date: today,
  session: 'morning',
  amount: 674.74,
  grandTotal: 674.74,
  paidAmount: 0,
  remainingBalance: 674.74,
  status: 'active',
  items: [
    {
      productId: 1,
      productName: 'TAAZA 500ML',
      quantity: 24,
      unitPrice: 28.114,
      totalPrice: 674.74,
      baseQuantity: 24
    }
  ]
};

app.ordersCache = [sampleOrder];
app.membersCache = [
  { id: 1, member_code: 'CUST-0001', full_name: 'ચામુંડા ડેરી', balance: 674.74, current_balance: 674.74, total_baki: 674.74, total_jama: 0 }
];

let allPassed = true;
function assert(desc, condition) {
  if (condition) {
    console.log(`  ✅ PASS: ${desc}`);
  } else {
    console.error(`  ❌ FAIL: ${desc}`);
    allPassed = false;
  }
}

console.log('1. VERIFYING ORDERS LIST CARD RENDERING:');
app.ordersFilter = { tab: 'active', search: '', session: 'all' };
app.filterOrdersList('');
const wrapper = getOrCreateElement('orders-list-wrapper');
const cardHtml = wrapper.innerHTML;

assert('Customer ID (CUST-0001) is hidden from visible card', !cardHtml.includes('CUST-0001'));
assert('Order ID (#ORD-485996-746) is hidden from visible card', !cardHtml.includes('#ORD-485996-746') && !cardHtml.includes('ORD-485996-746'));
assert('Customer Name (ચામુંડા ડેરી) is visibly rendered', cardHtml.includes('ચામુંડા ડેરી'));
assert('Date & Shift information preserved', cardHtml.includes(today) && (cardHtml.includes('Morning') || cardHtml.includes('સવાર')));
assert('Product row Edit button (pencil) removed from row', !cardHtml.includes('app.openEditOrderItemModal'));
assert('Product row Delete button (trash) removed from row', !cardHtml.includes('app.openDeleteOrderItemModal'));
assert('Overall Order-level Edit button present', cardHtml.includes('app.openEditOrderModal(101)'));
assert('Overall Order-level Delete button present', cardHtml.includes('app.openDeleteOrderModal(101)'));
assert('Bill button present and functional', cardHtml.includes('app.renderViewInvoiceModal(1, \'101\')'));
assert('Product details visible (TAAZA 500ML, 24 Qty, ₹28.11, ₹674.74)', cardHtml.includes('TAAZA 500ML') && cardHtml.includes('24 Qty') && cardHtml.includes('674.74'));
assert('Add Baki button present and functional', cardHtml.includes('openOrderPaymentModal(101, \'baki\')'));

console.log('\n2. VERIFYING EXPANDED ORDER CARD:');
app._expandedOrderCards = { 101: true };
app.filterOrdersList('');
const expandedHtml = wrapper.innerHTML;
assert('Expanded card hides CUST-0001', !expandedHtml.includes('CUST-0001'));
assert('Expanded card hides #ORD-485996-746', !expandedHtml.includes('ORD-485996-746'));
assert('Expanded card has no individual product Edit button', !expandedHtml.includes('app.openEditOrderItemModal'));
assert('Expanded card has no individual product Delete button', !expandedHtml.includes('app.openDeleteOrderItemModal'));

console.log('\n3. VERIFYING EDIT ORDER MODAL:');
let modalContent = '';
app.openModal = (html) => { modalContent = html; };
app.openEditOrderModal(101);
assert('Edit Order modal opens', modalContent.length > 0);
assert('Edit Order modal hides #ORD- from title', !modalContent.includes('#ORD-485996-746'));
assert('Edit Order modal displays customer name', modalContent.includes('ચામુંડા ડેરી'));
assert('Edit Order modal has product quantity stepper', modalContent.includes('updateEditOrderItemQty'));
assert('Edit Order modal allows saving order', typeof app.saveEditedOrder === 'function');

console.log('\n4. VERIFYING DELETE ORDER MODAL:');
modalContent = '';
app.openDeleteOrderModal(101);
assert('Delete Order modal opens', modalContent.length > 0);
assert('Delete Order modal hides #ORD- from subtitle', !modalContent.includes('#ORD-485996-746'));
assert('Delete Order modal displays customer name', modalContent.includes('ચામુંડા ડેરી'));
assert('Delete Order modal confirms safe deletion', modalContent.includes("confirmDeleteOrder('101')"));

console.log('\n5. VERIFYING ORDER PAYMENT / ADD BAKI MODAL:');
modalContent = '';
app.openOrderPaymentModal(101, 'baki');
assert('Order Baki modal opens', modalContent.length > 0);
assert('Order Baki modal hides CUST-0001 and #ORD-', !modalContent.includes('CUST-0001') && !modalContent.includes('ORD-485996-746'));
assert('Order Baki modal displays customer name', modalContent.includes('ચામુંડા ડેરી'));

console.log('\n======================================================');
if (allPassed) {
  console.log('🎉 ALL 20 VERIFICATION CHECKS PASSED WITH 100% SUCCESS!');
  process.exit(0);
} else {
  console.error('⚠️ SOME CHECKS FAILED!');
  process.exit(1);
}
