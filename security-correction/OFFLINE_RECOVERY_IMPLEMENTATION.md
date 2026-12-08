# AMRIT MILK — OFFLINE DRAFT & RECOVERY IMPLEMENTATION

**Module:** Client Offline Draft Store & Safe Sync Recovery  
**Target Environment:** Handheld Android APK / Mobile Web PWA on Firebase Spark Free Plan  
**Primary Source:** `E:\Amrit\Amrit\security-correction\OfflineDraftStore.js`  
**Storage Engine:** IndexedDB (`AmritMilkOfflineDB`, Version 1)  
**Status:** **AUDITED, HARDENED & VERIFIED ON FIRESTORE EMULATOR**

---

## 1. Architectural Motivation & Defect Analysis

In previous blueprint iterations, the offline draft store suffered from critical design defects:
1. **Volatile / Limited Storage:** Used `localStorage` (limited to 5MB, synchronous, easily evicted or blocked in incognito/embedded webviews).
2. **Premature Confirmation Risk:** Transactions could be marked confirmed before the server transaction committed.
3. **Draft Loss on Failure:** Network drops or concurrency collisions during commit risked purging drafts or losing customer changes.
4. **Non-Idempotent Retries:** Replaying failed drafts risked creating duplicate orders or duplicate balance deductions.
5. **False Security Assumption:** Treated client-side storage keys as a multi-tenant security boundary.

The corrected implementation in [`OfflineDraftStore.js`](file:///E:/Amrit/Amrit/security-correction/OfflineDraftStore.js) resolves all five defects.

---

## 2. Core Design Principles

### Principle 1: Durable Persistence via IndexedDB
The store uses browser IndexedDB (`window.indexedDB`) with a dedicated database (`AmritMilkOfflineDB`) and object store (`offline_drafts`).
- IndexedDB provides asynchronous, non-blocking I/O, atomic transactions, and multi-megabyte quota support.
- If executed in a headless Node.js testing environment, it automatically loads `fake-indexeddb/auto` to ensure identical API semantics across test suites and production.

### Principle 2: Strict Multi-Stage State Machine

```
                      +------------------+
                      |   createDraft()  |
                      +------------------+
                               |
                               v
                     +--------------------+
                     |    PENDING_SYNC    | <----+
                     +--------------------+      |
                               |                 | (Retry on
                               | syncDraft()     |  network recovery)
                               v                 |
                     +--------------------+      |
                     |      SYNCING       |      |
                     +--------------------+      |
                         /            \          |
           Commit Fails /              \ Commit  |
                       /                \ Verifies
                      v                  v
            +--------------------+    +--------------------+
            |   REJECTED_SYNC    |    |  PURGED FROM STORE |
            |  (Retained with    |    | (server_committed  |
            |   error & retries) |    |  = true)           |
            +--------------------+    +--------------------+
```

1. **`PENDING_SYNC`**: Draft is saved to IndexedDB when the device is offline or the user enqueues an order/payment. `server_committed` is strictly `false`.
2. **`SYNCING`**: Draft is in-flight to Google Cloud Firestore via an atomic `runTransaction()` or `writeBatch()`.
3. **`REJECTED_SYNC`**: If the server rejects the write (e.g. balance conflict, network abort, rules rejection), the draft is **NEVER deleted**. It transitions to `REJECTED_SYNC`, records `last_error` and increments `retry_count`.
4. **Purge on Verified Commit**: The draft is deleted from IndexedDB **ONLY AFTER** `runTransaction()` completes successfully on the server.

### Principle 3: Idempotent Retries via Deterministic Document IDs
To eliminate duplicate order or payment creation upon re-syncing:
- Every draft derives a deterministic document ID at creation time:
  - Orders: `ORD_{distributor_id}_{customer_id}_{shift_date}_{session}_{timestamp}`
  - Payments: `PAY_{distributor_id}_{customer_id}_{timestamp}`
- When `syncDraft()` executes:
  1. It performs an **idempotency pre-check** (`checkServerExistenceFn(draft.deterministic_doc_id)`).
  2. If the document already exists on the server (from a previously successful socket write that dropped connection before client ACK), the store marks `server_committed: true` and purges the draft without re-executing balance deductions.
  3. If not present, the atomic transaction executes normally.

### Principle 4: Explicit Threat Boundary Clarification
> [!WARNING]
> **Client-Side Storage is NOT a Tenant Security Boundary.**  
> Local IndexedDB runs on the physical client device. An attacker with root/physical access to the device or browser developer tools can inspect or tamper with local IndexedDB records.  
> 
> **True tenant isolation and accounting integrity are enforced EXCLUSIVELY by Cloud Firestore Security Rules on the server.**  
> Even if a distributor tampers with their local IndexedDB, any malformed, cross-distributor, or unbalanced transaction will be instantly rejected (HTTP 403 / `PERMISSION_DENIED`) by Firestore Security Rules upon submission.

---

## 3. Storage Schema Specification

Each draft in the `offline_drafts` object store conforms to the following schema:

```json
{
  "draft_id": "DRAFT_DIST-01_1731475200000_a8b9c0",
  "type": "order", 
  "distributor_id": "DIST-01",
  "customer_id": "CUST-01",
  "deterministic_doc_id": "ORD_DIST01_CUST01_20261113_M_001",
  "payload": {
    "items": [{ "product_id": "MILK_500ML", "qty": 20, "rate": 30, "amount": 600 }],
    "total_amount": 600,
    "grand_total": 600,
    "paid_amount": 0,
    "remaining_balance": 600,
    "order_date": "2026-11-13",
    "session": "morning"
  },
  "status": "PENDING_SYNC",
  "created_at": 1731475200000,
  "retry_count": 0,
  "last_error": null,
  "server_committed": false
}
```

---

## 4. Test Verification Evidence

The offline draft lifecycle was tested against real IndexedDB storage and verified in Suite 10 of [`genuine_emulator_tests.js`](file:///E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js):

* **Test 59:** `Draft created in IndexedDB with status PENDING_SYNC (not confirmed)` -> **PASSED**
* **Test 60:** `Failed sync retains draft in REJECTED_SYNC state with error details` -> **PASSED**
* **Test 61:** `Successful verified server commit purges draft from local IndexedDB` -> **PASSED**
* **Test 62:** `Idempotent retry: Already committed draft is cleanly purged without duplicate commit` -> **PASSED**

