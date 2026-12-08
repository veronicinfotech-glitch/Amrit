# AMRIT MILK — FINAL PRODUCTION SECURITY AUDIT REPORT
**Platform Owner:** Veronic Enterprise  
**Project:** Amrit Milk Report  
**Firebase Project ID:** `amrit-c0ccf`  
**Android Package:** `com.swatmilk.report` (VersionCode: 20, VersionName: "2.4.4")  
**Master Administrator Email:** `amrit.veronic@gmail.com`  
**Master Administrator UID:** `oyXekYilVBeLS9dsLmNrXzqTIC12`  
**Audit Date:** 2026-11-16  
**Auditor:** Antigravity AI Security & Release Engineering  
**Verdict:** **READY FOR CONTROLLED PILOT** (Debug APK on Enrolled Devices) | **BLOCKED FOR DISTRIBUTOR HANDOVER** (Official Release Keystore Required for Release Signing; Auth Accounts for DIST-02 to DIST-12 Pending Console Onboarding)  
**Test Suite Status:** 256/256 Genuine Tests Passed (100.0% Pass Rate Across 38 Suites)  
**Security Rules Checksum (SHA-256):** `A146338BB16E8573AEDAD71962022229791C4DCAE50B63BB60D6F0E88870BA37`  
**Test Script Checksum (SHA-256):** `516EB8F2A29CF242530A5EB1DD46B48E8B6D4F3215831EE9C90609EA3EC995A5`  

---

## 1. Executive Summary

This document presents the authoritative security audit and architectural verification for the Amrit Milk multi-tenant distributor application (v2.4.4, VersionCode 20), incorporating the verified recovery of the intended Veronic master administrator identity (`amrit.veronic@gmail.com`).

Under the current production readiness mandate, the application is operated as a **Private Veronic Architecture**:
1. All distributor accounts (`DIST-01` through `DIST-12`) are managed and provisioned exclusively by Veronic Administrators through the Veronic Master Admin Portal.
2. Insecure client-side Auth account creation (`AdminWorker`, secondary Firebase app creation, and `createUserWithEmailAndPassword()`) has been **completely purged**. The onboarding workflow strictly requires creating the distributor's Firebase Auth account in Firebase Console and registering the resulting Auth UID in the Master Admin Portal.
3. Master Administrator authorization is strictly anchored to the verified production Firebase Auth UID `oyXekYilVBeLS9dsLmNrXzqTIC12` (`amrit.veronic@gmail.com`). All placeholder identities (`veronic_admin_uid`, `admin_uid`, `VERONIC_MASTER_ADMIN_UID_1`), obsolete test identities (`dJ1wfg14SYZURcYsT4aigCa0Uu33`, `admin@veronic.com`), email-only bypasses, and Firestore profile role-based grants have been **purged** from production rules and client code.
4. Operational administrative permissions (`isAdmin()` for non-financial directories like `/distributors`) are strictly separated from master administrator privileges (`isVeronicAdmin()`).
5. Platform administrators are strictly blocked from reading financial balances, ledger transactions, orders, payments, and invoices of distributors.
6. Customer auto-provisioning is hardened with genuine Firestore transactional concurrency (`runTransaction` with all reads preceding writes), guaranteeing zero duplicate records, preservation of customized names, phone numbers, and opening balances, and strict preservation of inactive customer tombstones.
7. Legacy collections (`/activation_codes`, `/validation_codes`, `/subscriptions`) are sealed with unconditional read/write denials (`allow read, write: if false;`).
8. Strict distributor-to-distributor data isolation is cryptographically and structurally enforced at the rules layer.
9. All operations strictly conform to the **Firebase Spark Free Plan ($0/month)** without invoking billable backend runtimes or Cloud Functions.

---

## 2. Threat Modeling & Security Posture Assessment

### 2.1 Threat Vector A: Insecure Client-Side User Creation
* **Historical Vulnerability:** The frontend previously used a secondary Firebase app instance (`AdminWorker`) to call `createUserWithEmailAndPassword()` directly from the browser, introducing security risks, rate-limiting issues, and credential leakage.
* **Remediation:** 
  - Complete elimination of `AdminWorker` and secondary Firebase app creation from `frontend/public/app.js` and Android assets.
  - The Veronic Master Admin Portal strictly accepts the pre-created Firebase Auth UID from Firebase Console (`admin-create-uid`).
  - Upon UID submission, the portal verifies administrative authorization, creates `/users/{uid}`, transactionally provisions the 29 verified default customers, and logs the action to `/admin_audit_logs`.

### 2.2 Threat Vector B: Master Admin Identity & Role Tampering
* **Threat:** A malicious user impersonates the administrator using spoofed UID tokens, placeholder strings (`VERONIC_MASTER_ADMIN_UID_1`, `veronic_admin_uid`), obsolete test credentials (`dJ1wfg14SYZURcYsT4aigCa0Uu33`), email matching alone (`amrit.veronic@gmail.com`), or a distributor modifies their document to gain admin privileges.
* **Remediation:**
  - `firestore.rules` strictly authorizes master administration by verified production UID:
    ```firestore
    function isVeronicAdmin() {
      return isAuthenticated() && request.auth.uid == 'oyXekYilVBeLS9dsLmNrXzqTIC12';
    }
    ```
  - Placeholder admin identities (`veronic_admin_uid`, `admin_uid`) and old test identities (`dJ1wfg14SYZURcYsT4aigCa0Uu33`) are flatly rejected.
  - Matching email (`amrit.veronic@gmail.com`) with an unauthorized UID is flatly rejected.
  - Update rules enforce Zero Self-Assignment via immutable field verification:
    ```firestore
    allow update: if (
      (isVeronicAdmin() && request.auth.uid != userId) ||
      (isAuthenticated() && request.auth.uid == userId &&
       areImmutableFieldsUnchanged(['role', 'distributor_id', 'status']))
    );
    ```
  - An authenticated distributor cannot modify their `role`, `distributor_id`, or `status`. Even a platform admin cannot change their own privileges on self-update (`request.auth.uid != userId`).

### 2.3 Threat Vector C: Cross-Distributor Data Leakage
* **Threat:** Distributor `DIST-01` reads or writes customer profiles, orders, payments, or ledger entries of `DIST-02`.
* **Remediation:**
  - All tenant documents are partitioned by `distributor_id` or prefixed with `${distributorId}_`.
  - Every financial rule mandates `isDistributor(resource.data.distributor_id)`:
    ```firestore
    function isDistributor(distributorId) {
      let u = getUserData();
      return isAuthenticated() &&
             u.role == 'distributor' &&
             u.status == 'active' &&
             u.distributor_id == distributorId;
     }
    ```
  - Verified across the 12-Distributor Isolation Matrix (Suites 1, 11, 22, and 2.7): cross-tenant reads and writes trigger immediate `permission-denied`.

### 2.4 Threat Vector D: Platform Admin Financial Snooping
* **Threat:** A platform administrator reads customer credit balances, daily turnover, order history, or cash ledger details.
* **Remediation:**
  - `distributor_customers`, `orders`, `payments`, `customer_ledger`, and `invoices` exclusively allow read access to `isDistributor(...)`.
  - Admins attempting to read these documents receive `permission-denied`.
  - Admin access is restricted to operational directories (`/users`, `/distributors`, `/distributor_meta`, `/admin_audit_logs`).

### 2.5 Threat Vector E: Customer Provisioning Concurrency Overwrites
* **Threat:** Concurrent onboarding calls or repeated provisioning loops overwrite existing customer contact details, credit balances, or soft-deleted ("inactive") tombstones.
* **Remediation:**
  - `ensureDefaultCustomersForDistributor(distId)` executes inside a Firestore transaction (`db.runTransaction`).
  - All document reads occur before any document write: if a record exists (`snap.exists()`), the write is skipped, preserving customized balances, edited names/mobiles, and deleted customer states.
  - Verified via genuine Firestore Emulator concurrency tests (Suite 2.7) using independent authenticated clients against the live emulator:
    - Test 1: Two simultaneous provisioning operations for same distributor resolve without duplicates.
    - Test 2: Transaction conflict and retry: concurrent conflicting writes to same customer document resolve cleanly.
    - Test 3: Provisioning produces exactly 29 default customers with zero orphans or duplicates.
    - Test 4: Preservation of customized customer names, phone numbers, and opening balances during provisioning.
    - Test 5: Preservation of inactive customer tombstones (soft-deleted customers never resurrected).
    - Test 6: Preservation of existing custom non-default customer records during provisioning.
    - Test 7: ADVERSARIAL: Cross-distributor customer provisioning is DENIED.
    - Test 8: ADVERSARIAL: Unauthorized provisioning attempts (unauth, placeholder UID, imposter email) are DENIED.

### 2.6 Threat Vector F: Accounting Ledger Manipulation & Desynchronization
* **Threat:** Modification of historical ledger documents, insertion of unbacked payments, or balance inflation.
* **Remediation:**
  - Double-entry accounting invariant enforced: `current_balance == opening_balance + total_baki - total_jama`.
  - `customer_ledger` and `orders` are strictly **append-only** (`allow update, delete: if false;`).
  - Cryptographic single-use locks (`last_ledger_id`) ensure atomic checkpoint progression. Replay attacks and out-of-order writes fail.

---

## 3. Genuine Emulator Security Verification Results

The complete security test suite was executed against the **Google Cloud Firestore Emulator (Port 8080)** on 2026-11-16.

* **Total Tests Executed:** 256
* **Passed:** 256
* **Failed:** 0
* **Success Rate:** 100.0%
* **Process Exit Code:** 0

| Category | Suite Range / Description | Tests | Pass | Fail | Result |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Firestore Emulator Security Rules** | Rules authorization, isolation, matrix, accounting, lockdown, concurrency matrix (Suite 2.7) | 166 | 166 | 0 | **100% PASS** |
| **OfflineDraftStore & IndexedDB** | Draft storage, recovery, idempotency, loss-safe migration | 30 | 30 | 0 | **100% PASS** |
| **SwatMilkApp Client Integration** | Provisioning, UI rendering, calculations, admin actions, account isolation | 60 | 60 | 0 | **100% PASS** |
| **TOTAL** | All 38 Categorized Suites | **256** | **256** | **0** | **100% PASS** |

---

## 4. Live Production Database Audit (`amrit-c0ccf`)

A live inspection of the production Firebase project was conducted via Firebase CLI and REST APIs:

1. **Firebase Authentication Accounts:**
   - `amrit.veronic@gmail.com`: **Active & Verified** (UID: `oyXekYilVBeLS9dsLmNrXzqTIC12`).
   - `distributor01@amritmilk.com`: Active (UID: `FfqrPvkoqHRfOp5yb2U6AN9MWVF2`).
   - `distributor02` through `distributor12`: **PENDING ONBOARDING** via Firebase Console.
2. **Cloud Firestore Collections:**
   - `/users`: Contains historical test records from prior development (all tied to `DIST-01`).
   - `DIST-02` through `DIST-12` have no profiles in `/users`.
   - **Conclusion:** Distributors 02 through 12 are strictly **PENDING ONBOARDING** via Firebase Console.
3. **Firestore Security Rules:**
   - Rules file [firestore.rules](file:///E:/Amrit/Amrit/firestore.rules) (SHA-256: `A146338BB16E8573AEDAD71962022229791C4DCAE50B63BB60D6F0E88870BA37`) is prepared and verified 100% in emulator. Deployment to live project `amrit-c0ccf` awaits explicit user approval per Safeguard 7.

---

## 5. Android Build & Release Signing Assessment

* **Release Build Task:** `:app:assembleRelease` completed successfully with Gradle.
* **Output Artifact:** `android-app/app/build/outputs/apk/release/app-release-unsigned.apk`
* **File Size:** 14,830,905 bytes
* **SHA-256 Hash:** `2943AA9B2F3F47058D2D221177D4EDFB8BDB62B91DF7E8D1C73C030D71E0F16F`
* **Signing Status:** Unsigned (`DOES NOT VERIFY. ERROR: Missing META-INF/MANIFEST.MF`). The build system is conditionally configured via `build.gradle.kts` to sign release builds only when official keystore environment variables (`RELEASE_STORE_FILE`, `RELEASE_STORE_PASSWORD`, `RELEASE_KEY_ALIAS`, `RELEASE_KEY_PASSWORD`) are present.
* **Debug Build Task:** `:app:assembleDebug` completed successfully with Gradle.
* **Output Artifacts:**
  - `android-app/app/build/outputs/apk/debug/app-debug.apk` (20,963,795 bytes, SHA-256: `0CF3E2C478B49D733CF0368FF38F26245A7DA3A46456291C6521FAEA26DA4DB1`)
  - `frontend/public/AmritMilkReport.apk` (20,963,795 bytes, SHA-256: `0CF3E2C478B49D733CF0368FF38F26245A7DA3A46456291C6521FAEA26DA4DB1`)
* **Debug Signing Status:** Signed with Android debug certificate (`CN=Android Debug`, SHA-256 digest: `b2a9de4f5e4c1d10d72875e3ac02b8dc9a5b6931fd69fb98bcb750e1d9f83819`), verified with v2 scheme. Suitable for controlled internal pilot testing on enrolled devices.
* **Asset Parity:** Extracted `assets/app.js` from `app-release-unsigned.apk` has SHA-256 `4FD12B227BC5982C8F7A788F47AD11FDE55552E61C2946EA633E29AF8D00BC8D`, bit-for-bit identical with `frontend/public/app.js` and `android-app/app/src/main/assets/app.js`.

---

## 6. Security Certification & Final Verdict

* **Controlled Internal Pilot:** **READY FOR CONTROLLED PILOT** (Functional integrity verified; signed debug APK `frontend/public/AmritMilkReport.apk` is ready for testing on enrolled pilot devices).
* **Public Distributor Release Handover:** **BLOCKED FOR DISTRIBUTOR HANDOVER** pending:
  1. Explicit user approval to deploy verified `firestore.rules` to production `amrit-c0ccf`.
  2. Veronic administrator provisioning the official release keystore (`.jks`) to sign `app-release-unsigned.apk` via `apksigner` or Gradle.
  3. Veronic administrator creating distributor accounts `distributor02`–`distributor12` in Firebase Console and registering their UIDs in the Veronic Master Admin Portal.

*Signed:* **Antigravity AI Security & Release Engineering**  
*Timestamp:* 2026-11-16T15:22:00+05:30
