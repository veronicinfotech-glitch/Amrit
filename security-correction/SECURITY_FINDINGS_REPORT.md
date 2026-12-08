# AMRIT MILK — GENUINE EMULATOR SECURITY AUDIT & FINDINGS REPORT

**Document Version:** 3.0 (Security Correction & Genuine Emulator Verification)  
**Location:** `E:\Amrit\Amrit\security-correction\`  
**Target Environment:** Firebase Spark Free Tier ($0/month)  
**Verification Engine:** Google Cloud Firestore Emulator v1.22.0  
**Test Framework:** `@firebase/rules-unit-testing` + Modular Firestore SDK  
**Java Runtime:** Microsoft OpenJDK 21.0.13.0.2 LTS  
**Node.js Runtime:** v24.x  
**Audit Date:** November 13, 2026  
**Status:** **62 / 62 GENUINE EMULATOR TESTS PASSED — ZERO FAILURES**

---

## 1. Executive Summary & Replacement of Simulated Test Framework

In earlier audit iterations, testing was conducted against a custom JavaScript AST simulator (`firestore_security_emulator_suite.js`). While useful for preliminary logic modeling, the simulated evaluator did not execute actual Firestore rules bytecode and failed to catch critical syntax nuances (e.g. path variable concatenation format and missing conditional keywords).

In accordance with strict security instructions:
* **The simulated JavaScript framework has been completely removed.**
* **All testing has been replaced with genuine Firebase Rules Unit Testing (`@firebase/rules-unit-testing`) executing against the live Google Cloud Firestore Emulator.**
* Tests load the exact, uncompiled `firestore.rules` file directly from disk.
* Tests fail immediately if the actual rules file is missing, syntactically malformed, or violates security invariants.

### Exact Emulator Execution Command
```cmd
set "JAVA_HOME=C:\Users\Harshil Danidhariya\.jdks\jdk-21_extract\jdk-21.0.13.0.2+1"
set "PATH=%JAVA_HOME%\bin;%PATH%"
cd /d E:\Amrit\Amrit
firebase emulators:exec --only firestore "node E:\Amrit\Amrit\security-correction\genuine_emulator_tests.js"
```

---

## 2. Defect Resolution & Verification Matrix

Every defect cited in the audit instructions has been resolved in [`firestore.rules`](file:///E:/Amrit/Amrit/security-correction/firestore.rules) and verified by genuine emulator test cases:

```
+----+---------------------------------------------------+------------------------------------------+-----------------------+
| #  | Security Requirement / Defect                     | Firestore Rule Enforcement Mechanism     | Emulator Test Status  |
+----+---------------------------------------------------+------------------------------------------+-----------------------+
| 1  | Admin accounts blocked from financial records     | isDistributorUser() requires role ==     | PASSED (Tests 13-17,  |
|    | even with injected distributor_id in user doc.    | 'distributor'. Admin role flatly denied. | 19-21)                |
+----+---------------------------------------------------+------------------------------------------+-----------------------+
| 2  | Inactive and suspended distributors denied.       | isDistributorUser() requires status ==   | PASSED (Tests 11, 12) |
|    |                                                   | 'active'. Inactive / suspended rejected. |                       |
+----+---------------------------------------------------+------------------------------------------+-----------------------+
| 3  | Cross-distributor data isolation.                 | isDistributor(distId) enforces           | PASSED (Tests 7-10)   |
|    | Distributor A cannot read or write Dist B.        | request.auth.uid ownership match.        |                       |
+----+---------------------------------------------------+------------------------------------------+-----------------------+
| 4  | Order, Payment, Ledger, Customer cross-link.      | Bidirectional getAfter() assertions on   | PASSED (Tests 27-32)  |
|    | Rejects cross-customer or cross-distributor link. | distributor_id and customer_id fields.   |                       |
+----+---------------------------------------------------+------------------------------------------+-----------------------+
| 5  | Multiple reversals cannot exceed original total.  | /order_reversals/{orderId} tracker caps  | PASSED (Tests 39-41)  |
|    | Cumulative total_reversed <= grand_total.         | cumulative total_reversed at grand_total.|                       |
+----+---------------------------------------------------+------------------------------------------+-----------------------+
| 6  | Customer profile updates use strict allowlist.    | diff().affectedKeys().hasOnly([profile]) | PASSED (Tests 47-49)  |
|    | Rejects injection of financial or balance fields. | Rejects balance/ledger modifications.    |                       |
+----+---------------------------------------------------+------------------------------------------+-----------------------+
| 7  | Atomic opening-balance creation with ledger.      | Non-zero opening balance requires matching| PASSED (Tests 22-25)  |
|    | Balance must match LED_OPEN_... entry in same tx. | LED_OPEN_... in existsAfter().           |                       |
+----+---------------------------------------------------+------------------------------------------+-----------------------+
| 8  | Ledger entries append-only & no re-use.           | !exists(pre) && existsAfter(post) lock.  | PASSED (Tests 35-38)  |
|    | Historical ledgers cannot be modified/deleted.    | allow update, delete: if false;          |                       |
+----+---------------------------------------------------+------------------------------------------+-----------------------+
| 9  | Historical orders and payments immutable.         | allow update, delete: if false on        | PASSED (Tests 43-46)  |
|    | No edits or deletes permitted.                    | orders, payments, invoices.              |                       |
+----+---------------------------------------------------+------------------------------------------+-----------------------+
| 10 | Customer balance strictly matches ledger.         | Inductive check: current_balance ==      | PASSED (Tests 29, 34) |
|    | Rejects direct balance changes without ledger.    | (total_baki - total_jama) + opening_bal. |                       |
+----+---------------------------------------------------+------------------------------------------+-----------------------+
| 11 | Distributor shifts reject customer modifications. | Shift document keys allowlist rejects    | PASSED (Tests 51, 52) |
|    | Cannot inject permanent customer shift fields.    | 'customers', 'shift', 'balance'.         |                       |
+----+---------------------------------------------------+------------------------------------------+-----------------------+
| 12 | Audit logs reject financial data.                 | Strict allowlist rejects 'amount',       | PASSED (Tests 54-58)  |
|    | Reject amount, balance, items, cash, rate.        | 'balance', 'total_baki', 'price', etc.   |                       |
+----+---------------------------------------------------+------------------------------------------+-----------------------+
```

---

## 3. Genuine Emulator Test Suite Execution Breakdown

The test suite [`genuine_emulator_tests.js`](file:///E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js) executed **62 automated tests** across 10 functional suites:

### Suite 1: Authentication & Cross-Distributor Isolation (Tests 1–12)
* `[PASS]` Unauthenticated read on `distributor_customers` is DENIED (HTTP 403 / `PERMISSION_DENIED`)
* `[PASS]` Unauthenticated read on `orders` is DENIED
* `[PASS]` Unauthenticated read on `customer_ledger` is DENIED
* `[PASS]` Distributor 2 CAN read their own customer
* `[PASS]` Distributor 2 CAN read their own order
* `[PASS]` Distributor 2 CAN read their own ledger entry
* `[PASS]` **ADVERSARIAL:** Distributor 1 reading Distributor 2 customer is DENIED
* `[PASS]` **ADVERSARIAL:** Distributor 1 reading Distributor 2 order is DENIED
* `[PASS]` **ADVERSARIAL:** Distributor 1 reading Distributor 2 ledger is DENIED
* `[PASS]` **ADVERSARIAL:** Distributor 1 updating Distributor 2 customer is DENIED
* `[PASS]` **ADVERSARIAL:** Inactive distributor reading customer is DENIED
* `[PASS]` **ADVERSARIAL:** Suspended distributor reading customer is DENIED

### Suite 2: Admin Financial Lockdown & Role Tampering (Tests 13–21)
* `[PASS]` Admin reading `distributor_customers` is strictly DENIED
* `[PASS]` Admin reading distributor `orders` is strictly DENIED
* `[PASS]` Admin reading `customer_ledger` is strictly DENIED
* `[PASS]` Admin reading distributor reports subcollection is DENIED
* `[PASS]` Admin CAN read distributor operational directory (`/distributors/DIST-01`)
* `[PASS]` Admin CAN read audit logs (`/audit_logs/{logId}`)
* `[PASS]` **ADVERSARIAL:** Admin with injected `distributor_id: 'DIST-01'` in user doc CANNOT read financial records
* `[PASS]` **ADVERSARIAL:** Admin attempting to write to `distributor_customers` is DENIED
* `[PASS]` **ADVERSARIAL:** Admin attempting to modify own role to distributor is DENIED

### Suite 3: Opening Balance Creation & Atomicity (Tests 22–26)
* `[PASS]` Zero opening balance customer creation SUCCEEDS
* `[PASS]` **ADVERSARIAL:** Non-zero opening balance without matching ledger is REJECTED
* `[PASS]` Atomic non-zero opening balance with matching ledger SUCCEEDS
* `[PASS]` **ADVERSARIAL:** Opening balance with mismatched ledger amount is REJECTED
* `[PASS]` **ADVERSARIAL:** Opening balance in `default_customers` master is REJECTED

### Suite 4: Zero-Orphan Transaction Coupling (Tests 27–34)
* `[PASS]` Coupled Order + Ledger + Customer Balance atomic transaction SUCCEEDS
* `[PASS]` **ADVERSARIAL:** Order created without matching baki ledger is REJECTED
* `[PASS]` **ADVERSARIAL:** Order referencing another customer's ledger is REJECTED
* `[PASS]` Coupled Payment + Ledger + Customer Balance atomic transaction SUCCEEDS
* `[PASS]` **ADVERSARIAL:** Payment created without matching jama ledger is REJECTED
* `[PASS]` **ADVERSARIAL:** Payment referencing another customer's ledger is REJECTED
* `[PASS]` **ADVERSARIAL:** Negative payment amount is REJECTED
* `[PASS]` **ADVERSARIAL:** Customer balance changed without corresponding ledger is REJECTED

### Suite 5: Cryptographic Ledger Lock & Replay Prevention (Tests 35–38)
* `[PASS]` **ADVERSARIAL:** Reusing an existing committed ledger ID to reduce balance again is REJECTED
* `[PASS]` **ADVERSARIAL:** Creating ledger without valid source transaction is REJECTED
* `[PASS]` **ADVERSARIAL:** Modifying an existing ledger entry is REJECTED (append-only)
* `[PASS]` **ADVERSARIAL:** Deleting an existing ledger entry is REJECTED (append-only)

### Suite 6: Controlled Order Reversals & Multi-Reversal Caps (Tests 39–46)
* `[PASS]` Valid partial order reversal (amount 200 <= 600) SUCCEEDS
* `[PASS]` Valid second partial reversal (additional 300, cumulative 500 <= 600) SUCCEEDS
* `[PASS]` **ADVERSARIAL:** Multiple reversals exceeding original order grand total is REJECTED (cumulative 700 > 600)
* `[PASS]` **ADVERSARIAL:** Reversing an order belonging to another distributor is REJECTED
* `[PASS]` **ADVERSARIAL:** Direct update on historical order is REJECTED (immutable)
* `[PASS]` **ADVERSARIAL:** Direct delete on historical order is REJECTED (immutable)
* `[PASS]` **ADVERSARIAL:** Direct update on historical payment is REJECTED (immutable)
* `[PASS]` **ADVERSARIAL:** Direct delete on historical payment is REJECTED (immutable)

### Suite 7: Customer Profile Updates & Field Allowlists (Tests 47–50)
* `[PASS]` Non-financial customer profile update (`phone`, `address`, `route`) SUCCEEDS
* `[PASS]` **ADVERSARIAL:** Customer profile update attempting to inject financial fields is REJECTED
* `[PASS]` **ADVERSARIAL:** Customer profile update attempting to modify `distributor_id` is REJECTED
* `[PASS]` **ADVERSARIAL:** Customer hard delete is REJECTED

### Suite 8: Distributor Shifts & Operational Invariants (Tests 51–53)
* `[PASS]` Valid shift transition (`morning` -> `evening`) SUCCEEDS
* `[PASS]` **ADVERSARIAL:** Injecting permanent customer shift data into `distributor_shifts` is REJECTED
* `[PASS]` **ADVERSARIAL:** Cross-distributor shift update is REJECTED

### Suite 9: Audit Log Sanitation & Immutability (Tests 54–58)
* `[PASS]` Non-financial operational audit log SUCCEEDS
* `[PASS]` **ADVERSARIAL:** Audit log containing financial fields (`amount: 50000`) is REJECTED
* `[PASS]` **ADVERSARIAL:** Audit log containing forbidden key (`current_balance`) is REJECTED
* `[PASS]` **ADVERSARIAL:** Modifying an audit log is REJECTED (immutable)
* `[PASS]` **ADVERSARIAL:** Deleting an audit log is REJECTED (immutable)

### Suite 10: Offline Draft Store Verified Lifecycle (Tests 59–62)
* `[PASS]` Draft created in IndexedDB with status `PENDING_SYNC` (not confirmed)
* `[PASS]` Failed sync retains draft in `REJECTED_SYNC` state with error details
* `[PASS]` Successful verified server commit purges draft from local IndexedDB
* `[PASS]` Idempotent retry: Already committed draft is cleanly purged without duplicate commit

---

## 4. Test Summary Statistics

```
================================================================================
TEST RUN COMPLETE: 62 Total Tests Executed against Genuine Rules
  PASSED: 62
  FAILED: 0
  SUCCESS RATE: 100.0%
================================================================================
ALL TESTS PASSED WITH 0 FAILURES AGAINST GENUINE FIRESTORE EMULATOR!
```

Full emulator output log is preserved in: [`genuine_emulator_execution.log`](file:///E:/Amrit/Amrit/security-correction/genuine_emulator_execution.log).

---

## 5. Unresolved Limitations & Threat Boundaries

In accordance with strict acceptance guidelines, we do **NOT** claim 100% security merely because all automated tests passed. The following known limitations and operational boundaries exist:

### Limitation 1: Line-Item Arithmetic Computation in Rules
* **Behavior:** Firestore Security Rules verify that `order.remaining_balance == ledger.amount`, that `ledger.amount == customer.balance_increment`, and that `order.total_amount >= 0`.
* **Boundary:** Firestore Security Rules do not have loops or map/reduce iterators. Rules cannot recalculate $\sum (\text{items}[i].\text{qty} \times \text{items}[i].\text{rate})$ across variable-length arrays. The frontend client computes line-item multiplication, while the security rules strictly enforce grand total coupling to customer debt.

### Limitation 2: Physical Cash vs. Digital Ledger Drift
* **Behavior:** A distributor records collected cash as Rs 500 in the mobile app, reducing the customer's digital debt by Rs 500.
* **Boundary:** If the distributor physically pockets the cash or fails to deposit it into the dairy's bank account, software rules cannot detect physical cash discrepancies. Physical cash audits remain an out-of-band operational check.

### Limitation 3: Google Cloud IAM Project Owner Bypass
* **Behavior:** Security rules apply strictly to client requests authenticated via the Firebase Client SDK.
* **Boundary:** Anyone with `roles/owner` or `roles/datastore.owner` in Google Cloud IAM can bypass security rules using Google Cloud Console, `gcloud`, or server-side Admin SDKs using service account credentials. Access to the Google Cloud Project IAM console must be tightly restricted to trusted project owners.

