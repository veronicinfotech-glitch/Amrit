const assert = require('assert');

// Simulate the exact logic of getCustomerDailyOrderStatus
function getCustomerDailyOrderStatus(memberId, ordersCache, membersCache, testDate) {
  const today = testDate || '2026-11-06';
  const allOrders = ordersCache || [];

  const customerTodayOrders = allOrders.filter(o => {
    const isMemberMatch = (String(o.member_id) === String(memberId) ||
                           String(o.customerId) === String(memberId) ||
                           (o.member_code && membersCache.some(m => String(m.id) === String(memberId) && m.member_code === o.member_code)));
    if (!isMemberMatch) return false;
    if (o.status === 'cancelled' || o.is_deleted === 1 || o.is_deleted === true) return false;

    const ordDate = (o.date || o.order_date || (o.created_at ? o.created_at.split('T')[0] : ''));
    return ordDate === today;
  });

  let hasMorning = false;
  let hasEvening = false;
  let morningOrderId = null;
  let eveningOrderId = null;

  customerTodayOrders.forEach(ord => {
    const sess = (ord.session || ord.shift || '').toLowerCase();

    if (Array.isArray(ord.items) && ord.items.length > 0) {
      ord.items.forEach(it => {
        if ((parseFloat(it.morningMultiplier) || 0) > 0 || it.session === 'morning') {
          hasMorning = true;
          morningOrderId = ord.order_no || ord.id;
        }
        if ((parseFloat(it.eveningMultiplier) || 0) > 0 || it.session === 'evening') {
          hasEvening = true;
          eveningOrderId = ord.order_no || ord.id;
        }
      });
    }

    if (sess.includes('morning') || sess.includes('સવાર') || sess === 'સ' || ord.morningOrderStatus === 'completed') {
      hasMorning = true;
      morningOrderId = ord.order_no || ord.id;
    }
    if (sess.includes('evening') || sess.includes('સાંજ') || sess === 'બ' || ord.eveningOrderStatus === 'completed') {
      hasEvening = true;
      eveningOrderId = ord.order_no || ord.id;
    }
    if (sess.includes('both') || sess.includes('all') || sess.includes('સ+બ')) {
      hasMorning = true;
      hasEvening = true;
      morningOrderId = ord.order_no || ord.id;
      eveningOrderId = ord.order_no || ord.id;
    }
  });

  return {
    hasMorning,
    hasEvening,
    morningOrderId,
    eveningOrderId,
    morningOrderStatus: hasMorning ? 'completed' : 'none',
    eveningOrderStatus: hasEvening ? 'completed' : 'none'
  };
}

function getButtonColors(status) {
  const sColor = status.hasMorning ? 'Blue' : 'White';
  const bColor = status.hasEvening ? 'Green' : 'White';
  return { sColor, bColor };
}

console.log('====================================================');
console.log('🧪 TESTING: HOME PAGE S & B INDEPENDENT ORDER STATUS COLOR SYSTEM');
console.log('====================================================');

const members = [
  { id: 1, member_code: 'CUST-0001', full_name: 'ચામુંડા' },
  { id: 2, member_code: 'CUST-0002', full_name: 'One stop mart' },
  { id: 3, member_code: 'CUST-0003', full_name: 'અક્ષર' }
];

let orders = [];

// TEST 1: Default state (No orders)
const t1_c1 = getCustomerDailyOrderStatus(1, orders, members, '2026-11-06');
const t1_c2 = getCustomerDailyOrderStatus(2, orders, members, '2026-11-06');
assert.strictEqual(getButtonColors(t1_c1).sColor, 'White');
assert.strictEqual(getButtonColors(t1_c1).bColor, 'White');
assert.strictEqual(getButtonColors(t1_c2).sColor, 'White');
assert.strictEqual(getButtonColors(t1_c2).bColor, 'White');
console.log('✓ Test 1 Passed: Default state: S = White, B = White for all customers.');

// TEST 2: Morning order placed for Customer 1
orders.push({
  id: 101,
  order_no: 'ORD-101',
  member_id: 1,
  session: 'morning',
  date: '2026-11-06',
  status: 'completed',
  items: [{ productId: 1, morningMultiplier: 1, eveningMultiplier: 0, session: 'morning' }]
});
const t2_c1 = getCustomerDailyOrderStatus(1, orders, members, '2026-11-06');
const t2_c2 = getCustomerDailyOrderStatus(2, orders, members, '2026-11-06');
assert.strictEqual(getButtonColors(t2_c1).sColor, 'Blue');
assert.strictEqual(getButtonColors(t2_c1).bColor, 'White');
// Customer 2 unchanged
assert.strictEqual(getButtonColors(t2_c2).sColor, 'White');
assert.strictEqual(getButtonColors(t2_c2).bColor, 'White');
console.log('✓ Test 2 Passed: Morning order -> Customer 1 S = Blue, B = White; Customer 2 remains White.');

// TEST 3: Evening order placed for Customer 2
orders.push({
  id: 102,
  order_no: 'ORD-102',
  member_id: 2,
  session: 'evening',
  date: '2026-11-06',
  status: 'completed',
  items: [{ productId: 2, morningMultiplier: 0, eveningMultiplier: 1, session: 'evening' }]
});
const t3_c2 = getCustomerDailyOrderStatus(2, orders, members, '2026-11-06');
assert.strictEqual(getButtonColors(t3_c2).sColor, 'White');
assert.strictEqual(getButtonColors(t3_c2).bColor, 'Green');
console.log('✓ Test 3 Passed: Evening order -> Customer 2 S = White, B = Green.');

// TEST 4: Evening order added for Customer 1 (Both completed)
orders.push({
  id: 103,
  order_no: 'ORD-103',
  member_id: 1,
  session: 'evening',
  date: '2026-11-06',
  status: 'completed',
  items: [{ productId: 1, morningMultiplier: 0, eveningMultiplier: 1, session: 'evening' }]
});
const t4_c1 = getCustomerDailyOrderStatus(1, orders, members, '2026-11-06');
assert.strictEqual(getButtonColors(t4_c1).sColor, 'Blue');
assert.strictEqual(getButtonColors(t4_c1).bColor, 'Green');
console.log('✓ Test 4 Passed: Both orders placed -> Customer 1 S = Blue, B = Green simultaneously.');

// TEST 5: Cancel Morning order for Customer 1
orders[0].status = 'cancelled';
const t5_c1 = getCustomerDailyOrderStatus(1, orders, members, '2026-11-06');
assert.strictEqual(getButtonColors(t5_c1).sColor, 'White');
assert.strictEqual(getButtonColors(t5_c1).bColor, 'Green'); // Evening remains Green!
console.log('✓ Test 5 Passed: Morning order cancelled -> S resets to White, B remains Green.');

// TEST 6: Date reset test (Tomorrow 2026-11-07)
const t6_c1_tomorrow = getCustomerDailyOrderStatus(1, orders, members, '2026-11-07');
assert.strictEqual(getButtonColors(t6_c1_tomorrow).sColor, 'White');
assert.strictEqual(getButtonColors(t6_c1_tomorrow).bColor, 'White');
console.log('✓ Test 6 Passed: Tomorrow date starts fresh: S = White, B = White without deleting historical orders.');

console.log('====================================================');
console.log('🎉 ALL HOME PAGE S & B COLOR SYSTEM TESTS PASSED PERFECTLY!');
console.log('====================================================');
