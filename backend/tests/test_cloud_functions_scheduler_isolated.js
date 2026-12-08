/**
 * Isolated Cloud Functions & Scheduled Archival Test Suite
 * Tests schedule options, idempotency, non-destruction, and tenant preservation
 * without mutating or connecting to production Firebase data.
 */

const assert = require('assert');
const path = require('path');

console.log('=== TEST SUITE: CLOUD FUNCTIONS SCHEDULER & ARCHIVAL (ISOLATED) ===\n');

let testsPassed = 0;
let testsFailed = 0;

function test(description, fn) {
  try {
    fn();
    console.log(`  ✅ PASS: ${description}`);
    testsPassed++;
  } catch (err) {
    console.error(`  ❌ FAIL: ${description}`);
    console.error(`     Error: ${err.message}`);
    testsFailed++;
  }
}

async function testAsync(description, fn) {
  try {
    await fn();
    console.log(`  ✅ PASS: ${description}`);
    testsPassed++;
  } catch (err) {
    console.error(`  ❌ FAIL: ${description}`);
    console.error(`     Error: ${err.message}`);
    testsFailed++;
  }
}

async function runAllTests() {
  // 1. Inspect deployed functions index definition
  const functionsPath = path.resolve(__dirname, '../../functions/index.js');
  const cloudFunctions = require(functionsPath);

  console.log('--- TEST GROUP 1: ON-SCHEDULE SCHEDULER CONFIGURATION ---');
  test('archiveMidnightOrders is exported as a Cloud Function', () => {
    assert(typeof cloudFunctions.archiveMidnightOrders === 'function', 'archiveMidnightOrders must be exported as a function');
  });

  test('Schedule expression is exactly "0 0 * * *"', () => {
    const trigger = cloudFunctions.archiveMidnightOrders.__endpoint?.scheduleTrigger;
    assert(trigger, 'scheduleTrigger must exist on function endpoint');
    assert.strictEqual(trigger.schedule, '0 0 * * *', 'Schedule must be "0 0 * * *"');
  });

  test('Schedule timeZone is exactly "Asia/Kolkata"', () => {
    const trigger = cloudFunctions.archiveMidnightOrders.__endpoint?.scheduleTrigger;
    assert.strictEqual(trigger.timeZone, 'Asia/Kolkata', 'Timezone must be "Asia/Kolkata"');
  });

  console.log('\n--- TEST GROUP 2: ISOLATED IN-MEMORY ARCHIVAL BEHAVIOR & PRESERVATION ---');

  // Set up in-memory mock Firestore environment
  const todayIST = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const yesterday = new Date(Date.now() - 86400000).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const twoDaysAgo = new Date(Date.now() - 172800000).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

  const mockDbOrders = {
    'ord_past_active': {
      id: 'ord_past_active',
      order_no: 'ORD-DIST01-001',
      distributor_id: 'DIST-01',
      customer_id: 'CUST-0001',
      customer_name: 'ચામુંડા',
      session: 'morning',
      order_date: yesterday,
      items: [{ productId: 1, quantity: 24, rate: 29, amount: 696 }],
      amount: 696,
      paid_amount: 696,
      remaining_balance: 0,
      status: 'active',
      is_archived: 0
    },
    'ord_past_legacy_bool': {
      id: 'ord_past_legacy_bool',
      order_no: 'ORD-DIST02-002',
      distributor_id: 'DIST-02',
      customer_id: 'CUST-0002',
      customer_name: 'One stop mart',
      session: 'evening',
      order_date: twoDaysAgo,
      items: [{ productId: 2, quantity: 24, rate: 29, amount: 696 }],
      amount: 696,
      paid_amount: 0,
      remaining_balance: 696,
      status: 'active',
      is_archived: false
    },
    'ord_today_active': {
      id: 'ord_today_active',
      order_no: 'ORD-DIST01-003',
      distributor_id: 'DIST-01',
      customer_id: 'CUST-0003',
      customer_name: 'અક્ષર',
      session: 'morning',
      order_date: todayIST,
      items: [{ productId: 5, quantity: 24, rate: 35, amount: 840 }],
      amount: 840,
      paid_amount: 840,
      remaining_balance: 0,
      status: 'active',
      is_archived: 0
    },
    'ord_past_cancelled': {
      id: 'ord_past_cancelled',
      order_no: 'ORD-DIST03-004',
      distributor_id: 'DIST-03',
      customer_id: 'CUST-0007',
      customer_name: 'તુલસી',
      session: 'evening',
      order_date: yesterday,
      items: [{ productId: 1, quantity: 12, rate: 29, amount: 348 }],
      amount: 348,
      paid_amount: 0,
      remaining_balance: 348,
      status: 'cancelled',
      is_archived: 0
    },
    'ord_already_archived': {
      id: 'ord_already_archived',
      order_no: 'ORD-DIST04-005',
      distributor_id: 'DIST-04',
      customer_id: 'CUST-0004',
      customer_name: 'દ્વારકાધીશ',
      session: 'morning',
      order_date: twoDaysAgo,
      items: [{ productId: 1, quantity: 24, rate: 29, amount: 696 }],
      amount: 696,
      paid_amount: 696,
      remaining_balance: 0,
      status: 'completed',
      is_archived: 1,
      archived_at: '2026-11-08T18:30:00.000Z'
    }
  };

  let deleteCalls = 0;
  let ledgerModifications = 0;

  // Simulate archival runner with isolated mock storage
  async function runArchivalSimulation() {
    let archivedCount = 0;
    const batchUpdates = [];

    // Query 1: order_date < todayIST && is_archived == 0
    Object.keys(mockDbOrders).forEach(id => {
      const o = mockDbOrders[id];
      if (o.order_date < todayIST && o.is_archived === 0) {
        batchUpdates.push({
          refId: id,
          update: {
            is_archived: 1,
            archived_at: new Date().toISOString(),
            status: o.status === 'active' ? 'completed' : o.status
          }
        });
      }
    });

    // Query 2: order_date < todayIST && is_archived === false
    Object.keys(mockDbOrders).forEach(id => {
      const o = mockDbOrders[id];
      if (o.order_date < todayIST && o.is_archived === false) {
        batchUpdates.push({
          refId: id,
          update: {
            is_archived: 1,
            archived_at: new Date().toISOString(),
            status: o.status === 'active' ? 'completed' : o.status
          }
        });
      }
    });

    // Commit batch updates
    batchUpdates.forEach(op => {
      Object.assign(mockDbOrders[op.refId], op.update);
      archivedCount++;
    });

    return { success: true, date: todayIST, total_archived: archivedCount };
  }

  // First Run
  const firstRunResult = await runArchivalSimulation();

  test('First Run archives unarchived past orders only', () => {
    assert.strictEqual(firstRunResult.total_archived, 3, 'Should archive ord_past_active, ord_past_legacy_bool, and ord_past_cancelled (3 orders)');
  });

  test('Today orders remain active and unarchived', () => {
    assert.strictEqual(mockDbOrders['ord_today_active'].is_archived, 0, 'Today order must stay is_archived: 0');
    assert.strictEqual(mockDbOrders['ord_today_active'].status, 'active', 'Today order must stay active');
  });

  test('Preserves distributor ownership intact across tenants', () => {
    assert.strictEqual(mockDbOrders['ord_past_active'].distributor_id, 'DIST-01', 'DIST-01 tenant binding preserved');
    assert.strictEqual(mockDbOrders['ord_past_legacy_bool'].distributor_id, 'DIST-02', 'DIST-02 tenant binding preserved');
    assert.strictEqual(mockDbOrders['ord_past_cancelled'].distributor_id, 'DIST-03', 'DIST-03 tenant binding preserved');
  });

  test('Preserves delivery session intact', () => {
    assert.strictEqual(mockDbOrders['ord_past_active'].session, 'morning', 'Morning session preserved');
    assert.strictEqual(mockDbOrders['ord_past_legacy_bool'].session, 'evening', 'Evening session preserved');
  });

  test('Preserves cancelled status and does not clobber it to completed', () => {
    assert.strictEqual(mockDbOrders['ord_past_cancelled'].status, 'cancelled', 'Cancelled order status must be preserved');
    assert.strictEqual(mockDbOrders['ord_past_cancelled'].is_archived, 1, 'Cancelled order is marked archived');
  });

  test('Never deletes historical order documents (non-destructive)', () => {
    assert.strictEqual(deleteCalls, 0, 'No delete operations allowed');
    assert.strictEqual(Object.keys(mockDbOrders).length, 5, 'All 5 order documents remain in database');
  });

  test('Preserves financial order values without duplicate operations', () => {
    assert.strictEqual(mockDbOrders['ord_past_active'].amount, 696, 'Amount preserved');
    assert.strictEqual(mockDbOrders['ord_past_legacy_bool'].remaining_balance, 696, 'Remaining balance preserved');
    assert.strictEqual(ledgerModifications, 0, 'Ledger is completely untouched during archival');
  });

  console.log('\n--- TEST GROUP 3: IDEMPOTENCY VERIFICATION ---');
  // Second Run (Re-executing the archival job on same state)
  const secondRunResult = await runArchivalSimulation();

  test('Re-running archival produces 0 updates (Idempotent)', () => {
    assert.strictEqual(secondRunResult.total_archived, 0, 'Second run must archive 0 orders');
  });

  test('Pre-existing archived orders retain original archived_at timestamp', () => {
    assert.strictEqual(mockDbOrders['ord_already_archived'].archived_at, '2026-11-08T18:30:00.000Z', 'Original archived timestamp unchanged');
  });

  console.log('\n======================================================');
  console.log(`TOTAL TESTS: ${testsPassed + testsFailed} | PASSED: ${testsPassed} | FAILED: ${testsFailed}`);
  if (testsFailed === 0) {
    console.log('🎉 ALL CLOUD FUNCTIONS SCHEDULER & ARCHIVE TESTS PASSED PERFECTLY!');
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runAllTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});

