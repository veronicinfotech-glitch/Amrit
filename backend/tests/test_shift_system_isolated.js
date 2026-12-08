const assert = require('assert');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

console.log('🧪 ========================================================');
console.log('🧪 AMRIT MILK APP — ISOLATED SHIFT SYSTEM TEST SUITE');
console.log('🧪 ========================================================\n');

// 1. Prepare isolated test database
const testDbPath = path.resolve(__dirname, '../../data/test_shift_system_isolated.sqlite');
const backupPath = path.resolve(__dirname, '../../data/backups/swat_milk_report_pre_exec_2026-11-08T11-46-03-086Z.sqlite');

// Remove any leftover test db
[testDbPath, `${testDbPath}-wal`, `${testDbPath}-shm`].forEach(f => {
  if (fs.existsSync(f)) fs.unlinkSync(f);
});

// Copy pre-exec backup to isolated test db
fs.copyFileSync(backupPath, testDbPath);
console.log(`[Test Setup] Copied backup to isolated test db: ${testDbPath}`);

// Run schema migration on test db
process.env.DB_PATH = testDbPath;
console.log('[Test Setup] Running migration on isolated test db...');
execSync(`node "${path.resolve(__dirname, '../scripts/migrate_shift_and_order_schema.js')}"`, {
  env: { ...process.env, DB_PATH: testDbPath },
  stdio: 'inherit'
});

// Require DB and Controllers pointing to isolated test DB
const db = require('../db/db');
const MemberController = require('../controllers/memberController');
const OrderController = require('../controllers/orderController');

// Mock helpers for Express Req / Res
function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    data: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.data = payload;
      return this;
    },
    send(payload) {
      this.data = payload;
      return this;
    }
  };
  return res;
}

function createMockReq(body = {}, params = {}, query = {}) {
  return {
    centerId: 1,
    body,
    params,
    query
  };
}

const getPayload = (res) => res?.data?.order || res?.data?.member || res?.data?.data || res?.data;
const getError = (res) => res?.data?.message || res?.data?.error || '';

async function runTests() {
  let passedCount = 0;
  function pass(msg) {
    passedCount++;
    console.log(`  ✓ ${msg}`);
  }

  console.log('\n--- SUITE 1: CUSTOMER SHIFT NORMALIZATION & VALIDATION ---');
  // 1.1 Valid shifts
  assert.strictEqual(MemberController.normalizeShift('સ'), 'સ');
  assert.strictEqual(MemberController.normalizeShift('બ'), 'બ');
  assert.strictEqual(MemberController.normalizeShift('both'), 'both');
  assert.strictEqual(MemberController.normalizeShift(''), '');
  assert.strictEqual(MemberController.normalizeShift(undefined, true), undefined);
  assert.strictEqual(MemberController.normalizeShift(undefined, false), '');
  pass('Allowed shift enum values strictly accepted: "સ", "બ", "both", ""');

  // 1.2 Invalid shifts rejected
  const invalidShifts = ['afternoon', 'night', null, 123, true, false, 'unknown', 'xyz'];
  for (const inv of invalidShifts) {
    let threw = false;
    try {
      MemberController.normalizeShift(inv, false);
    } catch (e) {
      threw = true;
    }
    assert.strictEqual(threw, true, `Invalid shift value "${inv}" must be rejected`);
  }
  pass('Malformed, non-enum, null, and boolean shifts strictly rejected');

  // 1.3 Create Member with valid shift
  const resCreateMorning = createMockRes();
  await MemberController.create(createMockReq({
    full_name: 'Test Morning Customer',
    mobile: '9898000001',
    shift: 'સ',
    village: 'Navagam'
  }), resCreateMorning);
  assert.strictEqual(resCreateMorning.statusCode, 201);
  const morningCustId = getPayload(resCreateMorning).id;
  const morningCustDb = db.get('SELECT * FROM members WHERE id = ?', [morningCustId]);
  assert.strictEqual(morningCustDb.shift, 'સ');
  pass('Member creation with valid shift "સ" succeeded and persisted');

  // 1.4 Create Member with invalid shift rejected
  const resCreateInvalid = createMockRes();
  await MemberController.create(createMockReq({
    full_name: 'Test Invalid Customer',
    mobile: '9898000002',
    shift: 'afternoon'
  }), resCreateInvalid);
  assert.strictEqual(resCreateInvalid.statusCode, 400);
  assert.strictEqual(resCreateInvalid.data.success, false);
  pass('Member creation with invalid shift "afternoon" returned HTTP 400');

  // 1.5 Update Member shifts
  const resUpdateBoth = createMockRes();
  await MemberController.update(createMockReq({ shift: 'both' }, { id: morningCustId }), resUpdateBoth);
  assert.strictEqual(resUpdateBoth.statusCode, 200);
  assert.strictEqual(db.get('SELECT shift FROM members WHERE id = ?', [morningCustId]).shift, 'both');
  pass('Member shift updated to "both" successfully');

  const resUpdateUnconf = createMockRes();
  await MemberController.update(createMockReq({ shift: '' }, { id: morningCustId }), resUpdateUnconf);
  assert.strictEqual(resUpdateUnconf.statusCode, 200);
  assert.strictEqual(db.get('SELECT shift FROM members WHERE id = ?', [morningCustId]).shift, '');
  pass('Member shift updated to "" (unconfigured) successfully');

  const resUpdateInv = createMockRes();
  await MemberController.update(createMockReq({ shift: 'invalid_shift' }, { id: morningCustId }), resUpdateInv);
  assert.strictEqual(resUpdateInv.statusCode, 400);
  assert.strictEqual(db.get('SELECT shift FROM members WHERE id = ?', [morningCustId]).shift, '');
  pass('Member update with invalid shift rejected with HTTP 400 and original shift preserved');

  console.log('\n--- SUITE 2: ORDER CREATION SESSION RESTRICTIONS ---');
  // Helper to create customer fixture
  const createCust = async (name, shift, conflict = null) => {
    const res = createMockRes();
    await MemberController.create(createMockReq({
      full_name: name,
      mobile: '98980000' + Math.floor(10 + Math.random() * 89),
      shift: shift,
      shift_conflict_json: conflict ? JSON.stringify(conflict) : null
    }), res);
    return getPayload(res).id;
  };

  const custM = await createCust('Customer Morning Only', 'સ');
  const custE = await createCust('Customer Evening Only', 'બ');
  const custB = await createCust('Customer Both Shifts', 'both');
  const custU = await createCust('Customer Unconfigured', '');
  const custC = await createCust('Customer With Conflict', 'both', { status: 'pending_review', candidates: ['સ', 'બ'] });

  // Get active product ID from DB
  const prod = db.get('SELECT * FROM products WHERE is_active = 1 LIMIT 1');
  assert(prod, 'At least one active product must exist');
  const validItem = {
    productId: prod.id,
    orderMultiplier: 1,
    baseQuantity: prod.pouches_per_crate || 24,
    rate: prod.rate || 30
  };

  // 2.1 Morning customer places morning order -> OK (201)
  const resM_morn = createMockRes();
  await OrderController.create(createMockReq({
    memberId: custM,
    session: 'morning',
    items: [validItem]
  }), resM_morn);
  assert.strictEqual(resM_morn.statusCode, 201);
  assert.strictEqual(getPayload(resM_morn).session, 'morning');
  const orderIdMorn = getPayload(resM_morn).id;
  pass('Morning customer successfully placed morning order (HTTP 201)');

  // 2.2 Morning customer places evening order -> REJECTED (400)
  const resM_eve = createMockRes();
  await OrderController.create(createMockReq({
    memberId: custM,
    session: 'evening',
    items: [validItem]
  }), resM_eve);
  assert.strictEqual(resM_eve.statusCode, 400);
  assert.strictEqual(getError(resM_eve).includes('Morning'), true);
  pass('Morning customer placing evening order rejected with HTTP 400');

  // 2.3 Evening customer places evening order -> OK (201)
  const resE_eve = createMockRes();
  await OrderController.create(createMockReq({
    memberId: custE,
    session: 'evening',
    items: [validItem]
  }), resE_eve);
  assert.strictEqual(resE_eve.statusCode, 201);
  assert.strictEqual(getPayload(resE_eve).session, 'evening');
  pass('Evening customer successfully placed evening order (HTTP 201)');

  // 2.4 Evening customer places morning order -> REJECTED (400)
  const resE_morn = createMockRes();
  await OrderController.create(createMockReq({
    memberId: custE,
    session: 'morning',
    items: [validItem]
  }), resE_morn);
  assert.strictEqual(resE_morn.statusCode, 400);
  assert.strictEqual(getError(resE_morn).includes('Evening'), true);
  pass('Evening customer placing morning order rejected with HTTP 400');

  // 2.5 Unconfigured customer places order -> REJECTED (400)
  const resU_morn = createMockRes();
  await OrderController.create(createMockReq({
    memberId: custU,
    session: 'morning',
    items: [validItem]
  }), resU_morn);
  assert.strictEqual(resU_morn.statusCode, 400);
  assert.strictEqual(getError(resU_morn).includes('unconfigured'), true);

  const resU_eve = createMockRes();
  await OrderController.create(createMockReq({
    memberId: custU,
    session: 'evening',
    items: [validItem]
  }), resU_eve);
  assert.strictEqual(resU_eve.statusCode, 400);
  assert.strictEqual(getError(resU_eve).includes('unconfigured'), true);
  pass('Unconfigured customer blocked from creating both morning and evening orders');

  // 2.6 Both-shift customer places Morning order, then Evening order independently
  const resB_morn = createMockRes();
  await OrderController.create(createMockReq({
    memberId: custB,
    session: 'morning',
    items: [validItem]
  }), resB_morn);
  assert.strictEqual(resB_morn.statusCode, 201);
  assert.strictEqual(getPayload(resB_morn).session, 'morning');

  const resB_eve = createMockRes();
  await OrderController.create(createMockReq({
    memberId: custB,
    session: 'evening',
    items: [validItem]
  }), resB_eve);
  assert.strictEqual(resB_eve.statusCode, 201);
  assert.strictEqual(getPayload(resB_eve).session, 'evening');

  // Verify that placing orders did NOT change customer's permanent shift
  const custBDb = db.get('SELECT shift FROM members WHERE id = ?', [custB]);
  assert.strictEqual(custBDb.shift, 'both');
  pass('Both-shift customer placed separate Morning and Evening orders without modifying customer shift');

  // 2.7 Customer with unresolved conflict locked out
  const resC = createMockRes();
  await OrderController.create(createMockReq({
    memberId: custC,
    session: 'morning',
    items: [validItem]
  }), resC);
  assert.strictEqual(resC.statusCode, 400);
  assert.strictEqual(getError(resC).includes('conflict'), true);
  pass('Customer with unresolved conflict strictly locked out of order creation (HTTP 400)');

  // 2.8 Cross-session positive multiplier rejected
  const resCross = createMockRes();
  await OrderController.create(createMockReq({
    memberId: custM,
    session: 'morning',
    items: [{
      productId: prod.id,
      orderMultiplier: 1,
      eveningMultiplier: 2 // Cross-session positive multiplier!
    }]
  }), resCross);
  assert.strictEqual(resCross.statusCode, 400);
  assert.strictEqual(getError(resCross).toLowerCase().includes('multiplier'), true);
  pass('Payload with cross-session positive multiplier strictly rejected (HTTP 400)');

  // 2.9 Malformed multiplier rejected
  const resMal = createMockRes();
  await OrderController.create(createMockReq({
    memberId: custM,
    session: 'morning',
    items: [{
      productId: prod.id,
      orderMultiplier: 'invalid_qty'
    }]
  }), resMal);
  assert.strictEqual(resMal.statusCode, 400);
  pass('Payload with non-numeric multiplier rejected (HTTP 400)');

  // 2.10 Conflicting root session and shift fields rejected
  const resConflictFields = createMockRes();
  await OrderController.create(createMockReq({
    memberId: custM,
    session: 'morning',
    shift: 'Evening',
    items: [validItem]
  }), resConflictFields);
  assert.strictEqual(resConflictFields.statusCode, 400);
  assert.strictEqual(getError(resConflictFields).toLowerCase().includes('conflict'), true);
  pass('Payload with conflicting session and shift fields rejected (HTTP 400)');

  // 2.11 Explicit null session rejected
  const resNullSess = createMockRes();
  await OrderController.create(createMockReq({
    memberId: custM,
    session: null,
    items: [validItem]
  }), resNullSess);
  assert.strictEqual(resNullSess.statusCode, 400);
  pass('Payload with explicit null session rejected (HTTP 400)');

  console.log('\n--- SUITE 3: EXISTING ORDER IMMUTABILITY & UPDATE VALIDATION ---');
  // 3.1 Attempting to change order session on existing order -> REJECTED (400)
  const resUpdateSession = createMockRes();
  await OrderController.update(createMockReq({ session: 'evening' }, { id: orderIdMorn }), resUpdateSession);
  assert.strictEqual(resUpdateSession.statusCode, 400);
  assert.strictEqual(getError(resUpdateSession).toLowerCase().includes('session'), true);
  pass('Attempt to mutate existing order session strictly rejected with HTTP 400');

  // 3.2 Legitimate payment update on existing order -> OK (200)
  const resUpdatePay = createMockRes();
  await OrderController.update(createMockReq({ paidAmount: 200 }, { id: orderIdMorn }), resUpdatePay);
  assert.strictEqual(resUpdatePay.statusCode, 200);
  const updatedOrdDb = db.get('SELECT * FROM tempo_orders WHERE id = ?', [orderIdMorn]);
  assert.strictEqual(updatedOrdDb.paid_amount, 200);
  assert.strictEqual(updatedOrdDb.shift, 'Morning');
  pass('Order payment update succeeded while preserving original session');

  // 3.3 Historical order update decoupling:
  // Customer M changes shift to 'બ' (Evening). Then existing morning order gets updated.
  await MemberController.update(createMockReq({ shift: 'બ' }, { id: custM }), createMockRes());
  assert.strictEqual(db.get('SELECT shift FROM members WHERE id = ?', [custM]).shift, 'બ');

  const resHistUpdate = createMockRes();
  await OrderController.update(createMockReq({
    items: [{ productId: prod.id, orderMultiplier: 2 }]
  }, { id: orderIdMorn }), resHistUpdate);
  assert.strictEqual(resHistUpdate.statusCode, 200);
  assert.strictEqual(getPayload(resHistUpdate).session, 'morning');
  pass('Historical morning order update succeeded even after customer changed shift to evening');

  console.log('\n--- SUITE 4: FINANCIAL & ADVANCE BALANCE INTEGRITY ---');
  // 4.1 Advance payment arithmetic (unclamped)
  // Create an order where paid_amount > grand_total
  const prodRate = prod.rate || 30;
  const baseQ = prod.pouches_per_crate || 24;
  const grandTot = baseQ * prodRate; // e.g. 720
  const advancePaid = grandTot + 300; // Customer overpays by 300

  const prevMemberBal = db.get('SELECT current_balance FROM members WHERE id = ?', [custB]).current_balance || 0;
  const resAdvance = createMockRes();
  await OrderController.create(createMockReq({
    memberId: custB,
    session: 'morning',
    paidAmount: advancePaid,
    items: [validItem]
  }), resAdvance);
  assert.strictEqual(resAdvance.statusCode, 201);
  const createdAdvOrder = getPayload(resAdvance);
  assert.strictEqual(createdAdvOrder.remaining_balance, -300); // Unclamped!
  
  const postMemberBal = db.get('SELECT current_balance FROM members WHERE id = ?', [custB]).current_balance;
  assert.strictEqual(postMemberBal, prevMemberBal - 300); // Member balance credited by 300
  pass('Advance payment correctly recorded unclamped negative balance (-300) without Math.max(0, ...)');

  // Check ledger entry
  const ledgerEntry = db.get('SELECT * FROM customer_ledger WHERE member_id = ? ORDER BY id DESC LIMIT 1', [custB]);
  if (ledgerEntry) {
    assert.strictEqual(ledgerEntry.amount, advancePaid);
    assert.strictEqual(ledgerEntry.balance_after, postMemberBal);
    pass('Customer ledger entry verified with accurate balance_after');
  }

  console.log('\n--- SUITE 5: AUTOMATIC MIDNIGHT ARCHIVE ---');
  // 5.1 Insert past date orders
  db.run(`
    INSERT INTO tempo_orders (
      order_no, member_id, member_name, order_date, shift,
      product_id, product_name, crates, rate, amount, status, is_archived, is_deleted
    ) VALUES 
      ('ORD-PAST-001', ?, 'Past Customer 1', '2026-01-01', 'Morning', 1, 'TAAZA 500ML', 1, 30, 720, 'pending', 0, 0),
      ('ORD-PAST-002', ?, 'Past Customer 2', '2026-01-02', 'Evening', 1, 'TAAZA 500ML', 2, 30, 1440, 'pending', 0, 0)
  `, [custB, custB]);

  const preArchivePast = db.query(`SELECT id FROM tempo_orders WHERE order_date < '2026-11-01' AND is_archived = 0`);
  assert.strictEqual(preArchivePast.length >= 2, true);

  // Run archive
  const archiveResult = OrderController.archivePreviousDayOrders();
  assert.strictEqual(archiveResult.success, true);
  assert(archiveResult.archivedCount >= 2, 'Archived count must be at least 2');

  const postArchivePast = db.query(`SELECT id FROM tempo_orders WHERE order_date < '2026-11-01' AND is_archived = 0`);
  assert.strictEqual(postArchivePast.length, 0, 'Past date orders must now be is_archived = 1');

  // Verify zero data deletion
  const pastArchived = db.query(`SELECT id, is_archived, archived_at FROM tempo_orders WHERE order_date < '2026-11-01'`);
  assert.strictEqual(pastArchived.length >= 2, true);
  assert(pastArchived[0].archived_at !== null, 'archived_at must be populated');
  pass('Previous day orders successfully archived with is_archived = 1; zero records deleted');

  // 5.2 Integrity check
  const integrity = db.query('PRAGMA integrity_check');
  assert.strictEqual(integrity[0].integrity_check, 'ok');
  pass('Database PRAGMA integrity_check = "ok" on test database');

  console.log('\n========================================================');
  console.log(` ✅ ALL ${passedCount} TEST CASES PASSED WITH 100% SUCCESS!`);
  console.log('========================================================\n');
}

runTests().then(() => {
  // Cleanup test database
  db.db.close();
  [testDbPath, `${testDbPath}-wal`, `${testDbPath}-shm`].forEach(f => {
    if (fs.existsSync(f)) fs.unlinkSync(f);
  });
  console.log('[Test Teardown] Isolated test database cleaned up.');
  process.exit(0);
}).catch(err => {
  console.error('\n❌ TEST SUITE FAILED:', err);
  try { db.db.close(); } catch(e) {}
  [testDbPath, `${testDbPath}-wal`, `${testDbPath}-shm`].forEach(f => {
    if (fs.existsSync(f)) fs.unlinkSync(f);
  });
  process.exit(1);
});
