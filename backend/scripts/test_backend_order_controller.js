const OrderController = require('../controllers/orderController');
const assert = require('assert');

console.log('Testing OrderController.create with multi-item order...');

const mockReq = {
  body: {
    order_no: 'ORD-TEST-0001',
    member_id: 5,
    member_code: 'CUST-0005',
    member_name: 'હરસિદ્ધિ',
    mobile: '9876543210',
    village: 'Mota Vadala',
    shift: 'Evening',
    items: [
      { productCode: 'TONCP02', productName: 'TAAZA 500X24 ML', quantity: 24, unitPrice: 29, totalPrice: 696 },
      { productCode: 'TONCP35', productName: 'CHAI 500X24 ML', quantity: 24, unitPrice: 29, totalPrice: 696 }
    ],
    totalItems: 2,
    grandTotal: 1392,
    paidAmount: 0,
    remainingBalance: 1392,
    status: 'pending'
  }
};

let capturedJson = null;
const mockRes = {
  json: (data) => { capturedJson = data; },
  status: (code) => mockRes
};

OrderController.create(mockReq, mockRes);
assert(capturedJson && capturedJson.success, 'Order creation should succeed');
assert.strictEqual(capturedJson.order.order_no, 'ORD-TEST-0001');
assert.strictEqual(capturedJson.order.items.length, 2);
assert.strictEqual(capturedJson.order.grandTotal, 1392);
console.log('✅ PASS: OrderController.create created 1 order with 2 items and grandTotal ₹1392');

// Now test listing
let capturedList = null;
const mockListRes = {
  json: (data) => { capturedList = data; },
  status: (code) => mockListRes
};
OrderController.list({ query: { type: 'active' } }, mockListRes);
assert(capturedList && capturedList.success, 'Order list should succeed');
const found = capturedList.orders.find(o => o.order_no === 'ORD-TEST-0001');
assert(found, 'Should find ORD-TEST-0001 in orders list');
assert.strictEqual(found.items.length, 2);
assert.strictEqual(found.grandTotal, 1392);
console.log('✅ PASS: OrderController.list returned ORD-TEST-0001 with items array and grandTotal');

console.log('🎉 Backend controller tests passed completely!');
