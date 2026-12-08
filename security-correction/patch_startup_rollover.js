const fs = require('fs');
const crypto = require('crypto');

let src = fs.readFileSync('E:/Amrit/Amrit/android-app/app/src/main/assets/app.js', 'utf8');

// 1. Constructor replacement
const oldConstructorTarget = `    this.ordersFilter = { session: 'all', search: '', date: '', tab: 'active', historyDate: 'all' };
    this.setupMidnightScheduler();
    this.checkAndPerformMidnightReset(false);
    this.invoiceCounter = parseInt(localStorage.getItem('amrit_invoice_counter') || '1', 10);
    this.membersCache = [];
    this.ordersCache = [];

    this.loadProductsFromStorage();
    this.initUserScopedData();
    if (this.isLoggedIn) {
      setTimeout(() => {
        this.syncCloudData('pull').catch(() => { });
        this.setupFirestoreListeners();
        this.initOfflineStore();
      }, 500);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        console.log('[Network Online] Syncing pending offline drafts...');
        this.syncPendingOfflineDrafts().catch(() => { });
      });
    }`;

const newConstructor = `    this.ordersFilter = { session: 'all', search: '', date: '', tab: 'active', historyDate: 'all' };
    this.invoiceCounter = parseInt(localStorage.getItem('amrit_invoice_counter') || '1', 10);
    this.membersCache = [];
    this.ordersCache = [];

    // Step 1: Initialize tenant context and load persisted local products, members, and orders
    this.loadProductsFromStorage();
    this.initUserScopedData();

    // Step 2: Initialize offline storage (OfflineDraftStore) immediately so offline drafts are ready
    this.initOfflineStore();

    // Step 3: Run startup business-date transition check and scheduler ONLY after local state is fully loaded
    this.setupMidnightScheduler();
    this.checkAndPerformMidnightReset(false);

    // Step 4: Background cloud sync and event listeners
    if (this.isLoggedIn) {
      setTimeout(() => {
        this.syncCloudData('pull').catch(() => { });
        this.setupFirestoreListeners();
      }, 500);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        console.log('[Network Online] Syncing pending offline drafts and verifying archival...');
        this.syncPendingOfflineDrafts().catch(() => { });
        this.archivePreviousDayOrders();
      });
    }`;

if (!src.includes(oldConstructorTarget)) {
  console.error('Old constructor target not found!');
  process.exit(1);
}
src = src.replace(oldConstructorTarget, newConstructor);

// 2. Cloud sync order merge replacement
const oldCloudSyncOrders = `          if (ordSnap && !ordSnap.empty) {
            const cloudOrders = [];
            ordSnap.forEach(doc => {
              const d = doc.data();
              if (d) cloudOrders.push(d);
            });
            if (cloudOrders.length > 0) {
              this.ordersCache = this.normalizeOrdersCache(cloudOrders);
              this.saveOrdersToStorage(false);
              pulledFromFirestore = true;
              console.log(\`[Cloud Sync] Pulled \${cloudOrders.length} orders for distributor \${distId}\`);
            }
          }`;

const newCloudSyncOrders = `          if (ordSnap && !ordSnap.empty) {
            const cloudOrders = [];
            ordSnap.forEach(doc => {
              const d = doc.data();
              if (d) cloudOrders.push(d);
            });
            if (cloudOrders.length > 0) {
              const normalizedCloud = this.normalizeOrdersCache(cloudOrders);
              // Merge cloud orders with local cache without overwriting current-day un-synced orders
              const localMap = new Map();
              (this.ordersCache || []).forEach(lo => {
                const key = lo.order_no || lo.id || lo.draft_id;
                if (key) localMap.set(String(key), lo);
              });
              normalizedCloud.forEach(co => {
                const key = co.order_no || co.id;
                if (!key || !localMap.has(String(key))) {
                  if (key) localMap.set(String(key), co);
                } else {
                  const existing = localMap.get(String(key));
                  localMap.set(String(key), { ...co, ...existing });
                }
              });
              this.ordersCache = Array.from(localMap.values());
              this.saveOrdersToStorage(false);
              pulledFromFirestore = true;
              console.log(\`[Cloud Sync] Merged \${cloudOrders.length} orders for distributor \${distId}\`);
            }
          }`;

if (!src.includes(oldCloudSyncOrders)) {
  console.error('Old cloud sync orders target not found!');
  process.exit(1);
}
src = src.replace(oldCloudSyncOrders, newCloudSyncOrders);

// 3. initOfflineStore replacement
const oldInitOffline = `  initOfflineStore() {
    if (typeof window !== 'undefined' && window.OfflineDraftStore) {
      try {
        const distId = this.getDistributorId();
        const authUid = (this.user && this.user.uid) || (window.firebase && window.firebase.auth && window.firebase.auth().currentUser ? window.firebase.auth().currentUser.uid : null);
        if (distId) {
          this.offlineStore = new window.OfflineDraftStore(distId, authUid);
          setTimeout(() => {
            this.syncPendingOfflineDrafts().catch(() => { });
          }, 1000);
        }
      } catch (e) {
        console.warn('[OfflineDraftStore Init]', e);
      }
    }
  }`;

const newInitOffline = `  initOfflineStore() {
    const DraftStore = (typeof window !== 'undefined' && window.OfflineDraftStore) ? window.OfflineDraftStore : (typeof global !== 'undefined' ? global.OfflineDraftStore : null);
    if (DraftStore) {
      try {
        const distId = this.getDistributorId();
        const authUid = (this.user && this.user.uid) || (typeof window !== 'undefined' && window.firebase && window.firebase.auth && window.firebase.auth().currentUser ? window.firebase.auth().currentUser.uid : null);
        if (distId) {
          this.offlineStore = new DraftStore(distId, authUid);
          setTimeout(() => {
            this.syncPendingOfflineDrafts().catch(() => { });
          }, 1000);
        }
      } catch (e) {
        console.warn('[OfflineDraftStore Init]', e);
      }
    }
  }`;

if (!src.includes(oldInitOffline)) {
  console.error('Old initOfflineStore target not found!');
  process.exit(1);
}
src = src.replace(oldInitOffline, newInitOffline);

// 4. checkAndPerformMidnightReset & archivePreviousDayOrders replacement
const oldMidnightReset = `  // Midnight Transition Check & Daily Order Reset
  checkAndPerformMidnightReset(forceNotify = false) {
    const todayIST = this.getBusinessDate();
    const storedDate = localStorage.getItem('amrit_current_business_date');

    if (!storedDate) {
      localStorage.setItem('amrit_current_business_date', todayIST);
      return false;
    }

    if (storedDate !== todayIST) {
      console.log(\`[Midnight Reset Triggered] Advancing business date from \${storedDate} to \${todayIST}\`);
      const count = this.archivePreviousDayOrders(storedDate);
      localStorage.setItem('amrit_current_business_date', todayIST);

      if (forceNotify || count > 0) {
        this.showToast(\`🌙 મધ્યરાત્રિ 12:00 AM: ગત દિવસના \${count} ઓર્ડર્સ ઈતિહાસમાં સુરક્ષિત સેવ થયા. આજનો નવો દિવસ શરૂ થયો (00 Orders)!\`, 'info');
      }

      // Live update if currently viewing orders or dashboard
      if (['view-orders', 'orders', 'dashboard', 'order'].includes(this.currentScreen)) {
        this.render();
      }
      return true;
    }
    return false;
  }

  // Archive past orders into permanent history
  archivePreviousDayOrders(prevDate) {
    const todayIST = this.getBusinessDate();
    let archivedCount = 0;
    const nowIso = new Date().toISOString();

    (this.ordersCache || []).forEach(o => {
      const ordDate = this.getOrderBusinessDate(o);
      // Strictly archive orders strictly prior to current IST date
      const isPast = ordDate ? (ordDate < todayIST) : false;
      if (isPast && !o.is_archived) {
        o.is_archived = true;
        o.archived_at = nowIso;
        archivedCount++;
      }
    });

    if (archivedCount > 0) {
      this.saveOrdersToStorage();
      try {
        const distId = this.getDistributorId ? this.getDistributorId() : (this.distributorId || 'DIST-01');
        fetch('/api/orders/midnight-archive', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-distributor-id': distId,
            'x-center-id': distId
          },
          body: JSON.stringify({ center_id: distId, distributor_id: distId, today_ist: todayIST })
        }).catch(() => { });
      } catch (e) { }
    }
    return archivedCount;
  }`;

const newMidnightReset = `  // Midnight Transition Check & Daily Order Reset
  checkAndPerformMidnightReset(forceNotify = false) {
    const todayIST = this.getBusinessDate();
    const storedDate = localStorage.getItem('amrit_current_business_date');

    if (!storedDate) {
      if (!this.ordersCache || this.ordersCache.length === 0) {
        const userKey = this.getUserDataKey();
        const savedOrders = localStorage.getItem(\`amrit_orders_user_\${userKey}\`);
        if (savedOrders) {
          try { this.ordersCache = this.normalizeOrdersCache(JSON.parse(savedOrders)); } catch (e) { }
        }
      }
      this.archivePreviousDayOrders(null);
      localStorage.setItem('amrit_current_business_date', todayIST);
      return false;
    }

    if (storedDate !== todayIST) {
      console.log(\`[Midnight Reset Triggered] Advancing business date from \${storedDate} to \${todayIST}\`);
      // Safely perform archival of previous day orders BEFORE advancing stored business date
      const count = this.archivePreviousDayOrders(storedDate);

      // Advance stored business date ONLY AFTER rollover operation has been recorded
      localStorage.setItem('amrit_current_business_date', todayIST);

      // Reset daily order-entry state for fresh operational start
      this.initOrderItems(true);
      if (this.orderState) {
        this.orderState.baki = 0;
        this.orderState.bakiFull = false;
        this.orderState.bakiUserEdited = false;
      }

      if (forceNotify || count > 0) {
        this.showToast(\`🌙 મધ્યરાત્રિ 12:00 AM: ગત દિવસના \${count} ઓર્ડર્સ ઈતિહાસમાં સુરક્ષિત સેવ થયા. આજનો નવો દિવસ શરૂ થયો (00 Orders)!\`, 'info');
      }

      // Live update if currently viewing orders, dashboard, or reports
      if (['view-orders', 'orders', 'dashboard', 'order', 'reports'].includes(this.currentScreen)) {
        this.render();
      }
      return true;
    }
    return false;
  }

  // Archive past orders into permanent history
  archivePreviousDayOrders(prevDate = null) {
    const todayIST = this.getBusinessDate();
    let archivedCount = 0;
    const nowIso = new Date().toISOString();

    (this.ordersCache || []).forEach(o => {
      const ordDate = this.getOrderBusinessDate(o);
      // Strictly archive orders strictly prior to current IST date
      const isPast = ordDate ? (ordDate < todayIST) : false;
      if (isPast && !o.is_archived) {
        o.is_archived = true;
        o.archived_at = nowIso;
        archivedCount++;
      }
    });

    if (archivedCount > 0) {
      this.saveOrdersToStorage(false);
    }

    // Call server-side archival if token is available
    if (this.token && typeof fetch !== 'undefined') {
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': \`Bearer \${this.token}\`
      };
      fetch(this.apiBase + '/orders/midnight-archive', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          before_date: todayIST
        })
      }).catch(err => {
        console.warn('[Midnight Server Archive]', err);
      });
    }
    return archivedCount;
  }`;

if (!src.includes(oldMidnightReset)) {
  console.error('Old midnight reset target not found!');
  process.exit(1);
}
src = src.replace(oldMidnightReset, newMidnightReset);

// Write to both files
fs.writeFileSync('E:/Amrit/Amrit/android-app/app/src/main/assets/app.js', src, 'utf8');
fs.writeFileSync('E:/Amrit/Amrit/frontend/public/app.js', src, 'utf8');

const h1 = crypto.createHash('sha256').update(fs.readFileSync('E:/Amrit/Amrit/android-app/app/src/main/assets/app.js')).digest('hex');
const h2 = crypto.createHash('sha256').update(fs.readFileSync('E:/Amrit/Amrit/frontend/public/app.js')).digest('hex');

console.log('Assets SHA256:  ', h1);
console.log('Frontend SHA256:', h2);
console.log('Bit-for-bit match:', h1 === h2);
