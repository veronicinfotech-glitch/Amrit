const fs = require('fs');
const path = require('path');

const filePath = path.resolve('e:/Amrit/Amrit/frontend/public/app.js');
let code = fs.readFileSync(filePath, 'utf8');

console.log('App.js length before part 2:', code.length);

// -------------------------------------------------------------
// 1. UPDATE getBusinessId, syncCloudData, setupFirestoreListeners, saveMembersToStorage
// -------------------------------------------------------------
const oldSyncSectionTarget = `  getBusinessId() {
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
                    shift: (local && local.shift) ? local.shift : (dbMem.shift || ''),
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

  saveMembersToStorage() {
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
  }`;

const newSyncSectionCode = `  getBusinessId() {
    const distId = this.getDistributorId();
    return distId || 'DIST-01';
  }

  async syncCloudData(direction = 'pull') {
    const distId = this.getDistributorId();
    console.log(\`[Cloud Sync] Running sync (\${direction}) for distributor: \${distId}...\`);

    let pulledFromFirestore = false;

    // DIRECT CLOUD FIRESTORE MULTI-DISTRIBUTOR SYNC
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();

        if (direction === 'pull' || direction === 'both') {
          // 1. Pull Distributor Customer Roster from Firestore
          const custSnap = await db.collection('distributor_customers')
            .where('distributor_id', '==', distId)
            .where('status', '==', 'active')
            .get();

          if (custSnap && !custSnap.empty) {
            const cloudMembers = [];
            custSnap.forEach(doc => {
              const d = doc.data();
              if (d && (d.customer_id !== undefined)) {
                cloudMembers.push({
                  id: d.customer_id,
                  member_code: d.customer_code || \`CUST-\${String(d.customer_id).padStart(4, '0')}\`,
                  full_name: d.customer_name || d.name || 'ગ્રાહક',
                  mobile: d.mobile || '',
                  village: d.village || '',
                  shift: d.shift || '',
                  balance: parseFloat(d.current_balance || 0),
                  total_jama: parseFloat(d.total_jama || 0),
                  total_baki: parseFloat(d.total_baki || 0),
                  selected_products: d.selected_products || [1, 2, 3],
                  show_in_home: d.show_in_home !== false,
                  is_private: d.is_private === true,
                  status: d.status || 'active'
                });
              }
            });
            if (cloudMembers.length > 0) {
              this.membersCache = cloudMembers;
              this.saveMembersToStorage(false);
              pulledFromFirestore = true;
              console.log(\`[Cloud Sync] Pulled \${cloudMembers.length} customers for distributor \${distId}\`);
            }
          }

          // 2. Pull Distributor Orders from Firestore
          const ordSnap = await db.collection('orders')
            .where('distributor_id', '==', distId)
            .limit(100)
            .get()
            .catch(() => null);

          if (ordSnap && !ordSnap.empty) {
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
          }
        }

        if (direction === 'push' || direction === 'both') {
          this.saveMembersToStorage(true);
        }
      } catch (err) {
        console.warn('[Cloud Sync Firestore Notice]', err.message);
      }
    }

    if (this.currentScreen === 'dashboard') {
      const wrapper = document.getElementById('home-customers-list-wrapper');
      if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
    } else if (this.currentScreen === 'order' || this.currentScreen === 'view-orders') {
      this.filterOrdersList(this.ordersFilter?.search || '');
    }

    return { pulledFromFirestore, pulledFromApi: false };
  }

  setupFirestoreListeners() {
    if (typeof window === 'undefined' || !window.firebase || !window.firebase.firestore) return;
    try {
      const db = window.firebase.firestore();
      const distId = this.getDistributorId();
      const isAdmin = this.isAdminUser();

      if (this._firestoreUnsubs && Array.isArray(this._firestoreUnsubs)) {
        this._firestoreUnsubs.forEach(unsub => { try { unsub(); } catch(e) {} });
      }
      this._firestoreUnsubs = [];

      // 1. Shared Products Realtime Listener
      try {
        const unsubProducts = db.collection('products')
          .onSnapshot(snapshot => {
            if (snapshot && !snapshot.empty) {
              const cloudProds = [];
              snapshot.forEach(doc => {
                const d = doc.data();
                if (d && d.product_code) {
                  cloudProds.push({
                    id: d.id || (cloudProds.length + 1),
                    product_code: d.product_code,
                    code: d.product_code,
                    nameGu: d.name_gu,
                    nameEn: d.name_en || d.name_gu,
                    rate: parseFloat(d.retailer !== undefined ? d.retailer : (d.rate || d.mrp || 0)),
                    mrp: parseFloat(d.mrp || 0),
                    ada: parseFloat(d.ada || 0),
                    retailer: parseFloat(d.retailer !== undefined ? d.retailer : (d.rate || d.mrp || 0)),
                    packType: d.pack_type || '500 ml',
                    baseQuantity: parseFloat(d.base_quantity || 1),
                    qty: parseFloat(d.base_quantity || 1),
                    defaultFat: parseFloat(d.default_fat || 4.0),
                    defaultSnf: parseFloat(d.default_snf || 8.5),
                    is_active: d.is_active !== false,
                    isFavorite: d.is_favorite !== false,
                    image: d.image_url || 'images/pro1.jpeg'
                  });
                }
              });
              if (cloudProds.length > 0) {
                this.products = cloudProds;
                localStorage.setItem('amrit_products_cache', JSON.stringify(cloudProds));
              }
            }
          }, err => console.warn('[Firestore Products Listener Notice]', err.message));
        this._firestoreUnsubs.push(unsubProducts);
      } catch(e) {}

      // 2. Distributor-Isolated Customers Realtime Listener
      if (distId && !isAdmin) {
        try {
          const unsubCustomers = db.collection('distributor_customers')
            .where('distributor_id', '==', distId)
            .where('status', '==', 'active')
            .onSnapshot(snapshot => {
              if (snapshot && !snapshot.empty) {
                const list = [];
                snapshot.forEach(doc => {
                  const d = doc.data();
                  list.push({
                    id: d.customer_id,
                    member_code: d.customer_code || \`CUST-\${String(d.customer_id).padStart(4, '0')}\`,
                    full_name: d.customer_name || d.name || 'ગ્રાહક',
                    mobile: d.mobile || '',
                    village: d.village || '',
                    shift: d.shift || '',
                    balance: parseFloat(d.current_balance || 0),
                    total_jama: parseFloat(d.total_jama || 0),
                    total_baki: parseFloat(d.total_baki || 0),
                    selected_products: d.selected_products || [1, 2, 3],
                    show_in_home: d.show_in_home !== false,
                    is_private: d.is_private === true,
                    status: d.status || 'active'
                  });
                });
                if (list.length > 0) {
                  this.membersCache = list;
                  const userKey = this.getUserDataKey();
                  localStorage.setItem(\`amrit_members_user_\${userKey}\`, JSON.stringify(list));
                  if (this.currentScreen === 'dashboard') {
                    const wrapper = document.getElementById('home-customers-list-wrapper');
                    if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
                  } else if (this.currentScreen === 'customers') {
                    this.filterCustomers();
                  }
                }
              }
            }, err => console.warn('[Firestore Customers Listener Notice]', err.message));
          this._firestoreUnsubs.push(unsubCustomers);
        } catch(e) {}

        // 3. Distributor-Isolated Orders Realtime Listener
        try {
          const unsubOrders = db.collection('orders')
            .where('distributor_id', '==', distId)
            .onSnapshot(snapshot => {
              if (snapshot && !snapshot.empty) {
                const list = [];
                snapshot.forEach(d => list.push(d.data()));
                if (list.length > 0) {
                  this.ordersCache = this.normalizeOrdersCache(list);
                  const userKey = this.getUserDataKey();
                  localStorage.setItem(\`amrit_orders_user_\${userKey}\`, JSON.stringify(this.ordersCache));
                  if (this.currentScreen === 'order' || this.currentScreen === 'view-orders') {
                    this.filterOrdersList(this.ordersFilter?.search || '');
                  }
                }
              }
            }, err => console.warn('[Firestore Orders Listener Notice]', err.message));
          this._firestoreUnsubs.push(unsubOrders);
        } catch(e) {}
      }

      console.log(\`[Cloud Sync] Firestore real-time snapshot listeners connected for distributor: \${distId}\`);
    } catch (e) {
      console.warn('[Firestore Listeners Init Notice]', e && e.message);
    }
  }

  saveMembersToStorage(syncToFirestore = true) {
    const userKey = this.getUserDataKey();
    localStorage.setItem(\`amrit_members_user_\${userKey}\`, JSON.stringify(this.membersCache || []));
    localStorage.setItem('amrit_members_cache', JSON.stringify(this.membersCache || []));

    // Cloud Firestore Sync (Non-blocking batch write to distributor_customers)
    if (syncToFirestore && typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        const distId = this.getDistributorId();
        if (distId && this.membersCache && this.membersCache.length > 0) {
          const batch = db.batch();
          this.membersCache.slice(0, 50).forEach(m => {
            const assignmentId = \`\${distId}_\${m.id}\`;
            const ref = db.collection('distributor_customers').doc(assignmentId);
            batch.set(ref, {
              distributor_id: distId,
              customer_id: m.id,
              customer_code: m.member_code || \`CUST-\${String(m.id).padStart(4, '0')}\`,
              customer_name: m.full_name,
              mobile: m.mobile || '',
              village: m.village || '',
              shift: m.shift || '',
              current_balance: parseFloat(m.balance || 0),
              total_jama: parseFloat(m.total_jama || 0),
              total_baki: parseFloat(m.total_baki || 0),
              selected_products: m.selected_products || [1, 2, 3],
              show_in_home: m.show_in_home !== false,
              is_private: m.is_private === true,
              status: m.status || 'active',
              updated_at: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });
          });
          batch.commit().catch(e => console.warn('[Batch Customers Save Notice]', e.message));
        }
      } catch (e) {}
    }
  }`;

if (code.includes(oldSyncSectionTarget)) {
  code = code.replace(oldSyncSectionTarget, newSyncSectionCode);
  console.log('✓ Replaced syncCloudData, setupFirestoreListeners, and saveMembersToStorage');
} else {
  console.warn('⚠️ Could not match oldSyncSectionTarget!');
}

// -------------------------------------------------------------
// 2. UPDATE saveOrdersToStorage
// -------------------------------------------------------------
const oldSaveOrdersTarget = `  saveOrdersToStorage() {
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
  }`;

const newSaveOrdersCode = `  saveOrdersToStorage(syncToFirestore = true) {
    const userKey = this.getUserDataKey();
    localStorage.setItem(\`amrit_orders_user_\${userKey}\`, JSON.stringify(this.ordersCache || []));
    localStorage.setItem('amrit_orders_cache', JSON.stringify(this.ordersCache || []));

    // Cloud Firestore Sync (Non-blocking to orders collection)
    if (syncToFirestore && typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        const distId = this.getDistributorId();
        (this.ordersCache || []).slice(0, 30).forEach(o => {
          const ordId = String(o.order_no || o.orderId || o.id);
          if (ordId) {
            db.collection('orders').doc(ordId).set({
              order_no: ordId,
              distributor_id: distId,
              customer_id: o.member_id || o.customerId || 1,
              customer_code: o.member_code || o.customerId || '',
              customer_name: o.member_name || o.customerName || '',
              session: (o.session || 'morning').toLowerCase() === 'evening' ? 'evening' : 'morning',
              order_date: o.date || this.getBusinessDate(),
              items: o.items || [],
              status: o.status || 'completed',
              is_archived: o.is_archived ? 1 : 0,
              total_amount: parseFloat(o.grandTotal || o.amount || 0),
              grand_total: parseFloat(o.grandTotal || o.amount || 0),
              paid_amount: parseFloat(o.paidAmount || 0),
              remaining_balance: parseFloat(o.remainingBalance || 0),
              total_items: Array.isArray(o.items) ? o.items.length : 1,
              updated_at: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true }).catch(e => console.warn('[Order Save Notice]', e.message));
          }
        });
      } catch (e) {}
    }
  }`;

if (code.includes(oldSaveOrdersTarget)) {
  code = code.replace(oldSaveOrdersTarget, newSaveOrdersCode);
  console.log('✓ Replaced saveOrdersToStorage');
} else {
  console.warn('⚠️ Could not match oldSaveOrdersTarget!');
}

// -------------------------------------------------------------
// 3. UPDATE saveCustomerModalChanges
// -------------------------------------------------------------
const oldSaveCustModalTarget = `    // Firebase Firestore Sync
    try {
      if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
        const db = window.firebase.firestore();
        const userUid = window.currentUserDocId || (this.currentUser && this.currentUser.uid) || 'default_user';
        await db.collection('users').doc(userUid).collection('members').doc(String(m.id)).set({
          id: m.id,
          member_code: m.member_code,
          full_name: m.full_name,
          mobile: m.mobile,
          village: m.village,
          shift: m.shift,
          selected_products: m.selected_products,
          show_in_home: m.show_in_home,
          updated_at: new Date().toISOString()
        }, { merge: true });
      }
    } catch(fbErr) {
      console.warn('Firebase customer save error:', fbErr);
    }`;

const newSaveCustModalCode = `    // Firebase Firestore Sync (Direct to distributor_customers)
    try {
      if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
        const db = window.firebase.firestore();
        const distId = this.getDistributorId();
        const assignmentId = \`\${distId}_\${m.id}\`;
        await db.collection('distributor_customers').doc(assignmentId).set({
          distributor_id: distId,
          customer_id: m.id,
          customer_code: m.member_code || \`CUST-\${String(m.id).padStart(4, '0')}\`,
          customer_name: m.full_name,
          mobile: m.mobile || '',
          village: m.village || '',
          shift: m.shift || '',
          selected_products: m.selected_products || [],
          show_in_home: m.show_in_home !== false,
          current_balance: parseFloat(m.balance || 0),
          total_jama: parseFloat(m.total_jama || 0),
          total_baki: parseFloat(m.total_baki || 0),
          is_private: m.is_private === true,
          status: 'active',
          updated_at: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      }
    } catch(fbErr) {
      console.warn('Firebase customer save error:', fbErr);
    }`;

if (code.includes(oldSaveCustModalTarget)) {
  code = code.replace(oldSaveCustModalTarget, newSaveCustModalCode);
  console.log('✓ Replaced saveCustomerModalChanges firestore target');
} else {
  console.warn('⚠️ Could not match oldSaveCustModalTarget!');
}

// -------------------------------------------------------------
// 4. ADD deactivateCustomer and addPrivateCustomer methods
// -------------------------------------------------------------
const customerMethodsInsertPoint = `  async saveCustomerModalChanges() {`;
const newCustomerManagementMethods = `  async deactivateCustomer(memberId) {
    const distId = this.getDistributorId();
    const m = (this.membersCache || []).find(x => String(x.id) === String(memberId));
    if (!m) return;
    if (!confirm(\`શું તમે ખરેખર "\${m.full_name}" ને તમારા ડિસ્ટ્રિબ્યુટર લિસ્ટમાંથી દૂર કરવા માંગો છો?\\n(નોંધ: આ ફક્ત તમારા ખાતામાંથી દૂર થશે. અન્ય ડિસ્ટ્રિબ્યુટર્સ કે મુખ્ય ડેટાબેઝ પર અસર થશે નહીં)\`)) return;

    m.status = 'inactive';
    this.membersCache = this.membersCache.filter(x => String(x.id) !== String(memberId));
    this.saveMembersToStorage(false);

    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        await db.collection('distributor_customers').doc(\`\${distId}_\${memberId}\`).update({
          status: 'inactive',
          updated_at: firebase.firestore.FieldValue.serverTimestamp()
        });
      } catch(e) {
        console.warn('[Deactivate Customer Notice]', e);
      }
    }
    this.closeModal();
    this.filterCustomers();
    this.showToast(\`ગ્રાહક "\${m.full_name}" તમારા લિસ્ટમાંથી સફળતાપૂર્વક હટાવી દેવામાં આવ્યા\`, 'success');
  }

  openAddCustomerModal() {
    const availProds = this.products.filter(p => p.is_active !== false);
    const modalHtml = \`
      <div class="p-4 sm:p-6 w-full max-w-md mx-auto font-sans text-left space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div class="flex items-center space-x-2.5">
            <div class="w-10 h-10 rounded-2xl bg-[#0860BC] text-white flex items-center justify-center font-bold text-lg shadow-sm">🏪</div>
            <div>
              <h3 class="font-black text-slate-800 text-sm sm:text-base leading-tight">નવો ખાનગી ગ્રાહક ઉમેરો</h3>
              <p class="text-xs text-slate-500 font-bold">ફક્ત તમારા ડિસ્ટ્રિબ્યુટર એકાઉન્ટ માટે</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs transition">✕</button>
        </div>

        <form novalidate onsubmit="event.preventDefault(); app.saveNewPrivateCustomer();" class="space-y-3.5">
          <div>
            <label class="block text-xs font-black text-slate-700 mb-1">૧. દુકાન / ગ્રાહકનું પૂરું નામ *</label>
            <input type="text" id="add-cust-name" required placeholder="દા.ત. શ્રી ગણેશ ડેરી" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-xs font-black text-slate-700 mb-1">૨. મોબાઇલ નંબર</label>
              <input type="tel" id="add-cust-mobile" placeholder="9825100000" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
            </div>
            <div>
              <label class="block text-xs font-black text-slate-700 mb-1">૩. ગામ / વિસ્તાર</label>
              <input type="text" id="add-cust-village" placeholder="દા.ત. Navagam" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0860BC] transition">
            </div>
          </div>

          <div>
            <label class="block text-xs font-black text-slate-700 mb-1.5">૪. ડિલિવરી શિફ્ટ (Shift Registration) *</label>
            <div class="grid grid-cols-3 gap-2">
              <label class="flex items-center justify-center p-2 rounded-xl border-2 border-slate-200 cursor-pointer has-[:checked]:border-[#0860BC] has-[:checked]:bg-sky-50 transition">
                <input type="radio" name="add-cust-shift" value="સ" checked class="hidden">
                <span class="text-xs font-black text-slate-800">☀️ સવાર (સ)</span>
              </label>
              <label class="flex items-center justify-center p-2 rounded-xl border-2 border-slate-200 cursor-pointer has-[:checked]:border-emerald-600 has-[:checked]:bg-emerald-50 transition">
                <input type="radio" name="add-cust-shift" value="બ" class="hidden">
                <span class="text-xs font-black text-slate-800">🌙 સાંજ (બ)</span>
              </label>
              <label class="flex items-center justify-center p-2 rounded-xl border-2 border-slate-200 cursor-pointer has-[:checked]:border-indigo-600 has-[:checked]:bg-indigo-50 transition">
                <input type="radio" name="add-cust-shift" value="both" class="hidden">
                <span class="text-xs font-black text-slate-800">🔄 બંને (Both)</span>
              </label>
            </div>
          </div>

          <div class="pt-2 flex items-center space-x-2">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl transition">રદ કરો</button>
            <button type="submit" class="flex-1 py-3 bg-[#0860BC] hover:bg-sky-700 text-white font-black text-xs rounded-xl shadow-md transition">સાચવો (+ ઉમેરો)</button>
          </div>
        </form>
      </div>
    \`;
    this.openModal(modalHtml);
  }

  async saveNewPrivateCustomer() {
    const nameEl = document.getElementById('add-cust-name');
    const mobileEl = document.getElementById('add-cust-mobile');
    const villageEl = document.getElementById('add-cust-village');
    const shiftRadio = document.querySelector('input[name="add-cust-shift"]:checked');

    const name = nameEl ? nameEl.value.trim() : '';
    if (!name) {
      this.showToast('કૃપા કરીને ગ્રાહકનું નામ દાખલ કરો', 'error');
      return;
    }
    const mobile = mobileEl ? mobileEl.value.trim() : '';
    const village = villageEl ? villageEl.value.trim() : '';
    const shift = shiftRadio ? shiftRadio.value : 'સ';

    const distId = this.getDistributorId();
    const newId = Date.now();
    const newCust = {
      id: newId,
      member_code: \`PVT-\${String(newId).slice(-4)}\`,
      full_name: name,
      mobile: mobile,
      village: village,
      shift: shift,
      balance: 0,
      total_jama: 0,
      total_baki: 0,
      selected_products: [1, 2, 3],
      show_in_home: true,
      is_private: true,
      status: 'active'
    };

    this.membersCache.push(newCust);
    this.saveMembersToStorage(false);

    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        const assignmentId = \`\${distId}_\${newId}\`;
        await db.collection('distributor_customers').doc(assignmentId).set({
          distributor_id: distId,
          customer_id: newId,
          customer_code: newCust.member_code,
          customer_name: newCust.full_name,
          mobile: newCust.mobile,
          village: newCust.village,
          shift: newCust.shift,
          selected_products: newCust.selected_products,
          show_in_home: true,
          current_balance: 0,
          total_jama: 0,
          total_baki: 0,
          is_private: true,
          status: 'active',
          created_at: firebase.firestore.FieldValue.serverTimestamp(),
          updated_at: firebase.firestore.FieldValue.serverTimestamp()
        });
      } catch(e) {
        console.warn('[Add Private Customer Error]', e);
      }
    }

    this.closeModal();
    this.filterCustomers();
    this.showToast(\`નવો ખાનગી ગ્રાહક "\${name}" સફળતાપૂર્વક ઉમેરાયો!\`, 'success');
  }

  async saveCustomerModalChanges() {`;

if (code.includes(customerMethodsInsertPoint)) {
  code = code.replace(customerMethodsInsertPoint, newCustomerManagementMethods);
  console.log('✓ Added deactivateCustomer and addPrivateCustomer methods');
} else {
  console.warn('⚠️ Could not match customerMethodsInsertPoint!');
}

// -------------------------------------------------------------
// 5. UPDATE getRegisteredUsers
// -------------------------------------------------------------
const oldRegUsersTarget = `  getRegisteredUsers() {
    try {
      const saved = localStorage.getItem('amrit_registered_users');
      if (saved) return JSON.parse(saved);
    } catch(e) {}
    return [
      {
        id: 1,
        first_name: 'Admin',
        last_name: 'Amrit',
        full_name: 'Swat Milk Admin',
        email: 'admin@swatmilk.com',
        mobile: '9876543210',
        username: 'admin',
        password: 'Admin@123',
        role: 'admin',
        center_name: 'Amrit Dairy HQ',
        is_activated: true,
        created_at: new Date().toISOString()
      },
      {
        id: 2,
        first_name: 'Vijay',
        last_name: 'Odedra',
        full_name: 'Vijay Odedra',
        email: 'vijay.swatdairy@gmail.com',
        mobile: '9825101001',
        username: 'operator',
        password: 'Operator@123',
        role: 'operator',
        center_name: 'Vero Milk Dairy Center',
        is_activated: true,
        created_at: new Date().toISOString()
      },
      {
        id: 3,
        first_name: 'Veronic',
        last_name: 'SuperAdmin',
        full_name: 'Veronic Admin (Super Admin)',
        email: 'admin@veronic.com',
        mobile: '',
        username: 'VeronicByAmrit',
        password: 'VeronicByAmrit_8080',
        role: 'admin',
        mobile: '',
        center_name: 'Vero Head Office',
        is_activated: true,
        created_at: new Date().toISOString()
      },
      {
        id: 4,
        first_name: 'Rajeshbhai',
        last_name: 'Patel',
        full_name: 'Rajeshbhai Patel',
        email: 'farmer@swatmilk.com',
        mobile: '9825101001',
        username: 'farmer',
        password: 'Farmer@123',
        role: 'member',
        center_name: 'Navagam Dairy Center',
        is_activated: true,
        created_at: new Date().toISOString()
      },
      {
        id: 5,
        first_name: 'Amrit',
        last_name: 'Veronic',
        full_name: 'Amrit Veronic',
        email: 'amrit.veronic@gmail.com',
        mobile: '6352790142',
        username: '6352790142',
        password: 'amrit.veronic.25.09.2026',
        role: 'operator',
        center_name: 'Amrit Dairy Center',
        is_activated: true,
        package_name: 'Amrit Annual Premium',
        package_expiry_date: '2026-09-25',
        created_at: new Date().toISOString()
      },
      {
        id: 6,
        first_name: 'Amrit',
        last_name: 'Veronic',
        full_name: 'Amrit Veronic',
        email: 'amrit.veronic@gmail.com',
        mobile: '6352790142',
        username: 'amrit.veronic',
        password: 'amrit.veronic.25.09.2026',
        role: 'operator',
        center_name: 'Amrit Dairy Center',
        is_activated: true,
        package_name: 'Amrit Annual Premium',
        package_expiry_date: '2026-09-25',
        created_at: new Date().toISOString()
      }
    ];
  }`;

const newRegUsersCode = `  getRegisteredUsers() {
    try {
      const saved = localStorage.getItem('amrit_registered_users');
      if (saved) return JSON.parse(saved);
    } catch(e) {}
    
    // Master Registry: Administrator + 12 Multi-Tenant Distributors + Backward-Compatible Veronic
    const baseList = [
      {
        id: 1,
        username: 'admin',
        email: 'admin@amritmilk.com',
        password: 'Admin@123',
        full_name: 'Swat Milk Admin (મુખ્ય એડમિન)',
        role: 'admin',
        distributor_id: null,
        mobile: '9876543210',
        is_activated: true
      },
      {
        id: 2,
        username: 'VeronicByAmrit',
        email: 'admin@veronic.com',
        password: 'VeronicByAmrit_8080',
        full_name: 'Veronic Admin (Super Admin)',
        role: 'admin',
        distributor_id: null,
        mobile: '+91 63527 90142',
        is_activated: true
      },
      {
        id: 3,
        username: '6352790142',
        email: 'amrit.veronic@gmail.com',
        password: 'amrit.veronic.25.09.2026',
        full_name: 'Amrit Veronic',
        role: 'operator',
        distributor_id: 'DIST-01',
        mobile: '6352790142',
        is_activated: true
      }
    ];

    // Add all 12 Distributors
    const distConfigs = [
      { id: 'DIST-01', num: '01', name: 'ડિસ્ટ્રિબ્યુટર ૧ (Navagam Route)', mobile: '9825110001', route: 'Navagam City' },
      { id: 'DIST-02', num: '02', name: 'ડિસ્ટ્રિબ્યુટર ૨ (Gadhada Route)', mobile: '9825110002', route: 'Gadhada North' },
      { id: 'DIST-03', num: '03', name: 'ડિસ્ટ્રિબ્યુટર ૩ (Pipardi Route)', mobile: '9825110003', route: 'Pipardi Circle' },
      { id: 'DIST-04', num: '04', name: 'ડિસ્ટ્રિબ્યુટર ૪ (Mota Vadala Route)', mobile: '9825110004', route: 'Mota Vadala Highway' },
      { id: 'DIST-05', num: '05', name: 'ડિસ્ટ્રિબ્યુટર ૫ (Samana Route)', mobile: '9825110005', route: 'Samana Market' },
      { id: 'DIST-06', num: '06', name: 'ડિસ્ટ્રિબ્યુટર ૬ (Station Road Route)', mobile: '9825110006', route: 'Station Road' },
      { id: 'DIST-07', num: '07', name: 'ડિસ્ટ્રિબ્યુટર ૭ (APMC Market Route)', mobile: '9825110007', route: 'APMC Market' },
      { id: 'DIST-08', num: '08', name: 'ડિસ્ટ્રિબ્યુટર ૮ (Ring Road Route)', mobile: '9825110008', route: 'Ring Road' },
      { id: 'DIST-09', num: '09', name: 'ડિસ્ટ્રિબ્યુટર ૯ (Kalawad Road Route)', mobile: '9825110009', route: 'Kalawad Road' },
      { id: 'DIST-10', num: '10', name: 'ડિસ્ટ્રિબ્યુટર ૧૦ (150ft Ring Road Route)', mobile: '9825110010', route: '150ft Ring Road' },
      { id: 'DIST-11', num: '11', name: 'ડિસ્ટ્રિબ્યુટર ૧૧ (University Road Route)', mobile: '9825110011', route: 'University Road' },
      { id: 'DIST-12', num: '12', name: 'ડિસ્ટ્રિબ્યુટર ૧૨ (Kuvadva Road Route)', mobile: '9825110012', route: 'Kuvadva Road' }
    ];

    distConfigs.forEach((d, idx) => {
      baseList.push({
        id: 10 + idx + 1,
        username: \`distributor\${d.num}\`,
        email: \`distributor\${d.num}@amritmilk.com\`,
        password: 'Distributor@123',
        full_name: d.name,
        role: 'distributor',
        distributor_id: d.id,
        mobile: d.mobile,
        route: d.route,
        is_activated: true,
        created_at: new Date().toISOString()
      });
    });

    return baseList;
  }`;

if (code.includes(oldRegUsersTarget)) {
  code = code.replace(oldRegUsersTarget, newRegUsersCode);
  console.log('✓ Replaced getRegisteredUsers with 12 distributors + admin');
} else {
  console.warn('⚠️ Could not match oldRegUsersTarget!');
}

// -------------------------------------------------------------
// 6. UPDATE handleLogin
// -------------------------------------------------------------
const oldHandleLoginStart = `  async handleLogin() {
    const userEl = document.getElementById('login-username');
    const passEl = document.getElementById('login-password');
    const username = userEl ? userEl.value.trim() : '';
    const password = passEl ? passEl.value.trim() : '';

    if (!username) {
      this.showToast(this.lang === 'en' ? 'Please enter username or mobile number' : 'કૃપા કરીને યુઝરનેમ અથવા મોબાઇલ નંબર દાખલ કરો', 'error');
      if (userEl) userEl.focus();
      return;
    }
    if (!password) {
      this.showToast(this.lang === 'en' ? 'Please enter password' : 'કૃપા કરીને પાસવર્ડ દાખલ કરો', 'error');
      if (passEl) passEl.focus();
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const cleanUser = username.toLowerCase();`;

const newHandleLoginStart = `  async handleLogin() {
    const userEl = document.getElementById('login-username');
    const passEl = document.getElementById('login-password');
    const username = userEl ? userEl.value.trim() : '';
    const password = passEl ? passEl.value.trim() : '';

    if (!username) {
      this.showToast(this.lang === 'en' ? 'Please enter username or mobile number' : 'કૃપા કરીને યુઝરનેમ અથવા મોબાઇલ નંબર દાખલ કરો', 'error');
      if (userEl) userEl.focus();
      return;
    }
    if (!password) {
      this.showToast(this.lang === 'en' ? 'Please enter password' : 'કૃપા કરીને પાસવર્ડ દાખલ કરો', 'error');
      if (passEl) passEl.focus();
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const cleanUser = username.toLowerCase();

    // Map username to standard email format for Firebase Auth
    let authEmail = cleanUser;
    if (!cleanUser.includes('@')) {
      const distMatch = cleanUser.match(/^distributor0?([1-9]|1[0-2])$/);
      if (distMatch) {
        authEmail = \`distributor\${String(distMatch[1]).padStart(2, '0')}@amritmilk.com\`;
      } else if (cleanUser === 'admin') {
        authEmail = 'admin@amritmilk.com';
      }
    }

    // A. TRY FIREBASE AUTHENTICATION (When Online & Available)
    if (typeof window !== 'undefined' && window.firebase && window.firebase.auth) {
      try {
        const userCred = await window.firebase.auth().signInWithEmailAndPassword(authEmail, password);
        if (userCred && userCred.user) {
          const authUser = userCred.user;
          let profile = {
            uid: authUser.uid,
            email: authUser.email,
            username: cleanUser,
            full_name: authUser.displayName || cleanUser,
            role: 'distributor',
            distributor_id: 'DIST-01',
            status: 'active'
          };

          // Fetch profile document from Firestore users collection
          try {
            const db = window.firebase.firestore();
            const uDoc = await db.collection('users').doc(authUser.uid).get();
            if (uDoc.exists) {
              profile = { ...profile, ...uDoc.data() };
            }
          } catch(e) {}

          this.user = profile;
          localStorage.setItem('swat_milk_user', JSON.stringify(profile));
          localStorage.setItem('amrit_active_user', (profile.username || cleanUser).toLowerCase());
          localStorage.setItem('amrit_is_logged_in', 'true');
          localStorage.setItem('amrit_session_date', today);
          this.isLoggedIn = true;
          this.initUserScopedData();
          this.setupFirestoreListeners();

          this.showToast(\`✅ લૉગિન સફળ! જી આવો, \${profile.full_name || profile.username}\`, 'success');
          if (profile.role === 'admin') {
            this.currentScreen = 'admin-portal';
            this.navigate('admin-portal');
          } else {
            this.currentScreen = 'dashboard';
            this.navigate('dashboard');
          }
          return;
        }
      } catch(fbAuthErr) {
        console.warn('[Firebase Auth fallback to local]', fbAuthErr.code || fbAuthErr.message);
      }
    }`;

if (code.includes(oldHandleLoginStart)) {
  code = code.replace(oldHandleLoginStart, newHandleLoginStart);
  console.log('✓ Updated handleLogin with Firebase Auth and seamless username mapping');
} else {
  console.warn('⚠️ Could not match oldHandleLoginStart!');
}

// -------------------------------------------------------------
// 7. UPDATE handleLogout
// -------------------------------------------------------------
const oldHandleLogoutTarget = `  handleLogout() {
    localStorage.removeItem('amrit_is_logged_in');
    localStorage.removeItem('amrit_session_date');
    localStorage.removeItem('swat_milk_user');
    localStorage.removeItem('amrit_active_user');
    this.user = null;
    this.isLoggedIn = false;
    this.currentScreen = 'login';
    this.closeModal();
    this.showToast('🚪 લૉગ આઉટ સફળ (Logged Out Successfully)', 'info');
    this.render();
  }`;

const newHandleLogoutCode = `  async handleLogout() {
    if (typeof window !== 'undefined' && window.firebase && window.firebase.auth) {
      try {
        await window.firebase.auth().signOut();
      } catch(e) {}
    }
    if (this._firestoreUnsubs && Array.isArray(this._firestoreUnsubs)) {
      this._firestoreUnsubs.forEach(unsub => { try { unsub(); } catch(e) {} });
    }
    this._firestoreUnsubs = [];
    localStorage.removeItem('amrit_is_logged_in');
    localStorage.removeItem('amrit_session_date');
    localStorage.removeItem('swat_milk_user');
    localStorage.removeItem('amrit_active_user');
    this.user = null;
    this.isLoggedIn = false;
    this.membersCache = [];
    this.ordersCache = [];
    this.currentScreen = 'login';
    this.closeModal();
    this.showToast('🚪 લૉગ આઉટ સફળ (Logged Out Successfully)', 'info');
    this.render();
  }`;

if (code.includes(oldHandleLogoutTarget)) {
  code = code.replace(oldHandleLogoutTarget, newHandleLogoutCode);
  console.log('✓ Replaced handleLogout');
} else {
  console.warn('⚠️ Could not match oldHandleLogoutTarget!');
}

// -------------------------------------------------------------
// 8. UPDATE saveCurrentOrderLocally with shift validation & Firestore ledger
// -------------------------------------------------------------
const oldSaveOrderLocallyTarget = `    const activeShift = this.getOrderActiveShift(member);
    if (!activeShift) return [];
    const orderSession = activeShift; // 'morning', 'evening', or 'both'
    const orderShift = activeShift === 'morning' ? 'Morning' : (activeShift === 'evening' ? 'Evening' : 'Both');`;

const newSaveOrderLocallyCode = `    const activeShift = this.getOrderActiveShift(member);
    if (!activeShift) return [];
    const orderSession = activeShift; // 'morning', 'evening', or 'both'
    const orderShift = activeShift === 'morning' ? 'Morning' : (activeShift === 'evening' ? 'Evening' : 'Both');

    // PERMANENT CUSTOMER SHIFT COMPATIBILITY VALIDATION
    const custPermanentShift = (member.shift || '').trim();
    if (custPermanentShift === 'સ' && orderSession === 'evening') {
      this.showToast('⚠️ આ ગ્રાહક ફક્ત સવારની શિફ્ટ માટે નોંધાયેલ છે! (Morning shift only)', 'warning');
      return [];
    }
    if (custPermanentShift === 'બ' && orderSession === 'morning') {
      this.showToast('⚠️ આ ગ્રાહક ફક્ત સાંજની શિફ્ટ માટે નોંધાયેલ છે! (Evening shift only)', 'warning');
      return [];
    }`;

if (code.includes(oldSaveOrderLocallyTarget)) {
  code = code.replace(oldSaveOrderLocallyTarget, newSaveOrderLocallyCode);
  console.log('✓ Added permanent shift check in saveCurrentOrderLocally');
} else {
  console.warn('⚠️ Could not match oldSaveOrderLocallyTarget!');
}

// -------------------------------------------------------------
// 9. UPDATE order saving in saveCurrentOrderLocally with distributor_id & Firestore
// -------------------------------------------------------------
const oldSingleOrderCreation = `    const singleOrder = {
      id: orderId,
      order_no: orderNo,
      orderId: orderNo,
      member_id: member.id,
      customerId: member.member_code,
      member_code: member.member_code,
      member_name: member.full_name,
      customerName: member.full_name,
      mobile: member.mobile || '',
      village: member.village || '',
      items: selectedItems,
      totalItems: selectedItems.length,
      totalQuantity: totalOrderQty,
      grandTotal: totalOrderAmt,
      amount: totalOrderAmt,
      paidAmount: finalJama,
      remainingBalance: bakiToAdd,
      session: orderSession,
      shift: orderShift,
      date: today,
      orderDate: new Date().toISOString(),
      status: bakiToAdd === 0 ? 'completed' : 'pending',
      is_archived: false,
      created_at: new Date().toISOString(),
      // Legacy single-product backward compatibility
      product_name: selectedItems.map(it => it.productName).join(', '),
      quantity: totalOrderQty,
      rate: totalOrderQty > 0 ? (totalOrderAmt / totalOrderQty) : 0
    };`;

const newSingleOrderCreation = `    const distId = this.getDistributorId();
    const singleOrder = {
      id: orderId,
      order_no: orderNo,
      orderId: orderNo,
      distributor_id: distId,
      member_id: member.id,
      customerId: member.member_code,
      customer_id: member.id,
      member_code: member.member_code,
      member_name: member.full_name,
      customerName: member.full_name,
      customer_name: member.full_name,
      mobile: member.mobile || '',
      village: member.village || '',
      items: selectedItems,
      totalItems: selectedItems.length,
      total_items: selectedItems.length,
      totalQuantity: totalOrderQty,
      grandTotal: totalOrderAmt,
      grand_total: totalOrderAmt,
      amount: totalOrderAmt,
      total_amount: totalOrderAmt,
      paidAmount: finalJama,
      paid_amount: finalJama,
      remainingBalance: bakiToAdd,
      remaining_balance: bakiToAdd,
      session: orderSession,
      shift: orderShift,
      date: today,
      order_date: today,
      orderDate: new Date().toISOString(),
      status: 'completed',
      is_archived: 0,
      created_at: new Date().toISOString(),
      idempotency_key: \`\${distId}_\${member.id}_\${today}_\${orderSession}_\${orderId}\`,
      product_name: selectedItems.map(it => it.productName).join(', '),
      quantity: totalOrderQty,
      rate: totalOrderQty > 0 ? (totalOrderAmt / totalOrderQty) : 0
    };

    // Real-Time Direct Firestore Order Placement
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        db.collection('orders').doc(orderNo).set({
          order_no: orderNo,
          distributor_id: distId,
          customer_id: member.id,
          customer_code: member.member_code,
          customer_name: member.full_name,
          session: orderSession,
          order_date: today,
          items: selectedItems,
          total_amount: totalOrderAmt,
          grand_total: totalOrderAmt,
          paid_amount: finalJama,
          remaining_balance: bakiToAdd,
          total_items: selectedItems.length,
          status: 'completed',
          is_archived: 0,
          idempotency_key: singleOrder.idempotency_key,
          created_at: firebase.firestore.FieldValue.serverTimestamp()
        }).catch(e => console.warn('[Firestore Order Save]', e));

        if (bakiToAdd > 0) {
          const assignmentId = \`\${distId}_\${member.id}\`;
          db.collection('distributor_customers').doc(assignmentId).update({
            current_balance: firebase.firestore.FieldValue.increment(bakiToAdd),
            total_baki: firebase.firestore.FieldValue.increment(bakiToAdd),
            updated_at: firebase.firestore.FieldValue.serverTimestamp()
          }).catch(() => {});

          db.collection('customer_ledger').add({
            distributor_id: distId,
            customer_id: member.id,
            customer_code: member.member_code,
            transaction_date: today,
            type: 'baki',
            amount: bakiToAdd,
            reference_type: 'order',
            reference_no: orderNo,
            balance_after: member.balance,
            description: \`ઓર્ડર બાકી (\${selectedItems.length} આઈટમ્સ - #\${orderNo})\`,
            created_at: firebase.firestore.FieldValue.serverTimestamp()
          }).catch(() => {});
        }
      } catch(e) {}
    }`;

if (code.includes(oldSingleOrderCreation)) {
  code = code.replace(oldSingleOrderCreation, newSingleOrderCreation);
  console.log('✓ Replaced singleOrder creation with distributor_id & Firestore transactions');
} else {
  console.warn('⚠️ Could not match oldSingleOrderCreation!');
}

// -------------------------------------------------------------
// 10. UPDATE handlePaymentSubmit with Firestore payments & ledger
// -------------------------------------------------------------
const oldPaymentSyncTarget = `    try {
      fetch(\`\${this.apiBase}/ledger/transaction\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member_id: m.id,
          type: transType,
          amount: val,
          description: \`\${transType === 'jama' ? 'ચુકવણી જમા' : 'નવી બાકી'} (રોકડ/Cash)\`
        })
      }).catch(() => {});
    } catch(e) {}`;

const newPaymentSyncCode = `    try {
      fetch(\`\${this.apiBase}/ledger/transaction\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member_id: m.id,
          type: transType,
          amount: val,
          description: \`\${transType === 'jama' ? 'ચુકવણી જમા' : 'નવી બાકી'} (રોકડ/Cash)\`
        })
      }).catch(() => {});
    } catch(e) {}

    // Real-Time Direct Firestore Payment & Customer Ledger
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        const distId = this.getDistributorId();
        const todayStr = this.getBusinessDate();

        // 1. Record Payment
        db.collection('payments').add({
          distributor_id: distId,
          customer_id: m.id,
          payment_date: todayStr,
          amount: val,
          payment_mode: 'cash',
          notes: \`\${transType === 'jama' ? 'ચુકવણી જમા' : 'નવી બાકી'} (રોકડ/Cash)\`,
          created_at: firebase.firestore.FieldValue.serverTimestamp()
        }).catch(() => {});

        // 2. Append to Customer Ledger
        db.collection('customer_ledger').add({
          distributor_id: distId,
          customer_id: m.id,
          customer_code: m.member_code || \`CUST-\${m.id}\`,
          transaction_date: todayStr,
          type: transType === 'jama' ? 'jama' : 'baki',
          amount: val,
          reference_type: 'payment',
          balance_after: m.balance,
          description: \`\${transType === 'jama' ? 'ચુકવણી જમા' : 'નવી બાકી'} (રોકડ/Cash)\`,
          created_at: firebase.firestore.FieldValue.serverTimestamp()
        }).catch(() => {});

        // 3. Update distributor_customers balance
        const assignmentId = \`\${distId}_\${m.id}\`;
        db.collection('distributor_customers').doc(assignmentId).update({
          current_balance: m.balance,
          total_jama: firebase.firestore.FieldValue.increment(transType === 'jama' ? val : 0),
          total_baki: firebase.firestore.FieldValue.increment(transType === 'jama' ? 0 : val),
          updated_at: firebase.firestore.FieldValue.serverTimestamp()
        }).catch(() => {});
      } catch(e) {}
    }`;

if (code.includes(oldPaymentSyncTarget)) {
  code = code.replace(oldPaymentSyncTarget, newPaymentSyncCode);
  console.log('✓ Added Firestore payment and ledger sync in handlePaymentSubmit');
} else {
  console.warn('⚠️ Could not match oldPaymentSyncTarget!');
}

fs.writeFileSync(filePath, code, 'utf8');
console.log('All upgrades written to app.js successfully. New length:', code.length);

