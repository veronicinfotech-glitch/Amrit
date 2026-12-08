/**
 * Amrit Milk — Offline Draft & Safe Recovery Architecture (Hardened & Reconciled)
 * 
 * - Durable persistence using standard IndexedDB (amrit_offline_db v2, draft_transactions).
 * - Automatic backwards-compatible migration from legacy AmritMilkOfflineDB (offline_drafts).
 * - Multi-stage sync lifecycle: PENDING_SYNC -> SYNCING -> [CONFIRMED_AND_PURGED | REJECTED_SYNC].
 * - Interrupted SYNCING recovery: Any draft stranded in SYNCING state by an app termination
 *   is automatically reclaimed and recovered for sync replay.
 * - Idempotent submission: Validates COMPLETE transaction existence (parent doc, child ledgers,
 *   customer checkpoints) on the server before purging, avoiding double-posting or premature discard.
 * - Multi-tenant isolation: Scoped strictly by distributor_id.
 */

// If running in Node environment (e.g., test suites), load polyfill
if (typeof window === 'undefined' && typeof indexedDB === 'undefined') {
  try {
    require('fake-indexeddb/auto');
  } catch (e) {
    // polyfill loaded externally or running in headless test
  }
}

const DB_NAME = 'amrit_offline_db';
const DB_VERSION = 2;
const STORE_NAME = 'draft_transactions';

const LEGACY_DB_NAME = 'AmritMilkOfflineDB';
const LEGACY_STORE_NAME = 'offline_drafts';

class OfflineDraftStore {
  constructor(distributorId, authUid = null) {
    if (!distributorId) {
      throw new Error('OfflineDraftStore requires an authenticated distributorId');
    }
    this.distributorId = distributorId;
    this.authUid = authUid;
    this.dbPromise = this._initDb();
  }

  async _initDb() {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const upgradeDb = event.target.result;
        if (!upgradeDb.objectStoreNames.contains(STORE_NAME)) {
          const store = upgradeDb.createObjectStore(STORE_NAME, { keyPath: 'draft_id' });
          store.createIndex('distributor_id', 'distributor_id', { unique: false });
          store.createIndex('status', 'status', { unique: false });
          store.createIndex('deterministic_doc_id', 'deterministic_doc_id', { unique: false });
          store.createIndex('created_at', 'created_at', { unique: false });
        }
      };

      request.onsuccess = (event) => resolve(event.target.result);
      request.onerror = (event) => reject(event.target.error);
    });

    // Run loss-safe migration from legacy database if it exists
    try {
      await this._migrateLegacyDb(db);
    } catch (migErr) {
      console.warn('[OfflineDraftStore] Legacy migration notice (legacy store preserved):', migErr.message);
    }

    return db;
  }

  /**
   * Loss-Safe Legacy Migration (Finding 5 & Blocker 2)
   * 1. Open legacy database.
   * 2. Read legacy drafts in readonly transaction.
   * 3. Validate structure and ownership fields (never silently reassign; quarantine invalid ownership).
   * 4. Copy records into new database.
   * 5. Wait for new database transaction to complete successfully.
   * 6. Read back and verify complete normalized source and destination records.
   * 7. Confirm expected record count, IDs, and payload equality.
   * 8. Only then clear migrated records from legacy store.
   * Failure behavior:
   * If any step fails, rejects migration, preserves legacy store untouched, and does NOT delete legacy DB.
   */
  async _migrateLegacyDb(targetDb) {
    if (typeof indexedDB === 'undefined') return { migrated: 0, quarantined: 0, status: 'no_indexeddb' };
    
    let legacyDb = null;
    try {
      // Step 1: Open legacy database
      legacyDb = await new Promise((resolve) => {
        const req = indexedDB.open(LEGACY_DB_NAME);
        req.onsuccess = (e) => resolve(e.target.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      });

      if (!legacyDb) return { migrated: 0, quarantined: 0, status: 'no_legacy_db' };

      if (!legacyDb.objectStoreNames.contains(LEGACY_STORE_NAME)) {
        legacyDb.close();
        return { migrated: 0, quarantined: 0, status: 'no_legacy_store' };
      }

      // Step 2: Read legacy drafts from legacy store
      const legacyDrafts = await new Promise((resolve, reject) => {
        const tx = legacyDb.transaction(LEGACY_STORE_NAME, 'readonly');
        const store = tx.objectStore(LEGACY_STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = (e) => reject(new Error('Failed to read legacy drafts: ' + e.target.error));
      });

      if (!legacyDrafts || legacyDrafts.length === 0) {
        legacyDb.close();
        return { migrated: 0, quarantined: 0, status: 'empty' };
      }

      console.log(`[OfflineDraftStore] Validating ${legacyDrafts.length} legacy drafts for loss-safe migration...`);

      // Step 3: Validate structure and ownership fields
      // REMOVED: Silent fallback to this.distributorId!
      // Drafts with missing or invalid distributor ownership are QUARANTINED, NEVER silently reassigned!
      const validDrafts = [];
      let quarantinedCount = 0;

      for (const draft of legacyDrafts) {
        if (!draft || typeof draft !== 'object') {
          throw new Error('Corrupt legacy draft: non-object entry');
        }
        if (!draft.draft_id || !draft.type || !draft.payload) {
          throw new Error(`Corrupt legacy draft: missing mandatory fields in draft ${draft.draft_id || 'unknown'}`);
        }

        // Ownership validation: Strictly validate distributor_id
        const distId = draft.distributor_id;
        const isValidDistributor = typeof distId === 'string' && /^DIST-(0[1-9]|1[0-2])$/.test(distId);

        let status = 'PENDING_SYNC';
        let quarantineReason = null;
        let targetDistId = distId;

        if (!isValidDistributor) {
          // QUARANTINE: Never silently reassign!
          status = 'QUARANTINED';
          quarantineReason = 'MISSING_OR_INVALID_DISTRIBUTOR_OWNERSHIP';
          targetDistId = distId || 'UNASSIGNED_QUARANTINE';
          quarantinedCount++;
          console.warn(`[OfflineDraftStore] Quarantining legacy draft ${draft.draft_id} due to invalid/missing distributor ownership (${distId || 'missing'})`);
        } else if (draft.status === 'CONFIRMED') {
          // Do not allow legacy CONFIRMED records to disappear from the recovery workflow without independent server verification!
          status = 'PENDING_SYNC';
        }

        validDrafts.push({
          draft_id: String(draft.draft_id),
          type: draft.type,
          distributor_id: targetDistId,
          customer_id: draft.customer_id || (draft.payload ? (draft.payload.customerId || draft.payload.customer_id || '') : ''),
          deterministic_doc_id: draft.deterministic_doc_id || draft.deterministicId || (draft.payload ? (draft.payload.orderNo || draft.payload.paymentId) : ''),
          payload: draft.payload,
          status: status,
          quarantine_reason: quarantineReason,
          created_at: draft.created_at || Date.now(),
          retry_count: draft.retry_count || 0,
          last_error: draft.last_error || (quarantineReason ? `Quarantined: ${quarantineReason}` : null),
          server_committed: false
        });
      }

      // Step 4 & 5: Copy records into target database and wait for successful completion
      await new Promise((resolve, reject) => {
        const tx = targetDb.transaction(STORE_NAME, 'readwrite');
        const targetStore = tx.objectStore(STORE_NAME);
        tx.oncomplete = () => resolve();
        tx.onerror = (e) => reject(new Error('Target write transaction failed: ' + (e.target.error || tx.error)));
        tx.onabort = (e) => reject(new Error('Target write transaction aborted: ' + (e.target.error || tx.error)));

        for (const draft of validDrafts) {
          targetStore.put(draft);
        }
      });

      // Step 6 & 7: Read back and verify COMPLETE normalized source and destination records!
      const readBackMap = await new Promise((resolve, reject) => {
        const tx = targetDb.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => {
          const map = new Map();
          (req.result || []).forEach(d => map.set(d.draft_id, d));
          resolve(map);
        };
        req.onerror = (e) => reject(new Error('Verification read-back failed: ' + e.target.error));
      });

      for (const draft of validDrafts) {
        const readBack = readBackMap.get(draft.draft_id);
        if (!readBack) {
          throw new Error(`Verification mismatch: Draft ID ${draft.draft_id} missing in target DB after write`);
        }
        // Deep content verification: Ensure no corruption or truncated payload occurred
        if (
          readBack.type !== draft.type ||
          readBack.distributor_id !== draft.distributor_id ||
          readBack.customer_id !== draft.customer_id ||
          readBack.deterministic_doc_id !== draft.deterministic_doc_id ||
          readBack.status !== draft.status ||
          JSON.stringify(readBack.payload) !== JSON.stringify(draft.payload)
        ) {
          throw new Error(`Verification corruption: Migrated record ${draft.draft_id} content does not match source`);
        }
      }

      // Step 8: Only then clear migrated records from legacy store
      await new Promise((resolve, reject) => {
        const clearTx = legacyDb.transaction(LEGACY_STORE_NAME, 'readwrite');
        const store = clearTx.objectStore(LEGACY_STORE_NAME);
        clearTx.oncomplete = () => resolve();
        clearTx.onerror = (e) => reject(new Error('Failed to clear legacy store: ' + (e.target.error || clearTx.error)));
        clearTx.onabort = (e) => reject(new Error('Clear transaction aborted: ' + (e.target.error || clearTx.error)));
        store.clear();
      });

      console.log(`[OfflineDraftStore] Loss-safe migration verified for ${validDrafts.length} drafts (${quarantinedCount} quarantined).`);
      legacyDb.close();
      return { 
        migrated: validDrafts.length - quarantinedCount, 
        quarantined: quarantinedCount,
        total_processed: validDrafts.length,
        status: 'success' 
      };
    } catch (err) {
      console.error('[OfflineDraftStore] Legacy migration REJECTED — Preserving legacy store untouched:', err.message);
      if (legacyDb) {
        try { legacyDb.close(); } catch (_) {}
      }
      throw err;
    }
  }

  /**
   * Authoritative Complete Transaction Verification (Finding 2 & Blocker 1)
   * Evaluates complete transaction existence (parent doc, child ledgers, payments, checkpoints)
   */
  static async verifyCompleteTransaction(db, draft) {
    if (!db || !draft || !draft.deterministic_doc_id) return false;
    try {
      const getDocument = async (colName, docId) => {
        if (typeof db.collection === 'function') {
          const s = await db.collection(colName).doc(docId).get();
          return { exists: s.exists, data: () => s.data() };
        } else {
          const { doc, getDoc } = require('firebase/firestore');
          const s = await getDoc(doc(db, colName, docId));
          return { exists: s.exists(), data: () => s.data() };
        }
      };

      if (draft.type === 'order') {
        const orderSnap = await getDocument('orders', draft.deterministic_doc_id);
        if (!orderSnap.exists) return false;
        const ord = orderSnap.data();
        if (ord.distributor_id !== draft.distributor_id || String(ord.customer_id) !== String(draft.customer_id)) return false;

        // Verify Gross Baki Ledger
        const bakiSnap = await getDocument('customer_ledger', 'LED_B_' + draft.deterministic_doc_id);
        if (!bakiSnap.exists) return false;
        const baki = bakiSnap.data();
        if (baki.type !== 'baki' || baki.distributor_id !== draft.distributor_id || String(baki.customer_id) !== String(draft.customer_id)) return false;
        if (baki.amount !== ord.total_amount) return false;

        // If cash was paid: verify payment doc and Jama ledger
        if (ord.paid_amount > 0) {
          const paySnap = await getDocument('payments', 'PAY_ORD_' + draft.deterministic_doc_id);
          if (!paySnap.exists) return false;
          const pay = paySnap.data();
          if (pay.amount !== ord.paid_amount || pay.distributor_id !== draft.distributor_id) return false;

          const jamaSnap = await getDocument('customer_ledger', 'LED_J_' + draft.deterministic_doc_id);
          if (!jamaSnap.exists) return false;
          const jama = jamaSnap.data();
          if (jama.type !== 'jama' || jama.amount !== ord.paid_amount || jama.distributor_id !== draft.distributor_id) return false;
        }

        // Verify customer checkpoint
        const custSnap = await getDocument('distributor_customers', draft.distributor_id + '_' + draft.customer_id);
        if (!custSnap.exists) return false;
        const cust = custSnap.data();
        const calcBal = (cust.total_baki - cust.total_jama) + cust.opening_balance;
        if (Math.abs(cust.current_balance - calcBal) > 0.01) return false;
        if (!cust.last_ledger_id || typeof cust.last_ledger_id !== 'string') return false;

        return true;
      } else if (draft.type === 'payment') {
        const paySnap = await getDocument('payments', draft.deterministic_doc_id);
        if (!paySnap.exists) return false;
        const pay = paySnap.data();
        if (pay.distributor_id !== draft.distributor_id || String(pay.customer_id) !== String(draft.customer_id)) return false;

        const ledgerSnap = await getDocument('customer_ledger', 'LED_PAY_' + draft.deterministic_doc_id);
        if (!ledgerSnap.exists) return false;
        const leg = ledgerSnap.data();
        if (leg.type !== 'jama' || leg.amount !== pay.amount || leg.distributor_id !== draft.distributor_id) return false;

        const custSnap = await getDocument('distributor_customers', draft.distributor_id + '_' + draft.customer_id);
        if (!custSnap.exists) return false;
        const cust = custSnap.data();
        const calcBal = (cust.total_baki - cust.total_jama) + cust.opening_balance;
        if (Math.abs(cust.current_balance - calcBal) > 0.01) return false;
        if (!cust.last_ledger_id || typeof cust.last_ledger_id !== 'string') return false;

        return true;
      } else if (draft.type === 'reversal') {
        const origOrderId = draft.payload ? (draft.payload.origOrderId || draft.payload.reference_order_id) : null;
        if (!origOrderId) return false;
        const origSnap = await getDocument('orders', origOrderId);
        if (!origSnap.exists) return false;

        const revSnap = await getDocument('orders', draft.deterministic_doc_id);
        if (!revSnap.exists) return false;
        const rev = revSnap.data();
        if (rev.is_reversal !== true || rev.reference_order_id !== origOrderId) return false;

        const revLedgerSnap = await getDocument('customer_ledger', 'LED_REV_' + draft.deterministic_doc_id);
        if (!revLedgerSnap.exists) return false;

        const trackerSnap = await getDocument('order_reversals', origOrderId);
        if (!trackerSnap.exists) return false;

        const custSnap = await getDocument('distributor_customers', draft.distributor_id + '_' + draft.customer_id);
        if (!custSnap.exists) return false;
        const cust = custSnap.data();
        const calcBal = (cust.total_baki - cust.total_jama) + cust.opening_balance;
        if (Math.abs(cust.current_balance - calcBal) > 0.01) return false;
        if (!cust.last_ledger_id || typeof cust.last_ledger_id !== 'string') return false;

        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  async verifyCompleteTransaction(db, draft) {
    return OfflineDraftStore.verifyCompleteTransaction(db, draft);
  }

  /**
   * 1. Create a local draft (When offline or pending queue)
   * Status is initialized to PENDING_SYNC. Never confirmed!
   */
  async createDraft({ type, customerId, payload, deterministicId }) {
    const db = await this.dbPromise;
    const draftId = `DRAFT_${this.distributorId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    
    const draft = {
      draft_id: draftId,
      type, // 'order' | 'payment' | 'reversal'
      distributor_id: this.distributorId,
      authenticated_uid: this.authUid || null,
      customer_id: customerId,
      deterministic_doc_id: deterministicId, // Idempotency key
      payload,
      status: 'PENDING_SYNC', // Stored in persistent queue
      created_at: Date.now(),
      retry_count: 0,
      last_error: null,
      server_committed: false
    };

    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.add(draft);
      req.onsuccess = () => resolve(draft);
      req.onerror = () => reject(req.error);
    });
  }

  /**
   * Recover all pending or interrupted drafts for sync replay
   * Includes PENDING_SYNC, REJECTED_SYNC, and interrupted SYNCING drafts!
   */
  async getPendingDrafts() {
    const all = await this.getDrafts();
    return all.filter(d => 
      d.status === 'PENDING_SYNC' || 
      d.status === 'REJECTED_SYNC' || 
      d.status === 'SYNCING'
    );
  }

  /**
   * Get all drafts belonging strictly to this authenticated distributor
   */
  async getDrafts() {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const index = store.index('distributor_id');
      const req = index.getAll(this.distributorId);
      req.onsuccess = () => {
        let results = req.result || [];
        if (this.authUid) {
          results = results.filter(d => !d.authenticated_uid || d.authenticated_uid === this.authUid);
        }
        resolve(results);
      };
      req.onerror = () => reject(req.error);
    });
  }

  /**
   * Update an existing draft's status or diagnostic info
   */
  async updateDraft(draft) {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(draft);
      req.onsuccess = () => resolve(draft);
      req.onerror = () => reject(req.error);
    });
  }

  /**
   * Remove draft ONLY AFTER verified complete server commit
   */
  async removeDraft(draftId) {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(draftId);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  /**
   * Authoritative Idempotent Sync Execution (Blocker 1 Hardened)
   * - Never deletes a draft merely because executeTransactionFn resolves.
   * - Requires an explicit successful server-commit result.
   * - Performs verifyCompleteTransaction post-execution.
   * - Verifies the complete transaction graph (ownership, amounts, checkpoints, links).
   * - If verification fails or is inconclusive, preserves the draft.
   */
  async syncDraft(draft, executeTransactionFn, verifyCompleteTransactionFn) {
    if (!draft || !draft.draft_id) {
      throw new Error('Invalid draft object provided to syncDraft');
    }

    // Quarantined drafts must never be synced to Firestore
    if (draft.status === 'QUARANTINED') {
      return { 
        success: false, 
        draft_id: draft.draft_id, 
        error: 'Draft is quarantined and cannot be synced: ' + (draft.quarantine_reason || 'Unknown reason'),
        preserved: true 
      };
    }

    // Cross-account UID guard: Prevent syncing drafts created by another authenticated user
    if (this.authUid && draft.authenticated_uid && draft.authenticated_uid !== this.authUid) {
      draft.status = 'QUARANTINED';
      draft.quarantine_reason = `Draft belongs to authenticated user ${draft.authenticated_uid}, cannot be synced by user ${this.authUid}`;
      await this.updateDraft(draft);
      return { 
        success: false, 
        draft_id: draft.draft_id, 
        error: draft.quarantine_reason,
        quarantined: true,
        preserved: true 
      };
    }

    // Distributor ownership guard
    if (draft.distributor_id !== this.distributorId) {
      draft.status = 'QUARANTINED';
      draft.quarantine_reason = `Draft distributor ${draft.distributor_id} does not match active distributor ${this.distributorId}`;
      await this.updateDraft(draft);
      return { 
        success: false, 
        draft_id: draft.draft_id, 
        error: draft.quarantine_reason,
        quarantined: true,
        preserved: true 
      };
    }

    draft.status = 'SYNCING';
    await this.updateDraft(draft);

    try {
      // 1. Idempotency pre-check: Was this draft already completely committed previously?
      if (verifyCompleteTransactionFn && draft.deterministic_doc_id) {
        const isFullyCommitted = await verifyCompleteTransactionFn(draft);
        if (isFullyCommitted === true) {
          draft.server_committed = true;
          await this.removeDraft(draft.draft_id);
          return { success: true, draft_id: draft.draft_id, already_committed: true };
        }
      }

      // 2. Execute live atomic transaction
      const result = await executeTransactionFn(draft);

      // Require explicit successful server-commit result!
      // Never delete a draft merely because executeTransactionFn resolves without error!
      if (!result || (result.committedOnServer !== true && result.success !== true)) {
        throw new Error('Transaction execution completed without explicit server commit confirmation');
      }

      // 3. Post-execution verification: Verify complete transaction graph, ownership, amounts, checkpoints
      if (verifyCompleteTransactionFn) {
        const isVerified = await verifyCompleteTransactionFn(draft);
        if (isVerified !== true) {
          throw new Error('Post-commit verification failed: Server transaction graph or customer checkpoint verification was inconclusive');
        }
      }

      // 4. Mark committed and remove from local draft store ONLY when completely verified
      draft.server_committed = true;
      await this.removeDraft(draft.draft_id);
      return { success: true, draft_id: draft.draft_id, result, verified: true };
    } catch (error) {
      // 5. On failure or inconclusive verification: PRESERVE draft in REJECTED_SYNC state for recovery
      draft.status = 'REJECTED_SYNC';
      draft.retry_count = (draft.retry_count || 0) + 1;
      draft.last_error = error.message || String(error);
      draft.server_committed = false;
      await this.updateDraft(draft);
      return { 
        success: false, 
        draft_id: draft.draft_id, 
        error: error.message || String(error),
        preserved: true 
      };
    }
  }

  /**
   * Clear all drafts for this distributor (maintenance/reset)
   */
  async clearAll() {
    const drafts = await this.getDrafts();
    for (const d of drafts) {
      await this.removeDraft(d.draft_id);
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { OfflineDraftStore, DB_NAME, DB_VERSION, STORE_NAME, LEGACY_DB_NAME, LEGACY_STORE_NAME };
}
if (typeof window !== 'undefined') {
  window.OfflineDraftStore = OfflineDraftStore;
}
