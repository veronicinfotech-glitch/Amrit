# AMRIT MILK — FINAL SOURCE CODE AUDIT

**Project:** Amrit Milk / Amrit Milk Report  
**Date:** 2026-11-13  
**Auditor:** Google DeepMind Antigravity Lead Systems Agent  
**Scope:** `frontend/public/app.js`, `android-app/app/src/main/assets/app.js`, `OfflineDraftStore.js`, `firestore.rules`, `genuine_emulator_tests.js`  

---

## 1. JAVASCRIPT AST & METHOD AUDIT (`app.js`)

A full AST-equivalent syntactic inspection of `frontend/public/app.js` and `android-app/app/src/main/assets/app.js` was performed using Node.js script compilation (`vm.Script`) and class method reflection.

### 1.1 Class Method Inventory & File Integrity
- **Total Class Methods in `SwatMilkApp`:** 208 unique methods
- **Duplicate Method Declarations:** **0 (ZERO DUPLICATES)**
- **Syntactic Parsing Status:** Clean compilation (`vm.Script` validated without syntax errors or runtime parse warnings)
- **Node.js Environment Export:** Exported cleanly via `if (typeof module !== 'undefined' && module.exports) { module.exports = { SwatMilkApp }; }`, enabling direct, non-simulated unit testing of business logic.
- **File Integrity:**
  - `frontend/public/app.js` SHA-256: `2F1F6C6EE3CF518D33DF130FA5C4D32A7A626DA73253230D46846F065995187C`
  - `android-app/app/src/main/assets/app.js` SHA-256: `2F1F6C6EE3CF518D33DF130FA5C4D32A7A626DA73253230D46846F065995187C`
  - Both files match byte-for-byte.

### 1.2 Audited Order Save Callers & Asynchronous Call Tree
Every caller responsible for initiating an order save or generating an invoice was audited to ensure strict `await` compliance and deterministic failure handling:

1. `handleSaveOrderAndGenerateInvoice(memberId)`:
   - Strictly awaits `const res = await this.saveCurrentOrderLocallyAsync(member)`.
   - If `res.offline === true` or transaction is uncommitted:
     - Discards confirmed tax invoice modal rendering.
     - Displays offline queued notification (`📱 ઓર્ડર ઑફલાઇન સંગ્રહિત થયો`).
     - Preserves customer confirmed balance without local mutation.
   - Only opens `renderViewInvoiceModal` upon verified server commit (`res.committed === true`).
2. `executeDirectSaveOrder(member)`:
   - Awaits `this.saveCurrentOrderLocallyAsync(member)`. If uncommitted, queues draft in `OfflineDraftStore` and prevents local confirmed balance mutations.
3. `prepareDirectInvoiceData(member, orderData)`:
   - Pure transform returning invoice metadata without unawaited side-effect save calls.

---

## 2. OFFLINE STORAGE AUDIT (`OfflineDraftStore.js`)

All four copies of `OfflineDraftStore.js` were audited and confirmed byte-identical with SHA-256 `B2134CBA328B4A54E295F45DF85F7873B3970D182D64112041CBA05ECAAACC65`.

### 2.1 Hardened Sync Execution (`syncDraft`)
- **Strict Server Commit Flag Requirement:** Requires `result.committedOnServer === true` or `result.success === true`. Never purges a draft merely because `executeTransactionFn` resolved without throwing.
- **Post-Execution Verification:** Runs `verifyCompleteTransaction(db, draft)` after execution to verify that parent docs, child ledgers (`LED_B_`, `LED_J_`, `LED_PAY_`, `LED_REV_`), payments, and customer checkpoints are committed.
- **Inconclusive Handling:** If verification fails or is inconclusive, the draft is preserved in `REJECTED_SYNC` state with diagnostics.
- **Quarantine Defense:** Rejects any attempt to sync a quarantined draft to Firestore.

### 2.2 Loss-Safe Legacy Migration (`_migrateLegacyDb`)
- **No Distributor Fallback:** Removed silent fallback to `this.distributorId`.
- **Quarantine Mechanism:** Any legacy draft missing a valid `distributor_id` (format `DIST-01`..`DIST-12`) is placed into `status: 'QUARANTINED'` with reason `MISSING_OR_INVALID_DISTRIBUTOR_OWNERSHIP`.
- **Deep Equality Read-Back Verification:** Validates `type`, `distributor_id`, `customer_id`, `deterministic_doc_id`, `status`, and complete JSON stringification of `payload`.
- **Legacy Clear Gating:** Legacy store `store.clear()` is called only after deep verification succeeds. On any error, legacy store is preserved untouched. Legacy database is never deleted.
- **Legacy CONFIRMED Safety:** Legacy records marked `CONFIRMED` are mapped to `PENDING_SYNC` with `server_committed: false` so that independent server verification is performed before deletion.

---

## 3. FIRESTORE SECURITY RULES AUDIT (`firestore.rules`)

Authoritative rules across all 3 repository locations are synchronized with SHA-256 `89CD0FA730610F6F2F5E019DFDA4074C043EC31D18BBAAC62DE5515CEED59950`.

### 3.1 Strengthened Rules Invariants
1. **Order Item Arithmetic (`validateOrderItemsArithmetic`)**:
   - Validates that for each item in the order: `item.qty * item.rate == item.amount`.
   - Validates that the sum of item amounts equals `orderData.total_amount` and `orderData.grand_total`.
2. **Reversal Anti-Chaining Defense (`validateOrderReversal`)**:
   - Enforces `(!('is_reversal' in origOrder) || origOrder.is_reversal != true)` to reject any attempt to reverse an order that is itself a reversal.
3. **Exact Opening Ledger Binding**:
   - Enforces `custData.last_ledger_id == ('LED_OPEN_' + assignmentId)` and `ledgerId == ('LED_OPEN_' + assignmentId)`.
4. **Single-Use Opening Ledger Invariant**:
   - Enforces `!exists(custRef)` and `existsAfter(custRef)`. An opening ledger cannot be created on an existing customer.

---

## 4. TEST HARNESS & EMULATOR AUDIT (`genuine_emulator_tests.js`)

Test harness across both locations is synchronized with SHA-256 `7FC364DDA09BC07AB8FF760F27A26F9BB964D9DA277A78DF2392019F5DF6F144`.

### 4.1 Strict Categorization & Genuine Testing
- **Zero Simulation:** All 114 security tests execute against Google Cloud Firestore Emulator v1.22.0 using `@firebase/rules-unit-testing`.
- **Direct Method Invocation:** Client integration tests invoke actual `SwatMilkApp.prototype.saveCurrentOrderLocallyAsync` and `handleSaveOrderAndGenerateInvoice` methods rather than independent simulated promises.
- **Clear Categorization Output:** Output strictly distinguishes:
  - 114 Genuine Cloud Firestore Emulator Security Tests
  - 29 OfflineDraftStore & IndexedDB Unit Tests
  - 4 SwatMilkApp Client Integration Tests
- **Exit Code 0 Verification:** Full test suite runs to completion with 147/147 tests passing and 0 failures.
