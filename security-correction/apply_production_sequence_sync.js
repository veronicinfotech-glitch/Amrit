const fs = require('fs');
const path = require('path');

const appJsPath = path.resolve(__dirname, '../frontend/public/app.js');
let code = fs.readFileSync(appJsPath, 'utf8');

console.log('Original app.js length:', code.length);

// 1. In handleLogout, clear _lastPreferenceConflict
const logoutTarget = `this.products = (typeof this.getSharedDefaultProducts === 'function') ? this.getSharedDefaultProducts() : [];
    this.user = null;`;
const logoutReplacement = `this.products = (typeof this.getSharedDefaultProducts === 'function') ? this.getSharedDefaultProducts() : [];
    this._lastPreferenceConflict = null;
    this.user = null;`;

if (!code.includes(logoutTarget)) {
  console.error('Target for handleLogout not found!');
  process.exit(1);
}
code = code.replace(logoutTarget, logoutReplacement);
console.log('✓ Injected logout cleanup for _lastPreferenceConflict');

// 2. In syncCloudData, check hasPendingPreferences instead of simple boolean string
const syncCloudDataTarget = `          // 4. Pull & Push Distributor Preferences (Multi-tenant isolated sequence preferences)
          try {
            if (localStorage.getItem(\`amrit_preferences_pending_\${distId}\`) === 'true') {
              await this.syncPreferencesToCloud(distId);
            } else {
              await this.fetchPreferencesFromCloud(distId);
            }
          } catch (prefErr) {
            console.warn('[Cloud Sync Preferences Notice]', prefErr.message);
          }`;

const syncCloudDataReplacement = `          // 4. Pull & Push Distributor Preferences (Revision-controlled concurrency)
          try {
            if (this.hasPendingPreferences(distId)) {
              await this.syncPreferencesToCloud(distId);
            } else {
              await this.fetchPreferencesFromCloud(distId);
            }
          } catch (prefErr) {
            console.warn('[Cloud Sync Preferences Notice]', prefErr.message);
          }`;

if (!code.includes(syncCloudDataTarget)) {
  console.error('Target for syncCloudData step 4 not found!');
  process.exit(1);
}
code = code.replace(syncCloudDataTarget, syncCloudDataReplacement);
console.log('✓ Injected hasPendingPreferences check in syncCloudData');

// 3. In setupFirestoreListeners, protect against overwriting pending edits or older revisions
const listenerTarget = `        // 4. Distributor-Isolated Preferences Realtime Listener
        try {
          const prefDoc = db.collection('settings').doc(\`\${distId}_preferences\`);
          const unsubPref = (prefDoc && typeof prefDoc.onSnapshot === 'function')
            ? prefDoc.onSnapshot(docSnap => {
              if (this._sessionGeneration !== sessionGen) return;
              if (docSnap && docSnap.exists) {
                const data = docSnap.data();
                if (data) {
                  let changed = false;
                  if (Array.isArray(data.product_order) && data.product_order.length > 0) {
                    localStorage.setItem(this.getProductOrderKey(distId), JSON.stringify(data.product_order));
                    this.applyCustomProductOrder();
                    changed = true;
                  }
                  if (Array.isArray(data.customer_order) && data.customer_order.length > 0) {
                    localStorage.setItem(this.getCustomerOrderKey(distId), JSON.stringify(data.customer_order));
                    this.applyCustomCustomerOrder();
                    changed = true;
                  }
                  if (changed) {
                    if (this.currentScreen === 'products') this.filterProductsList(this.productSearchQuery || '');
                    if (this.currentScreen === 'customers') this.filterCustomers();
                    if (this.currentScreen === 'dashboard') {
                      const wrapper = document.getElementById('home-customers-list-wrapper');
                      if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
                    }
                  }
                }
              }
            }, err => console.warn('[Firestore Preferences Listener Notice]', err.message))
            : null;
          if (unsubPref) this._firestoreUnsubs.push(unsubPref);
        } catch (e) { }`;

const listenerReplacement = `        // 4. Distributor-Isolated Preferences Realtime Listener (Revision Guarded)
        try {
          const prefDoc = db.collection('settings').doc(\`\${distId}_preferences\`);
          const unsubPref = (prefDoc && typeof prefDoc.onSnapshot === 'function')
            ? prefDoc.onSnapshot(docSnap => {
              if (this._sessionGeneration !== sessionGen) return;
              const currentDist = this.getDistributorId ? this.getDistributorId() : null;
              if (currentDist !== distId) return;

              // Listener protection: do NOT overwrite if local pending edits exist!
              if (this.hasPendingPreferences(distId)) {
                console.log('[Preferences onSnapshot] Skipping overwrite because local pending edits exist');
                return;
              }

              if (docSnap && docSnap.exists) {
                const data = docSnap.data();
                if (data) {
                  const cloudRev = (typeof data.revision === 'number') ? data.revision : 0;
                  const localConfirmedRev = this.getConfirmedRevision(distId);

                  // Revision guard: ignore older revision snapshots
                  if (cloudRev < localConfirmedRev && localConfirmedRev > 0) {
                    return;
                  }

                  let changed = false;
                  if (Array.isArray(data.product_order) && data.product_order.length > 0) {
                    localStorage.setItem(this.getProductOrderKey(distId), JSON.stringify(data.product_order));
                    this.applyCustomProductOrder();
                    changed = true;
                  }
                  if (Array.isArray(data.customer_order) && data.customer_order.length > 0) {
                    localStorage.setItem(this.getCustomerOrderKey(distId), JSON.stringify(data.customer_order));
                    this.applyCustomCustomerOrder();
                    changed = true;
                  }
                  if (cloudRev > 0) {
                    this.setConfirmedRevision(distId, cloudRev);
                  }
                  if (changed) {
                    if (this.currentScreen === 'products') this.filterProductsList(this.productSearchQuery || '');
                    if (this.currentScreen === 'customers') this.filterCustomers();
                    if (this.currentScreen === 'dashboard') {
                      const wrapper = document.getElementById('home-customers-list-wrapper');
                      if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
                    }
                  }
                }
              }
            }, err => console.warn('[Firestore Preferences Listener Notice]', err.message))
            : null;
          if (unsubPref) this._firestoreUnsubs.push(unsubPref);
        } catch (e) { }`;

if (!code.includes(listenerTarget)) {
  console.error('Target for listener in setupFirestoreListeners not found!');
  process.exit(1);
}
code = code.replace(listenerTarget, listenerReplacement);
console.log('✓ Injected revision-guarded snapshot listener');

// 4. In renderCustomers, add preference conflict banner
const renderCustomersTarget = `<div class="space-y-3.5 pb-20 font-sans">
        
        <!-- 3 Summary Metrics Cards: Total Customer, Zero Clear, Total Due (Strictly Baki) -->`;
const renderCustomersReplacement = `<div class="space-y-3.5 pb-20 font-sans">
        \${this.renderPreferenceConflictBannerHtml()}
        <!-- 3 Summary Metrics Cards: Total Customer, Zero Clear, Total Due (Strictly Baki) -->`;

if (!code.includes(renderCustomersTarget)) {
  console.error('Target for renderCustomers banner not found!');
  process.exit(1);
}
code = code.replace(renderCustomersTarget, renderCustomersReplacement);
console.log('✓ Injected conflict banner in renderCustomers');

// 5. In renderProducts, add preference conflict banner
const renderProductsTarget = `<div class="space-y-3.5 pt-1 pb-24 font-sans">

        <!-- Filter Tabs & Search Bar (Focus Preserving) -->`;
const renderProductsReplacement = `<div class="space-y-3.5 pt-1 pb-24 font-sans">
        \${this.renderPreferenceConflictBannerHtml()}
        <!-- Filter Tabs & Search Bar (Focus Preserving) -->`;

if (!code.includes(renderProductsTarget)) {
  console.error('Target for renderProducts banner not found!');
  process.exit(1);
}
code = code.replace(renderProductsTarget, renderProductsReplacement);
console.log('✓ Injected conflict banner in renderProducts');

// 6. Replace setProductOrder, resetProductOrder, setCustomerOrder, resetCustomerOrder, syncPreferencesToCloud, fetchPreferencesFromCloud
const sequenceBlockTarget = `  setProductOrder(orderArray, distId = null, syncCloud = true) {
    try {
      const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
      if (!dId || dId === 'DIST-DEMO') return;
      const key = this.getProductOrderKey(dId);
      const cleanArray = Array.isArray(orderArray) ? orderArray.map(Number).filter(n => !isNaN(n)) : [];
      localStorage.setItem(key, JSON.stringify(cleanArray));
      this.applyCustomProductOrder();
      if (syncCloud) {
        this.syncPreferencesToCloud(dId);
      }
    } catch (e) { }
  }

  resetProductOrder(distId = null, syncCloud = true) {
    try {
      const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
      if (dId && dId !== 'DIST-DEMO') {
        localStorage.removeItem(this.getProductOrderKey(dId));
        this.applyCustomProductOrder();
        if (syncCloud) {
          this.syncPreferencesToCloud(dId);
        }
      }
    } catch (e) { }
  }

  applyCustomProductOrder() {
    try {
      if (!Array.isArray(this.products) || this.products.length === 0) return;
      const dId = this.getDistributorId ? this.getDistributorId() : null;
      if (!dId || dId === 'DIST-DEMO') return;
      const savedOrder = this.getProductOrder(dId);
      if (!savedOrder || savedOrder.length === 0) {
        // Default ordering: canonical default IDs (1..33) first, then custom products by ID
        this.products.sort((a, b) => {
          const aCustom = (a.is_custom === true || Number(a.id) > 33);
          const bCustom = (b.is_custom === true || Number(b.id) > 33);
          if (aCustom !== bCustom) return aCustom ? 1 : -1;
          return Number(a.id) - Number(b.id);
        });
        return;
      }
      const rankMap = new Map();
      savedOrder.forEach((id, idx) => rankMap.set(Number(id), idx));

      this.products.sort((a, b) => {
        const idA = Number(a.id);
        const idB = Number(b.id);
        const rankA = rankMap.has(idA) ? rankMap.get(idA) : (100000 + idA);
        const rankB = rankMap.has(idB) ? rankMap.get(idB) : (100000 + idB);
        return rankA - rankB;
      });
    } catch (e) { }
  }

  getCustomerOrder(distId = null) {
    try {
      const key = this.getCustomerOrderKey(distId);
      const val = localStorage.getItem(key);
      if (val) {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed)) return parsed.map(String).filter(s => s && s.length > 0);
      }
    } catch (e) { }
    return null;
  }

  setCustomerOrder(orderArray, distId = null, syncCloud = true) {
    try {
      const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
      if (!dId || dId === 'DIST-DEMO') return;
      const key = this.getCustomerOrderKey(dId);
      const cleanArray = Array.isArray(orderArray) ? orderArray.map(String).filter(s => s && s.length > 0) : [];
      localStorage.setItem(key, JSON.stringify(cleanArray));
      this.applyCustomCustomerOrder();
      if (syncCloud) {
        this.syncPreferencesToCloud(dId);
      }
    } catch (e) { }
  }

  resetCustomerOrder(distId = null, syncCloud = true) {
    try {
      const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
      if (dId && dId !== 'DIST-DEMO') {
        localStorage.removeItem(this.getCustomerOrderKey(dId));
        this.applyCustomCustomerOrder();
        if (syncCloud) {
          this.syncPreferencesToCloud(dId);
        }
      }
    } catch (e) { }
  }

  applyCustomCustomerOrder() {
    try {
      if (!Array.isArray(this.membersCache) || this.membersCache.length === 0) return;
      const dId = this.getDistributorId ? this.getDistributorId() : null;
      if (!dId || dId === 'DIST-DEMO') return;
      const savedOrder = this.getCustomerOrder(dId);
      if (!savedOrder || savedOrder.length === 0) {
        // Default ordering: by customer ID numeric order (1..29)
        this.membersCache.sort((a, b) => (parseInt(a.id, 10) || 0) - (parseInt(b.id, 10) || 0));
        return;
      }
      const rankMap = new Map();
      savedOrder.forEach((id, idx) => rankMap.set(String(id), idx));

      this.membersCache.sort((a, b) => {
        const idA = String(a.id);
        const idB = String(b.id);
        const numA = parseInt(a.id, 10) || 0;
        const numB = parseInt(b.id, 10) || 0;
        const rankA = rankMap.has(idA) ? rankMap.get(idA) : (100000 + numA);
        const rankB = rankMap.has(idB) ? rankMap.get(idB) : (100000 + numB);
        return rankA - rankB;
      });
    } catch (e) { }
  }

  async syncPreferencesToCloud(distId) {
    if (!distId || distId === 'DIST-DEMO') return;
    const prodOrder = this.getProductOrder(distId);
    const custOrder = this.getCustomerOrder(distId);
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        const payload = {
          distributor_id: distId,
          product_order: prodOrder || [],
          customer_order: custOrder || [],
          updated_at: firebase.firestore.FieldValue.serverTimestamp()
        };
        await db.collection('settings').doc(\`\${distId}_preferences\`).set(payload, { merge: true }).catch(() => {});
        try {
          await db.collection('distributor_preferences').doc(distId).set(payload, { merge: true }).catch(() => {});
        } catch (e) {}
        localStorage.removeItem(\`amrit_preferences_pending_\${distId}\`);
      } catch (err) {
        localStorage.setItem(\`amrit_preferences_pending_\${distId}\`, 'true');
      }
    } else {
      localStorage.setItem(\`amrit_preferences_pending_\${distId}\`, 'true');
    }
  }

  async fetchPreferencesFromCloud(distId) {
    if (!distId || distId === 'DIST-DEMO') return;
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        let snap = null;
        try {
          snap = await db.collection('settings').doc(\`\${distId}_preferences\`).get();
        } catch (e) {}
        if (!snap || !snap.exists) {
          try {
            snap = await db.collection('distributor_preferences').doc(distId).get();
          } catch (e) {}
        }
        if (snap && snap.exists) {
          const data = snap.data();
          if (data) {
            let updated = false;
            if (Array.isArray(data.product_order) && data.product_order.length > 0) {
              localStorage.setItem(this.getProductOrderKey(distId), JSON.stringify(data.product_order));
              updated = true;
            }
            if (Array.isArray(data.customer_order) && data.customer_order.length > 0) {
              localStorage.setItem(this.getCustomerOrderKey(distId), JSON.stringify(data.customer_order));
              updated = true;
            }
            if (updated) {
              this.applyCustomProductOrder();
              this.applyCustomCustomerOrder();
            }
          }
        }
      } catch (err) {
        console.warn('[Fetch Preferences Notice]', err.message);
      }
    }
  }`;

const sequenceBlockReplacement = `  // --- Revision Concurrency & Pending Preferences State Helpers ---
  getConfirmedRevision(distId = null) {
    try {
      const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
      if (!dId || dId === 'DIST-DEMO') return 0;
      const v = localStorage.getItem(\`amrit_confirmed_revision_\${dId}\`);
      return v ? (parseInt(v, 10) || 0) : 0;
    } catch (e) { return 0; }
  }

  setConfirmedRevision(distId, rev) {
    try {
      if (!distId || distId === 'DIST-DEMO') return;
      localStorage.setItem(\`amrit_confirmed_revision_\${distId}\`, String(parseInt(rev, 10) || 0));
    } catch (e) { }
  }

  getPendingPreferences(distId = null) {
    try {
      const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
      if (!dId || dId === 'DIST-DEMO') return null;
      const raw = localStorage.getItem(\`amrit_preferences_pending_\${dId}\`);
      if (!raw) return null;
      if (raw === 'true') {
        // Backward-compatibility: upgrade legacy string flag to structured record
        return {
          distributor_id: dId,
          product_order: this.getProductOrder(dId) || [],
          customer_order: this.getCustomerOrder(dId) || [],
          base_revision: this.getConfirmedRevision(dId),
          change_id: 'CHG_LEGACY_' + Date.now(),
          status: 'pending',
          timestamp: Date.now()
        };
      }
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch (e) { }
    return null;
  }

  setPendingPreferences(distId, pendingObj) {
    try {
      if (!distId || distId === 'DIST-DEMO' || !pendingObj) return;
      localStorage.setItem(\`amrit_preferences_pending_\${distId}\`, JSON.stringify(pendingObj));
    } catch (e) { }
  }

  clearPendingPreferences(distId = null) {
    try {
      const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
      if (!dId) return;
      localStorage.removeItem(\`amrit_preferences_pending_\${dId}\`);
    } catch (e) { }
  }

  hasPendingPreferences(distId = null) {
    return this.getPendingPreferences(distId) !== null;
  }

  setProductOrder(orderArray, distId = null, syncCloud = true) {
    try {
      const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
      if (!dId || dId === 'DIST-DEMO') return;
      const key = this.getProductOrderKey(dId);
      const cleanArray = Array.isArray(orderArray) ? orderArray.map(Number).filter(n => !isNaN(n)) : [];
      localStorage.setItem(key, JSON.stringify(cleanArray));
      this.applyCustomProductOrder();

      // Record pending change preserving original base_revision
      const existingPending = this.getPendingPreferences(dId);
      const baseRev = (existingPending && typeof existingPending.base_revision === 'number')
        ? existingPending.base_revision
        : this.getConfirmedRevision(dId);

      const pendingRecord = {
        distributor_id: dId,
        product_order: cleanArray,
        customer_order: (existingPending && existingPending.customer_order) ? existingPending.customer_order : (this.getCustomerOrder(dId) || []),
        base_revision: baseRev,
        change_id: (existingPending && existingPending.change_id) ? existingPending.change_id : ('CHG_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6)),
        status: 'pending',
        timestamp: Date.now()
      };
      this.setPendingPreferences(dId, pendingRecord);

      if (syncCloud) {
        this.syncPreferencesToCloud(dId);
      }
    } catch (e) { }
  }

  resetProductOrder(distId = null, syncCloud = true) {
    try {
      const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
      if (dId && dId !== 'DIST-DEMO') {
        localStorage.removeItem(this.getProductOrderKey(dId));
        this.applyCustomProductOrder();

        const existingPending = this.getPendingPreferences(dId);
        const baseRev = (existingPending && typeof existingPending.base_revision === 'number')
          ? existingPending.base_revision
          : this.getConfirmedRevision(dId);

        const pendingRecord = {
          distributor_id: dId,
          product_order: [],
          customer_order: (existingPending && existingPending.customer_order) ? existingPending.customer_order : (this.getCustomerOrder(dId) || []),
          base_revision: baseRev,
          change_id: (existingPending && existingPending.change_id) ? existingPending.change_id : ('CHG_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6)),
          status: 'pending',
          timestamp: Date.now()
        };
        this.setPendingPreferences(dId, pendingRecord);

        if (syncCloud) {
          this.syncPreferencesToCloud(dId);
        }
      }
    } catch (e) { }
  }

  applyCustomProductOrder() {
    try {
      if (!Array.isArray(this.products) || this.products.length === 0) return;
      const dId = this.getDistributorId ? this.getDistributorId() : null;
      if (!dId || dId === 'DIST-DEMO') return;
      const savedOrder = this.getProductOrder(dId);
      if (!savedOrder || savedOrder.length === 0) {
        // Default ordering: canonical default IDs (1..33) first, then custom products by ID
        this.products.sort((a, b) => {
          const aCustom = (a.is_custom === true || Number(a.id) > 33);
          const bCustom = (b.is_custom === true || Number(b.id) > 33);
          if (aCustom !== bCustom) return aCustom ? 1 : -1;
          return Number(a.id) - Number(b.id);
        });
        return;
      }
      const rankMap = new Map();
      savedOrder.forEach((id, idx) => rankMap.set(Number(id), idx));

      this.products.sort((a, b) => {
        const idA = Number(a.id);
        const idB = Number(b.id);
        const rankA = rankMap.has(idA) ? rankMap.get(idA) : (100000 + idA);
        const rankB = rankMap.has(idB) ? rankMap.get(idB) : (100000 + idB);
        return rankA - rankB;
      });
    } catch (e) { }
  }

  getCustomerOrder(distId = null) {
    try {
      const key = this.getCustomerOrderKey(distId);
      const val = localStorage.getItem(key);
      if (val) {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed)) return parsed.map(String).filter(s => s && s.length > 0);
      }
    } catch (e) { }
    return null;
  }

  setCustomerOrder(orderArray, distId = null, syncCloud = true) {
    try {
      const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
      if (!dId || dId === 'DIST-DEMO') return;
      const key = this.getCustomerOrderKey(dId);
      const cleanArray = Array.isArray(orderArray) ? orderArray.map(String).filter(s => s && s.length > 0) : [];
      localStorage.setItem(key, JSON.stringify(cleanArray));
      this.applyCustomCustomerOrder();

      const existingPending = this.getPendingPreferences(dId);
      const baseRev = (existingPending && typeof existingPending.base_revision === 'number')
        ? existingPending.base_revision
        : this.getConfirmedRevision(dId);

      const pendingRecord = {
        distributor_id: dId,
        product_order: (existingPending && existingPending.product_order) ? existingPending.product_order : (this.getProductOrder(dId) || []),
        customer_order: cleanArray,
        base_revision: baseRev,
        change_id: (existingPending && existingPending.change_id) ? existingPending.change_id : ('CHG_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6)),
        status: 'pending',
        timestamp: Date.now()
      };
      this.setPendingPreferences(dId, pendingRecord);

      if (syncCloud) {
        this.syncPreferencesToCloud(dId);
      }
    } catch (e) { }
  }

  resetCustomerOrder(distId = null, syncCloud = true) {
    try {
      const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
      if (dId && dId !== 'DIST-DEMO') {
        localStorage.removeItem(this.getCustomerOrderKey(dId));
        this.applyCustomCustomerOrder();

        const existingPending = this.getPendingPreferences(dId);
        const baseRev = (existingPending && typeof existingPending.base_revision === 'number')
          ? existingPending.base_revision
          : this.getConfirmedRevision(dId);

        const pendingRecord = {
          distributor_id: dId,
          product_order: (existingPending && existingPending.product_order) ? existingPending.product_order : (this.getProductOrder(dId) || []),
          customer_order: [],
          base_revision: baseRev,
          change_id: (existingPending && existingPending.change_id) ? existingPending.change_id : ('CHG_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6)),
          status: 'pending',
          timestamp: Date.now()
        };
        this.setPendingPreferences(dId, pendingRecord);

        if (syncCloud) {
          this.syncPreferencesToCloud(dId);
        }
      }
    } catch (e) { }
  }

  applyCustomCustomerOrder() {
    try {
      if (!Array.isArray(this.membersCache) || this.membersCache.length === 0) return;
      const dId = this.getDistributorId ? this.getDistributorId() : null;
      if (!dId || dId === 'DIST-DEMO') return;
      const savedOrder = this.getCustomerOrder(dId);
      if (!savedOrder || savedOrder.length === 0) {
        // Default ordering: by customer ID numeric order (1..29)
        this.membersCache.sort((a, b) => (parseInt(a.id, 10) || 0) - (parseInt(b.id, 10) || 0));
        return;
      }
      const rankMap = new Map();
      savedOrder.forEach((id, idx) => rankMap.set(String(id), idx));

      this.membersCache.sort((a, b) => {
        const idA = String(a.id);
        const idB = String(b.id);
        const numA = parseInt(a.id, 10) || 0;
        const numB = parseInt(b.id, 10) || 0;
        const rankA = rankMap.has(idA) ? rankMap.get(idA) : (100000 + numA);
        const rankB = rankMap.has(idB) ? rankMap.get(idB) : (100000 + numB);
        return rankA - rankB;
      });
    } catch (e) { }
  }

  async syncPreferencesToCloud(distId) {
    if (!distId || distId === 'DIST-DEMO') return { success: false, reason: 'invalid_distributor' };
    const pending = this.getPendingPreferences(distId);
    if (!pending) {
      return { success: true, reason: 'no_pending_changes' };
    }

    if (typeof window === 'undefined' || !window.firebase || !window.firebase.firestore) {
      return { success: false, reason: 'firebase_unavailable' };
    }

    let db;
    try {
      db = window.firebase.firestore();
    } catch (e) {
      return { success: false, reason: 'firestore_init_error', error: e };
    }

    const primaryDocRef = db.collection('settings').doc(\`\${distId}_preferences\`);
    const baseRev = (typeof pending.base_revision === 'number') ? pending.base_revision : (this.getConfirmedRevision(distId) || 0);

    let newRev = baseRev + 1;
    let transactionCommitted = false;
    let conflictPayload = null;

    try {
      await db.runTransaction(async (transaction) => {
        const snap = await transaction.get(primaryDocRef);
        let currentCloudRev = 0;
        let currentCloudData = null;

        if (snap.exists) {
          currentCloudData = snap.data() || {};
          currentCloudRev = (typeof currentCloudData.revision === 'number') ? currentCloudData.revision : 0;
        }

        // Concurrency validation:
        // If cloud document has a higher revision than local base revision,
        // it means another client has advanced the cloud state!
        if (snap.exists && currentCloudRev > baseRev) {
          conflictPayload = {
            cloudRevision: currentCloudRev,
            baseRevision: baseRev,
            cloudProductOrder: currentCloudData.product_order || [],
            cloudCustomerOrder: currentCloudData.customer_order || [],
            cloudUpdatedAt: currentCloudData.updated_at || null
          };
          const err = new Error(\`REVISION_CONFLICT: Cloud revision (\${currentCloudRev}) > Base revision (\${baseRev})\`);
          err.code = 'REVISION_CONFLICT';
          err.conflictPayload = conflictPayload;
          throw err;
        }

        // Compute new monotonically increasing revision
        newRev = Math.max(currentCloudRev, baseRev) + 1;
        const payload = {
          distributor_id: distId,
          product_order: pending.product_order || [],
          customer_order: pending.customer_order || [],
          revision: newRev,
          updated_at: firebase.firestore.FieldValue.serverTimestamp()
        };

        transaction.set(primaryDocRef, payload, { merge: true });
      });

      transactionCommitted = true;
    } catch (txErr) {
      if (txErr && (txErr.code === 'REVISION_CONFLICT' || (txErr.message && txErr.message.includes('REVISION_CONFLICT')))) {
        console.warn('[Preference Concurrency Conflict Detected]', txErr.message);
        const conflict = txErr.conflictPayload || conflictPayload;
        this._lastPreferenceConflict = { distId, conflictData: conflict, pending };
        this.showPreferenceConflictModal(distId, conflict, pending);
        return { success: false, reason: 'conflict', conflictData: conflict };
      } else {
        console.warn('[Preference Primary Transaction Failed]', txErr);
        // Network / permission failure: PRESERVE pending record
        return { success: false, reason: 'transaction_failed', error: txErr };
      }
    }

    if (transactionCommitted) {
      // 1. Success on primary authoritative document
      this.setConfirmedRevision(distId, newRev);
      this.clearPendingPreferences(distId);
      this._lastPreferenceConflict = null;
      this.hidePreferenceConflictNotice();

      // 2. Best-effort mirror write to secondary path (/distributor_preferences/{distId})
      // If this fails, it must NOT fail the transaction or reset pending!
      try {
        const secPayload = {
          distributor_id: distId,
          product_order: pending.product_order || [],
          customer_order: pending.customer_order || [],
          revision: newRev,
          updated_at: firebase.firestore.FieldValue.serverTimestamp()
        };
        db.collection('distributor_preferences').doc(distId).set(secPayload, { merge: true }).catch(secErr => {
          console.warn('[Secondary Mirror Write Notice (Non-fatal)]', secErr && secErr.message);
        });
      } catch (secE) {}

      return { success: true, revision: newRev };
    }

    return { success: false, reason: 'unknown' };
  }

  async fetchPreferencesFromCloud(distId) {
    if (!distId || distId === 'DIST-DEMO') return;
    // CRITICAL: If local pending changes exist, DO NOT blindly overwrite local sequence!
    if (this.hasPendingPreferences(distId)) {
      console.log('[fetchPreferencesFromCloud] Local pending changes exist for', distId, '- skipping overwrite to protect pending edits');
      return;
    }

    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        let snap = null;

        // 1. Primary authoritative read
        try {
          snap = await db.collection('settings').doc(\`\${distId}_preferences\`).get();
        } catch (e) {}

        // 2. Fallback to secondary if primary does not exist
        if (!snap || !snap.exists) {
          try {
            snap = await db.collection('distributor_preferences').doc(distId).get();
          } catch (e) {}
        }

        if (snap && snap.exists) {
          const data = snap.data();
          if (data) {
            const cloudRev = (typeof data.revision === 'number') ? data.revision : 0;
            const localConfirmedRev = this.getConfirmedRevision(distId);

            // Revision guard: only update if cloud revision >= local confirmed revision or if local has no revision
            if (cloudRev >= localConfirmedRev || localConfirmedRev === 0) {
              let updated = false;
              if (Array.isArray(data.product_order) && data.product_order.length > 0) {
                localStorage.setItem(this.getProductOrderKey(distId), JSON.stringify(data.product_order));
                updated = true;
              }
              if (Array.isArray(data.customer_order) && data.customer_order.length > 0) {
                localStorage.setItem(this.getCustomerOrderKey(distId), JSON.stringify(data.customer_order));
                updated = true;
              }
              if (cloudRev > 0) {
                this.setConfirmedRevision(distId, cloudRev);
              }
              if (updated) {
                this.applyCustomProductOrder();
                this.applyCustomCustomerOrder();
              }
            }
          }
        }
      } catch (err) {
        console.warn('[Fetch Preferences Notice]', err.message);
      }
    }
  }

  // --- Preference Conflict Resolution UI & Handlers ---
  showPreferenceConflictModal(distId = null, conflictData = null, pending = null) {
    const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
    if (!dId || dId === 'DIST-DEMO') return;

    const conflict = conflictData || (this._lastPreferenceConflict ? this._lastPreferenceConflict.conflictData : null);
    const pend = pending || (this._lastPreferenceConflict ? this._lastPreferenceConflict.pending : this.getPendingPreferences(dId));

    const cloudRev = (conflict && conflict.cloudRevision) ? conflict.cloudRevision : (this.getConfirmedRevision(dId) + 1);
    const localBaseRev = (pend && typeof pend.base_revision === 'number') ? pend.base_revision : this.getConfirmedRevision(dId);

    const modalHtml = \`
      <div class="p-4 sm:p-5 w-full max-w-lg mx-auto flex flex-col font-sans text-left bg-white rounded-3xl overflow-hidden shadow-2xl">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 flex-shrink-0">
          <div class="flex items-center space-x-2.5">
            <div class="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-black text-lg shadow-md">
              ⚠️
            </div>
            <div>
              <h3 class="font-black text-slate-900 text-base leading-tight">
                \${this.lang === 'en' ? 'Sequence Synchronization Conflict' : 'ક્રમ સિંક્રોનાઇઝેશન તકરાર'}
              </h3>
              <p class="text-[11px] text-slate-500 font-bold mt-0.5">
                \${this.lang === 'en' ? 'Conflicting arrangements between this device and the cloud' : 'આ ડિવાઇસ અને ક્લાઉડ વચ્ચે ક્રમમાં તફાવત મળ્યો'}
              </p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-black flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>

        <div class="py-3 text-xs space-y-2 text-slate-700">
          <div class="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-[11.5px] space-y-1">
            <div class="font-black text-amber-900">
              \${this.lang === 'en' ? 'Cloud Revision: ' + cloudRev + ' • Your Base Revision: ' + localBaseRev : 'ક્લાઉડ રિવિઝન: ' + cloudRev + ' • આપનો બેઝ રિવિઝન: ' + localBaseRev}
            </div>
            <p class="text-amber-800 font-medium">
              \${this.lang === 'en'
                ? 'Another device modified and saved the sequence in the cloud while this device was offline. Please select which arrangement you wish to use:'
                : 'જ્યારે આ ઉપકરણ ઑફલાઇન હતું ત્યારે અન્ય ડિવાઇસ પરથી ક્લાઉડમાં નવો ક્રમ સેવ કરવામાં આવ્યો હતો. આપ કયો ક્રમ રાખવા માંગો છો તે પસંદ કરો:'}
            </p>
          </div>
        </div>

        <div class="space-y-2.5 pt-1">
          <!-- Option A: Load Cloud -->
          <button type="button" onclick="app.resolvePreferenceConflictWithCloud('\${dId}')" class="w-full p-3 bg-sky-50 hover:bg-sky-100 border border-sky-300 rounded-2xl text-left transition active:scale-98 flex items-center justify-between group cursor-pointer">
            <div>
              <div class="font-black text-xs text-[#0860BC]">
                ☁️ \${this.lang === 'en' ? 'Option A: Load Latest Cloud Sequence' : 'વિકલ્પ A: ક્લાઉડનો નવો ક્રમ સ્વીકારો'}
              </div>
              <div class="text-[10.5px] text-slate-600 font-bold mt-0.5">
                \${this.lang === 'en' ? 'Discard offline changes and sync with the latest cloud arrangement (Revision ' + cloudRev + ')' : 'ઑફલાઇન કરેલા ફેરફારો રદ કરી ક્લાઉડનો અદ્યતન ક્રમ અપનાવો (રિવિઝન ' + cloudRev + ')'}
              </div>
            </div>
            <span class="text-lg text-[#0860BC] font-black group-hover:translate-x-1 transition">→</span>
          </button>

          <!-- Option B: Keep Local -->
          <button type="button" onclick="app.resolvePreferenceConflictWithLocal('\${dId}')" class="w-full p-3 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-2xl text-left transition active:scale-98 flex items-center justify-between group cursor-pointer">
            <div>
              <div class="font-black text-xs text-emerald-800">
                📱 \${this.lang === 'en' ? 'Option B: Keep My Local Sequence' : 'વિકલ્પ B: મારો આ ડિવાઇસનો ક્રમ જ રાખો'}
              </div>
              <div class="text-[10.5px] text-slate-600 font-bold mt-0.5">
                \${this.lang === 'en' ? 'Reapply your local changes as a new revision over the cloud sequence' : 'આપના લોકલ ફેરફારોને ક્લાઉડમાં નવા રિવિઝન તરીકે ફરીથી સેવ કરો'}
              </div>
            </div>
            <span class="text-lg text-emerald-700 font-black group-hover:translate-x-1 transition">→</span>
          </button>
        </div>

        <div class="pt-3 border-t border-slate-100 flex items-center justify-end mt-3">
          <button type="button" onclick="app.closeModal()" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition active:scale-95">
            \${this.lang === 'en' ? 'Decide Later' : 'પછી નક્કી કરો'}
          </button>
        </div>
      </div>
    \`;
    this.openModal(modalHtml);
  }

  async resolvePreferenceConflictWithCloud(distId) {
    if (!confirm(this.lang === 'en' ? 'Are you sure you want to discard local changes and load the cloud sequence?' : 'શું આપ ખરેખર લોકલ ફેરફારો રદ કરીને ક્લાઉડનો ક્રમ સ્વીકારવા માંગો છો?')) return;
    const conflict = this._lastPreferenceConflict ? this._lastPreferenceConflict.conflictData : null;
    this.clearPendingPreferences(distId);
    this._lastPreferenceConflict = null;
    this.closeModal();

    if (conflict) {
      if (Array.isArray(conflict.cloudProductOrder) && conflict.cloudProductOrder.length > 0) {
        localStorage.setItem(this.getProductOrderKey(distId), JSON.stringify(conflict.cloudProductOrder));
      }
      if (Array.isArray(conflict.cloudCustomerOrder) && conflict.cloudCustomerOrder.length > 0) {
        localStorage.setItem(this.getCustomerOrderKey(distId), JSON.stringify(conflict.cloudCustomerOrder));
      }
      if (typeof conflict.cloudRevision === 'number' && conflict.cloudRevision > 0) {
        this.setConfirmedRevision(distId, conflict.cloudRevision);
      }
      this.applyCustomProductOrder();
      this.applyCustomCustomerOrder();
    } else {
      await this.fetchPreferencesFromCloud(distId);
    }

    if (this.currentScreen === 'products') this.filterProductsList(this.productSearchQuery || '');
    if (this.currentScreen === 'customers') this.filterCustomers();
    if (this.currentScreen === 'dashboard') {
      const wrapper = document.getElementById('home-customers-list-wrapper');
      if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
    }
    this.showToast(this.lang === 'en' ? 'Cloud sequence loaded successfully.' : 'ક્લાઉડ ક્રમ સફળતાપૂર્વક લોડ થયો.', 'success');
  }

  async resolvePreferenceConflictWithLocal(distId) {
    if (!confirm(this.lang === 'en' ? 'Override cloud sequence with your local arrangement?' : 'શું આપ ક્લાઉડ પર આપનો લોકલ ક્રમ ઓવરરાઇડ કરવા માંગો છો?')) return;
    const conflict = this._lastPreferenceConflict ? this._lastPreferenceConflict.conflictData : null;
    const pending = this.getPendingPreferences(distId) || {
      distributor_id: distId,
      product_order: this.getProductOrder(distId) || [],
      customer_order: this.getCustomerOrder(distId) || []
    };

    const latestCloudRev = (conflict && typeof conflict.cloudRevision === 'number')
      ? conflict.cloudRevision
      : (this.getConfirmedRevision(distId) + 1);

    pending.base_revision = latestCloudRev;
    pending.timestamp = Date.now();
    pending.status = 'pending';
    this.setPendingPreferences(distId, pending);

    this.closeModal();
    this.showToast(this.lang === 'en' ? 'Reapplying local arrangement to cloud...' : 'ક્લાઉડમાં લોકલ ક્રમ સેવ થઈ રહ્યો છે...', 'info');

    const result = await this.syncPreferencesToCloud(distId);
    if (result && result.success) {
      this._lastPreferenceConflict = null;
      this.showToast(this.lang === 'en' ? 'Local arrangement saved to cloud as revision ' + result.revision : 'લોકલ ક્રમ સફળતાપૂર્વક રિવિઝન ' + result.revision + ' તરીકે સેવ થયો.', 'success');
      if (this.currentScreen === 'products') this.filterProductsList(this.productSearchQuery || '');
      if (this.currentScreen === 'customers') this.filterCustomers();
    } else if (result && result.reason === 'conflict') {
      // Re-prompt if conflict happens
    } else {
      this.showToast(this.lang === 'en' ? 'Cloud write failed; local changes kept pending.' : 'ક્લાઉડ સેવ નિષ્ફળ; લોકલ ફેરફારો પેન્ડિંગ રખાયા.', 'warning');
    }
  }

  hidePreferenceConflictNotice() {
    this._lastPreferenceConflict = null;
    const banner = document.getElementById('preference-conflict-banner');
    if (banner) banner.innerHTML = '';
  }

  renderPreferenceConflictBannerHtml() {
    if (!this._lastPreferenceConflict) return '';
    const conflict = this._lastPreferenceConflict.conflictData;
    const cloudRev = (conflict && conflict.cloudRevision) ? conflict.cloudRevision : '?';
    return \`
      <div id="preference-conflict-banner" class="bg-amber-50 border border-amber-300 rounded-2xl p-3 flex items-center justify-between gap-2 shadow-xs mb-2">
        <div class="flex items-center space-x-2 min-w-0">
          <span class="text-base flex-shrink-0">⚠️</span>
          <div class="min-w-0">
            <h4 class="text-xs font-black text-amber-900 truncate">\${this.lang === 'en' ? 'Arrangement Conflict' : 'ક્રમ સિંક તકરાર'}</h4>
            <p class="text-[10px] text-amber-700 font-bold truncate">\${this.lang === 'en' ? 'Cloud has newer revision ' + cloudRev + '. Review conflict.' : 'ક્લાઉડમાં નવું રિવિઝન ' + cloudRev + ' મળ્યું. ઉકેલ કરો.'}</p>
          </div>
        </div>
        <button type="button" onclick="app.showPreferenceConflictModal()" class="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs rounded-xl shadow transition active:scale-95 flex-shrink-0 cursor-pointer">
          \${this.lang === 'en' ? 'Resolve' : 'ઉકેલો'}
        </button>
      </div>
    \`;
  }`;

if (!code.includes(sequenceBlockTarget)) {
  console.error('Target for sequence methods block not found!');
  process.exit(1);
}
code = code.replace(sequenceBlockTarget, sequenceBlockReplacement);
console.log('✓ Injected revision-controlled sequence methods and conflict resolution');

// Write out updated code to both web and android
const androidJsPath = path.resolve(__dirname, '../android-app/app/src/main/assets/app.js');
fs.writeFileSync(appJsPath, code, 'utf8');
fs.writeFileSync(androidJsPath, code, 'utf8');

console.log('New app.js written to frontend and android-app successfully!');
