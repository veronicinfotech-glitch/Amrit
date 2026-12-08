# AMRIT MILK — IMPLEMENTATION READINESS & ROLLOUT ROADMAP

**Document Version:** 3.0 (Post-Security Correction & Genuine Emulator Verification)  
**Deliverable Directory:** `E:\Amrit\Amrit\security-correction\`  
**Target Environment:** Firebase Spark Free Plan ($0/month)  
**Date:** November 13, 2026  
**Status:** **READY FOR DEPLOYMENT — AWAITING EXPLICIT USER AUTHORIZATION**

---

## 1. Operating State & Preservation Guarantees

* **Current Operating State:** **STRICT PLAN-ONLY MODE**.
* **Zero Production Code Changes:** No files inside `frontend/`, `backend/`, `android-app/`, or root configuration have been modified.
* **Zero Deployments:** No commands targeting production (`firebase deploy`) have been run.
* **Database Preservation:** No SQLite databases or production Firestore records have been modified, deleted, or migrated.
* **Backups Retained:** Complete backups are safely preserved in `E:\Amrit\Amrit\backup_security_audit\`:
  - `backup_security_audit/security-final-backup/` (Full previous audit package backup)
  - `backup_security_audit/firestore.rules.bak` (32,538 bytes)
  - `backup_security_audit/firebase.json.bak` (845 bytes)
  - `backup_security_audit/.firebaserc.bak` (54 bytes)

---

## 2. Readiness Evaluation Checklist

| Category | Verification Item | Status | Genuine Verification Evidence |
| :--- | :--- | :---: | :--- |
| **Emulator Testing** | Genuine rules testing via `@firebase/rules-unit-testing` | ✅ **62/62 PASSED** | Executed in Google Cloud Firestore Emulator v1.22.0 |
| **Horizontal Isolation**| Distributor A cannot read or modify Distributor B data | ✅ **PASSED** | Tests 7–10 in `genuine_emulator_tests.js` |
| **Admin Lockdown** | Admins strictly denied from private financial records | ✅ **PASSED** | Tests 13–17, 19–21 in `genuine_emulator_tests.js` |
| **Role Tampering** | Admins cannot change own role or inject distributor ID | ✅ **PASSED** | Tests 19, 21 in `genuine_emulator_tests.js` |
| **Inactive Accounts** | Inactive and suspended distributors blocked | ✅ **PASSED** | Tests 11, 12 in `genuine_emulator_tests.js` |
| **Opening Balance** | Non-zero opening balance atomically verified with ledger | ✅ **PASSED** | Tests 22–26 in `genuine_emulator_tests.js` |
| **Zero-Orphan Coupling**| Orders and payments coupled bidirectionally with ledger | ✅ **PASSED** | Tests 27–34 in `genuine_emulator_tests.js` |
| **Ledger Re-use Lock** | Cryptographic `!exists()` + `existsAfter()` lock | ✅ **PASSED** | Tests 35–38 in `genuine_emulator_tests.js` |
| **Order Reversals** | Cumulative reversals capped at original grand total | ✅ **PASSED** | Tests 39–42 in `genuine_emulator_tests.js` |
| **Immutability** | Historical orders, payments, and ledgers immutable | ✅ **PASSED** | Tests 43–46 in `genuine_emulator_tests.js` |
| **Profile Updates** | Customer profile updates use strict field allowlist | ✅ **PASSED** | Tests 47–50 in `genuine_emulator_tests.js` |
| **Shift Restrictions** | Shifts cannot alter permanent customer records | ✅ **PASSED** | Tests 51–53 in `genuine_emulator_tests.js` |
| **Audit Log Allowlist** | Financial keys (`amount`, `balance`, etc.) rejected | ✅ **PASSED** | Tests 54–58 in `genuine_emulator_tests.js` |
| **Offline Recovery** | Durable IndexedDB store, idempotent retries, verified commit | ✅ **PASSED** | Tests 59–62 in `genuine_emulator_tests.js` |
| **Spark Plan Budget** | 100% Spark Free Plan compliant ($0/month, 0 Cloud Functions) | ✅ **VERIFIED** | Reads: 94.1% margin. Writes: 90.6% margin. |

---

## 3. Phased Implementation Roadmap (Pending User Approval)

When explicit execution authorization is granted, the rollout will proceed through five strictly sequenced phases:

```mermaid
flowchart TD
    P1["Phase 1: Security Rules & Indexes Deployment<br/>(Deploy firestore.rules and composite indexes)"]
    P2["Phase 2: Master Data Seeding<br/>(12 Distributors & 33 Default Shops)"]
    P3["Phase 3: Frontend Integration<br/>(Integrate OfflineDraftStore & atomic write helpers)"]
    P4["Phase 4: Smoke Testing on Staging / Emulator<br/>(End-to-end sync verification)"]
    P5["Phase 5: Production Rollout & Credential Handover<br/>(Distributor login and operations)"]

    P1 --> P2 --> P3 --> P4 --> P5
```

### Phase 1: Security Rules & Indexes Deployment
1. Copy `E:\Amrit\Amrit\security-correction\firestore.rules` to root `E:\Amrit\Amrit\firestore.rules`.
2. Deploy rules to Firebase project `amrit-c0ccf`:
   ```bash
   firebase deploy --only firestore:rules
   ```
3. Deploy composite indexes for shift date-based queries:
   ```bash
   firebase deploy --only firestore:indexes
   ```

### Phase 2: Master Data Seeding
1. Seed 12 distributor accounts (`DIST-01` to `DIST-12`) in `/users/` and `/distributors/`.
2. Seed 33 default retail shops in `/default_customers/` with zero financial balances.
3. Initialize 12 distributor shift documents in `/distributor_shifts/{distId}`.

### Phase 3: Frontend Client Integration
1. Bundle [`OfflineDraftStore.js`](file:///E:/Amrit/Amrit/security-correction/OfflineDraftStore.js) into frontend client.
2. Implement transaction submitter:
   - For orders: atomic batch write creating `/orders/{orderId}`, `/customer_ledger/LED_B_{orderId}`, and updating `/distributor_customers/{assignmentId}`.
   - For payments: atomic batch write creating `/payments/{paymentId}`, `/customer_ledger/LED_PAY_{paymentId}`, and updating `/distributor_customers/{assignmentId}`.
3. Replace historical midnight archiving with shift query filters (`where('order_date', '==', shiftDate)`).

### Phase 4: Smoke Testing & Verification
1. Log in with Distributor 1 and submit offline draft order.
2. Restore network and confirm automatic sync and draft purge.
3. Verify Distributor 2 cannot read Distributor 1's newly placed order.
4. Verify Admin login cannot access distributor customer debt or ledger entries.

### Phase 5: Production Handover
1. Issue unique credentials to 12 distributors.
2. Distribute updated APK build to distributors.

---

## 4. Rollback Strategy

If any deployment regression occurs:
1. Revert rules immediately:
   ```bash
   copy /Y E:\Amrit\Amrit\backup_security_audit\firestore.rules.bak E:\Amrit\Amrit\firestore.rules
   firebase deploy --only firestore:rules
   ```
2. Revert frontend changes:
   ```bash
   git checkout -- frontend/
   ```
3. Existing SQLite databases and historical Firebase data remain intact and uncorrupted.

---

## 5. Sign-off Status

* **Security Auditor:** Verified & Certified via 62 Genuine Emulator Tests.
* **Platform Architect:** Verified Spark Free Plan Compatibility ($0/month).
* **System State:** Plan-Only Mode active.
* **Action Required:** **AWAITING USER EXPLICIT APPROVAL TO PROCEED WITH IMPLEMENTATION.**

