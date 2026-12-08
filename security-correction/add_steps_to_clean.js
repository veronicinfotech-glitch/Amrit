const fs = require('fs');
const path = require('path');

const targetScript = path.resolve(__dirname, 'patch_app_clean.js');
let patchScript = fs.readFileSync(targetScript, 'utf8');

const step14_15_16 = `
// 14. Constructor sequence reordering for startup rollover
const oldConstructorTarget = [
  "    this.ordersFilter = { session: 'all', search: '', date: '', tab: 'active', historyDate: 'all' };",
  "    this.setupMidnightScheduler();",
  "    this.checkAndPerformMidnightReset(false);",
  "    this.invoiceCounter = parseInt(localStorage.getItem('amrit_invoice_counter') || '1', 10);",
  "    this.membersCache = [];",
  "    this.ordersCache = [];",
  "",
  "    this.loadProductsFromStorage();",
  "    this.initUserScopedData();",
  "    if (this.isLoggedIn) {",
  "      setTimeout(() => {",
  "        this.syncCloudData('pull').catch(() => { });",
  "        this.setupFirestoreListeners();",
  "        this.initOfflineStore();",
  "      }, 500);",
  "    }",
  "    if (typeof window !== 'undefined') {",
  "      window.addEventListener('online', () => {",
  "        console.log('[Network Online] Syncing pending offline drafts...');",
  "        this.syncPendingOfflineDrafts().catch(() => { });",
  "      });",
  "    }"
].join('\\n');

const newConstructor = [
  "    this.ordersFilter = { session: 'all', search: '', date: '', tab: 'active', historyDate: 'all' };",
  "    this.invoiceCounter = parseInt(localStorage.getItem('amrit_invoice_counter') || '1', 10);",
  "    this.membersCache = [];",
  "    this.ordersCache = [];",
  "",
  "    // Step 1: Initialize tenant context and load persisted local products, members, and orders",
  "    this.loadProductsFromStorage();",
  "    this.initUserScopedData();",
  "",
  "    // Step 2: Initialize offline storage (OfflineDraftStore) immediately so offline drafts are ready",
  "    this.initOfflineStore();",
  "",
  "    // Step 3: Run startup business-date transition check and scheduler ONLY after local state is fully loaded",
  "    this.setupMidnightScheduler();",
  "    this.checkAndPerformMidnightReset(false);",
  "",
  "    // Step 4: Background cloud sync and event listeners",
  "    if (this.isLoggedIn) {",
  "      setTimeout(() => {",
  "        this.syncCloudData('pull').catch(() => { });",
  "        this.setupFirestoreListeners();",
  "      }, 500);",
  "    }",
  "    if (typeof window !== 'undefined') {",
  "      window.addEventListener('online', () => {",
  "        console.log('[Network Online] Syncing pending offline drafts and verifying archival...');",
  "        this.syncPendingOfflineDrafts().catch(() => { });",
  "        this.archivePreviousDayOrders();",
  "      });",
  "    }"
].join('\\n');

if (!code.includes(oldConstructorTarget)) {
  console.error('Failed to locate oldConstructorTarget in code');
  process.exit(1);
}
code = code.replace(oldConstructorTarget, newConstructor);

// 15. initOfflineStore DraftStore lookup support
const oldInitOffline = [
  "  initOfflineStore() {",
  "    if (typeof window !== 'undefined' && window.OfflineDraftStore) {",
  "      try {",
  "        const distId = this.getDistributorId();",
  "        const authUid = (this.user && this.user.uid) || (window.firebase && window.firebase.auth && window.firebase.auth().currentUser ? window.firebase.auth().currentUser.uid : null);",
  "        if (distId) {",
  "          this.offlineStore = new window.OfflineDraftStore(distId, authUid);",
  "          setTimeout(() => {",
  "            this.syncPendingOfflineDrafts().catch(() => { });",
  "          }, 1000);",
  "        }",
  "      } catch (e) {",
  "        console.warn('[OfflineDraftStore Init]', e);",
  "      }",
  "    }",
  "  }"
].join('\\n');

const newInitOffline = [
  "  initOfflineStore() {",
  "    const DraftStore = (typeof window !== 'undefined' && window.OfflineDraftStore) ? window.OfflineDraftStore : (typeof global !== 'undefined' ? global.OfflineDraftStore : null);",
  "    if (DraftStore) {",
  "      try {",
  "        const distId = this.getDistributorId();",
  "        const authUid = (this.user && this.user.uid) || (typeof window !== 'undefined' && window.firebase && window.firebase.auth && window.firebase.auth().currentUser ? window.firebase.auth().currentUser.uid : null);",
  "        if (distId) {",
  "          this.offlineStore = new DraftStore(distId, authUid);",
  "          setTimeout(() => {",
  "            this.syncPendingOfflineDrafts().catch(() => { });",
  "          }, 1000);",
  "        }",
  "      } catch (e) {",
  "        console.warn('[OfflineDraftStore Init]', e);",
  "      }",
  "    }",
  "  }"
].join('\\n');

if (!code.includes(oldInitOffline)) {
  console.error('Failed to locate oldInitOffline in code');
  process.exit(1);
}
code = code.replace(oldInitOffline, newInitOffline);

// 16. syncCloudData non-destructive order merge
const oldCloudSyncOrders = [
  "          if (ordSnap && !ordSnap.empty) {",
  "            const cloudOrders = [];",
  "            ordSnap.forEach(doc => {",
  "              const d = doc.data();",
  "              if (d) cloudOrders.push(d);",
  "            });",
  "            if (cloudOrders.length > 0) {",
  "              this.ordersCache = this.normalizeOrdersCache(cloudOrders);",
  "              this.saveOrdersToStorage(false);",
  "              pulledFromFirestore = true;",
  "              console.log(\`[Cloud Sync] Pulled \${cloudOrders.length} orders for distributor \${distId}\`);",
  "            }",
  "          }"
].join('\\n');

const newCloudSyncOrders = [
  "          if (ordSnap && !ordSnap.empty) {",
  "            const cloudOrders = [];",
  "            ordSnap.forEach(doc => {",
  "              const d = doc.data();",
  "              if (d) cloudOrders.push(d);",
  "            });",
  "            if (cloudOrders.length > 0) {",
  "              const normalizedCloud = this.normalizeOrdersCache(cloudOrders);",
  "              // Merge cloud orders with local cache without overwriting current-day un-synced orders",
  "              const localMap = new Map();",
  "              (this.ordersCache || []).forEach(lo => {",
  "                const key = lo.order_no || lo.id || lo.draft_id;",
  "                if (key) localMap.set(String(key), lo);",
  "              });",
  "              normalizedCloud.forEach(co => {",
  "                const key = co.order_no || co.id;",
  "                if (!key || !localMap.has(String(key))) {",
  "                  if (key) localMap.set(String(key), co);",
  "                } else {",
  "                  const existing = localMap.get(String(key));",
  "                  localMap.set(String(key), { ...co, ...existing });",
  "                }",
  "              });",
  "              this.ordersCache = Array.from(localMap.values());",
  "              this.saveOrdersToStorage(false);",
  "              pulledFromFirestore = true;",
  "              console.log(\`[Cloud Sync] Merged \${cloudOrders.length} orders for distributor \${distId}\`);",
  "            }",
  "          }"
].join('\\n');

if (!code.includes(oldCloudSyncOrders)) {
  console.error('Failed to locate oldCloudSyncOrders in code');
  process.exit(1);
}
code = code.replace(oldCloudSyncOrders, newCloudSyncOrders);
`;

const anchor = "console.log('Validating JS syntax of patched code...');";
if (!patchScript.includes(anchor)) {
  console.error('Anchor not found in patchScript');
  process.exit(1);
}

patchScript = patchScript.replace(anchor, step14_15_16 + '\n' + anchor);
fs.writeFileSync(targetScript, patchScript, 'utf8');
console.log('Successfully added Steps 14, 15, and 16 to patch_app_clean.js');
