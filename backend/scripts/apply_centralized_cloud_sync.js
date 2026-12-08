const fs = require('fs');

const appFile = 'frontend/public/app.js';
let code = fs.readFileSync(appFile, 'utf8');

// 1. Add getBusinessId, syncCloudData, setupFirestoreListeners
const cloudSyncMethods = `
  getBusinessId() {
    if (!this.user) return '6352790142';
    const raw = (this.user.username || this.user.mobile || this.user.email || '6352790142').trim().toLowerCase();
    if (raw.includes('admin') || raw.includes('veronicbyamrit')) return 'veronicbyamrit';
    return '6352790142';
  }

  async syncCloudData(direction = 'pull') {
    const businessId = this.getBusinessId();
    console.log(\`[Cloud Sync] Running sync (\${direction}) for businessId: \${businessId}...\`);

    let pulledFromFirestore = false;
    let pulledFromApi = false;

    // A. DIRECT CLOUD FIRESTORE SYNC
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        const bizRef = db.collection('businesses').doc(businessId);

        if (direction === 'pull' || direction === 'both') {
          // 1. Pull Members from Firestore
          const memSnap = await bizRef.collection('members').get();
          if (memSnap && !memSnap.empty) {
            const cloudMembers = [];
            memSnap.forEach(doc => {
              const d = doc.data();
              if (d && d.id) cloudMembers.push(d);
            });
            if (cloudMembers.length > 0) {
              this.membersCache = cloudMembers;
              this.saveMembersToStorage();
              pulledFromFirestore = true;
              console.log(\`[Cloud Sync] Pulled \${cloudMembers.length} members from Cloud Firestore\`);
            }
          }

          // 2. Pull Orders from Firestore
          const ordSnap = await bizRef.collection('orders').limit(200).get().catch(() => null);
          if (ordSnap && !ordSnap.empty) {
            const cloudOrders = [];
            ordSnap.forEach(doc => {
              const d = doc.data();
              if (d) cloudOrders.push(d);
            });
            if (cloudOrders.length > 0) {
              this.ordersCache = this.normalizeOrdersCache(cloudOrders);
              this.saveOrdersToStorage();
              pulledFromFirestore = true;
              console.log(\`[Cloud Sync] Pulled \${cloudOrders.length} orders from Cloud Firestore\`);
            }
          }
        }

        if (direction === 'push' || direction === 'both') {
          const batch = db.batch();
          (this.membersCache || []).forEach(m => {
            const ref = bizRef.collection('members').doc(String(m.id));
            batch.set(ref, m, { merge: true });
          });
          await batch.commit();
          console.log(\`[Cloud Sync] Pushed \${this.membersCache.length} members to Cloud Firestore\`);
        }
      } catch (err) {
        console.warn('[Cloud Sync Firestore Notice]', err.message);
      }
    }

    // B. BACKEND CENTRAL API SYNC
    if (!pulledFromFirestore || direction === 'both') {
      try {
        const apiBaseUrl = (this.apiBase || '/api').replace(/\\/+$/, '');
        const res = await fetch(\`\${apiBaseUrl}/sync/account-data?businessId=\${encodeURIComponent(businessId)}\`, {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        });
        if (res.ok) {
          const json = await res.json();
          if (json && json.success && json.data) {
            if (Array.isArray(json.data.members) && json.data.members.length > 0) {
              const currentMap = new Map((this.membersCache || []).map(m => [Number(m.id), m]));
              json.data.members.forEach(dbMem => {
                const id = Number(dbMem.id);
                if (currentMap.has(id)) {
                  const local = currentMap.get(id);
                  currentMap.set(id, {
                    ...local,
                    ...dbMem,
                    shift: local.shift || dbMem.shift || '',
                    balance: (local.balance !== undefined && local.balance > 0) ? local.balance : (dbMem.current_balance || 0)
                  });
                } else {
                  currentMap.set(id, {
                    id: dbMem.id,
                    member_code: dbMem.member_code,
                    full_name: dbMem.full_name,
                    mobile: dbMem.mobile || '',
                    village: dbMem.village || '',
                    balance: parseFloat(dbMem.current_balance || 0),
                    shift: dbMem.shift || '',
                    show_in_home: true,
                    selected_products: [1, 2, 3]
                  });
                }
              });
              this.membersCache = Array.from(currentMap.values());
              this.saveMembersToStorage();
              pulledFromApi = true;
              console.log(\`[Cloud Sync] Synced \${this.membersCache.length} members via Central Backend API\`);
            }

            if (Array.isArray(json.data.orders) && json.data.orders.length > 0 && (!this.ordersCache || this.ordersCache.length === 0)) {
              this.ordersCache = this.normalizeOrdersCache(json.data.orders);
              this.saveOrdersToStorage();
            }
          }
        }
      } catch (err) {
        console.warn('[Cloud Sync Backend API Notice]', err.message);
      }
    }

    if (this.currentScreen === 'dashboard') {
      const wrapper = document.getElementById('home-customers-list-wrapper');
      if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
    } else if (this.currentScreen === 'order' || this.currentScreen === 'view-orders') {
      this.filterOrdersList(this.ordersFilter.search || '');
    }

    return { pulledFromFirestore, pulledFromApi };
  }

  setupFirestoreListeners() {
    if (typeof window === 'undefined' || !window.firebase || !window.firebase.firestore) return;
    try {
      const db = window.firebase.firestore();
      const businessId = this.getBusinessId();

      if (this._firestoreUnsubs && Array.isArray(this._firestoreUnsubs)) {
        this._firestoreUnsubs.forEach(unsub => { try { unsub(); } catch(e) {} });
      }
      this._firestoreUnsubs = [];

      // 1. Members Realtime Listener
      const unsubMembers = db.collection('businesses').doc(businessId).collection('members')
        .onSnapshot(snapshot => {
          if (snapshot && !snapshot.empty) {
            const list = [];
            snapshot.forEach(d => list.push(d.data()));
            if (list.length > 0) {
              this.membersCache = list;
              this.saveMembersToStorage();
              if (this.currentScreen === 'dashboard') {
                const wrapper = document.getElementById('home-customers-list-wrapper');
                if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
              }
            }
          }
        }, err => console.warn('[Firestore Members Listener Notice]', err.message));
      this._firestoreUnsubs.push(unsubMembers);

      // 2. Orders Realtime Listener
      const unsubOrders = db.collection('businesses').doc(businessId).collection('orders')
        .onSnapshot(snapshot => {
          if (snapshot && !snapshot.empty) {
            const list = [];
            snapshot.forEach(d => list.push(d.data()));
            if (list.length > 0) {
              this.ordersCache = this.normalizeOrdersCache(list);
              this.saveOrdersToStorage();
              if (this.currentScreen === 'order' || this.currentScreen === 'view-orders') {
                this.filterOrdersList(this.ordersFilter.search || '');
              }
            }
          }
        }, err => console.warn('[Firestore Orders Listener Notice]', err.message));
      this._firestoreUnsubs.push(unsubOrders);

      console.log(\`[Cloud Sync] Firestore real-time snapshot listeners connected for business: \${businessId}\`);
    } catch (e) {
      console.warn('[Firestore Listeners Init Notice]', e && e.message);
    }
  }
`;

if (!code.includes('getBusinessId()')) {
  code = code.replace('saveMembersToStorage() {', cloudSyncMethods + '\n  saveMembersToStorage() {');
}

// 2. Update saveMembersToStorage to also push to Firestore in background
code = code.replace(
  `saveMembersToStorage() {
    const userKey = this.getUserDataKey();
    localStorage.setItem(\`amrit_members_user_\${userKey}\`, JSON.stringify(this.membersCache || []));
    localStorage.setItem('amrit_members_cache', JSON.stringify(this.membersCache || []));
  }`,
  `saveMembersToStorage() {
    const userKey = this.getUserDataKey();
    localStorage.setItem(\`amrit_members_user_\${userKey}\`, JSON.stringify(this.membersCache || []));
    localStorage.setItem('amrit_members_cache', JSON.stringify(this.membersCache || []));

    // Cloud Firestore Sync (Non-blocking)
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        const businessId = this.getBusinessId();
        const batch = db.batch();
        const bizRef = db.collection('businesses').doc(businessId);
        (this.membersCache || []).forEach(m => {
          if (m && m.id) {
            batch.set(bizRef.collection('members').doc(String(m.id)), m, { merge: true });
          }
        });
        batch.commit().catch(() => {});
      } catch (e) {}
    }
  }`
);

// 3. Update saveOrdersToStorage to also push to Firestore in background
code = code.replace(
  `saveOrdersToStorage() {
    const userKey = this.getUserDataKey();
    localStorage.setItem(\`amrit_orders_user_\${userKey}\`, JSON.stringify(this.ordersCache || []));
    localStorage.setItem('amrit_orders_cache', JSON.stringify(this.ordersCache || []));
  }`,
  `saveOrdersToStorage() {
    const userKey = this.getUserDataKey();
    localStorage.setItem(\`amrit_orders_user_\${userKey}\`, JSON.stringify(this.ordersCache || []));
    localStorage.setItem('amrit_orders_cache', JSON.stringify(this.ordersCache || []));

    // Cloud Firestore Sync (Non-blocking)
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        const businessId = this.getBusinessId();
        const bizRef = db.collection('businesses').doc(businessId);
        (this.ordersCache || []).slice(0, 50).forEach(o => {
          const ordId = String(o.order_no || o.id || Math.random());
          bizRef.collection('orders').doc(ordId).set(o, { merge: true }).catch(() => {});
        });
      } catch (e) {}
    }
  }`
);

// 4. Update handleLogin for Amrit Veronic to pull from cloud
const oldAmritLogin = `        this.isLoggedIn = true;
        this.currentScreen = 'dashboard';
        this.initUserScopedData();
        this.showToast('✅ Login Successful! Welcome Amrit Veronic', 'success');
        this.navigate('dashboard');
        return;`;

const newAmritLogin = `        this.isLoggedIn = true;
        this.currentScreen = 'dashboard';
        this.initUserScopedData();

        // PULL LATEST CLOUD DATA ON LOGIN (Ensures 2nd mobile has identical data)
        this.syncCloudData('pull').then(() => {
          this.setupFirestoreListeners();
          if (this.currentScreen === 'dashboard') {
            const wrapper = document.getElementById('home-customers-list-wrapper');
            if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
          }
        });

        this.showToast('✅ Login Successful! Welcome Amrit Veronic', 'success');
        this.navigate('dashboard');
        return;`;

if (code.includes(oldAmritLogin)) {
  code = code.replace(oldAmritLogin, newAmritLogin);
}

// 5. Update constructor to setup listeners if already logged in
const oldConstructorEnd = `    this.initUserScopedData();
  }`;

const newConstructorEnd = `    this.initUserScopedData();
    if (this.isLoggedIn) {
      setTimeout(() => {
        this.syncCloudData('pull').catch(() => {});
        this.setupFirestoreListeners();
      }, 500);
    }
  }`;

if (code.includes(oldConstructorEnd)) {
  code = code.replace(oldConstructorEnd, newConstructorEnd);
}

// 6. Ensure Report Action Buttons ALWAYS stay in one row with flex-nowrap and style
code = code.replace(
  '<div class="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none py-1 flex-nowrap w-full">',
  '<div class="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none py-1 flex-nowrap w-full" style="display:flex !important; flex-wrap:nowrap !important; white-space:nowrap !important;">'
);

fs.writeFileSync(appFile, code, 'utf8');
console.log('Patched frontend/public/app.js successfully with Centralized Cloud Sync!');
