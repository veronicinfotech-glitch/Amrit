/**
 * Complete Executable Test Runner for Phase 6 Security Suite
 * Run with: node run_all_security_tests.js
 */

const FirestoreRulesEngine = require('./firestore_security_emulator_suite');
const OfflineDraftStore = require('./OfflineDraftStore');

async function runAllTests() {
  const engine = new FirestoreRulesEngine();
  const results = [];
  let passedCount = 0;
  let failedCount = 0;

  async function test(group, name, fn) {
    try {
      const outcome = await fn();
      if (outcome.pass) {
        passedCount++;
        results.push({ group, name, status: 'PASSED', error: null });
        console.log(`  ✅ [PASS] [${group}] ${name}`);
      } else {
        failedCount++;
        results.push({ group, name, status: 'FAILED', error: outcome.error });
        console.log(`  ❌ [FAIL] [${group}] ${name} -> Error: ${outcome.error}`);
      }
    } catch (e) {
      failedCount++;
      results.push({ group, name, status: 'FAILED', error: e.message });
      console.log(`  ❌ [ERROR] [${group}] ${name} -> ${e.message}`);
    }
  }

  console.log('================================================================');
  console.log('AMRIT MILK — EXECUTING FIREBASE SPARK FINAL SECURITY TEST SUITE');
  console.log('================================================================\n');

  // --- SETUP BASELINE IDENTITIES ---
  engine.setDoc('users/uid_admin', { uid: 'uid_admin', role: 'admin', distributor_id: '' });
  for (let i = 1; i <= 12; i++) {
    const dId = `DIST-${String(i).padStart(2, '0')}`;
    engine.setDoc(`users/uid_${dId}`, { uid: `uid_${dId}`, role: 'distributor', distributor_id: dId });
    engine.setDoc(`distributor_shifts/${dId}`, { distributor_id: dId, active_session: 'morning', is_shift_open: true });
    engine.setDoc(`distributor_customers/${dId}_1`, {
      id: `${dId}_1`,
      distributor_id: dId,
      customer_id: 1,
      customer_code: 'CUST-01',
      opening_balance: 0,
      total_baki: 0,
      total_jama: 0,
      current_balance: 0,
      last_ledger_id: null
    });
  }

  const adminAuth = { uid: 'uid_admin' };
  const dist1Auth = { uid: 'uid_DIST-01' };
  const dist2Auth = { uid: 'uid_DIST-02' };

  // ===============================================================
  // 1. ADMIN LOCKDOWN TESTS
  // ===============================================================
  await test('Admin Lockdown', 'Admin cannot read distributor_customers', () => {
    return { pass: engine.evaluateRead({ auth: adminAuth, path: 'distributor_customers/DIST-01_1' }) === false };
  });

  await test('Admin Lockdown', 'Admin cannot read orders', () => {
    return { pass: engine.evaluateRead({ auth: adminAuth, path: 'orders/ORD_DIST-01_1' }) === false };
  });

  await test('Admin Lockdown', 'Admin cannot read payments', () => {
    return { pass: engine.evaluateRead({ auth: adminAuth, path: 'payments/PAY_DIST-01_1' }) === false };
  });

  await test('Admin Lockdown', 'Admin cannot read customer_ledger', () => {
    return { pass: engine.evaluateRead({ auth: adminAuth, path: 'customer_ledger/LED_DIST-01_1' }) === false };
  });

  await test('Admin Lockdown', 'Admin cannot read invoices', () => {
    return { pass: engine.evaluateRead({ auth: adminAuth, path: 'invoices/INV_DIST-01_1' }) === false };
  });

  await test('Admin Lockdown', 'Admin cannot read users reports subcollection', () => {
    return { pass: engine.evaluateRead({ auth: adminAuth, path: 'users/uid_DIST-01/reports/rep_1' }) === false };
  });

  await test('Admin Lockdown', 'Admin cannot read private distributor_shifts', () => {
    return { pass: engine.evaluateRead({ auth: adminAuth, path: 'distributor_shifts/DIST-01' }) === false };
  });

  // ===============================================================
  // 2. 12-DISTRIBUTOR TENANT ISOLATION TESTS
  // ===============================================================
  for (let i = 1; i <= 12; i++) {
    const curDist = `DIST-${String(i).padStart(2, '0')}`;
    const nextDist = `DIST-${String((i % 12) + 1).padStart(2, '0')}`;
    const curAuth = { uid: `uid_${curDist}` };

    await test('Tenant Isolation', `${curDist} can read own customer`, () => {
      return { pass: engine.evaluateRead({ auth: curAuth, path: `distributor_customers/${curDist}_1` }) === true };
    });

    await test('Tenant Isolation', `${curDist} denied read access to ${nextDist} customer`, () => {
      return { pass: engine.evaluateRead({ auth: curAuth, path: `distributor_customers/${nextDist}_1` }) === false };
    });
  }

  await test('Tenant Isolation', 'Unauthenticated user denied read access', () => {
    return { pass: engine.evaluateRead({ auth: null, path: 'distributor_customers/DIST-01_1' }) === false };
  });

  // ===============================================================
  // 3. LEDGER & ACCOUNTING INTEGRITY TESTS
  // ===============================================================
  const orderId = 'ORD_20261111_m_1';
  const bakiLedgerId = `LED_B_${orderId}`;

  await test('Accounting Integrity', 'Valid atomic order placement transaction succeeds', () => {
    const tx = {
      auth: dist1Auth,
      writes: [
        {
          type: 'create',
          path: `orders/${orderId}`,
          data: {
            order_no: orderId,
            distributor_id: 'DIST-01',
            customer_id: 1,
            remaining_balance: 600,
            paid_amount: 0,
            grand_total: 600,
            items: [{ product: 'Milk', price: 60, qty: 10 }]
          }
        },
        {
          type: 'create',
          path: `customer_ledger/${bakiLedgerId}`,
          data: {
            distributor_id: 'DIST-01',
            customer_id: 1,
            type: 'baki',
            amount: 600,
            reference_type: 'order',
            reference_no: orderId
          }
        },
        {
          type: 'update',
          path: 'distributor_customers/DIST-01_1',
          data: {
            distributor_id: 'DIST-01',
            customer_id: 1,
            customer_code: 'CUST-01',
            opening_balance: 0,
            total_baki: 600,
            total_jama: 0,
            current_balance: 600,
            last_ledger_id: bakiLedgerId
          }
        }
      ]
    };
    const res = engine.evaluateTransaction(tx);
    const updated = engine.getDoc('distributor_customers/DIST-01_1');
    return { pass: res.allowed === true && updated.current_balance === 600, error: res.error };
  });

  await test('Single-Use Lock', 'Attempting to reuse existing ledger entry to add debt is REJECTED', () => {
    const reuseTx = {
      auth: dist1Auth,
      writes: [
        {
          type: 'update',
          path: 'distributor_customers/DIST-01_1',
          data: {
            distributor_id: 'DIST-01',
            customer_id: 1,
            customer_code: 'CUST-01',
            opening_balance: 0,
            total_baki: 1200,
            total_jama: 0,
            current_balance: 1200,
            last_ledger_id: bakiLedgerId // Reusing previously committed ledger entry!
          }
        }
      ]
    };
    const res = engine.evaluateTransaction(reuseTx);
    return { pass: res.allowed === false && res.error.includes('REUSE_REJECTED'), error: res.error };
  });

  await test('Accounting Integrity', 'Order without corresponding baki ledger entry is REJECTED', () => {
    const orphanTx = {
      auth: dist1Auth,
      writes: [
        {
          type: 'create',
          path: 'orders/ORD_ORPHAN_99',
          data: {
            order_no: 'ORD_ORPHAN_99',
            distributor_id: 'DIST-01',
            customer_id: 1,
            remaining_balance: 500,
            paid_amount: 0,
            items: [{ product: 'Curd', price: 50, qty: 10 }]
          }
        }
      ]
    };
    const res = engine.evaluateTransaction(orphanTx);
    return { pass: res.allowed === false && res.error.includes('missing required baki ledger'), error: res.error };
  });

  await test('Accounting Integrity', 'Valid payment collection transaction succeeds', () => {
    const payId = 'PAY_20261111_001';
    const jamaLedgerId = `LED_PAY_${payId}`;
    const payTx = {
      auth: dist1Auth,
      writes: [
        {
          type: 'create',
          path: `payments/${payId}`,
          data: {
            payment_no: payId,
            distributor_id: 'DIST-01',
            customer_id: 1,
            amount: 600
          }
        },
        {
          type: 'create',
          path: `customer_ledger/${jamaLedgerId}`,
          data: {
            distributor_id: 'DIST-01',
            customer_id: 1,
            type: 'jama',
            amount: 600,
            reference_type: 'payment',
            reference_no: payId
          }
        },
        {
          type: 'update',
          path: 'distributor_customers/DIST-01_1',
          data: {
            distributor_id: 'DIST-01',
            customer_id: 1,
            customer_code: 'CUST-01',
            opening_balance: 0,
            total_baki: 600,
            total_jama: 600,
            current_balance: 0,
            last_ledger_id: jamaLedgerId
          }
        }
      ]
    };
    const res = engine.evaluateTransaction(payTx);
    const updated = engine.getDoc('distributor_customers/DIST-01_1');
    return { pass: res.allowed === true && updated.current_balance === 0, error: res.error };
  });

  await test('Accounting Integrity', 'Payment with mismatched ledger amount is REJECTED', () => {
    const payId = 'PAY_20261111_002';
    const jamaLedgerId = `LED_PAY_${payId}`;
    const mismatchTx = {
      auth: dist1Auth,
      writes: [
        {
          type: 'create',
          path: `payments/${payId}`,
          data: { payment_no: payId, distributor_id: 'DIST-01', customer_id: 1, amount: 500 }
        },
        {
          type: 'create',
          path: `customer_ledger/${jamaLedgerId}`,
          data: { distributor_id: 'DIST-01', customer_id: 1, type: 'jama', amount: 300, reference_type: 'payment', reference_no: payId }
        }
      ]
    };
    const res = engine.evaluateTransaction(mismatchTx);
    return { pass: res.allowed === false && res.error.includes('jama ledger amount mismatch'), error: res.error };
  });

  await test('Accounting Integrity', 'Opening balance without initial ledger document is REJECTED', () => {
    const pvtTx = {
      auth: dist1Auth,
      writes: [
        {
          type: 'create',
          path: 'distributor_customers/DIST-01_PVT99',
          data: {
            id: 'DIST-01_PVT99',
            distributor_id: 'DIST-01',
            customer_id: 'PVT99',
            opening_balance: 1000,
            total_baki: 0,
            total_jama: 0,
            current_balance: 1000,
            last_ledger_id: null
          }
        }
      ]
    };
    const res = engine.evaluateTransaction(pvtTx);
    return { pass: res.allowed === false && res.error.includes('initial ledger doc'), error: res.error };
  });

  // ===============================================================
  // 4. REVERSAL INTEGRITY TESTS
  // ===============================================================
  await test('Reversal Integrity', 'Valid order reversal contra-entry succeeds', () => {
    const revOrderId = `ORD_REV_${orderId}`;
    const revLedgerId = `LED_REV_${revOrderId}`;
    const revTx = {
      auth: dist1Auth,
      writes: [
        {
          type: 'create',
          path: `orders/${revOrderId}`,
          data: {
            order_no: revOrderId,
            distributor_id: 'DIST-01',
            customer_id: 1,
            is_reversal: true,
            reference_order_id: orderId,
            total_amount: 600,
            items: [{ product: 'Reversal', price: -60, qty: 10 }]
          }
        },
        {
          type: 'create',
          path: `customer_ledger/${revLedgerId}`,
          data: {
            distributor_id: 'DIST-01',
            customer_id: 1,
            type: 'jama',
            amount: 600,
            reference_type: 'reversal',
            reference_no: revOrderId
          }
        },
        {
          type: 'update',
          path: 'distributor_customers/DIST-01_1',
          data: {
            distributor_id: 'DIST-01',
            customer_id: 1,
            customer_code: 'CUST-01',
            opening_balance: 0,
            total_baki: 600,
            total_jama: 1200,
            current_balance: -600,
            last_ledger_id: revLedgerId
          }
        }
      ]
    };
    const res = engine.evaluateTransaction(revTx);
    return { pass: res.allowed === true, error: res.error };
  });

  await test('Reversal Integrity', 'Excessive reversal exceeding original grand total is REJECTED', () => {
    const badRevId = 'ORD_REV_EXCESSIVE';
    const badTx = {
      auth: dist1Auth,
      writes: [
        {
          type: 'create',
          path: `orders/${badRevId}`,
          data: {
            order_no: badRevId,
            distributor_id: 'DIST-01',
            customer_id: 1,
            is_reversal: true,
            reference_order_id: orderId,
            total_amount: 50000,
            items: [{ product: 'Reversal', price: -5000, qty: 10 }]
          }
        }
      ]
    };
    const res = engine.evaluateTransaction(badTx);
    return { pass: res.allowed === false && res.error.includes('excessive reversal'), error: res.error };
  });

  await test('Reversal Integrity', 'Cross-distributor reversal is REJECTED', () => {
    const crossRevId = 'ORD_REV_CROSS';
    const badTx = {
      auth: dist2Auth,
      writes: [
        {
          type: 'create',
          path: `orders/${crossRevId}`,
          data: {
            order_no: crossRevId,
            distributor_id: 'DIST-02',
            customer_id: 1,
            is_reversal: true,
            reference_order_id: orderId,
            total_amount: 600,
            items: [{ product: 'Reversal', price: -60, qty: 10 }]
          }
        }
      ]
    };
    const res = engine.evaluateTransaction(badTx);
    return { pass: res.allowed === false && res.error.includes('cross-distributor'), error: res.error };
  });

  // ===============================================================
  // 5. OPERATIONAL & SCHEMA INTEGRITY TESTS
  // ===============================================================
  await test('Operational Integrity', 'Financial keys in audit_logs are REJECTED', () => {
    const leakTx = {
      auth: dist1Auth,
      writes: [
        {
          type: 'create',
          path: 'audit_logs/LOG_LEAK',
          data: {
            event_type: 'LOGIN',
            user_id: 'uid_DIST-01',
            timestamp: new Date().toISOString(),
            description: 'Login',
            amount: 5000
          }
        }
      ]
    };
    const res = engine.evaluateTransaction(leakTx);
    return { pass: res.allowed === false, error: res.error };
  });

  await test('Operational Integrity', 'Unauthorized shift transition on distributor_shifts is REJECTED', () => {
    const shiftTx = {
      auth: dist1Auth,
      writes: [
        {
          type: 'update',
          path: 'distributor_shifts/DIST-01',
          data: { distributor_id: 'DIST-01', active_session: 'night_shift', is_shift_open: true }
        }
      ]
    };
    const res = engine.evaluateTransaction(shiftTx);
    return { pass: res.allowed === false && res.error.includes('invalid active_session'), error: res.error };
  });

  await test('Operational Integrity', 'Opening balance in default_customers is REJECTED', () => {
    const defCustTx = {
      auth: adminAuth,
      writes: [
        {
          type: 'create',
          path: 'default_customers/99',
          data: { id: 99, name: 'Sample', opening_balance: 500 }
        }
      ]
    };
    const res = engine.evaluateTransaction(defCustTx);
    return { pass: res.allowed === false && res.error.includes('financial fields forbidden'), error: res.error };
  });

  await test('Operational Integrity', 'Direct update on historical orders is REJECTED', () => {
    const updTx = {
      auth: dist1Auth,
      writes: [{ type: 'update', path: `orders/${orderId}`, data: { grand_total: 0 } }]
    };
    const res = engine.evaluateTransaction(updTx);
    return { pass: res.allowed === false && res.error.includes('immutable'), error: res.error };
  });

  await test('Operational Integrity', 'Direct delete on historical orders is REJECTED', () => {
    const delTx = {
      auth: dist1Auth,
      writes: [{ type: 'delete', path: `orders/${orderId}` }]
    };
    const res = engine.evaluateTransaction(delTx);
    return { pass: res.allowed === false && res.error.includes('immutable'), error: res.error };
  });

  // ===============================================================
  // 6. OFFLINE DRAFT STATE MACHINE TESTS
  // ===============================================================
  const mockLocalStorage = {};
  global.localStorage = {
    getItem: (k) => mockLocalStorage[k] || null,
    setItem: (k, v) => { mockLocalStorage[k] = String(v); },
    removeItem: (k) => { delete mockLocalStorage[k]; }
  };

  await test('Offline Drafts', 'Offline draft is created with status PENDING_SYNC', () => {
    const store = new OfflineDraftStore('DIST-01');
    const draft = store.createDraft({
      type: 'order',
      customerId: 1,
      payload: { items: [{ name: 'Milk', price: 50, qty: 5 }] },
      deterministicId: 'ORD_DRAFT_001'
    });
    return { pass: draft.status === 'PENDING_SYNC' && draft.distributor_id === 'DIST-01' };
  });

  await test('Offline Drafts', 'Sync failure transitions draft to REJECTED_SYNC and retains draft', async () => {
    const store = new OfflineDraftStore('DIST-01');
    const drafts = store.getDrafts();
    const draft = drafts[0];

    const failingExecutor = async () => { throw new Error('Network timeout during sync'); };
    const res = await store.syncDraft(draft, failingExecutor);
    const updatedDrafts = store.getDrafts();

    return {
      pass: res.success === false && updatedDrafts[0].status === 'REJECTED_SYNC' && updatedDrafts[0].retry_count === 1
    };
  });

  await test('Offline Drafts', 'Successful sync purges draft from local store', async () => {
    const store = new OfflineDraftStore('DIST-01');
    const drafts = store.getDrafts();
    const draft = drafts[0];

    const successExecutor = async () => { return { committed: true }; };
    const res = await store.syncDraft(draft, successExecutor);
    const remainingDrafts = store.getDrafts();

    return { pass: res.success === true && remainingDrafts.length === 0 };
  });

  await test('Offline Drafts', 'Different distributor cannot see DIST-01 drafts', () => {
    const store1 = new OfflineDraftStore('DIST-01');
    store1.createDraft({ type: 'order', customerId: 1, payload: {}, deterministicId: 'ORD_D1' });

    const store2 = new OfflineDraftStore('DIST-02');
    const d2Drafts = store2.getDrafts();
    return { pass: d2Drafts.length === 0 };
  });

  console.log('\n================================================================');
  console.log(`TOTAL EXECUTED TESTS: ${passedCount + failedCount} | PASSED: ${passedCount} | FAILED: ${failedCount}`);
  console.log('================================================================');

  return { passedCount, failedCount, results };
}

if (require.main === module) {
  runAllTests();
}

module.exports = runAllTests;
