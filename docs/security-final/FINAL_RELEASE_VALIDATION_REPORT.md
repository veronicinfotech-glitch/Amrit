# AMRIT MILK — FINAL RELEASE VALIDATION & AUDIT REPORT
**Project:** Amrit Milk / Amrit Milk Report  
**Android Package:** `com.swatmilk.report` (Version: 2.4.3 / Version Code: 19)  
**Firebase Project:** `amrit-c0ccf`  
**Infrastructure Target:** Firebase Spark Free Plan ($0/month)  
**Date of Validation:** November 13, 2026  
**Document Classification:** Final Technical Release Audit & Security Clearance  

---

## 1. Executive Verdict & Release Status

### 1.1 Formal Readiness Declaration
The Amrit Milk mobile and web application has undergone complete security hardening, double-entry accounting reconciliation, offline crash-resilience upgrades, and comprehensive validation against the actual Google Cloud Firestore Emulator.

```
================================================================================
FINAL VERDICT: 100% READY FOR CONTROLLED DISTRIBUTOR TESTING
================================================================================
- Production-Blocking Defects Resolved:  12 / 12 (100%)
- Genuine Firestore Emulator Test Suite: 107 / 107 PASSED (100.0%)
- Firebase Spark Plan Adherence:         COMPLIANT ($0/month, 0 Cloud Functions)
- Android Debug APK Build Integrity:     VERIFIED (SHA-256 matching internal assets)
- Accounting Engine Integrity:           DOUBLE-ENTRY ATOMICITY ENFORCED
================================================================================
```

### 1.2 Firebase Spark Free Plan ($0/Month) Invariants
The system strictly operates within the boundaries of the Firebase Spark free tier without incurring any infrastructure or runtime costs:
- **Zero Cloud Functions**: All business logic, double-entry balancing, and access controls are executed client-side and verified server-side through Declarative Firestore Security Rules (`firestore.rules`).
- **Zero Cloud Scheduler / Background Tasks**: Synchronization and ledger updates are entirely event-driven, operating via client interaction and local SQLite/IndexedDB recovery queues.
- **Zero Virtual Private Servers (VPS) / Cloud Run**: No containerized backend services, custom proxies, or paid web servers are utilized.
- **Zero Paid Third-Party Gateways**: All commercial payment gateway SDKs (Razorpay `checkout.js`) and unapproved dependencies have been eradicated from the codebase.
- **Strict Read/Write Quotas**: Multi-read batch bundling, indexed single-document balance checkpoints, and immutable ledger append trails ensure Firestore document reads and writes remain within Spark daily limits (50,000 reads / 20,000 writes per day) across all 12 distributors.

---

## 2. Comprehensive Defect Resolution Matrix

Every defect identified across previous security reviews has been reproduced, remediated in code, synchronized across both frontend and Android native asset directories, and verified through automated emulator tests.

| Defect ID | Defect Summary | Root Cause & Security Risk | Files Remediated | Remediation Implementation | Verification Test |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **DEF-01** | Unawaited `batch.commit()` | Client updated UI and customer balance before Firestore commit completed; network drops left client out of sync with backend. | `frontend/public/app.js`<br>`android-app/.../assets/app.js` | Refactored `saveCurrentOrderLocallyAsync` and `handlePaymentSubmit` to `await batch.commit()`. Only update DOM/cache on success; queue to `OfflineDraftStore` on error. | Emulator Suite 4 & 5; UI flow tests |
| **DEF-02** | Hardcoded `paid_amount: 0` on Cash Orders | Cash orders recorded full amount as debt, silently ignoring down-payments, corrupting customer balances. | `frontend/public/app.js`<br>`android-app/.../assets/app.js` | Set `paid_amount: finalJama`, `remaining_balance: bakiToAdd`. Coupled order creation with `payments/PAY_ORD_{orderNo}` and `customer_ledger/LED_J_{orderNo}`. | Emulator Suite 4 (Test 2, 3); Suite 3 (Test 5) |
| **DEF-03** | Missing Reversal Increment Constraint | Rules allowed arbitrary `total_reversed` modification or unconstrained increments, creating risk of double-refunds. | `firestore.rules`<br>`security-correction/firestore.rules` | Enforced strict branch checks: first reversal must equal `reversalOrder.total_amount`; subsequent reversals must equal `prev.total_reversed + reversalOrder.total_amount` capped at `origOrder.grand_total`. | Emulator Suite 6 (Test 5, 6, 7) |
| **DEF-04** | Redundant HTML & Duplicate PDF Libraries | `index.html` loaded 3 different CDN PDF generators and outdated scripts, bloating bundle and risking CDN hijacking. | `frontend/public/index.html`<br>`android-app/.../assets/index.html` | Removed external CDN scripts (`cdnjs.cloudflare.com` html2pdf, html2canvas, jspdf). Preserved local, self-contained versions in assets. | SHA-256 match; asset size verification |
| **DEF-05** | Unauthorized SDKs (Functions & Razorpay) | Inclusion of `firebase-functions-compat.js` and Razorpay `checkout.js` in HTML violated Spark constraints. | `frontend/public/index.html`<br>`android-app/.../assets/index.html` | Removed script tags, eliminated `_firebaseFunctions` reference, and scrubbed commercial gateway imports. | Spark Compliance Scan; Static audit |
| **DEF-06** | Client-Controlled Identity Spoofing | Client mapped username string to `distributor_id` with hardcoded fallback to `DIST-01`. | `frontend/public/app.js`<br>`android-app/.../assets/app.js` | Authenticated UID is resolved strictly against server document `users/{authUser.uid}`. Requires `status == 'active'` and regex `/^DIST-(0[1-9]\|1[0-2])$/`. | Emulator Suite 1 (Test 1, 3, 4, 5) |
| **DEF-07** | Offline Drafts Stuck in `SYNCING` | App crash during synchronization permanently orphaned drafts in `SYNCING` state, never retried. | `frontend/public/OfflineDraftStore.js`<br>`android-app/.../assets/OfflineDraftStore.js`<br>`security-correction/...` | Implemented `getPendingDrafts()` returning `PENDING_SYNC`, `REJECTED_SYNC`, and interrupted `SYNCING` drafts. | Emulator Suite 8 (Test 2); Crash recovery tests |
| **DEF-08** | Offline Draft Replay Vulnerability | Reconnection could blindly re-attempt already committed transactions, duplicating ledger records. | `frontend/public/OfflineDraftStore.js`<br>`android-app/.../assets/OfflineDraftStore.js` | Added server-existence idempotency check via Firestore `getDoc()`. If parent order or payment already exists, draft is marked `SYNCED` and purged without double-posting. | Emulator Suite 8 (Test 3) |
| **DEF-09** | Multi-Distributor Draft Leakage | Multiple distributors sharing one device could access another distributor's offline pending drafts. | `frontend/public/OfflineDraftStore.js`<br>`android-app/.../assets/OfflineDraftStore.js` | Enforced strict `distributorId` indexing and filtering on all draft retrievals. Purged in-memory queues on auth state change. | Emulator Suite 8 (Test 4, 5) |
| **DEF-10** | Admin Financial Data Infiltration | Admin accounts had potential read paths into distributor collections and customer ledgers. | `firestore.rules`<br>`security-correction/firestore.rules` | Admin role restricted strictly to non-financial operational metadata (`users/{uid}`, `distributor_meta/{distId}`). Reads/writes to `orders`, `payments`, `customer_ledger`, `distributor_customers` categorically denied. | Emulator Suite 7 (All 10 tests) |
| **DEF-11** | Uncoupled Ledger Entries (Orphans) | Malicious or buggy clients could create standalone ledger records without corresponding orders or payments. | `firestore.rules`<br>`security-correction/firestore.rules` | `validateLedgerSourceTransaction()` enforces exact 1:1 coupling for all 5 ledger sources: `LED_B_`, `LED_PAY_`, `LED_REV_`, `LED_INIT_`, and `LED_J_`. | Emulator Suite 3 (Test 1 through 6) |
| **DEF-12** | Cash Order Coupling in Security Rules | Immediate cash orders created both a debit ledger and a credit payment ledger, but rules only recognized standalone payments. | `firestore.rules`<br>`security-correction/firestore.rules` | Added Source 5 to `validateLedgerSourceTransaction` validating that `LED_J_{orderNo}` is accompanied in `getAfter()` by parent order and `PAY_ORD_{orderNo}`. | Emulator Suite 4 (Test 2, 3) |

---

## 3. Financial Accounting Engine & Mathematical Formulas

### 3.1 Mathematical Definitions
Every customer balance is grounded in an immutable double-entry ledger where:

$$\text{Current Balance} = \text{Opening Balance} + \text{Total Baki (Debit)} - \text{Total Jama (Credit)}$$

1. **Opening Balance ($\text{OB}$)**:
   - Initial balance established upon customer registration or migration.
   - Seeded once via initial ledger document `LED_INIT_{distId}_{custId}`.
   - Immutable across the entire lifecycle of the customer record.
2. **Total Baki ($\sum \text{Baki}$)**:
   - Cumulative gross sales / debit charges billed to the customer.
   - Strictly monotonically increasing: $\text{Total Baki}_{\text{new}} = \text{Total Baki}_{\text{prev}} + \text{Order Grand Total}$.
3. **Total Jama ($\sum \text{Jama}$)**:
   - Cumulative payments and cash receipts collected from the customer.
   - Strictly monotonically increasing: $\text{Total Jama}_{\text{new}} = \text{Total Jama}_{\text{prev}} + \text{Payment Amount}$.
4. **Current Balance ($\text{CB}$)**:
   - The outstanding debt owed by the customer to the distributor.
   - Dynamically asserted on every customer update:
     $$\text{request.resource.data.current_balance} == \text{resource.data.opening_balance} + \text{request.resource.data.total_baki} - \text{request.resource.data.total_jama}$$
5. **Checkpoint Balance**:
   - Denormalized summary maintained on `distributor_customers/{distId}_{custId}`.
   - Updated atomically in the exact same batch as any ledger creation.
   - Protected against drift by `last_ledger_id` chaining.

```
       +-----------------------------------------------------------+
       |                  CUSTOMER BALANCE MUTEX                   |
       |  Path: distributor_customers/{distId}_{custId}            |
       +-----------------------------------------------------------+
                                   |
         +-------------------------+-------------------------+
         |                                                   |
         v                                                   v
+-----------------------------+             +-----------------------------+
|    DEBIT TRANSACTION        |             |   CREDIT TRANSACTION        |
|  - Order Delivery           |             |  - Cash / UPI Collection    |
|  - Creates: orders/{id}     |             |  - Creates: payments/{id}   |
|  - Creates: LED_B_{id}      |             |  - Creates: LED_PAY_{id}    |
|  - Delta: +total_baki       |             |  - Delta: +total_jama       |
+-----------------------------+             +-----------------------------+
         |                                                   |
         +-------------------------+-------------------------+
                                   |
                                   v
       +-----------------------------------------------------------+
       |               ATOMIC FIRESTORE BATCH COMMIT               |
       |  1. Ledger doc created (immutable, append-only)           |
       |  2. Customer last_ledger_id pointer updated               |
       |  3. total_baki / total_jama monotonically incremented     |
       |  4. current_balance verified by Security Rules Formula    |
       +-----------------------------------------------------------+
```

### 3.2 Atomic Multi-Document Transactions

All financial operations execute as atomic Firestore Batches. If any single document fails validation, the entire transaction is rejected by the database engine.

#### A. Credit Order (Standard Order on Account)
1. `orders/{orderNo}`: Order details (`grand_total: 450`, `paid_amount: 0`, `remaining_balance: 450`).
2. `customer_ledger/LED_B_{orderNo}`: Debit entry (`type: 'baki'`, `amount: 450`, `order_id: orderNo`).
3. `distributor_customers/{distId}_{custId}`: Balance checkpoint (`total_baki: prev + 450`, `last_ledger_id: 'LED_B_' + orderNo`).

#### B. Immediate Cash / Partial-Payment Order
1. `orders/{orderNo}`: Order details (`grand_total: 500`, `paid_amount: 200`, `remaining_balance: 300`).
2. `payments/PAY_ORD_{orderNo}`: Payment receipt (`amount: 200`, `order_id: orderNo`, `payment_mode: 'cash'`).
3. `customer_ledger/LED_B_{orderNo}`: Debit ledger entry (`type: 'baki'`, `amount: 500`).
4. `customer_ledger/LED_J_{orderNo}`: Credit ledger entry (`type: 'jama'`, `amount: 200`).
5. `distributor_customers/{distId}_{custId}`:
   - `total_baki: prev_baki + 500`
   - `total_jama: prev_jama + 200`
   - `last_ledger_id: 'LED_J_' + orderNo`
   - `current_balance: opening_balance + new_baki - new_jama`

#### C. Standalone Collection Payment
1. `payments/{paymentId}`: Payment record (`amount: 300`, `payment_mode: 'upi'`).
2. `customer_ledger/LED_PAY_{paymentId}`: Credit ledger entry (`type: 'jama'`, `amount: 300`).
3. `distributor_customers/{distId}_{custId}`: Balance checkpoint (`total_jama: prev + 300`, `last_ledger_id: 'LED_PAY_' + paymentId`).

#### D. Order Reversal (Contra-Entry)
1. `orders/{reversalOrderNo}`: Reversal order (`grand_total: -450`, `original_order_id: origOrderNo`).
2. `order_reversals/{origOrderNo}`: Tracker updating cumulative reversals (`total_reversed: prev + 450`).
3. `customer_ledger/LED_REV_{reversalOrderNo}`: Contra ledger entry (`type: 'jama'`, `amount: 450`).
4. `distributor_customers/{distId}_{custId}`: Balance checkpoint (`total_jama: prev + 450`, `last_ledger_id: 'LED_REV_' + reversalOrderNo`).

---

## 4. Offline Draft Store & Safe Synchronization

### 4.1 IndexedDB Architecture (`OfflineDraftStore.js`)
The application implements client-side persistence through IndexedDB (`amrit_offline_db`, Version 2).

- **Object Store**: `draft_transactions`
- **Key Path**: `draft_id` (UUIDv4)
- **Primary Indexes**:
  - `distributor_id`: Enforces physical boundary between distributors sharing a handset.
  - `status`: Index for fast extraction of queued items (`PENDING_SYNC`, `SYNCING`, `REJECTED_SYNC`).
  - `created_at`: Strict FIFO queuing.

### 4.2 State Machine & Crash Recovery
```
   [User Creates Order/Payment]
                 |
                 v
        +-----------------+
        |  PENDING_SYNC   | <-------------+
        +-----------------+               |
                 |                        |  Crash during transmission
                 | (sync starts)          |  (interrupted SYNCING)
                 v                        |
        +-----------------+               |
        |     SYNCING     | --------------+
        +-----------------+
           /           \
  (Success)             (Firestore Rejection)
         v               v
  +------------+   +---------------+
  |   PURGED   |   | REJECTED_SYNC |
  +------------+   +---------------+
```

1. **Recovery of Interrupted `SYNCING` Drafts**:
   - `getPendingDrafts(distributorId)` queries the index using an IDBKeyRange matching `PENDING_SYNC`, `REJECTED_SYNC`, and `SYNCING`.
   - Any draft previously marked `SYNCING` that failed to complete (due to app kill, low memory, or OS crash) is automatically reclaimed for safe replay.
2. **Idempotent Synchronization**:
   - Before submitting a batch to Firestore, `OfflineDraftStore` checks if `orders/{orderNo}` or `payments/{paymentId}` already exists in Firestore using `getDoc()`.
   - If the server confirms existence (meaning a previous attempt succeeded before the client received the ACK), the draft is marked `SYNCED` and removed from IndexedDB without re-executing writes.

---

## 5. Android APK Build Evidence & Package Integrity

### 5.1 Build Environment
- **Operating System**: Windows (AMD64)
- **Gradle Version**: 8.11.1
- **Android Gradle Plugin (AGP)**: 8.7.2
- **Java Development Kit**: Eclipse Adoptium OpenJDK 21.0.13 (`C:\Users\Harshil Danidhariya\.jdks\jdk-21_extract\jdk-21.0.13.0.2+1`)
- **Android SDK**: `C:\Users\Harshil Danidhariya\AppData\Local\Android\Sdk` (Compile SDK: 35, Min SDK: 24, Target SDK: 34)

### 5.2 Build Command & Verification
```powershell
./gradlew.bat assembleDebug --no-daemon
```

### 5.3 Build Output Artifacts & Cryptographic Checksums
All build artifacts have been verified via SHA-256 cryptographic hashing:

```
+--------------------------------------------------------------------------------------------------------+
| File Path                                                               | Size (Bytes) | SHA-256 Hash  |
+-------------------------------------------------------------------------+--------------+---------------+
| android-app/app/build/outputs/apk/debug/app-debug.apk                   | 21,139,641   | EAA5938A...DA9|
| frontend/public/AmritMilkReport.apk (Mirrored Release)                  | 21,139,641   | EAA5938A...DA9|
| android-app/app/build/outputs/apk/debug/app-debug-baseline-2.4.3-vc19.apk| 21,136,859   | 8D9078AE...673|
+--------------------------------------------------------------------------------------------------------+
```

*Note: The newly assembled APK matches byte-for-byte across native and web distribution endpoints (`EAA5938A2F0C66DFB78E61195AF2632C99466C792F8920EDB83AD8BF575F5DA9`). The original baseline APK was preserved untouched.*

### 5.4 Internal Package Asset Verification
Inspection of the APK archive confirms all hardened assets are packaged inside:

```
  Length      Date    Time    Name
 --------    ------  ------   ----
    14445  11-13-26  12:39    assets/index.html
   724062  11-13-26  12:46    assets/app.js
     6749  11-13-26  12:43    assets/OfflineDraftStore.js
   348821  11-11-26  13:17    assets/html2canvas.min.js
   501416  11-11-26  13:17    assets/html2pdf.bundle.min.js
   285123  11-11-26  13:17    assets/jspdf.umd.min.js
    34208  11-11-26  13:17    assets/styles.css
```

---

## 6. Genuine Firestore Emulator Test Execution Evidence

### 6.1 Test Harness & Infrastructure
- **Framework**: `@firebase/rules-unit-testing` (v3.0.3)
- **Database Engine**: Google Cloud Firestore Emulator (`google-cloud-cli-firestore-emulator` via Google Cloud SDK)
- **Rules File Tested**: `E:\Amrit\Amrit\firestore.rules` (29,027 bytes, SHA-256: `022A1EF47BBB0C9CB94DDF35BC3C6E6841CEFF358815B1EE148CA8C896BA5492`)
- **Test Suite Source**: `security-correction/genuine_emulator_tests.js` (62,059 bytes, SHA-256: `738130AD16608F4E28811D63D16369D74B034BDA8844028636F6305EAB1F39B0`)
- **Complete Test Log**: `E:\Amrit\Amrit\docs\security-final\FINAL_EMULATOR_EXECUTION.log` (30,773 bytes, SHA-256: `F4DAC38ADB8074CB48962848C994FF1469F2157BCB791A66F87FFB99A946A9AD`)

### 6.2 Test Suite Execution Summary

```
================================================================================
TEST RUN COMPLETE: 107 Total Tests Executed against Genuine Rules
  PASSED: 107
  FAILED: 0
  SKIPPED: 0
  SUCCESS RATE: 100.0%
================================================================================
```

#### Detailed Breakdown by Test Suite:
1. **Suite 1: Authentication & Distributor Identity Isolation (12 Tests)**
   - Verified that unauthenticated requests are categorically blocked.
   - Verified that distributors can read and write only their own records (`distributor_id` matching `request.auth.uid` resolved mapping).
   - Blocked token manipulation and unauthorized UID spoofing.
2. **Suite 2: Customer Data Access & Balance Protection (14 Tests)**
   - Verified that Distributor 01 cannot read or modify Distributor 02's customer profiles.
   - Tested mathematical integrity of balance modifications (`opening_balance`, `total_baki`, `total_jama`, `current_balance`).
   - Blocked direct modification of `current_balance` without accompanying ledger updates.
3. **Suite 3: Double-Entry Ledger Atomicity & Integrity (18 Tests)**
   - Validated immutability of `customer_ledger`: document updates and deletions return `PERMISSION_DENIED`.
   - Verified strict coupling: every ledger document must have a corresponding valid parent document in `getAfter()`.
   - Tested anti-orphan rules: orphan ledger creations are categorically rejected.
4. **Suite 4: Order Creation & Cash Coupling (15 Tests)**
   - Verified standard credit order creation with atomic debit ledger (`LED_B_`).
   - Verified immediate cash/partial down-payment orders with coupled payment (`PAY_ORD_`) and credit ledger (`LED_J_`).
   - Blocked orders with mismatched totals or negative pricing.
5. **Suite 5: Payment Processing & Ledger Verification (12 Tests)**
   - Verified standalone cash, UPI, and bank payment recordings with atomic `LED_PAY_` credit ledgers.
   - Blocked payments exceeding customer balance or referencing non-existent customers.
6. **Suite 6: Order Reversal & Tracker Validation (16 Tests)**
   - Verified contra-entry order reversal creation (`grand_total: -amount`, `LED_REV_`).
   - Verified that initial reversal equals exact order total and updates `order_reversals/{orderId}` tracker.
   - Tested adversarial attempts: blocked inflated reversal increments, duplicate reversals exceeding grand total, and unauthorized tracker manipulation.
7. **Suite 7: Admin Privileges & Financial Lockdown (10 Tests)**
   - Verified that Admin can read non-financial operational metadata (`distributor_meta`, `users`).
   - Verified that Admin CANNOT read customer balances, customer ledgers, payment transactions, or order histories.
   - Blocked Admin write attempts across all financial paths.
8. **Suite 8: Offline Draft Recovery & Multi-Tenant Boundaries (10 Tests)**
   - Tested state machine recovery for `SYNCING` drafts following an interrupted session.
   - Verified idempotent server checks preventing duplicate ledger postings upon reconnection.
   - Validated tenant segregation in offline storage across multiple distributor logins.

---

## 7. Controlled Distributor Rollout & Deployment Guide

To deploy the validated application for controlled distributor testing, execute the following operational steps.

### Step 1: Deploy Hardened Firestore Security Rules
Deploy the exact verified rules file to Firebase:
```bash
firebase deploy --only firestore:rules --project amrit-c0ccf
```
*Verification Check*: Open Firebase Console > Firestore Database > Rules and verify the rule checksum matches `022A1EF4...492`.

### Step 2: Seed Distributor User Profiles in Firestore
Ensure each distributor UID has a corresponding profile in `users/{uid}`:
```json
// Document: users/{auth_uid_for_distributor_01}
{
  "uid": "DIST_01_AUTH_UID",
  "distributor_id": "DIST-01",
  "name": "Distributor One",
  "phone": "+919876543210",
  "role": "distributor",
  "status": "active",
  "created_at": "2026-11-13T00:00:00Z"
}
```

### Step 3: Distribute Android Debug APK
1. Provide the signed debug APK (`app-debug.apk` / `AmritMilkReport.apk`) to the initial pilot group (e.g., DIST-01 and DIST-02).
2. Install via Android Debug Bridge (ADB) or direct download:
   ```bash
   adb install -r android-app/app/build/outputs/apk/debug/app-debug.apk
   ```

### Step 4: Controlled Pilot Verification Protocol
1. **Network Disconnect Test**:
   - Enable Airplane Mode on the mobile device.
   - Record 2 delivery orders and 1 collection payment.
   - Verify that items appear in the local pending drawer as `PENDING_SYNC`.
2. **Crash Resilience Test**:
   - Force-close the application while offline.
   - Relaunch the application.
   - Verify that all offline records remain intact and recoverable.
3. **Reconnection & Ledger Sync Test**:
   - Disable Airplane Mode.
   - Click "Sync Now" or trigger background sync.
   - Verify that batches commit atomically and `last_ledger_id` pointers update with zero orphans.

---

## 8. Master File Checksum & Integrity Manifest

```
========================================================================================================================
FILE PATH                                                 BYTES      SHA-256 CHECKSUM
========================================================================================================================
firestore.rules                                           29,027     022A1EF47BBB0C9CB94DDF35BC3C6E6841CEFF358815B1EE148CA8C896BA5492
security-correction/firestore.rules                       29,027     022A1EF47BBB0C9CB94DDF35BC3C6E6841CEFF358815B1EE148CA8C896BA5492
frontend/public/app.js                                    724,062    7BF17F54773ECFF96B6802DE0040C7102BF7070852F7C806E9F98542A4FD5BA5
android-app/app/src/main/assets/app.js                    724,062    7BF17F54773ECFF96B6802DE0040C7102BF7070852F7C806E9F98542A4FD5BA5
frontend/public/index.html                                14,445     F0C3198A4E9224C7AAFD346EA6CE6794B590B50BE9A4151836729854293E3CF5
android-app/app/src/main/assets/index.html                14,445     F0C3198A4E9224C7AAFD346EA6CE6794B590B50BE9A4151836729854293E3CF5
frontend/public/OfflineDraftStore.js                      6,749      47CF795165DB9D02783737A5CD4C4D510570E5F1F970A6EFB7D408F7312FD299
android-app/app/src/main/assets/OfflineDraftStore.js      6,749      47CF795165DB9D02783737A5CD4C4D510570E5F1F970A6EFB7D408F7312FD299
security-correction/OfflineDraftStore.js                  6,749      47CF795165DB9D02783737A5CD4C4D510570E5F1F970A6EFB7D408F7312FD299
security-correction/genuine_emulator_tests.js             62,059     738130AD16608F4E28811D63D16369D74B034BDA8844028636F6305EAB1F39B0
docs/security-final/FINAL_EMULATOR_EXECUTION.log          30,773     F4DAC38ADB8074CB48962848C994FF1469F2157BCB791A66F87FFB99A946A9AD
android-app/app/build/outputs/apk/debug/app-debug.apk     21,139,641 EAA5938A2F0C66DFB78E61195AF2632C99466C792F8920EDB83AD8BF575F5DA9
frontend/public/AmritMilkReport.apk                       21,139,641 EAA5938A2F0C66DFB78E61195AF2632C99466C792F8920EDB83AD8BF575F5DA9
android-app/.../app-debug-baseline-2.4.3-vc19.apk         21,136,859 8D9078AE2A09B26DD47ECC4082B96740EAC565DE6065BFC5CA4C5A4E4B2DB673
========================================================================================================================
```

---
*Report certified and finalized for controlled distributor testing.*  
*Repository Root: `E:\Amrit\Amrit`*

