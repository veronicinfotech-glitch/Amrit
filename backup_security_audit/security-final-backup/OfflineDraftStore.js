/**
 * Amrit Milk — Offline Draft & Safe Recovery Architecture (Phase 4)
 * 
 * Enforces strict distinction between:
 * - Uncommitted Local Drafts (PENDING_SYNC / REJECTED_SYNC)
 * - Server Confirmed Transactions (CONFIRMED_SYNC)
 * 
 * Does NOT assume Firestore runTransaction() works offline.
 */

class OfflineDraftStore {
  constructor(distributorId) {
    if (!distributorId) throw new Error('OfflineDraftStore requires an authenticated distributorId');
    this.distributorId = distributorId;
    this.storageKey = `amrit_drafts_${distributorId}`;
  }

  // Load all local drafts scoped strictly to this distributor
  getDrafts() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error('Failed to read offline drafts:', e);
      return [];
    }
  }

  saveDrafts(drafts) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(drafts));
    } catch (e) {
      console.error('Failed to save offline drafts:', e);
    }
  }

  /**
   * 1. Create a local draft (When offline)
   */
  createDraft({ type, customerId, payload, deterministicId }) {
    const drafts = this.getDrafts();
    const draftId = `DRAFT_${this.distributorId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    
    const newDraft = {
      draft_id: draftId,
      type, // 'order' | 'payment' | 'reversal'
      distributor_id: this.distributorId,
      customer_id: customerId,
      deterministic_doc_id: deterministicId,
      payload,
      status: 'PENDING_SYNC', // Never CONFIRMED!
      created_at: Date.now(),
      retry_count: 0,
      last_error: null
    };

    drafts.push(newDraft);
    this.saveDrafts(drafts);
    return newDraft;
  }

  /**
   * 2. Attempt Synchronizing Pending Drafts (When online)
   * Executes atomic db.runTransaction() against live Firestore
   */
  async syncDraft(draft, executeTransactionFn) {
    draft.status = 'SYNCING';
    this.updateDraft(draft);

    try {
      // Execute the atomic transaction with server
      const result = await executeTransactionFn(draft);
      
      // On genuine server commit:
      this.removeDraft(draft.draft_id);
      return { success: true, draft_id: draft.draft_id, result };
    } catch (error) {
      // On failure: Retain draft in REJECTED_SYNC state for recovery
      draft.status = 'REJECTED_SYNC';
      draft.retry_count += 1;
      draft.last_error = error.message || String(error);
      this.updateDraft(draft);
      return { success: false, draft_id: draft.draft_id, error: draft.last_error };
    }
  }

  updateDraft(updated) {
    const drafts = this.getDrafts();
    const idx = drafts.findIndex(d => d.draft_id === updated.draft_id);
    if (idx !== -1) {
      drafts[idx] = updated;
      this.saveDrafts(drafts);
    }
  }

  removeDraft(draftId) {
    const drafts = this.getDrafts().filter(d => d.draft_id !== draftId);
    this.saveDrafts(drafts);
  }

  // Clear drafts strictly on user explicit purge or testing
  clearStore() {
    localStorage.removeItem(this.storageKey);
  }
}

if (typeof module !== 'undefined') {
  module.exports = OfflineDraftStore;
}

