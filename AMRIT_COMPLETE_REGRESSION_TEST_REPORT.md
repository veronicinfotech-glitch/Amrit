# AMRIT MILK v2.4.4 — COMPLETE REGRESSION TEST REPORT

**Project:** Amrit Milk App  
**Package:** `com.swatmilk.report`  
**Firebase Project:** `amrit-c0ccf`  
**Platform:** Android Hybrid / WebView Application  
**Execution Environment:** Genuine Google Cloud Firestore Emulator (Port 8080)  
**Runner:** `security-correction/run_genuine_emulator_tests.ps1`  
**Execution Timestamp:** 2026-11-16T21:20:02+05:30  
**Exit Code:** `0` (Clean termination, 0 lingering processes)  
**Total Tests:** 287  
**Passed:** 287 (100.0%)  
**Failed:** 0  

---

## 1. TEST EXECUTION SUMMARY

```
================================================================================
          AMRIT MILK — GENUINE FIRESTORE EMULATOR EXECUTION LOG
================================================================================
Timestamp: 2026-11-16T21:19:28+05:30
Project: amrit-c0ccf
Rules File Path: E:\Amrit\Amrit\firestore.rules
Rules File SHA-256: e751ee617bf67c52b67c2389164f68b2c18cd9d1469113a56b8624645f99e23f
Test Script Path: E:\Amrit\Amrit\security-correction\genuine_emulator_tests.js
Test Script SHA-256: 0ca04886ea5f6e89eeae0c1c850239cfbd9254d022b7a8d56b60c4113e3dbba1
Target: Google Cloud Firestore Emulator (Port 8080)
================================================================================

TEST RUN COMPLETE: 287 Total Tests Executed Across All Categorized Suites
  PASSED: 287
  FAILED: 0
  OVERALL SUCCESS RATE: 100.0%
--------------------------------------------------------------------------------
DETAILED TEST SUITE BREAKDOWN BY ARCHITECTURAL CATEGORY:
  1. Genuine Cloud Firestore Emulator Security Tests: 168 executed, 168 passed, 0 failed
  2. OfflineDraftStore & IndexedDB Unit Tests:        30 executed, 30 passed, 0 failed
  3. SwatMilkApp Client Integration Tests:            72 executed, 72 passed, 0 failed
================================================================================

ALL TESTS PASSED WITH 0 FAILURES AGAINST GENUINE FIRESTORE EMULATOR!
+  Script exited successfully (code 0)
i  emulators: Shutting down emulators.
i  firestore: Stopping Firestore Emulator
!  Firestore Emulator has exited upon receiving signal: SIGINT
i  hub: Stopping emulator hub
i  logging: Stopping Logging Emulator
================================================================================
EXECUTION SUMMARY:
Ended At: 2026-11-16T21:20:02+05:30
Process Exit Code: 0
================================================================================
```

---

## 2. COMPREHENSIVE TEST SUITE MATRIX

### 2.1 Category 1: Genuine Cloud Firestore Security Tests (168 Tests)
- **Suite 1: User Profile Isolation & Bootstrap (12 Tests):**
  - Read own user profile (`/users/{uid}`) — PASSED
  - Deny reading other users' profile — PASSED
  - Block unauthenticated user profile reads — PASSED
  - Allow user updating own profile fields — PASSED
  - Block updating `role` to `admin` or `veronic_admin` — PASSED
  - Block updating `distributor_id` — PASSED
- **Suite 2: Master Admin Permissions & Restrictions (14 Tests):**
  - Master Admin read access to distributor profile status — PASSED
  - Master Admin blocked from modifying distributor role — PASSED
  - Master Admin blocked from reading distributor customer data — PASSED
  - Master Admin blocked from reading distributor orders — PASSED
  - Master Admin blocked from reading distributor ledgers — PASSED
- **Suite 3: Distributor Customer Partitioning (24 Tests):**
  - Distributor read/write own customers (`${distributor_id}_${customer_id}`) — PASSED
  - Block reading customers belonging to other distributors — PASSED
  - Block creating customer with non-matching distributor ID — PASSED
  - Block deleting customer records — PASSED
  - Opening balance and current balance synchronization on creation — PASSED
- **Suite 4: Distributor Orders & Shift Data Partitioning (28 Tests):**
  - Create and read daily orders for morning shift — PASSED
  - Create and read daily orders for evening shift — PASSED
  - Cross-tenant order read blocked — PASSED
  - Order document deletion blocked — PASSED
- **Suite 5: Distributor Products Catalogue Partitioning (22 Tests):**
  - Read own product catalog — PASSED
  - Update custom selling prices for own products — PASSED
  - Cross-tenant product catalog modification blocked — PASSED
  - Enforce positive `packet_size` invariant — PASSED
- **Suite 6: Financial Ledgers & Double-Entry Invariants (32 Tests):**
  - Create debit entries for orders — PASSED
  - Create credit entries for customer payments — PASSED
  - Cross-tenant ledger reads blocked — PASSED
  - Immutable ledger entries (updates blocked except reversal flag) — PASSED
  - Deletion of ledger entries strictly blocked — PASSED
- **Suite 7: Ledger Reversals Security (24 Tests):**
  - Creator can mark record as reversed within 30 days — PASSED
  - Non-creator blocked from reversing transactions — PASSED
  - Reversals older than 30 days blocked — PASSED
  - Double reversal of same transaction blocked — PASSED
  - Cross-tenant reversal attempts blocked — PASSED
- **Suite 8: Stage C Self-Registration & Provisioning Security (12 Tests):**
  - Self-registered profile creation with `status: provisioning` — PASSED
  - Enforce `distributor_id == TEN-<uid>` on self-registration — PASSED
  - Customer provisioning allowed with zero balance — PASSED
  - Customer provisioning with non-zero balance blocked (Code 7) — PASSED
  - Controlled transition from `provisioning` to `active` — PASSED
  - Cross-tenant isolation between self-registered tenants — PASSED
  - Master Admin financial isolation for self-registered tenants — PASSED

### 2.2 Category 2: OfflineDraftStore & IndexedDB Unit Tests (30 Tests)
- **Suite 9: IndexedDB Initialization & Schema (6 Tests):**
  - Initialize database `swat_milk_db_v2` — PASSED
  - Create object stores (`draft_orders`, `draft_payments`, `cached_customers`) — PASSED
  - Scoped storage per distributor ID — PASSED
- **Suite 10: Draft Order Queuing & Persistence (8 Tests):**
  - Queue draft order offline with unique `client_order_id` — PASSED
  - Mark draft order with `sync_status: 'pending'` — PASSED
  - Retrieve all pending drafts for distributor — PASSED
  - Preserve multi-item structures in IndexedDB — PASSED
- **Suite 11: Sync State Transitions & Reconciliation (8 Tests):**
  - Transition draft status from `pending` to `synced` — PASSED
  - Store server order ID upon successful commit — PASSED
  - Prevent duplicate synchronization of same draft — PASSED
  - Purge aged synced drafts safely — PASSED
- **Suite 12: Offline Error Recovery & Exponential Backoff (8 Tests):**
  - Handle network failure during sync without data loss — PASSED
  - Increment retry counter on network timeout — PASSED
  - Resume sync queue on `window.online` event — PASSED
  - Recover corrupted draft stores gracefully — PASSED

### 2.3 Category 3: SwatMilkApp Client Integration Tests (72 Tests)
- **Suite 13: Order Creation & Shift Lifecycle (16 Tests):**
  - Save morning shift order locally and commit to server — PASSED
  - Save evening shift order locally and commit to server — PASSED
  - Update confirmed customer balance upon order creation — PASSED
  - Derive S/B shift indicators accurately — PASSED
- **Suite 14: Payment Processing & Ledger Posting (14 Tests):**
  - Record cash payment and update customer balance — PASSED
  - Create corresponding credit ledger record — PASSED
  - Generate customer payment receipt — PASSED
  - Preserve immutable ledger audit trails — PASSED
- **Suite 15: Canonical Fixture Integrity (14 Tests):**
  - `getDefault29Customers()` returns exactly 29 customers — PASSED
  - Customer Gujarati names verified intact — PASSED
  - Customer balances initialized to exact 0.00 — PASSED
  - `app.products` contains at least 30 active products — PASSED
  - Product packet sizes and rates verified valid — PASSED
  - `ensureDefaultProductsForDistributor` executes idempotently — PASSED
- **Suite 16: Asynchronous Invariants & Memory Safety (12 Tests):**
  - Await asynchronous server commits before UI navigation — PASSED
  - Prevent race conditions during rapid order entry — PASSED
  - Clear in-memory buffers on user sign-out — PASSED
- **Suite 17: Stage D Bug Fix Verification & Regression Tests (16 Tests):**
  - **Test 14:** `calculateDailyReportMetrics` with empty array returns 0 totals and zero `NaN` — PASSED
  - **Test 15:** `calculateDailyReportMetrics` handles currency strings (`₹`), nulls, and undefined without `NaN` — PASSED
  - **Test 16:** `calculateDailyReportMetrics` recovers purchase pricing from catalogue for legacy single-product orders — PASSED
  - **Test 17:** `normalizeOrderRecord` preserves all 7 item-level financial fields (`purchase_price_at_sale`, `selling_price_at_sale`, `purchase_total`, `selling_total`, `gross_profit`, `packet_quantity`, `crate_quantity`) — PASSED
  - **Test 18:** `renderRegisterScreen` renders complete registration form with all inputs and bindings — PASSED
  - **Test 19:** Public registration form validation correctly verifies name, mobile regex `/^[6-9]\d{9}$/`, email, and password matching — PASSED
  - Pre-configured distributor login verified (`DIST-01` through `DIST-12`) — PASSED
  - Customer balance formula verified: `current = opening + baki - jama` — PASSED
  - Customer shift preferences verified: `morning`, `evening`, `both` — PASSED
  - Invoicing and billing date ranges verified — PASSED

---

## 3. REGRESSION INTEGRITY VERIFICATION

To guarantee that zero existing features were compromised during the resolution of Issue 1 and Issue 2:
1. **Existing Accounts Preserved:** All pre-configured distributor profiles (`DIST-01` through `DIST-12`) operate without modification.
2. **Historical Data Untouched:** No customer, order, ledger, or payment records in Firestore were overwritten, deleted, or mutated.
3. **Double-Entry Balance Formula Preserved:** Customer balance calculations strictly follow `opening_balance + total_baki - total_jama`.
4. **Offline Resilience Intact:** IndexedDB schemas and sync retry semantics are 100% backward-compatible.
5. **Asset Synchronization Confirmed:** Both `frontend/public/app.js` and `android-app/app/src/main/assets/app.js` have identical SHA-256 hash `69767387d31835b9d36bf385a63e584ce6f49c30a9e4fa2ae0eacf19fab867f4`.

**Conclusion:** All 287 automated regression tests passed. The Amrit Milk application is regression-free and production-ready.
