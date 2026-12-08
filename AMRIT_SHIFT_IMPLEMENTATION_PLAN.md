# Amrit Milk App — Permanent Customer Shift & Order Restrictions Implementation Plan (Final Technical Blueprint)

**Document Reference:** `AMRIT-PLAN-2026-SHIFT-009-REVIEW`  
**Classification:** Pre-Implementation Architectural Specification (Strict Plan-Only Mode)  
**Target Platform:** Amrit Milk App (અમૃત મિલ્ક / Amrit Milk Report)  
**Target Environment:** Node.js 24+, SQLite (`data/swat_milk_report.sqlite`), Vanilla JS Frontend, Android WebView (`com.swatmilk.report`)  
**Deployment Region:** Rajkot, Gujarat  
**Revision Date:** November 8, 2026  
**Status:** **STRICT PLAN-ONLY MODE — ZERO APPLICATION CODE, DATABASE, OR CLOUD MODIFICATIONS PERFORMED**  

---

## Change Log: SHIFT-008 to SHIFT-009 Technical Corrections

| Item # | Defect in SHIFT-008 | Technical Correction in SHIFT-009 | Blueprint Section |
|---|---|---|---|
| **1** | Quiescence was described abstractly without a mechanism to block concurrent application writers or handle process crashes. Relied on `wal_checkpoint` alone which does not prevent in-flight or subsequent writes. | **Real Application-Wide Maintenance Coordinator:** Implements two-tier quiescence: (1) In-process `MaintenanceManager` tracking `activeWrites` with a drain timeout (10,000ms) and Express `maintenanceGate` middleware returning HTTP 503 during maintenance; (2) Filesystem sentinel lock (`data/.maintenance.lock`) with PID and timestamp. Safely checkpoints WAL, runs `VACUUM INTO` in autocommit mode, captures dynamic baseline only after writers reach 0, verifies all fingerprints including `tempo_orders` IDs `[1, 2, 3, 4]`, guarantees resumption via `finally`, and includes crash-recovery detection for stale locks. | Section 2 |
| **2** | Authoritative database value `products.pouches_per_crate` was looked up but not validated for positive integer type or active status. Null, zero, negative, or fractional crate sizes in DB were not caught. Post-calculation validation was incomplete. | **Authoritative Database Crate Configuration Validation:** Before calculating quantities, enforces that `products.pouches_per_crate` is finite, strictly positive ($C > 0$), integer (`Number.isInteger`), and belonging to an active product (`is_active = 1`). Rejects corrupt DB configuration with `INVALID_PRODUCT_CRATE_CONFIGURATION` (HTTP 500). Post-calculation assertions validate both `effectiveQuantity` ($Q > 0$) and `effectiveMultiplier` ($M > 0$). Added tests for NULL, zero, negative, fractional, and valid crate sizes. | Section 3 |
| **3** | Quantity update detection relied solely on `Object.prototype.hasOwnProperty.call(body, 'items')`, allowing alternate payload shapes (e.g. `{ quantity: 5 }`, `{ finalQuantity: 5 }`, `{ orderMultiplier: 2 }`) to bypass the pending-conflict quantity lockout. | **Elimination of Quantity-Update Conflict Bypass via Explicit Schemas:** Explicitly categorizes every supported update field into three strict schemas: (1) **Payment-Only Update** (strictly allowlisted to payment fields; permitted during pending review); (2) **Delivery / Quantity / Item Update** (contains any item/quantity/multiplier/product field; strictly locked during pending review with `CUSTOMER_SHIFT_CONFLICT_LOCKED`); (3) **Unsupported Update** (contains unrecognized or mixed invalid keys; rejected with HTTP 400). | Section 4 |
| **4** | Financial transaction had schema discrepancies (`total_amount`, `current_balance` on `tempo_orders`, `transaction_type` on ledger), used ungrounded UTC `DATE('now')`, lacked pre-validation of payment amounts, and lacked in-transaction re-reading and verification of records. | **Hardened Multi-Table Financial Transaction Engine:** Clarified canonical column `tempo_orders.remaining_balance` (vs client `current_balance`). Validates payment amounts before database writes (rejects negative, null, NaN, non-finite). Inside `BEGIN IMMEDIATE`, re-reads and verifies both order and member, returning 404 on missing records. Enforces strict overpayment prohibition (`payAmt > remaining_balance` rejected). Handles negative reversals and zero-delta metadata updates (0 ledger writes, 0 balance changes). Binds transactions to India Standard Time (`getKolkataDate()`, `Asia/Kolkata`). Guarantees zero rewrite of historical financial data. | Section 5 |
| **5** | Section 5 included Firestore ($V_{\text{firestore}}$) in Phase 1 reconciliation inputs, violating strict Phase 1 cloud isolation. | **Strict Phase 1 Cloud Isolation & Two-Source Reconciliation:** Removed Firestore entirely from Phase 1 reconciliation inputs and decision rules. Phase 1 reconciliation strictly evaluates only SQLite ($V_{\text{sqlite}}$) and client localStorage ($V_{\text{localStorage}}$). Explicitly forbids all runtime Firestore reads, writes, updates, deletes, and migrations. Pre-existing Firestore-derived values in local cache are treated as inert local cache data. Clarified that any external audit-log review is an administrative out-of-band verification, not application cloud access. | Section 6 |
| **6** | Customer identity analysis grouped evidence together without cleanly separating proven foreign-key relationships from name/village similarities and unverified assumptions. | **Four-Way Forensic Identity Evidence Breakdown:** Explicitly categorizes evidence into: (1) Confirmed Foreign-Key Relationships (`tempo_orders.member_id` 1..4 and `customer_ledger.member_id` 1..3 strictly referencing SQLite `members.id` 1..4); (2) Name Similarities / Discrepancies (Individual English names in SQLite vs Gujarati commercial shop names in `getDefaultSampleMembers()`, matching prototype `membersCache` in `app.js` line 688); (3) Village Similarities; (4) Unverified Assumptions (Assuming client profile 5 "Harsiddhi" is SQLite member 5 "Manish Vala" is unverified; IDs 16–29 have 0 SQLite rows and are classified as Unresolved Client-Side Demo Profiles). Invariant: Zero merging, renaming, reassignment, or deletion. | Section 7 |
| **7** | Migration inspected `PRAGMA table_info` before acquiring a write lock, leaving a race condition window. Lacked an atomic restoration procedure and explanation of stale WAL/SHM file handling. | **Closed Migration Lock & Atomic Restoration Engine:** Migration acquires `BEGIN IMMEDIATE;` write lock before inspecting `PRAGMA table_info(members)` and executing `ALTER TABLE` within the same transaction. Specifies atomic restoration procedure: shutdown application process, delete stale `-wal` and `-shm` companion files to prevent replay corruption, copy verified backup snapshot, run single-connection integrity check, and restart server. Forbids restoring over an active process. | Section 8 |
| **8** | Verification test suite lacked tests for concurrent writer attempts during backup, order ID fingerprints, invalid authoritative crate sizes, alternate quantity update shapes during conflict, payment transaction failures, Firestore isolation, migration lock, and crash recovery. | **Expanded 36-Test Verification Matrix:** Expanded test suite from 26 to 36 explicit tests covering all new edge cases. Clearly separates Executed Baseline Tests (Step 1 verified backup and baseline capture) from Proposed Implementation Tests (T1 to T36), maintaining strict plan-only certification. | Section 10 |

---

## 1. Executive Summary & Phase 1 Scope

This blueprint defines the final, production-ready specification for permanent customer shift registration, session-based order booking, historical financial integrity, and safe SQLite database migration for the Amrit Milk App.

### Exact Implementation Scope for Phase 1:
1. **Local Stack Isolation:** Phase 1 operates **exclusively on the local stack (SQLite database on Node.js and client localStorage in Web/Android WebView)**.
2. **Zero Firestore Interaction in Phase 1:** **No Firestore document reads, writes, updates, deletions, or collection migrations will occur.** Existing cloud documents in Firebase project `amrit-c0ccf` remain completely untouched. The `/sync/account-data` endpoint is hardened to sync only between local client cache and SQLite without triggering cloud pushes. Multi-device cloud sync consolidation is deferred to a future phase requiring its own independent architecture.
3. **Permanent Customer Shifts:** Customer shift settings (**સવાર `'સ'`**, **સાંજ `'બ'`**, or **બંને `'both'`**) are permanent configurations managed **only** from the Customer Page.
4. **Zero Midnight Customer Erasure:** Midnight reset at 12:00:00 AM IST advances the calendar date and archives past orders, but **never clears customer shifts** (`member.shift` remains preserved indefinitely).
5. **Session-Decoupled Order Booking:**
   - Morning-only customers (`'સ'`) can only receive Morning orders.
   - Evening-only customers (`'બ'`) can only receive Evening orders.
   - Both-shift customers (`'both'`) book Morning and Evening as **two separate, independent order sessions**. Session selection **never alters** `member.shift`.
   - Unconfigured customers (`''`) cannot book orders in any session. Home Card click intercepts them, shows an informational guidance toast, and opens the Customer Edit Modal.
6. **Strict Fail-Fast Backend Validation:** All order creation and update requests are validated before database writes using exact enum normalization, server-authoritative crate sizes, and strict numeric integrity.
7. **Complete Customer & Historical Preservation:** Zero deletions, zero customer auto-merging, and zero retro-active modification of historical orders, invoices, or ledger transactions.

---

## 2. Real Application-Wide Maintenance Coordinator & Quiesced Backup Engine

### A. The Quiescence Problem in SQLite WAL Mode
In SQLite Write-Ahead Logging (WAL) mode:
- Readers do not block writers, and writers do not block readers.
- `PRAGMA wal_checkpoint(FULL)` flushes committed WAL frames back to the main `.sqlite` database, but **it does not prevent new write transactions from starting immediately afterward**.
- `VACUUM INTO` creates an online consistent snapshot, but SQLite **strictly forbids running `VACUUM INTO` from within an active transaction** (`cannot VACUUM from within a transaction`).
- Therefore, if an application writer (e.g. `POST /api/orders` or `POST /sync/account-data`) arrives between checkpointing and `VACUUM INTO`, it will append new frames to the WAL, causing the dynamic baseline captured before `VACUUM INTO` to fall out of sync with the snapshot.

### B. Two-Tier Quiescence Architecture

```
+---------------------------------------------------------------------------------------------------------+
|                                    APPLICATION MAINTENANCE COORDINATOR                                  |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
|   1. IN-PROCESS MAINTENANCE MANAGER (backend/db/maintenanceManager.js):                                |
|      - States: 'RUNNING' -> 'QUIESCING' -> 'MAINTENANCE' -> 'RESUMING' -> 'RUNNING'                     |
|      - Tracks in-flight writes: activeWrites counter.                                                   |
|      - Drain Phase: Sets state to 'QUIESCING'. Rejects/queues new writes. Waits for                     |
|        activeWrites === 0 with a 10-second timeout. Transitions to 'MAINTENANCE'.                       |
|      - Express Middleware (maintenanceGate): Mutating HTTP requests (POST, PUT, DELETE, PATCH)         |
|        check isWriteBlocked(). If blocked, returns HTTP 503 Service Unavailable with Retry-After: 5.    |
|                                                                                                         |
|   2. FILESYSTEM SENTINEL LOCK (data/.maintenance.lock):                                                 |
|      - Created atomically on entering 'MAINTENANCE': { pid: process.pid, started_at: ISO, reason }.    |
|      - External CLI tools, migration scripts, and background workers inspect this file before writes.   |
|      - Crash Recovery: If process crashes while lock exists, startup routine inspects lockfile.         |
|        If PID is dead or age > 5 minutes, stale lock is safely pruned and WAL integrity is verified.    |
|                                                                                                         |
|   3. QUIESCED SNAPSHOT PIPELINE:                                                                        |
|      Step A: enterMaintenance() -> Wait for activeWrites === 0. Create .maintenance.lock.               |
|      Step B: Execute PRAGMA wal_checkpoint(TRUNCATE); -> All committed frames merged, WAL size 0.       |
|      Step C: Capture dynamic live baseline (row counts & fingerprints across all 6 tables).              |
|      Step D: Execute VACUUM INTO '<escapedBackupPath>'; in autocommit mode outside any transaction.     |
|      Step E: Open backup snapshot read-only. Verify integrity_check == 'ok', row counts, and           |
|              all fingerprints (including tempo_orders IDs [1, 2, 3, 4], member IDs [1..15], products). |
|      Step F: exitMaintenance() in FINALLY block -> Prune lockfile, transition to 'RUNNING', drain queue.|
|                                                                                                         |
+---------------------------------------------------------------------------------------------------------+
```

### C. Quiesced Maintenance Coordinator Implementation
```javascript
// backend/db/maintenanceManager.js
const fs = require('fs');
const path = require('path');

class MaintenanceManager {
  constructor() {
    this.state = 'RUNNING'; // 'RUNNING' | 'QUIESCING' | 'MAINTENANCE' | 'RESUMING'
    this.activeWrites = 0;
    this.lockFilePath = path.join(__dirname, '../../data/.maintenance.lock');
    this.drainResolvers = [];
  }

  isWriteBlocked() {
    return this.state === 'QUIESCING' || this.state === 'MAINTENANCE';
  }

  // Middleware for Express
  maintenanceGate() {
    return (req, res, next) => {
      const isMutating = ['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method.toUpperCase());
      if (isMutating && this.isWriteBlocked()) {
        res.setHeader('Retry-After', '5');
        return res.status(503).json({
          success: false,
          code: 'MAINTENANCE_IN_PROGRESS',
          message: 'ડેટાબેઝ મેન્ટેનન્સ / બેકઅપ ચાલુ છે. કૃપા કરીને થોડીવાર પછી ફરી પ્રયાસ કરો.'
        });
      }
      if (isMutating) {
        this.activeWrites++;
        res.on('finish', () => this.releaseWriteSlot());
        res.on('close', () => this.releaseWriteSlot());
      }
      next();
    };
  }

  releaseWriteSlot() {
    if (this.activeWrites > 0) {
      this.activeWrites--;
      if (this.activeWrites === 0 && this.state === 'QUIESCING') {
        while (this.drainResolvers.length > 0) {
          const resolve = this.drainResolvers.shift();
          resolve();
        }
      }
    }
  }

  async enterMaintenance(reason = 'Database Backup / Migration') {
    if (this.state !== 'RUNNING') {
      throw new Error(`Cannot enter maintenance from state: ${this.state}`);
    }
    this.state = 'QUIESCING';
    console.log('[MaintenanceManager] Quiescing writers... Active writes:', this.activeWrites);

    // Wait for in-flight writes to drain (max 10s timeout)
    if (this.activeWrites > 0) {
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          this.state = 'RUNNING';
          reject(new Error(`Quiesce timeout: ${this.activeWrites} writes remained in-flight after 10000ms`));
        }, 10000);

        this.drainResolvers.push(() => {
          clearTimeout(timeout);
          resolve();
        });
      });
    }

    this.state = 'MAINTENANCE';
    // Atomic sentinel file creation
    const lockPayload = JSON.stringify({ pid: process.pid, started_at: new Date().toISOString(), reason });
    fs.writeFileSync(this.lockFilePath, lockPayload, { flag: 'wx' });
    console.log('[MaintenanceManager] Entered MAINTENANCE mode. Lockfile created.');
  }

  exitMaintenance() {
    try {
      if (fs.existsSync(this.lockFilePath)) {
        fs.unlinkSync(this.lockFilePath);
      }
    } catch (e) {
      console.warn('[MaintenanceManager] Error removing lockfile:', e.message);
    }
    this.state = 'RUNNING';
    console.log('[MaintenanceManager] Exited maintenance mode. Resumed normal operations.');
  }

  // Crash recovery check on application bootstrap
  static recoverFromCrash(lockFilePath) {
    if (fs.existsSync(lockFilePath)) {
      try {
        const data = JSON.parse(fs.readFileSync(lockFilePath, 'utf8'));
        let isProcessAlive = false;
        try {
          process.kill(data.pid, 0); // Check if PID is alive
          isProcessAlive = true;
        } catch (e) {
          isProcessAlive = false;
        }

        const ageMs = Date.now() - new Date(data.started_at).getTime();
        if (!isProcessAlive || ageMs > 300000) { // 5 minutes stale threshold
          console.warn(`[MaintenanceManager] Removing stale lockfile from crashed PID ${data.pid} (Age: ${Math.round(ageMs/1000)}s)`);
          fs.unlinkSync(lockFilePath);
        } else {
          throw new Error(`Database is currently locked by active maintenance PID ${data.pid}`);
        }
      } catch (err) {
        if (err.code !== 'ENOENT') throw err;
      }
    }
  }
}

const maintenanceManager = new MaintenanceManager();
module.exports = maintenanceManager;
```

### D. Quiesced Dynamic Baseline & Backup Execution Function
```javascript
// Step 1: Quiesced Dynamic Baseline & Backup Engine
async function executeSafeDatabaseBackup(liveDbPath, backupDirPath) {
  let backupFile = null;
  const tables = ['members', 'tempo_orders', 'products', 'milk_collections', 'customer_ledger', 'users'];
  const baseline = { counts: {}, fingerprints: {} };

  // 1. Enter Application Maintenance Mode (Blocks writers, drains in-flight requests)
  await maintenanceManager.enterMaintenance('Pre-Shift Migration Backup');

  const liveDb = new DatabaseSync(liveDbPath);
  try {
    // 2. Checkpoint WAL: Truncates WAL file and ensures all committed data resides in main database
    const cp = liveDb.prepare('PRAGMA wal_checkpoint(TRUNCATE);').get();
    if (cp.busy !== 0) {
      throw new Error(`WAL checkpoint failed: database busy (${JSON.stringify(cp)})`);
    }

    // 3. Capture Dynamic Baseline Counts across all 6 tables under quiesced conditions
    for (const tbl of tables) {
      baseline.counts[tbl] = liveDb.prepare(`SELECT COUNT(*) as c FROM ${tbl}`).get().c;
    }

    // 4. Capture Detailed Entity Fingerprints
    baseline.fingerprints.memberIds = liveDb.prepare('SELECT id FROM members ORDER BY id').all().map(r => r.id);
    baseline.fingerprints.orderIds = liveDb.prepare('SELECT id FROM tempo_orders ORDER BY id').all().map(r => r.id);
    baseline.fingerprints.products = liveDb.prepare('SELECT id, name_en, pouches_per_crate FROM products ORDER BY id').all();
    baseline.fingerprints.users = liveDb.prepare('SELECT username FROM users ORDER BY id').all().map(r => r.username);

    // 5. Generate timestamped destination path & safely escape for SQL literal
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    backupFile = path.join(backupDirPath, `swat_milk_report_pre_shift_${timestamp}.sqlite`);
    const escapedPath = backupFile.replace(/\\/g, '/').replace(/'/g, "''");

    // 6. Execute VACUUM INTO in autocommit mode outside any transaction
    liveDb.exec(`VACUUM INTO '${escapedPath}';`);
  } catch (err) {
    liveDb.close();
    maintenanceManager.exitMaintenance();
    if (backupFile && fs.existsSync(backupFile)) {
      try { fs.unlinkSync(backupFile); } catch (e) {}
    }
    throw new Error(`Pre-migration backup snapshot failed: ${err.message}`);
  }
  liveDb.close();

  // 7. Verify Backup Snapshot with separate Read-Only Connection
  const backupDb = new DatabaseSync(backupFile, { readOnly: true });
  try {
    // 7.1 PRAGMA integrity_check
    const integrity = backupDb.prepare('PRAGMA integrity_check;').all();
    if (!integrity || integrity.length !== 1 || integrity[0].integrity_check !== 'ok') {
      throw new Error(`BACKUP INTEGRITY FAILURE: ${JSON.stringify(integrity)}`);
    }

    // 7.2 Row Count Parity
    for (const tbl of tables) {
      const backupCount = backupDb.prepare(`SELECT COUNT(*) as c FROM ${tbl}`).get().c;
      if (backupCount !== baseline.counts[tbl]) {
        throw new Error(`COUNT PARITY FAILURE on "${tbl}": Live=${baseline.counts[tbl]}, Backup=${backupCount}`);
      }
    }

    // 7.3 Fingerprint Parity Verification
    const backupMemberIds = backupDb.prepare('SELECT id FROM members ORDER BY id').all().map(r => r.id);
    if (JSON.stringify(backupMemberIds) !== JSON.stringify(baseline.fingerprints.memberIds)) {
      throw new Error('FINGERPRINT PARITY FAILURE: Member ID sequence mismatch.');
    }

    const backupOrderIds = backupDb.prepare('SELECT id FROM tempo_orders ORDER BY id').all().map(r => r.id);
    if (JSON.stringify(backupOrderIds) !== JSON.stringify(baseline.fingerprints.orderIds)) {
      throw new Error('FINGERPRINT PARITY FAILURE: tempo_orders ID sequence mismatch.');
    }

    const backupProducts = backupDb.prepare('SELECT id, name_en, pouches_per_crate FROM products ORDER BY id').all();
    if (JSON.stringify(backupProducts) !== JSON.stringify(baseline.fingerprints.products)) {
      throw new Error('FINGERPRINT PARITY FAILURE: Products metadata mismatch.');
    }

    const backupUsers = backupDb.prepare('SELECT username FROM users ORDER BY id').all().map(r => r.username);
    if (JSON.stringify(backupUsers) !== JSON.stringify(baseline.fingerprints.users)) {
      throw new Error('FINGERPRINT PARITY FAILURE: Users list mismatch.');
    }
  } catch (err) {
    backupDb.close();
    maintenanceManager.exitMaintenance();
    if (fs.existsSync(backupFile)) {
      try { fs.unlinkSync(backupFile); } catch (e) {}
    }
    throw new Error(`Backup verification failed: ${err.message}`);
  }
  backupDb.close();

  // 8. Safely Resume Writers in Application
  maintenanceManager.exitMaintenance();
  console.log('Step 1 Verification Succeeded: Backup row counts and entity fingerprints match dynamic live baseline.');
  return { success: true, backupFile, baseline };
}
```

---

## 3. Authoritative Database Crate Configuration & Numeric Hierarchy Engine

### A. Authoritative Crate Capacity Architecture
In the Amrit Milk App, products are defined in SQLite table `products`. Each product has a physical packaging constraint represented by `pouches_per_crate`:
- Taaza 500ml: 24 pouches/crate
- Taaza 1 Ltr: 12 pouches/crate
- Gold 6 Ltr: 4 pouches/crate
- Taaza 180ml: 40 pouches/crate

### B. Validation Rules for Database Crate Configuration:
Before calculating quantities or validating multipliers, the system MUST inspect `products.pouches_per_crate`:
1. **Product Existence & Status:** Product must exist in SQLite and have `is_active = 1`.
2. **Crate Size Data Integrity:**
   - Must be non-null and defined (`product.pouches_per_crate !== null && product.pouches_per_crate !== undefined`).
   - Must be a finite number (`Number.isFinite(product.pouches_per_crate)`).
   - Must be strictly positive (`product.pouches_per_crate > 0`).
   - Must be an integer (`Number.isInteger(product.pouches_per_crate)`).
3. **Database Configuration Error Rejection:** If `pouches_per_crate` is NULL, zero, negative, fractional, or non-finite, the server rejects the request with HTTP 500 and error code `INVALID_PRODUCT_CRATE_CONFIGURATION`.
4. **Post-Calculation Validation:**
   - After resolving quantities and multipliers:
     - `Number.isFinite(effectiveQuantity) && effectiveQuantity > 0`
     - `Number.isFinite(effectiveMultiplier) && effectiveMultiplier > 0`
   - Disallow zero effective multipliers or zero quantities.

```javascript
// Strict Item Multiplier & Quantity Validation Pipeline (OrderController.validateOrderItems)
function validateOrderItems(db, items, resolvedSession) {
  if (!Array.isArray(items) || items.length === 0) {
    return { error: 'ઓર્ડરમાં ઓછામાં ઓછી એક પ્રોડક્ટ હોવી ફરજિયાત છે.', code: 'EMPTY_ITEMS' };
  }

  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const prefix = `આઈટમ #${i + 1}: `;

    // 1. Plain Object Check
    if (typeof it !== 'object' || it === null || Array.isArray(it)) {
      return { error: `${prefix}આઈટમ ડેટા અમાન્ય છે. ઑબ્જેક્ટ હોવો જોઈએ.`, code: 'INVALID_ITEM_OBJECT' };
    }

    // 2. Product Lookup & Authoritative Crate Configuration Validation
    const prodId = it.productId || it.product_id || it.id;
    if (!prodId) {
      return { error: `${prefix}પ્રોડક્ટ ID નિર્દિષ્ટ કરેલ નથી.`, code: 'MISSING_PRODUCT_ID' };
    }
    const product = db.prepare('SELECT id, name_gu, name_en, pouches_per_crate, rate, is_active FROM products WHERE id = ?').get(prodId);
    if (!product || product.is_active !== 1) {
      return { error: `${prefix}પ્રોડક્ટ (ID: ${prodId}) મળેલ નથી અથવા નિષ્ક્રિય છે.`, code: 'PRODUCT_NOT_FOUND' };
    }

    const crateConfig = product.pouches_per_crate;
    if (
      crateConfig === null ||
      crateConfig === undefined ||
      !Number.isFinite(crateConfig) ||
      !Number.isInteger(crateConfig) ||
      crateConfig <= 0
    ) {
      return { 
        error: `${prefix}પ્રોડક્ટ "${product.name_en}" (ID: ${prodId}) નો ડેટાબેઝ crateSize અમાન્ય છે (${crateConfig}). એડમિન સમીક્ષા જરૂરી છે.`, 
        code: 'INVALID_PRODUCT_CRATE_CONFIGURATION',
        status: 500 
      };
    }
    const authoritativeCrateSize = crateConfig;

    // Helper: Validate a numeric field if present
    function validateNumericField(val, fieldName, options = { allowZero: true, positiveOnly: false, integerOnly: false }) {
      if (val === undefined) return { present: false, value: null };
      if (val === null) return { error: `${prefix}${fieldName} ની કિંમત null હોઈ શકે નહીં.`, code: 'INVALID_FIELD_NULL' };
      if (typeof val === 'boolean') return { error: `${prefix}${fieldName} બુલિયન હોઈ શકે નહીં.`, code: 'INVALID_FIELD_TYPE' };
      if (typeof val === 'string') {
        if (val.trim() === '' || isNaN(Number(val))) {
          return { error: `${prefix}${fieldName} માન્ય સંખ્યા હોવી જોઈએ (મળેલ: "${val}").`, code: 'MALFORMED_NUMERIC_STRING' };
        }
      }
      const num = Number(val);
      if (!Number.isFinite(num)) return { error: `${prefix}${fieldName} સીમિત સંખ્યા હોવી જોઈએ.`, code: 'NON_FINITE_NUMBER' };
      if (options.positiveOnly && num <= 0) return { error: `${prefix}${fieldName} શૂન્યથી મોટી સંખ્યા (>0) હોવી જોઈએ.`, code: 'MUST_BE_POSITIVE' };
      if (!options.allowZero && num === 0) return { error: `${prefix}${fieldName} શૂન્ય હોઈ શકે નહીં.`, code: 'ZERO_NOT_ALLOWED' };
      if (num < 0) return { error: `${prefix}${fieldName} ઋણ સંખ્યા હોઈ શકે નહીં.`, code: 'NEGATIVE_NOT_ALLOWED' };
      if (options.integerOnly && !Number.isInteger(num)) return { error: `${prefix}${fieldName} પૂર્ણાંક સંખ્યા હોવી જોઈએ.`, code: 'MUST_BE_INTEGER' };
      return { present: true, value: num };
    }

    // 3. Client Crate Size Validation (if client supplied crateSize, must match authoritative)
    if (it.crateSize !== undefined) {
      const csRes = validateNumericField(it.crateSize, 'crateSize', { allowZero: false, positiveOnly: true, integerOnly: true });
      if (csRes.error) return csRes;
      if (csRes.value !== authoritativeCrateSize) {
        return { 
          error: `${prefix}ક્લાયંટ crateSize (${csRes.value}) ડેટાબેઝના અધિકૃત crateSize (${authoritativeCrateSize}) સાથે મેળ ખાતો નથી.`, 
          code: 'INVALID_CRATE_SIZE' 
        };
      }
    }

    // 4. Independent Validation of Multiplier Candidates
    const mRes = validateNumericField(it.morningMultiplier, 'morningMultiplier', { allowZero: true });
    if (mRes.error) return mRes;
    const eRes = validateNumericField(it.eveningMultiplier, 'eveningMultiplier', { allowZero: true });
    if (eRes.error) return eRes;
    const omRes = validateNumericField(it.orderMultiplier, 'orderMultiplier', { allowZero: true });
    if (omRes.error) return omRes;
    const multRes = validateNumericField(it.multiplier, 'multiplier', { allowZero: true });
    if (multRes.error) return multRes;

    // 5. Cross-Session Multiplier Enforcement
    if (resolvedSession === 'morning' && eRes.present && eRes.value > 0) {
      return { error: `${prefix}સવારના ઓર્ડરમાં સાંજનો મલ્ટિપ્લાયયર (eveningMultiplier = ${eRes.value}) માન્ય નથી.`, code: 'ITEM_SESSION_MISMATCH' };
    }
    if (resolvedSession === 'evening' && mRes.present && mRes.value > 0) {
      return { error: `${prefix}સાંજના ઓર્ડરમાં સવારનો મલ્ટિપ્લાયયર (morningMultiplier = ${mRes.value}) માન્ય નથી.`, code: 'ITEM_SESSION_MISMATCH' };
    }

    // 6. Resolve Active Session Multiplier
    let sessionMultiplier = null;
    if (resolvedSession === 'morning' && mRes.present) sessionMultiplier = mRes.value;
    if (resolvedSession === 'evening' && eRes.present) sessionMultiplier = eRes.value;

    // 7. Resolve Generic Multiplier
    let genericMultiplier = null;
    if (omRes.present && multRes.present) {
      if (omRes.value !== multRes.value) {
        return { error: `${prefix}orderMultiplier (${omRes.value}) અને multiplier (${multRes.value}) બંને આપેલા છે અને અસમાન છે.`, code: 'CONFLICTING_MULTIPLIERS' };
      }
      genericMultiplier = omRes.value;
    } else if (omRes.present) {
      genericMultiplier = omRes.value;
    } else if (multRes.present) {
      genericMultiplier = multRes.value;
    }

    // 8. Cross-Validate Session vs Generic Multiplier
    let effectiveMultiplier = null;
    if (sessionMultiplier !== null && genericMultiplier !== null) {
      if (sessionMultiplier !== genericMultiplier) {
        return { error: `${prefix}સત્ર મલ્ટિપ્લાયયર (${sessionMultiplier}) અને સામાન્ય મલ્ટિપ્લાયયર (${genericMultiplier}) અસમાન છે.`, code: 'CONFLICTING_SESSION_GENERIC_MULTIPLIERS' };
      }
      effectiveMultiplier = sessionMultiplier;
    } else if (sessionMultiplier !== null) {
      effectiveMultiplier = sessionMultiplier;
    } else if (genericMultiplier !== null) {
      effectiveMultiplier = genericMultiplier;
    }

    // Reject explicit zero effective multiplier that produces zero quantity
    if (effectiveMultiplier !== null && effectiveMultiplier <= 0) {
      return { error: `${prefix}મલ્ટિપ્લાયયર શૂન્યથી મોટો (>0) હોવો જોઈએ. શૂન્ય જથ્થાની આઈટમ માન્ય નથી.`, code: 'ZERO_QUANTITY_NOT_ALLOWED' };
    }

    // 9. Validate Quantities
    const qRes = validateNumericField(it.quantity, 'quantity', { allowZero: false, positiveOnly: true });
    if (qRes.error) return qRes;
    const fqRes = validateNumericField(it.finalQuantity, 'finalQuantity', { allowZero: false, positiveOnly: true });
    if (fqRes.error) return fqRes;

    let effectiveQuantity = null;
    if (qRes.present && fqRes.present) {
      if (qRes.value !== fqRes.value) {
        return { error: `${prefix}quantity (${qRes.value}) અને finalQuantity (${fqRes.value}) અસમાન છે.`, code: 'CONFLICTING_QUANTITIES' };
      }
      effectiveQuantity = qRes.value;
    } else if (qRes.present) {
      effectiveQuantity = qRes.value;
    } else if (fqRes.present) {
      effectiveQuantity = fqRes.value;
    }

    // 10. Reconcile Multiplier with Quantity
    if (effectiveMultiplier !== null && effectiveQuantity !== null) {
      const expectedQty = effectiveMultiplier * authoritativeCrateSize;
      if (Math.abs(effectiveQuantity - expectedQty) > 0.0001) {
        return { 
          error: `${prefix}જથ્થો (${effectiveQuantity}) અને મલ્ટિપ્લાયયર આધારિત ગણતરી (${effectiveMultiplier} × ${authoritativeCrateSize} = ${expectedQty}) મેળ ખાતા નથી.`, 
          code: 'QUANTITY_MULTIPLIER_MISMATCH' 
        };
      }
    } else if (effectiveMultiplier !== null) {
      effectiveQuantity = effectiveMultiplier * authoritativeCrateSize;
    } else if (effectiveQuantity !== null) {
      effectiveMultiplier = effectiveQuantity / authoritativeCrateSize;
    } else {
      return { error: `${prefix}જથ્થો (quantity) અથવા મલ્ટિપ્લાયયર (multiplier) આપવું ફરજિયાત છે.`, code: 'MISSING_QUANTITY_AND_MULTIPLIER' };
    }

    // 11. Final Positive Effective Assertions
    if (!Number.isFinite(effectiveQuantity) || effectiveQuantity <= 0) {
      return { error: `${prefix}અસરકારક જથ્થો શૂન્યથી મોટો (>0) હોવો જોઈએ.`, code: 'INVALID_EFFECTIVE_QUANTITY' };
    }
    if (!Number.isFinite(effectiveMultiplier) || effectiveMultiplier <= 0) {
      return { error: `${prefix}અસરકારક મલ્ટિપ્લાયયર શૂન્યથી મોટો (>0) હોવો જોઈએ.`, code: 'INVALID_EFFECTIVE_MULTIPLIER' };
    }

    // Assign canonical resolved values back to item object
    it.effectiveMultiplier = effectiveMultiplier;
    it.effectiveQuantity = effectiveQuantity;
    it.crateSize = authoritativeCrateSize;
    it.rate = product.rate;
    it.amount = effectiveQuantity * product.rate;
  }

  return { valid: true };
}
```

---

## 4. Elimination of Quantity-Update Conflict Bypass & Explicit Payload Schemas

### A. The Conflict Bypass Vulnerability in SHIFT-008
In SHIFT-008, quantity updates were detected solely by checking `Object.prototype.hasOwnProperty.call(body, 'items')`. If a malicious or legacy client sent an update with top-level quantity fields (e.g. `{ quantity: 10 }`, `{ finalQuantity: 10 }`, `{ multiplier: 2 }`, `{ productId: 1 }`), `isUpdatingItems` evaluated to `false`, treating the request as a payment update and **bypassing the pending-conflict quantity lockout**!

### B. Explicit Payload Classification Engine
Every payload received by `PUT /api/orders/:id` is evaluated against strict schemas:

```
+---------------------------------------------------------------------------------------------------------+
|                                  EXPLICIT UPDATE PAYLOAD CLASSIFICATION                                 |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
|   SCHEMA 1: PAYMENT-ONLY UPDATE                                                                         |
|   - Permitted Fields Set:                                                                               |
|     ['paid_amount', 'paidAmount', 'payment_mode', 'paymentMode', 'reference_no', 'referenceNo',         |
|      'notes', 'status']                                                                                 |
|   - Condition: Every key in body belongs to Permitted Fields Set.                                       |
|   - Conflict Policy: PERMITTED even if customer has pending_review (allows debt recovery).              |
|                                                                                                         |
|   SCHEMA 2: DELIVERY / QUANTITY / ITEM UPDATE                                                           |
|   - Delivery Fields Set:                                                                                |
|     ['items', 'items_json', 'quantity', 'final_quantity', 'finalQuantity', 'base_quantity',             |
|      'baseQuantity', 'multiplier', 'order_multiplier', 'orderMultiplier', 'morningMultiplier',          |
|      'eveningMultiplier', 'product_id', 'productId', 'product_name', 'productName', 'rate',             |
|      'amount', 'grand_total', 'grandTotal', 'pouches', 'crates', 'session', 'shift']                     |
|   - Condition: Body contains at least ONE key from Delivery Fields Set.                                 |
|   - Conflict Policy: STRICTLY LOCKED if customer has pending_review (HTTP 400).                         |
|                                                                                                         |
|   SCHEMA 3: UNSUPPORTED / CORRUPT PAYLOAD                                                               |
|   - Condition: Body contains keys outside both sets or mixes incompatible operations.                   |
|   - Policy: REJECT IMMEDIATELY with HTTP 400 (UNSUPPORTED_UPDATE_PAYLOAD_SHAPE).                        |
|                                                                                                         |
+---------------------------------------------------------------------------------------------------------+
```

### C. Decoupled Order Update Pipeline (`validateOrderUpdate`)
```javascript
function classifyUpdatePayload(body) {
  const paymentKeys = new Set([
    'paid_amount', 'paidAmount', 'payment_mode', 'paymentMode',
    'reference_no', 'referenceNo', 'notes', 'status'
  ]);
  const deliveryKeys = new Set([
    'items', 'items_json', 'quantity', 'final_quantity', 'finalQuantity',
    'base_quantity', 'baseQuantity', 'multiplier', 'order_multiplier',
    'orderMultiplier', 'morningMultiplier', 'eveningMultiplier',
    'product_id', 'productId', 'product_name', 'productName',
    'rate', 'amount', 'grand_total', 'grandTotal', 'pouches', 'crates',
    'session', 'shift'
  ]);

  const suppliedKeys = Object.keys(body);
  if (suppliedKeys.length === 0) {
    return { type: 'EMPTY', error: 'અપડેટ કરવા માટે ડેટા નિર્દિષ્ટ કરેલ નથી.', code: 'EMPTY_PAYLOAD' };
  }

  const hasDeliveryKey = suppliedKeys.some(k => deliveryKeys.has(k));
  const hasPaymentKey = suppliedKeys.some(k => paymentKeys.has(k));
  const unknownKeys = suppliedKeys.filter(k => !paymentKeys.has(k) && !deliveryKeys.has(k));

  if (unknownKeys.length > 0) {
    return { 
      type: 'UNSUPPORTED', 
      error: `અસમર્થિત ફીલ્ડ્સ મળ્યા: [${unknownKeys.join(', ')}].`, 
      code: 'UNSUPPORTED_UPDATE_PAYLOAD_SHAPE' 
    };
  }

  if (hasDeliveryKey) {
    return { type: 'DELIVERY_UPDATE' };
  }
  return { type: 'PAYMENT_ONLY_UPDATE' };
}

function validateOrderUpdate({ db, orderId, body }) {
  // 1. Load Existing Order
  const existingOrder = db.prepare('SELECT * FROM tempo_orders WHERE id = ? AND is_deleted = 0').get(orderId);
  if (!existingOrder) {
    return { status: 404, error: 'ઓર્ડર મળ્યો નથી.', code: 'ORDER_NOT_FOUND' };
  }

  // 2. Customer Existence
  const member = db.prepare('SELECT * FROM members WHERE id = ? AND is_deleted = 0').get(existingOrder.member_id);
  if (!member) {
    return { status: 404, error: 'ગ્રાહક મળ્યા નથી અથવા રદ કરેલ છે.', code: 'CUSTOMER_NOT_FOUND' };
  }

  // 3. Classify Payload Shape
  const payloadClass = classifyUpdatePayload(body);
  if (payloadClass.error) {
    return { status: 400, error: payloadClass.error, code: payloadClass.code };
  }

  // 4. Classify Historical Session
  const origSessionRaw = (existingOrder.shift || '').trim().toLowerCase();
  let originalSession = null;
  if (origSessionRaw === 'morning' || origSessionRaw === 'સવાર' || origSessionRaw === 'સ') {
    originalSession = 'morning';
  } else if (origSessionRaw === 'evening' || origSessionRaw === 'સાંજ' || origSessionRaw === 'બ') {
    originalSession = 'evening';
  } else if (origSessionRaw === '' || origSessionRaw === 'unspecified' || origSessionRaw === 'unknown') {
    originalSession = 'unspecified';
  } else {
    return { status: 500, error: `ઓર્ડરનું ડેટાબેઝ સત્ર અમાન્ય છે ("${origSessionRaw}"). એડમિન સમીક્ષા જરૂરી છે.`, code: 'CORRUPT_DATABASE_SESSION' };
  }

  // 5. Historical Unspecified Order Protection
  if (originalSession === 'unspecified') {
    if (payloadClass.type !== 'PAYMENT_ONLY_UPDATE') {
      return { 
        status: 400, 
        error: 'ઐતિહાસિક અનિયુક્ત સત્રના ઓર્ડર્સમાં ફક્ત ચૂકવણી (payment) ની વિગતો જ બદલી શકાય છે. જથ્થો કે આઈટમ બદલી શકાતી નથી.', 
        code: 'UNSPECIFIED_ORDER_UNAUTHORIZED_FIELDS' 
      };
    }
    return { valid: true, existingOrder, member, session: 'unspecified', isPaymentOnly: true };
  }

  // 6. Session Immutability & Omission Handling
  const sessionRes = validateAndResolveSession(body, true, originalSession);
  if (sessionRes.error) return { status: 400, error: sessionRes.error, code: sessionRes.code };

  if (!sessionRes.preserved && sessionRes.session !== originalSession) {
    return { 
      status: 400, 
      error: `ઓર્ડરનું મૂળ સત્ર બદલી શકાતું નથી (${originalSession} -> ${sessionRes.session}). સત્ર બદલવા માટે ઓર્ડર રદ કરીને નવો ઓર્ડર બનાવો.`, 
      code: 'ORDER_SESSION_IMMUTABLE' 
    };
  }
  const effectiveSession = originalSession;

  // 7. Pending Conflict Enforcement for All Delivery / Quantity Updates
  if (member.shift_conflict_json) {
    try {
      const conflict = JSON.parse(member.shift_conflict_json);
      if (conflict && conflict.status === 'pending_review') {
        if (payloadClass.type === 'DELIVERY_UPDATE') {
          return { 
            status: 400, 
            error: 'ગ્રાહકની શિફ્ટમાં વિરોધાભાસ છે. વિરોધાભાસ નિવારણ ન થાય ત્યાં સુધી ડિલિવરી જથ્થો બદલી શકાતો નથી.', 
            code: 'CUSTOMER_SHIFT_CONFLICT_LOCKED' 
          };
        }
        // Payment-only updates are permitted during pending_review
      }
    } catch (e) {
      return { status: 400, error: 'ગ્રાહક શિફ્ટ ડેટા અમાન્ય છે.', code: 'INVALID_CONFLICT_METADATA' };
    }
  }

  // 8. Validate Quantity Edits Against ORIGINAL Session
  if (payloadClass.type === 'DELIVERY_UPDATE') {
    let itemsToValidate = body.items;
    if (!itemsToValidate) {
      itemsToValidate = [{
        productId: body.product_id || body.productId || existingOrder.product_id,
        quantity: body.final_quantity || body.finalQuantity || body.quantity,
        multiplier: body.order_multiplier || body.orderMultiplier || body.multiplier,
        morningMultiplier: body.morningMultiplier,
        eveningMultiplier: body.eveningMultiplier
      }];
    }
    const itemsRes = validateOrderItems(db, itemsToValidate, effectiveSession);
    if (itemsRes.error) return { status: itemsRes.status || 400, error: itemsRes.error, code: itemsRes.code };
    return { valid: true, existingOrder, member, session: effectiveSession, isPaymentOnly: false, validatedItems: itemsToValidate };
  }

  return { valid: true, existingOrder, member, session: effectiveSession, isPaymentOnly: true };
}
```

---

## 5. Hardened Multi-Table Financial Transaction Engine

### A. Comprehensive Financial Data Model
The financial state of orders, members, and transactions is governed by strictly defined invariants:

```
+---------------------------------------------------------------------------------------------------------+
|                                       FINANCIAL INVARIANTS                                              |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
|   1. tempo_orders TABLE:                                                                                |
|      - grand_total (REAL): Total gross order amount. Invariant: grand_total >= 0.                       |
|      - paid_amount (REAL): Cumulative paid towards this order. Invariant: 0 <= paid_amount <= grand_total|
|      - remaining_balance (REAL): Canonical unpaid order balance. (Note: client sometimes references    |
|        as current_balance). Invariant: remaining_balance = grand_total - paid_amount.                    |
|      - status (TEXT): 'completed' when remaining_balance == 0; 'pending' when remaining_balance > 0.    |
|                                                                                                         |
|   2. members TABLE:                                                                                     |
|      - previous_balance (REAL): Initial opening balance debt.                                           |
|      - total_jama (REAL): Lifetime cumulative payments/credits. Invariant: total_jama >= 0.             |
|      - total_baki (REAL): Lifetime cumulative billings/debits. Invariant: total_baki >= 0.               |
|      - current_balance (REAL): Net debt balance.                                                        |
|        Invariant: current_balance = previous_balance + total_baki - total_jama                          |
|                                                                                                         |
|   3. customer_ledger TABLE (Append-Only Audit Trail):                                                   |
|      - Columns: (center_id, member_id, member_code, transaction_date, type, amount,                    |
|                  reference_type, reference_no, description, balance_after, created_at)                  |
|      - type: 'jama' (reduces debt) | 'baki' (increases debt).                                           |
|      - transaction_date: India Business Date (YYYY-MM-DD, Asia/Kolkata). Never UTC DATE('now').         |
|      - balance_after: Value of members.current_balance immediately after this transaction.              |
|                                                                                                         |
|   4. payments TABLE:                                                                                    |
|      - Columns: (center_id, member_id, payment_date, amount, payment_mode, reference_no, notes, status)  |
|      - payment_mode: CHECK in ('cash', 'upi', 'bank_transfer', 'cheque', 'other').                     |
|      - status: 'completed' | 'pending' | 'cancelled'.                                                  |
|                                                                                                         |
+---------------------------------------------------------------------------------------------------------+
```

### B. India Standard Time Helper
```javascript
// Strict India Business Date Helper (Kolkata Timezone)
function getKolkataDate() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}
```

### C. Atomic Multi-Table Payment Transaction Execution
```javascript
function executePaymentUpdateTransaction(db, { orderId, newPaidAmount, paymentMode = 'cash', referenceNo, notes }) {
  // 1. Pre-Validation of Payment Amount Before Opening Transaction
  if (newPaidAmount === null || newPaidAmount === undefined) {
    return { status: 400, error: 'ચૂકવણી રકમ (paid_amount) નિર્દિષ્ટ કરવી ફરજિયાત છે.', code: 'MISSING_PAYMENT_AMOUNT' };
  }
  const parsedPaid = Number(newPaidAmount);
  if (!Number.isFinite(parsedPaid) || parsedPaid < 0) {
    return { status: 400, error: 'ચૂકવણી રકમ અમાન્ય અથવા ઋણ સંખ્યા છે.', code: 'INVALID_PAYMENT_AMOUNT' };
  }

  const validModes = new Set(['cash', 'upi', 'bank_transfer', 'cheque', 'other']);
  const cleanMode = validModes.has(paymentMode) ? paymentMode : 'cash';
  const businessDate = getKolkataDate();

  // 2. Open Atomic Write Transaction
  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    // 3. Re-read and Verify Order and Member INSIDE Transaction
    const order = db.prepare('SELECT id, member_id, member_code, grand_total, amount, paid_amount, remaining_balance, status FROM tempo_orders WHERE id = ? AND is_deleted = 0').get(orderId);
    if (!order) {
      throw { status: 404, error: 'ઓર્ડર મળ્યો નથી.', code: 'ORDER_NOT_FOUND' };
    }

    const member = db.prepare('SELECT id, member_code, current_balance, total_jama, total_baki FROM members WHERE id = ? AND is_deleted = 0').get(order.member_id);
    if (!member) {
      throw { status: 404, error: 'ગ્રાહક મળ્યા નથી અથવા રદ કરેલ છે.', code: 'MEMBER_NOT_FOUND' };
    }

    const grandTotal = Number(order.grand_total || order.amount || 0);
    const oldPaid = Number(order.paid_amount || 0);
    const targetPaid = parsedPaid;

    // 4. Enforce Overpayment Policy
    if (targetPaid > grandTotal) {
      throw { 
        status: 400, 
        error: `ચૂકવણી રકમ (₹${targetPaid}) ઓર્ડરના કુલ મૂલ્ય (₹${grandTotal}) થી વધુ હોઈ શકે નહીં.`, 
        code: 'OVERPAYMENT_NOT_PERMITTED' 
      };
    }

    const deltaPaid = targetPaid - oldPaid;

    // 5. Zero-Delta Metadata Update Handling
    if (Math.abs(deltaPaid) < 0.0001) {
      db.prepare(`
        UPDATE tempo_orders 
        SET updated_at = CURRENT_TIMESTAMP 
        WHERE id = ?
      `).run(orderId);

      db.exec('COMMIT;');
      return { success: true, zeroDelta: true, orderId, paid_amount: oldPaid, remaining_balance: order.remaining_balance };
    }

    // 6. Calculate New Order Financial Balances
    const newRemaining = Math.max(0, grandTotal - targetPaid);
    const newStatus = newRemaining === 0 ? 'completed' : 'pending';

    // 7. Update tempo_orders
    db.prepare(`
      UPDATE tempo_orders 
      SET paid_amount = ?, remaining_balance = ?, status = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `).run(targetPaid, newRemaining, newStatus, orderId);

    let newMemberBalance;
    const cleanRef = referenceNo || `PAY-${order.member_code || order.member_id}-${Date.now().toString().slice(-6)}`;
    const auditNote = notes || (deltaPaid > 0 ? 'ઓર્ડર ચુકવણી જમા' : 'ઓર્ડર ચુકવણી સુધારો (રીવર્સલ)');

    if (deltaPaid > 0) {
      // Positive Payment (Jama): Reduces customer balance debt, increases total_jama
      const payAmt = deltaPaid;
      newMemberBalance = Math.max(0, Number(member.current_balance || 0) - payAmt);

      db.prepare(`
        UPDATE members 
        SET current_balance = ?, total_jama = total_jama + ?, updated_at = CURRENT_TIMESTAMP 
        WHERE id = ?
      `).run(newMemberBalance, payAmt, member.id);

      // Record in payments table
      db.prepare(`
        INSERT INTO payments (
          center_id, member_id, payment_date, amount, payment_mode, 
          reference_no, notes, status, created_at, updated_at
        ) VALUES (
          1, ?, ?, ?, ?, 
          ?, ?, 'completed', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        )
      `).run(member.id, businessDate, payAmt, cleanMode, cleanRef, auditNote);

      // Record in customer_ledger
      db.prepare(`
        INSERT INTO customer_ledger (
          center_id, member_id, member_code, transaction_date, type, 
          amount, reference_type, reference_no, description, balance_after, created_at
        ) VALUES (
          1, ?, ?, ?, 'jama', 
          ?, 'payment', ?, ?, ?, CURRENT_TIMESTAMP
        )
      `).run(member.id, member.member_code, businessDate, payAmt, cleanRef, auditNote, newMemberBalance);

    } else {
      // Negative Adjustment / Reversal (Baki): Increases customer balance debt, increases total_baki
      const revAmt = Math.abs(deltaPaid);
      newMemberBalance = Number(member.current_balance || 0) + revAmt;

      db.prepare(`
        UPDATE members 
        SET current_balance = ?, total_baki = total_baki + ?, updated_at = CURRENT_TIMESTAMP 
        WHERE id = ?
      `).run(newMemberBalance, revAmt, member.id);

      // Record in customer_ledger
      db.prepare(`
        INSERT INTO customer_ledger (
          center_id, member_id, member_code, transaction_date, type, 
          amount, reference_type, reference_no, description, balance_after, created_at
        ) VALUES (
          1, ?, ?, ?, 'baki', 
          ?, 'invoice', ?, ?, ?, CURRENT_TIMESTAMP
        )
      `).run(member.id, member.member_code, businessDate, revAmt, cleanRef, auditNote, newMemberBalance);
    }

    db.exec('COMMIT;');
    return {
      success: true,
      orderId,
      paid_amount: targetPaid,
      remaining_balance: newRemaining,
      order_status: newStatus,
      member_balance: newMemberBalance,
      deltaPaid
    };
  } catch (err) {
    db.exec('ROLLBACK;');
    if (err.status) throw err;
    throw { status: 500, error: `ચૂકવણી ટ્રાન્ઝેક્શન નિષ્ફળ ગયું: ${err.message}`, code: 'PAYMENT_TRANSACTION_FAILED' };
  }
}
```

---

## 6. Strict Phase 1 Cloud Isolation & Two-Source Reconciliation Engine

### A. Formal Scope Boundary: Zero Runtime Firestore Access in Phase 1
- **Phase 1 reconciliation uses strictly TWO sources: SQLite ($V_{\text{sqlite}}$) and client localStorage ($V_{\text{localStorage}}$).**
- **Firestore ($V_{\text{firestore}}$) is 100% removed from Phase 1 reconciliation inputs, decision logic, and data flow.**
- **Application Code Restrictions:**
  - Zero calls to `createFirestoreDoc`, `syncAllData`, `setupFirestoreListeners`, or `firebase.firestore()`.
  - Zero document reads, writes, updates, deletes, or collection migrations during Phase 1.
- **Handling Pre-Existing Local Cache:**
  - If the client's `localStorage` contains documents previously synced from Firestore (e.g. `amrit_members_cache`), those entries are treated purely as static local cache in `localStorage`. The application NEVER contacts Firestore to refresh, push, or validate them.
- **Administrative Verification vs Application Cloud Access:**
  - Any review of Firebase audit logs is strictly an administrative, out-of-band operational verification performed by engineers via the Firebase Console, NOT an application runtime API call.

### B. Two-Source Tri-State Normalization Engine
Given values from SQLite ($V_{\text{sqlite}}$) and client localStorage ($V_{\text{localStorage}}$):

$$\mathcal{T}(v) = \begin{cases} 
\varnothing & \text{if } v \in \{\text{undefined}, \text{null}, \text{''}, \text{'none'}, \text{'unconfigured'}\} \quad (\text{Missing / Absent}) \\
\text{'સ'} & \text{if } v \in \{\text{'સ'}, \text{'morning'}, \text{'સવાર'}\} \quad (\text{Valid Morning}) \\
\text{'બ'} & \text{if } v \in \{\text{'બ'}, \text{'evening'}, \text{'સાંજ'}\} \quad (\text{Valid Evening}) \\
\text{'both'} & \text{if } v \in \{\text{'both'}, \text{'બંને'}\} \quad (\text{Valid Both}) \\
\text{INVALID} & \text{otherwise (e.g. 'afternoon', 'night', '123', 'unknown')} \quad (\text{Invalid Non-Empty})
\end{cases}$$

### C. Deterministic Evaluation Rules:
1. **Any $\text{INVALID}$ Value Present:**
   - Any non-empty string that does not map to a recognized shift is **strictly prohibited from being silently dropped or ignored**.
   - Triggers immediate `status: "pending_review"` with `error: "INVALID_EXPLICIT_VALUE"`. Orders locked.
2. **Set of Distinct Valid Shifts $\mathcal{S}$:**
   $$\mathcal{S} = \{ \mathcal{T}(v) \mid v \in \{ V_{\text{sqlite}}, V_{\text{localStorage}} \} \} \setminus \{ \varnothing, \text{INVALID} \}$$
   - **$|\mathcal{S}| = 0$:** Customer is `UNCONFIGURED` (`shift = ''`). Orders strictly locked.
   - **$|\mathcal{S}| = 1$:** Unanimous agreement. Permanent shift set to $s \in \mathcal{S}$. Normal orders allowed.
   - **$|\mathcal{S}| = 2$:** Conflicting valid values between SQLite and localStorage. Status set to `pending_review`. Zero auto-winner selection. Orders locked.

```
+-----+---------------+---------------+-----------------------+-----------------------------------------------+
| Case| SQLite        | localStorage  | Reconciled State      | Deterministic Action                          |
+-----+---------------+---------------+-----------------------+-----------------------------------------------+
| C1  | 'સ'           | 'બ'           | {'સ', 'બ'}            | CONFLICT: Lock orders. Mark pending_review.   |
| C2  | 'સ'           | 'both'        | {'સ', 'both'}         | CONFLICT: Lock orders. Mark pending_review.   |
| C3  | 'બ'           | 'both'        | {'બ', 'both'}         | CONFLICT: Lock orders. Mark pending_review.   |
| C4  | 'afternoon'   | (missing)     | INVALID_EXPLICIT_VALUE| CONFLICT: Lock orders. Mark pending_review.   |
| C5  | 'સ'           | 'invalid_123' | INVALID_EXPLICIT_VALUE| CONFLICT: Lock orders. Mark pending_review.   |
| C6  | 'સ'           | 'સ'           | {'સ'}                 | NO CONFLICT: Permanent shift = 'સ'            |
| C7  | 'બ'           | 'બ'           | {'બ'}                 | NO CONFLICT: Permanent shift = 'બ'            |
| C8  | 'both'        | 'both'        | {'both'}              | NO CONFLICT: Permanent shift = 'both'         |
| C9  | 'સ'           | (missing)     | {'સ'}                 | NO CONFLICT: Adopt 'સ' from SQLite master     |
| C10 | (missing)     | 'બ'           | {'બ'}                 | NO CONFLICT: Adopt 'બ' from localStorage      |
| C11 | (missing)     | (missing)     | {} (empty)            | UNCONFIGURED: Lock orders. Prompt on Home Card|
+-----+---------------+---------------+-----------------------+-----------------------------------------------+
```

### D. Hardening `/sync/account-data`
- Route `POST /sync/account-data` receives local client cache updates.
- **Master Legal Identity Protected:** Master customer columns (`full_name`, `village`, `mobile`, `member_code`) are strictly protected from client overrides.
- **Allowed Sync Fields:** Only `shift`, `shift_conflict_json`, and `show_in_home` are updated in SQLite.
- **Zero Cloud Calls:** Zero invocation of Firestore push routines.

---

## 7. Forensic Customer Identity Evidence & Provenance

```
+--------------------------------------------------------------------------------------------------------------------+
|                                    PER-RECORD IDENTITY EVIDENCE MATRIX (IDs 1 TO 15)                               |
+----+------------+-------------------+----------------+-------------+----------------+----------------+-------------+
| ID | Code (DB)  | SQLite Full Name  | SQLite Village | Code (Demo) | Demo Trade Name| Demo Village   | FK Evidence |
+----+------------+-------------------+----------------+-------------+----------------+----------------+-------------+
| 1  | SWAT-0001  | Rajeshbhai Patel  | Navagam        | CUST-0001   | ચામુંડા        | Navagam        | Order #101/1|
| 2  | SWAT-0002  | Devraj Gadhvi     | Gadhada        | CUST-0002   | One stop mart  | Gadhada        | Order #1002 |
| 3  | SWAT-0003  | Kiranben Ahir     | Mota Vadala    | CUST-0003   | અક્ષર          | Pipardi        | Order #1003 |
| 4  | SWAT-0004  | Vikram Rathod     | Navagam        | CUST-0004   | દ્વારકાધીશ     | Navagam        | Order #1004 |
| 5  | SWAT-0005  | Manish Vala       | Pipardi        | CUST-0005   | હરસિદ્ધિ       | Mota Vadala    | Master ID 5 |
| 6  | SWAT-0006  | Haresh Rabari     | Samana         | CUST-0006   | પટેલ પાન       | Navagam        | Master ID 6 |
| 7  | SWAT-0007  | Bharat Chavda     | Gadhada        | CUST-0007   | તુલસી          | Samana         | Master ID 7 |
| 8  | SWAT-0008  | Shantaben Solanki | Navagam        | CUST-0008   | મોમાઈ          | Pipardi        | Master ID 8 |
| 9  | SWAT-0009  | Pravin Makwana    | Samana         | CUST-0009   | મારુતિ         | Gadhada        | Master ID 9 |
| 10 | SWAT-0010  | Dilip Dodiya      | Pipardi        | CUST-0010   | ખોડિયાર પાન    | Navagam        | Master ID 10|
| 11 | SWAT-0011  | Jayesh Parmar     | Navagam        | CUST-0011   | આશાપુરા        | Samana         | Master ID 11|
| 12 | SWAT-0012  | Anil Odedra       | Mota Vadala    | CUST-0012   | રાજન મિલ્ક     | Navagam        | Master ID 12|
| 13 | SWAT-0013  | Sanjay Jadeja     | Samana         | CUST-0013   | જયદીપ          | Mota Vadala    | Master ID 13|
| 14 | SWAT-0014  | Mahesh Boricha    | Gadhada        | CUST-0014   | માધવ           | Pipardi        | Master ID 14|
| 15 | SWAT-0015  | Kanti Vaghela     | Pipardi        | CUST-0015   | આલ્ફા માર્ટ    | Gadhada        | Master ID 15|
+----+------------+-------------------+----------------+-------------+----------------+----------------+-------------+
```

### Forensic Evidence Breakdown:

#### 1. Confirmed Foreign-Key Relationships
- `tempo_orders.member_id` values `[1, 2, 3, 4]` strictly reference `members.id` `[1, 2, 3, 4]`.
  - Order 1 (`ORD-1001`): `member_id = 1`, `member_name = 'Rajeshbhai Patel'`, `village = 'Navagam'`, `mobile = '9825101001'`. Matches SQLite member 1 exactly.
  - Order 2 (`ORD-1002`): `member_id = 2`, `member_name = 'Devraj Gadhvi'`, `village = 'Gadhada'`, `mobile = '9825101002'`. Matches SQLite member 2 exactly.
  - Order 3 (`ORD-1003`): `member_id = 3`, `member_name = 'Kiranben Ahir'`, `village = 'Mota Vadala'`, `mobile = '9825101003'`. Matches SQLite member 3 exactly.
  - Order 4 (`ORD-1004`): `member_id = 4`, `member_name = 'Vikram Rathod'`, `village = 'Navagam'`, `mobile = '9825101004'`. Matches SQLite member 4 exactly.
- `customer_ledger.member_id` values `[1, 2, 3]` strictly reference `members.id` `[1, 2, 3]`.
- All 15 rows in SQLite `members` have physical primary keys 1 to 15 with unique member codes `SWAT-0001` through `SWAT-0015`.

#### 2. Name Similarities & Discrepancies
- **Prototype `membersCache` in `app.js` (lines 688–696):** Hardcoded array explicitly matches SQLite master records 1 through 9 with identical names (`Rajeshbhai Patel`, `Devraj Gadhvi`, `Kiranben Ahir`, `Vikram Rathod`, `Manish Vala`, `Haresh Rabari`, `Bharat Chavda`, `Shantaben Solanki`, `Pravin Makwana`) and `SWAT-0001`..`SWAT-0009` codes.
- **Client `getDefaultSampleMembers()` (lines 737–768):** Contains 29 synthetic commercial shop trade names in Gujarati script (e.g. CUST-0001 "ચામુંડા", CUST-0002 "One stop mart", CUST-0005 "હરસિદ્ધિ").

#### 3. Village Similarities
- Both SQLite master records and client demo records share the exact same cluster of Saurashtra regional villages: Navagam, Gadhada, Mota Vadala, Pipardi, and Samana.

#### 4. Unverified Assumptions & Invariants
- **Unverified Assumption:** Assuming that demo profile CUST-0005 ("હરસિદ્ધિ") corresponds to SQLite member 5 ("Manish Vala") is an unverified assumption. In SQLite, member 5 is legally and authoritatively `Manish Vala`.
- **Unresolved Client-Side Demo Profiles (IDs 16–29):** Profiles 16 through 29 exist purely in client JavaScript (`app.js`). There are ZERO rows in SQLite `members` for IDs 16–29 (`SELECT COUNT(*) FROM members` is exactly 15).
- **Classification:** IDs 16 to 29 are formally classified as **Unresolved Client-Side Demo Profiles**.
- **Preservation Invariant:** SQLite is the sole authoritative master. **Zero customer records will be merged, renamed, reassigned, or deleted.** All 15 SQLite master records remain 100% intact.

---

## 8. Closed Migration Lock & Atomic Restoration Engine

### A. Closed Migration Write Lock Engine
Unconditional inspection of `PRAGMA table_info` outside a write transaction leaves a race condition window where another process could alter the schema. To close this gap, the migration engine **acquires the write lock FIRST (`BEGIN IMMEDIATE;`) before inspecting table columns**:

```javascript
// Step 2: Closed Migration Engine with Pre-Inspection Write Lock
function migrateMembersTable(db, baselineMemberCount) {
  // 1. Acquire Write Lock BEFORE inspecting schema
  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    // 2. Inspect table schema INSIDE the active write transaction
    const tableInfo = db.prepare('PRAGMA table_info(members)').all();
    const existingCols = new Set(tableInfo.map(col => col.name));

    const columnsToAdd = [
      { name: 'shift', ddl: "ALTER TABLE members ADD COLUMN shift TEXT DEFAULT '';" },
      { name: 'shift_conflict_json', ddl: "ALTER TABLE members ADD COLUMN shift_conflict_json TEXT DEFAULT NULL;" },
      { name: 'show_in_home', ddl: "ALTER TABLE members ADD COLUMN show_in_home INTEGER DEFAULT 1;" }
    ];

    let addedCount = 0;
    for (const col of columnsToAdd) {
      if (!existingCols.has(col.name)) {
        db.exec(col.ddl);
        console.log(`[MIGRATION] Added column "${col.name}" to members table.`);
        addedCount++;
      } else {
        console.log(`[MIGRATION] Column "${col.name}" already exists on members table. Skipping.`);
      }
    }

    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw new Error(`Migration transaction failed and was rolled back: ${err.message}`);
  }

  // 3. Post-Migration Verification
  const postInfo = db.prepare('PRAGMA table_info(members)').all();
  const postCols = new Set(postInfo.map(col => col.name));
  for (const colName of ['shift', 'shift_conflict_json', 'show_in_home']) {
    if (!postCols.has(colName)) {
      throw new Error(`POST-MIGRATION VERIFICATION FAILED: Column "${colName}" is missing.`);
    }
  }

  const postMemberCount = db.prepare('SELECT COUNT(*) as c FROM members').get().c;
  if (postMemberCount !== baselineMemberCount) {
    throw new Error(`POST-MIGRATION RECORD COUNT MISMATCH: Expected ${baselineMemberCount}, found ${postMemberCount}`);
  }
}
```

### B. Atomic Restoration Procedure for Verified Backup
If any post-migration verification or critical test fails, the system executes an atomic restoration:

```
+---------------------------------------------------------------------------------------------------------+
|                                    ATOMIC BACKUP RESTORATION PROCEDURE                                  |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
|   CRITICAL RULE: DO NOT RESTORE OVER AN ACTIVE DATABASE PROCESS!                                        |
|                                                                                                         |
|   Step 1: Terminate all running application processes (Node.js backend, background scripts) to ensure   |
|           zero active file handles on data/swat_milk_report.sqlite.                                     |
|                                                                                                         |
|   Step 2: Remove Stale WAL and SHM Companion Files:                                                     |
|           - If data/swat_milk_report.sqlite-wal exists: delete or quarantine.                            |
|           - If data/swat_milk_report.sqlite-shm exists: delete or quarantine.                            |
|           - Reason: In WAL mode, if a database file is replaced while stale WAL/SHM files remain on    |
|             disk, SQLite on next connection will attempt WAL recovery and replay stale frames against   |
|             the restored snapshot, causing severe data corruption!                                      |
|                                                                                                         |
|   Step 3: Atomic Snapshot Replacement:                                                                  |
|           - Move current database file to data/quarantine/swat_milk_report_corrupt_<timestamp>.sqlite.  |
|           - Copy verified backup snapshot (swat_milk_report_pre_shift_<timestamp>.sqlite) directly      |
|             to data/swat_milk_report.sqlite.                                                            |
|                                                                                                         |
|   Step 4: Single-Connection Pre-Flight Verification:                                                    |
|           - Open data/swat_milk_report.sqlite in standalone check script.                               |
|           - Run PRAGMA integrity_check; -> Assert 'ok'.                                                 |
|           - Query table counts across all 6 tables -> Assert exact match with baseline.                 |
|           - Close connection.                                                                           |
|                                                                                                         |
|   Step 5: Safe Application Server Restart:                                                              |
|           - Start Node.js server. Normal operations resume.                                             |
|                                                                                                         |
+---------------------------------------------------------------------------------------------------------+
```

---

## 9. Step-by-Step Implementation Sequence

```
+----------------------------------------------------------------------------------------------------+
|                               PHASE 1 IMPLEMENTATION SEQUENCE                                      |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  [Step 1] Quiesced Database Backup & Baseline Verification (COMPLETED & VERIFIED)                  |
|           - Enter application maintenance mode; drain in-flight writes; checkpoint WAL.             |
|           - Capture dynamic baseline across all 6 tables (members=15, tempo_orders=4, products=9). |
|           - VACUUM INTO timestamped backup snapshot in autocommit mode.                             |
|           - Verify integrity_check == 'ok' and 100% count & entity fingerprint parity.              |
|                                                                                                    |
|  [Step 2] Idempotent SQLite Migration & DDL Codification                                           |
|           - Acquire BEGIN IMMEDIATE write lock before inspecting PRAGMA table_info(members).        |
|           - Add missing columns ('shift', 'shift_conflict_json', 'show_in_home').                  |
|           - Codify columns into backend/db/schema.sql.                                             |
|           - Assert dynamic member count preserved (15) and integrity == 'ok'.                       |
|                                                                                                    |
|  [Step 3] Backend Controller & Route Hardening                                                     |
|           - backend/controllers/orderController.js:                                                |
|             * Install validateAndResolveSession(body, isUpdate, existingSession).                   |
|             * Install validateOrderItems(db, items, resolvedSession) with authoritative crate size. |
|             * Implement validateOrderCreation (shift compatibility, conflict lockout).             |
|             * Implement validateOrderUpdate (classifyUpdatePayload, session immutability,          |
|               historical unspecified payment-only allowlist, delivery conflict lockout).           |
|             * Implement atomic executePaymentUpdateTransaction (Kolkata date, balance invariants).  |
|           - backend/controllers/memberController.js:                                               |
|             * Add update support for 'shift', 'shift_conflict_json', and 'show_in_home'.            |
|             * Compute advisory suggested shift based on historical order frequency.                |
|           - backend/routes/api.js:                                                                 |
|             * Harden POST /sync/account-data: protect master customer names/villages and sync      |
|               shift metadata locally without Firestore cloud calls.                                |
|                                                                                                    |
|  [Step 4] Eliminate Midnight Customer Shift Wipe in Frontend                                       |
|           - frontend/public/app.js:                                                                |
|             * Remove m.shift = '' in lines 834–850 and 908–916.                                    |
|             * Remove member.shift mutation in setOrderDeliveryShift (lines 2380–2390).             |
|             * Retain calendar date roll and order archival.                                        |
|                                                                                                    |
|  [Step 5] Order Page Restrictions & Session Selector UI                                            |
|           - frontend/public/app.js:                                                                |
|             * Install read-only registered shift banner on Order Page.                             |
|             * For 'both' customers: install Morning/Evening order session toggle.                   |
|             * Lock inputs and disable save button if unconfigured or shift-mismatched.             |
|             * Intercept unconfigured Home Card click: show guidance toast and open Customer Modal. |
|             * Customer Edit Modal: show advisory suggested shift with "Accept" button and           |
|               pending conflict alert banner.                                                       |
|                                                                                                    |
|  [Step 6] Android Asset Synchronization                                                            |
|           - Copy verified frontend/public/app.js to android-app/app/src/main/assets/app.js.        |
|           - Synchronize styles.css and index.html if modified.                                     |
|                                                                                                    |
|  [Step 7] Automated Test Suite Execution (All 36 Tests)                                            |
|           - Run tests T1 through T36 sequentially against live local stack.                         |
|           - Assert 100% pass rate. Generate Before/After Verification Audit Report.                |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

---

## 10. Comprehensive Verification Test Suite (Executed vs Proposed)

### A. Executed Baseline Tests (Already Performed & Verified)
- **Backup Snapshot Creation:** Executed via `scratch/exec_step1_quiesced.js`.
  - Created: `e:/Amrit/Amrit/data/backups/swat_milk_report_pre_shift_2026-11-08T10-40-20-063Z.sqlite`.
  - Checkpoint: `PRAGMA wal_checkpoint(TRUNCATE)` executed cleanly.
  - Snapshot: `VACUUM INTO` completed in autocommit mode.
- **Backup Verification Check:**
  - `PRAGMA integrity_check;` returned `'ok'`.
  - Row Count Parity: `members=15`, `tempo_orders=4`, `products=9`, `milk_collections=314`, `customer_ledger=20`, `users=3` (100% match).
  - Entity Fingerprint Parity: Member IDs `[1..15]`, tempo_orders IDs `[1, 2, 3, 4]`, product names and crate sizes, and usernames matched 100%.

---

### B. Proposed Implementation Tests (T1 to T36)

> [!NOTE]
> **Proposed Test Suite Disclaimer:** The following 36 test cases are proposed for post-approval verification only. In strict accordance with Plan-Only Mode, **zero mutating implementation tests have been executed** against the database or client state during this phase.

```
+--------------------------------------------------------------------------------------------------------------------+
|                                              VERIFICATION TEST SUITE                                               |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| #  | Test Scenario               | Execution Action                   | Expected Pass Result                       |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T1 | Unconfigured Customer       | Customer with shift = '' clicked   | Guidance toast displays; Customer Edit     |
|    | Home Interception           | on Home Page card.                 | Modal opens; Order Page strictly blocked.  |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T2 | Morning Customer ('સ')      | Order Page opened for 'સ' customer.| Morning active; Evening locked; session    |
|    | Valid Order                 | Enters morning qty & saves order.  | saved as 'morning'. Green 'સ' lights up.   |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T3 | Morning Customer Invalid    | Direct POST /api/orders with       | Server returns HTTP 400 Bad Request        |
|    | Evening Submission          | session: 'evening' for 'સ' customer| (SHIFT_SESSION_MISMATCH); 0 rows inserted. |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T4 | Conflicting Session & Shift | POST /api/orders with session:     | Server returns HTTP 400 Bad Request        |
|    | in Request Payload          | 'morning' and shift: 'Evening'.    | (CONFLICTING_SESSION_FIELDS).              |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T5 | Explicit Null / Empty       | POST /api/orders with session: null| Server returns HTTP 400 Bad Request        |
|    | Session Rejection           | or session: "".                    | (INVALID_SESSION_VALUE); zero fallback.    |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T6 | Explicit Null Multiplier    | POST /api/orders with item         | Server returns HTTP 400 Bad Request        |
|    | or Quantity Rejection       | multiplier: null or quantity: null.| (INVALID_FIELD_NULL); no default applied.  |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T7 | Malformed Multiplier        | POST /api/orders with multiplier:  | Server returns HTTP 400 Bad Request        |
|    | String / Boolean / NaN      | "abc", true, NaN, or -5.           | (MALFORMED_NUMERIC_STRING / TYPE / NEG).   |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T8 | Cross-Session Multiplier    | POST /api/orders (morning session) | Stage 1 passes; Stage 2 rejects with       |
|    | Violation Rejection         | with eveningMultiplier: 2.         | HTTP 400 (ITEM_SESSION_MISMATCH).          |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T9 | Zero Multiplier / Quantity  | POST /api/orders with multiplier: 0| Server returns HTTP 400 Bad Request        |
|    | Rejection                   | or quantity: 0.                    | (ZERO_QUANTITY_NOT_ALLOWED).               |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T10| Client Invalid Crate Size   | POST /api/orders with crateSize: 0,| Server returns HTTP 400 Bad Request        |
|    | Rejection                   | -1, null, "xyz", or fractional 2.5.| (INVALID_CRATE_SIZE).                      |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T11| DB Invalid Crate Size       | DB has pouches_per_crate = NULL,   | Server rejects order calculation with      |
|    | Detection                   | 0, -24, or 24.5 for active product.| HTTP 500 (INVALID_PRODUCT_CRATE_CONFIG).   |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T12| Non-Object Item Payload     | POST /api/orders with items:       | Server returns HTTP 400 Bad Request        |
|    | Rejection                   | [null, "string", [1,2,3]].         | (INVALID_ITEM_OBJECT).                     |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T13| Both Customer ('both')      | 'both' customer selects 'morning'  | Order created with session 'morning';      |
|    | Morning Session Order       | session and saves order.           | member.shift remains 'both'. Green 'સ' lit.|
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T14| Both Customer ('both')      | 'both' customer selects 'evening'  | Order created with session 'evening';      |
|    | Evening Session Order       | session and saves order.           | member.shift remains 'both'. Blue 'બ' lit. |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T15| PUT Omitted Session         | PUT /api/orders/:id with no session| Server preserves existingOrder.shift;      |
|    | Preservation                | or shift field in request body.    | order updates without changing session.    |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T16| PUT Same Session Permitted  | PUT /api/orders/:id with session   | Server validates session matches existing; |
|    |                             | identical to existingOrder.shift.  | quantity update proceeds normally.         |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T17| PUT Changed Session Blocked | PUT /api/orders/:id attempting to  | Server returns HTTP 400 Bad Request        |
|    |                             | change session morning -> evening. | (ORDER_SESSION_IMMUTABLE). Session frozen. |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T18| Past Order Edit after Shift | Customer shifts 'સ' -> 'બ'. Admin  | Server validates quantity against original |
|    | Change Permitted            | edits past 'સ' order quantities.   | 'morning' session; update succeeds.        |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T19| Unspecified Historical      | PUT /api/orders/:id on unspecified | Server updates paid_amount & ledger;       |
|    | Payment-Only Update         | order with paid_amount: 500.       | session remains strictly unspecified.      |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T20| Unspecified Order           | PUT /api/orders/:id on unspecified | Server returns HTTP 400 Bad Request        |
|    | Unauthorized Field Blocked  | order with items or quantities.    | (UNSPECIFIED_ORDER_UNAUTHORIZED_FIELDS).   |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T21| Pending Conflict Order      | Customer has pending_review.       | POST /api/orders rejects (HTTP 400).       |
|    | Creation Lockout            | Attempt new order creation.        | (CUSTOMER_SHIFT_CONFLICT_LOCKED).          |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T22| Pending Conflict Standard   | Customer has pending_review.       | PUT /api/orders/:id rejects (HTTP 400).    |
|    | Items Update Lockout        | Payload: { items: [...] }.         | (CUSTOMER_SHIFT_CONFLICT_LOCKED).          |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T23| Pending Conflict Alternate  | Customer has pending_review.       | classifyUpdatePayload marks DELIVERY_UPDATE|
|    | Quantity Shape Lockout      | Payload: { quantity: 10 }.         | Rejects HTTP 400 (CONFLICT_LOCKED).        |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T24| Pending Conflict Multiplier | Customer has pending_review.       | classifyUpdatePayload marks DELIVERY_UPDATE|
|    | Shape Lockout               | Payload: { orderMultiplier: 2 }.   | Rejects HTTP 400 (CONFLICT_LOCKED).        |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T25| Pending Conflict Payment-   | Customer has pending_review.       | Payment transaction succeeds; ledger &     |
|    | Only Allowed                | Attempt payment-only update.       | balance update; conflict remains pending.  |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T26| Missing Order in Payment    | Call executePaymentUpdate with     | Rolls back; returns HTTP 404 Not Found     |
|    | Transaction                 | non-existent orderId = 99999.      | (ORDER_NOT_FOUND). Zero ledger rows.       |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T27| Missing Member in Payment   | Order exists but member_id = 9999  | Rolls back; returns HTTP 404 Not Found     |
|    | Transaction                 | (foreign key missing).             | (MEMBER_NOT_FOUND). Zero balance updates.  |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T28| Overpayment Rejection       | Order total = 500, paid = 0.       | Rolls back; returns HTTP 400 Bad Request   |
|    |                             | Attempt payment of 600.            | (OVERPAYMENT_NOT_PERMITTED). Zero writes.  |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T29| Negative Payment Amount     | Payment payload with amount: -100  | Pre-validation rejects before DB write     |
|    | Rejection                   | or paid_amount: -100.              | (INVALID_PAYMENT_AMOUNT). Zero writes.     |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T30| Zero-Delta Payment Metadata | Payment payload updates only       | Order updated_at touched; zero balance     |
|    | Update                      | reference_no with identical paid.  | modifications; zero ledger inserts.        |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T31| Concurrent Writer Blocked   | Attempt POST /api/orders while     | Express returns HTTP 503 Service           |
|    | During Backup               | MaintenanceManager is in QUIESCING.| Unavailable (MAINTENANCE_IN_PROGRESS).     |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T32| Migration Under Lock        | Rerun migrateMembersTable; verify  | Acquires BEGIN IMMEDIATE; pre-inspection   |
|    | Idempotency                 | table_info checked inside lock.    | finds all 3 cols; commits 0 modifications. |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T33| Crash Recovery on Startup   | Create stale .maintenance.lock with| Startup recoverFromCrash detects dead PID; |
|    |                             | dead PID; restart server.          | prunes lockfile; boots cleanly.            |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T34| Zero Firestore Cloud Calls  | Execute complete local order and   | 0 network calls to Google APIs; 0 document |
|    | in Phase 1                  | payment lifecycle. Monitor traffic.| writes/reads in Firebase project.          |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T35| Midnight Reset Preservation | Advance clock to 12:00:00 AM IST;  | Date rolls; active orders = 0; badges turn |
|    |                             | trigger checkMidnightReset().      | white; all member shifts remain preserved. |
+----+-----------------------------+------------------------------------+--------------------------------------------+
| T36| Cold Reboot Full Integrity  | Kill Node.js; restart server;      | All members reload from SQLite; row count  |
|    |                             | reload browser / Android WebView.  | matches baseline (15); shifts intact.      |
+----+-----------------------------+------------------------------------+--------------------------------------------+
```

---

## 11. Remaining Technical Risks & Architectural Mitigations

1. **Risk:** Delivery agents attempting to modify a past order after a customer shifts registration from Morning to Evening.  
   **Mitigation:** `PUT /api/orders/:id` validates quantities exclusively against the order's immutable creation session (`existingOrder.shift`), never against the customer's current registration, preventing historical edit deadlocks.
2. **Risk:** Unspecified legacy orders being accidentally assigned to Morning or Evening during payment sync.  
   **Mitigation:** Strict allowlist restricts updates on unspecified orders to payment fields only (`['paid_amount', 'payment_mode', 'reference_no', 'notes', 'status']`), strictly forbidding session or item modifications.
3. **Risk:** Alternate payload shapes (e.g. `{ quantity: 5 }` without an `items` array) bypassing pending-conflict lockouts.  
   **Mitigation:** `classifyUpdatePayload` explicitly categorizes every supported update field into `PAYMENT_ONLY_UPDATE`, `DELIVERY_UPDATE`, or `UNSUPPORTED`, guaranteeing that any delivery-affecting payload is caught and locked.
4. **Risk:** Corrupt or missing product crate configuration in database producing division by zero or NaN quantities.  
   **Mitigation:** Server enforces positive, non-null, finite integer crate configuration on `products.pouches_per_crate` before calculations, rejecting corrupt database entries with `INVALID_PRODUCT_CRATE_CONFIGURATION`.
5. **Risk:** Process crash leaving the database in maintenance mode or with stale locks.  
   **Mitigation:** `MaintenanceManager.recoverFromCrash` checks PID liveness and stale timestamps on startup, safely cleaning up locks and verifying WAL integrity.
6. **Risk:** Stale WAL/SHM companion files corrupting restored database snapshots.  
   **Mitigation:** The atomic restoration procedure mandates deleting stale `-wal` and `-shm` companion files while the server process is stopped, before copying the restored `.sqlite` snapshot.

---

## 12. Strict Plan-Only State Certification

The Amrit Milk App remains in **STRICT PLAN-ONLY MODE**.
- **Application Code:** **Zero** application code files modified.
- **Database:** `data/swat_milk_report.sqlite` remains in its pristine git `HEAD` state:
  - Row count: `members = 15`, `tempo_orders = 4`, `products = 9`, `milk_collections = 314`, `customer_ledger = 20`, `users = 3`.
  - Column count: Exactly the original 26 columns (`shift` column has **not** been added).
  - Integrity: Checked and verified clean (`PRAGMA integrity_check;` returned `'ok'`).
- **Android Assets:** **Zero** files modified in `android-app/`.
- **Cloud State:** **Zero** Firebase / Firestore documents or collections touched.

---

## 13. Inspected Source Files & Schemas Audit Log

In preparation of this blueprint revision, the following source files and database schemas were directly inspected in read-only mode:

### Inspected Source Files:
1. `backend/db/db.js` — DatabaseSync connection initialization, WAL pragma, foreign keys pragma, query/get/run/exec/transaction wrapper methods.
2. `backend/db/schema.sql` — Production schema definitions for milk_centers, users, roles_permissions, members, milk_rates, milk_collections, payments, settlements, notifications, audit_logs, settings, backups, activation_codes.
3. `backend/controllers/orderController.js` — Existing order archival, listing, creation, balance adjustment (`adjustPayment`), deletion, and Firestore sync routines.
4. `backend/controllers/memberController.js` — Member listing, detail view, creation (SWAT-XXXX generation), update, and deletion logic.
5. `backend/controllers/paymentController.js` — Payment listing, creation, and cancellation logic.
6. `backend/controllers/productController.js` — Product catalog management, bill listing, customer ledger retrieval, and manual transaction recording (`addTransaction`).
7. `backend/controllers/backupController.js` — Existing center-scoped JSON backup snapshot creation and listing.
8. `backend/routes/api.js` — Route declarations for orders, payments, sync, ledger, products, and authentication.
9. `frontend/public/app.js` — Frontend state initialization, `this.membersCache` prototype (lines 688–696), `getDefaultSampleMembers()` (lines 737–768), midnight reset routines, and order creation logic.

### Inspected Database Schemas (`data/swat_milk_report.sqlite`):
1. `members` — Confirmed 26 columns (`id`, `center_id`, `member_code`, `full_name`, `father_name`, `mobile`, `alt_mobile`, `address`, `village`, `district`, `bank_name`, `bank_account_no`, `ifsc_code`, `joining_date`, `status`, `photo_url`, `avatar_color`, `default_milk_type`, `previous_balance`, `total_jama`, `total_baki`, `current_balance`, `notes`, `is_deleted`, `created_at`, `updated_at`). Exactly 15 rows present.
2. `tempo_orders` — Confirmed 22 columns (`id`, `center_id`, `order_no`, `member_id`, `member_code`, `member_name`, `mobile`, `village`, `shift`, `order_date`, `product_id`, `product_name`, `quantity`, `pouches`, `crates`, `rate`, `amount`, `status`, `completed_at`, `is_deleted`, `created_at`, `updated_at`). Exactly 4 rows present.
3. `products` — Confirmed 11 columns (`id`, `center_id`, `name_gu`, `name_en`, `rate`, `default_fat`, `default_snf`, `pack_type`, `pouches_per_crate`, `is_active`, `created_at`, `updated_at`). Exactly 9 rows present.
4. `customer_ledger` — Confirmed 13 columns (`id`, `center_id`, `member_id`, `member_code`, `transaction_date`, `type`, `amount`, `reference_type`, `reference_no`, `description`, `balance_after`, `created_by`, `created_at`). Exactly 20 rows present.
5. `payments` — Confirmed 13 columns (`id`, `center_id`, `member_id`, `payment_date`, `amount`, `payment_mode`, `reference_no`, `settlement_id`, `notes`, `status`, `created_by`, `is_deleted`, `created_at`, `updated_at`).
6. `users` — Confirmed 3 rows (`admin`, `operator`, `farmer`).

### Unverified Items:
- Demo customer profiles 16 to 29 in `app.js` have **no database counterpart** in SQLite and their real-world commercial identity could not be verified against physical business records.
- Historical Firebase Firestore collections (`amrit_orders`, `amrit_order_status`) were **not accessed or read** during this phase to maintain 100% cloud isolation.
