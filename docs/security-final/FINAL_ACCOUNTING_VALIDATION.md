# AMRIT MILK — FINAL ACCOUNTING VALIDATION REPORT

**Project:** Amrit Milk / Amrit Milk Report  
**Date:** 2026-11-13  
**Auditor:** Google DeepMind Antigravity Lead Systems Agent  
**Accounting Standard:** Double-Entry Indian Dairy Accounting (Baki / Jama Matrix)  

---

## 1. THE FUNDAMENTAL ACCOUNTING INVARIANT

In the Amrit Milk platform, distributor-customer accounts are governed by the authoritative mathematical invariant:

$$\text{Current Balance} = (\text{Total Baki} - \text{Total Jama}) + \text{Opening Balance}$$

Where:
- $\text{Total Baki} \ge 0$: Monotonically non-decreasing cumulative sum of all gross sales debits (what the customer owes for delivered milk/ghee/butter products).
- $\text{Total Jama} \ge 0$: Monotonically non-decreasing cumulative sum of all cash, UPI, contra-reversal, or return credits (what the customer has paid or had credited).
- $\text{Opening Balance}$: The immutable initial account balance established at customer creation.
- $\text{Current Balance}$: The net receivables balance owed by the customer (positive indicates outstanding debt; negative indicates advance deposit).

This invariant is cryptographically enforced inside `firestore.rules` on both creation and update of `distributor_customers/{assignmentId}`:

```javascript
request.resource.data.current_balance == 
  (request.resource.data.total_baki - request.resource.data.total_jama) + request.resource.data.opening_balance
```

---

## 2. DOUBLE-ENTRY TRANSACTION MATRIX & TESTED SCENARIOS

All four primary business scenarios were executed and verified against genuine Firestore Emulator rules (Suite 16):

### Scenario A: Pure Credit Order (No Immediate Payment)
- **Business Action:** Distributor delivers ₹500 worth of milk on full credit.
- **Documents Created in Single Atomic Batch:**
  1. `orders/ORD_SCENARIO_A`: `total_amount: 500`, `grand_total: 500`, `paid_amount: 0`, `remaining_balance: 500`.
  2. `customer_ledger/LED_B_ORD_SCENARIO_A`: `type: 'baki'`, `amount: 500`.
  3. `distributor_customers/DIST-01_CUST_SCENARIOS`:
     - `total_baki`: $0 \to 500$ ($\Delta +500$)
     - `total_jama`: $0 \to 0$ ($\Delta 0$)
     - `current_balance`: $0 \to 500$ ($\Delta +500$)
     - `last_ledger_id`: `'LED_B_ORD_SCENARIO_A'`
- **Invariant Check:** $500 - 0 + 0 = 500$ (**VERIFIED**)

---

### Scenario B: Partial Cash Order (Down-Payment at Delivery)
- **Business Action:** Distributor delivers ₹1000 of milk; customer pays ₹400 in cash on the spot, remaining ₹600 on credit.
- **Documents Created in Single Atomic Batch:**
  1. `orders/ORD_SCENARIO_B`: `total_amount: 1000`, `grand_total: 1000`, `paid_amount: 400`, `remaining_balance: 600`.
  2. `customer_ledger/LED_B_ORD_SCENARIO_B`: `type: 'baki'`, `amount: 1000` (Gross sales debit).
  3. `payments/PAY_ORD_ORD_SCENARIO_B`: `amount: 400` (Cash receipt).
  4. `customer_ledger/LED_J_ORD_SCENARIO_B`: `type: 'jama'`, `amount: 400` (Cash credit).
  5. `distributor_customers/DIST-01_CUST_SCENARIOS`:
     - `total_baki`: $500 \to 1500$ ($\Delta +1000$)
     - `total_jama`: $0 \to 400$ ($\Delta +400$)
     - `current_balance`: $500 \to 1100$ ($\Delta +600$)
     - `last_ledger_id`: `'LED_J_ORD_SCENARIO_B'`
- **Invariant Check:** $1500 - 400 + 0 = 1100$ (**VERIFIED**)

---

### Scenario C: Full Cash Order (Immediate Full Settlement)
- **Business Action:** Distributor delivers ₹500 of ghee; customer pays full ₹500 in cash immediately.
- **Documents Created in Single Atomic Batch:**
  1. `orders/ORD_SCENARIO_C`: `total_amount: 500`, `grand_total: 500`, `paid_amount: 500`, `remaining_balance: 0`.
  2. `customer_ledger/LED_B_ORD_SCENARIO_C`: `type: 'baki'`, `amount: 500`.
  3. `payments/PAY_ORD_ORD_SCENARIO_C`: `amount: 500`.
  4. `customer_ledger/LED_J_ORD_SCENARIO_C`: `type: 'jama'`, `amount: 500`.
  5. `distributor_customers/DIST-01_CUST_SCENARIOS`:
     - `total_baki`: $1500 \to 2000$ ($\Delta +500$)
     - `total_jama`: $400 \to 900$ ($\Delta +500$)
     - `current_balance`: $1100 \to 1100$ ($\Delta 0$)
     - `last_ledger_id`: `'LED_J_ORD_SCENARIO_C'`
- **Invariant Check:** $2000 - 900 + 0 = 1100$ (**VERIFIED**)

---

### Scenario D: Standalone Collection Payment (Hisab Vasuli)
- **Business Action:** Customer makes a mid-week payment of ₹400 toward their outstanding account balance.
- **Documents Created in Single Atomic Batch:**
  1. `payments/PAY_SCENARIO_D`: `amount: 400`.
  2. `customer_ledger/LED_PAY_PAY_SCENARIO_D`: `type: 'jama'`, `amount: 400`.
  3. `distributor_customers/DIST-01_CUST_SCENARIOS`:
     - `total_baki`: $2000 \to 2000$ ($\Delta 0$)
     - `total_jama`: $900 \to 1300$ ($\Delta +400$)
     - `current_balance`: $1100 \to 700$ ($\Delta -400$)
     - `last_ledger_id`: `'LED_PAY_PAY_SCENARIO_D'`
- **Invariant Check:** $2000 - 1300 + 0 = 700$ (**VERIFIED**)

---

## 3. ONLINE VS. OFFLINE PARITY PROOF

Prior to this correction, offline sync dropped cash down-payments, causing an accounting desynchronization between online orders and offline drafts.

In the hardened architecture:
1. **Offline Capture:** When the device is offline, `saveCurrentOrderLocallyAsync(member)` stores the draft with both `total_amount` (gross) and `paid_amount` (down-payment).
2. **Reconciliation Batch:** During `syncPendingOfflineDrafts()`, the client generates the exact same atomic 5-operation batch (Order + `LED_B_` + Payment + `LED_J_` + Checkpoint).
3. **Verification Before Purge:** `OfflineDraftStore.verifyCompleteTransaction(db, draft)` checks that all 5 operations exist on Firestore before the draft is deleted from IndexedDB.
4. **Result:** Whether an order is entered online or offline during a delivery run, the resulting ledger documents, payment documents, and balance checkpoints are mathematically indistinguishable.

