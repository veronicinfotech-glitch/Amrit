const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const appJsPath = path.resolve('E:/Amrit/Amrit/frontend/public/app.js');
let code = fs.readFileSync(appJsPath, 'utf8');

console.log('[Product Isolation Patch] Starting patch application...');

// --------------------------------------------------------------------------
// 1. Extract 33 product array from constructor into getSharedDefaultProducts()
// --------------------------------------------------------------------------
const startMarker = '    // Product catalog\n    // 33 COMPLETE PRODUCT RECORDS FROM OFFICIAL PDF WITH EXPLICIT BASE QUANTITIES\n    this.products = [';
const endMarker = '      }\n    ];\n\n    this.orderState = {';

const startIdx = code.indexOf(startMarker);
const endIdx = code.indexOf(endMarker);

if (startIdx === -1 || endIdx === -1) {
  throw new Error(`Failed to locate 33 products array markers (startIdx: ${startIdx}, endIdx: ${endIdx})`);
}

// Slice out the array contents: from `[\n      {\n        "id": 1` to `      }`
const arrayStart = code.indexOf('[', startIdx);
const arrayEnd = endIdx + '      }\n    ]'.length;
const rawProductsArray = code.substring(arrayStart, arrayEnd);

// Replace the constructor block with simple method invocation
const constructorReplacement = `    // Product catalog: Initialize canonical 33 shared default products
    this.products = this.getSharedDefaultProducts();\n\n    this.orderState = {`;

code = code.substring(0, startIdx) + constructorReplacement + code.substring(endIdx + endMarker.length);
console.log('✓ Replaced constructor this.products with this.getSharedDefaultProducts()');

// --------------------------------------------------------------------------
// 2. Define getSharedDefaultProducts() right after getDefault29Customers()
// --------------------------------------------------------------------------
const custMarker = '  getDefault29Customers() {\n';
const custEndMarker = '  }\n\n  // Exhaustive verification of all 29 customer IDs and all 30 product IDs\n  async verifyDistributorProvisioning';

const custEndIdx = code.indexOf(custEndMarker);
if (custEndIdx === -1) {
  throw new Error('Failed to locate getDefault29Customers end marker');
}

const getSharedDefaultProductsMethod = `  }\n\n  // Canonical 33 shared default products (Official Amrit Milk Catalogue)
  getSharedDefaultProducts() {
    return ${rawProductsArray}.map(p => ({
      ...p,
      is_custom: false,
      distributor_id: null,
      is_active: p.is_active !== false
    }));
  }

  // Exhaustive verification of all 29 customer IDs and all 30 product IDs
  async verifyDistributorProvisioning`;

code = code.replace(custEndMarker, getSharedDefaultProductsMethod);
console.log('✓ Added canonical getSharedDefaultProducts() method');

// --------------------------------------------------------------------------
// 3. Update verifyDistributorProvisioning canonicalProducts lookup
// --------------------------------------------------------------------------
const oldCanonLookup = '    const canonicalProducts = this.products || (this.getDefaultSampleProducts ? this.getDefaultSampleProducts() : []);';
const newCanonLookup = '    const canonicalProducts = (typeof this.getSharedDefaultProducts === \'function\') ? this.getSharedDefaultProducts() : (this.getDefaultSampleProducts ? this.getDefaultSampleProducts() : []);';

if (!code.includes(oldCanonLookup)) {
  throw new Error('Failed to find oldCanonLookup in verifyDistributorProvisioning');
}
code = code.replace(oldCanonLookup, newCanonLookup);
console.log('✓ Updated verifyDistributorProvisioning canonicalProducts lookup');

// --------------------------------------------------------------------------
// 4. Update ensureDefaultProductsForDistributor defaultProducts lookup
// --------------------------------------------------------------------------
const oldEnsureLookup = '    const defaultProducts = this.getDefaultSampleProducts ? this.getDefaultSampleProducts() : this.products;';
const newEnsureLookup = '    const defaultProducts = (typeof this.getSharedDefaultProducts === \'function\') ? this.getSharedDefaultProducts() : (this.getDefaultSampleProducts ? this.getDefaultSampleProducts() : this.products);';

if (!code.includes(oldEnsureLookup)) {
  throw new Error('Failed to find oldEnsureLookup in ensureDefaultProductsForDistributor');
}
code = code.replace(oldEnsureLookup, newEnsureLookup);
console.log('✓ Updated ensureDefaultProductsForDistributor defaultProducts lookup');

// --------------------------------------------------------------------------
// 5. Update initUserScopedData fallback
// --------------------------------------------------------------------------
const oldInitFallback = `    if (!this.products || this.products.length < 30) {
      this.products = this.getDefaultSampleProducts ? this.getDefaultSampleProducts() : this.products;
    }`;
const newInitFallback = `    if (!this.products || this.products.length < 30) {
      this.products = (typeof this.getSharedDefaultProducts === 'function') ? this.getSharedDefaultProducts() : (this.getDefaultSampleProducts ? this.getDefaultSampleProducts() : this.products);
    }`;

if (!code.includes(oldInitFallback)) {
  throw new Error('Failed to find oldInitFallback in initUserScopedData');
}
code = code.replace(oldInitFallback, newInitFallback);
console.log('✓ Updated initUserScopedData product fallback');

// --------------------------------------------------------------------------
// 6. In syncCloudData: Add Step 3 pulling distributor_products from Firestore
// --------------------------------------------------------------------------
const syncOrdersMarker = `              this.ordersCache = Array.from(localMap.values());
              this.saveOrdersToStorage(false);
              pulledFromFirestore = true;
              console.log(\`[Cloud Sync] Merged \${cloudOrders.length} orders for distributor \${distId}\`);
            }
          }

          // Pull distributor_visits removed per Phase 3
        }`;

const newSyncWithProducts = `              this.ordersCache = Array.from(localMap.values());
              this.saveOrdersToStorage(false);
              pulledFromFirestore = true;
              console.log(\`[Cloud Sync] Merged \${cloudOrders.length} orders for distributor \${distId}\`);
            }
          }

          // 3. Pull Distributor Custom Products & Overrides from Firestore (Multi-tenant isolated)
          try {
            const prodCol = db.collection('distributor_products');
            const prodQuery = (prodCol && typeof prodCol.where === 'function') ? prodCol.where('distributor_id', '==', distId) : null;
            const prodSnap = (prodQuery && typeof prodQuery.get === 'function') ? await prodQuery.get().catch(() => null) : null;

            if (prodSnap && !prodSnap.empty) {
              const cloudCustomProds = [];
              const cloudOverrides = {};
              prodSnap.forEach(doc => {
                const d = doc.data();
                if (!d) return;
                const pid = parseInt(d.product_id, 10) || d.product_id;
                if (d.is_custom === true || pid > 33) {
                  if (d.is_active !== false && d.status !== 'inactive') {
                    cloudCustomProds.push(this.normalizeProductRecord({
                      id: pid,
                      nameGu: d.nameGu || 'નવી પ્રોડક્ટ',
                      nameEn: d.nameEn || 'New Product',
                      code: d.code || \`CUSTOM-\${pid}\`,
                      packet_size: d.packet_size || 24,
                      purchase_price: d.purchase_price || 0,
                      selling_price: d.selling_price || 0,
                      rate: d.selling_price || d.rate || 0,
                      mrp: d.mrp || d.selling_price || 0,
                      defaultFat: d.defaultFat || 4.5,
                      defaultSnf: d.defaultSnf || 8.5,
                      icon: d.icon || '🥛',
                      image: d.image || 'images/pro1.jpeg',
                      packType: d.packType || '500 ml',
                      is_active: d.is_active !== false,
                      is_custom: true,
                      distributor_id: distId,
                      created_by: distId
                    }));
                  }
                } else {
                  cloudOverrides[pid] = d;
                }
              });

              localStorage.setItem(this.getCustomProductsCacheKey(), JSON.stringify(cloudCustomProds));
              localStorage.setItem(\`amrit_product_overrides_\${distId}\`, JSON.stringify(cloudOverrides));
              this.loadProductsFromStorage();
              pulledFromFirestore = true;
              console.log(\`[Cloud Sync] Pulled \${cloudCustomProds.length} custom products and \${Object.keys(cloudOverrides).length} overrides for distributor \${distId}\`);
              if (this.currentScreen === 'products') {
                this.filterProductsList(this.productSearchQuery || '');
              }
            }
          } catch (pErr) {
            console.warn('[Cloud Sync Product Pull Notice]', pErr.message);
          }

          // Pull distributor_visits removed per Phase 3
        }`;

if (!code.includes(syncOrdersMarker)) {
  throw new Error('Failed to find syncOrdersMarker in syncCloudData');
}
code = code.replace(syncOrdersMarker, newSyncWithProducts);
console.log('✓ Added Firestore distributor_products sync in syncCloudData');

// --------------------------------------------------------------------------
// 7. In setupFirestoreListeners: Preserve custom products on shared listener,
//    support custom products on distProducts listener, remove listeners leak
// --------------------------------------------------------------------------
const oldSharedListenerMerge = `              if (cloudProds.length > 0) {
                this.products = cloudProds.map(p => this.normalizeProductRecord(p));
                this.saveProductsToStorage();
              }`;

const newSharedListenerMerge = `              if (cloudProds.length > 0) {
                const normCloud = cloudProds.map(p => this.normalizeProductRecord(p));
                const customProds = (this.products || []).filter(p => p.is_custom === true);
                this.products = [...normCloud, ...customProds];
                this.saveProductsToStorage();
              }`;

if (!code.includes(oldSharedListenerMerge)) {
  throw new Error('Failed to find oldSharedListenerMerge in setupFirestoreListeners');
}
code = code.replace(oldSharedListenerMerge, newSharedListenerMerge);
console.log('✓ Updated shared products listener merge to preserve custom products');

// Update distributor_products listener to handle custom products
const oldDistListenerLoop = `                  const prodId = d.product_id;
                  const existing = this.products.find(p => p.id === prodId || String(p.id) === String(prodId));
                  if (existing) {
                    if (d.nameGu) existing.nameGu = d.nameGu;
                    if (d.nameEn) existing.nameEn = d.nameEn;
                    if (d.packet_size) {
                      existing.packet_size = d.packet_size;
                      existing.baseQuantity = d.packet_size;
                      existing.qty = d.packet_size;
                    }
                    if (d.purchase_price !== undefined) existing.purchase_price = d.purchase_price;
                    if (d.selling_price !== undefined) {
                      existing.selling_price = d.selling_price;
                      existing.rate = d.selling_price;
                      existing.mrp = d.selling_price;
                    }
                    if (d.is_active !== undefined) existing.is_active = d.is_active;
                  }`;

const newDistListenerLoop = `                  const prodId = parseInt(d.product_id, 10) || d.product_id;
                  const existing = this.products.find(p => p.id === prodId || String(p.id) === String(prodId));
                  if (existing) {
                    if (d.nameGu) existing.nameGu = d.nameGu;
                    if (d.nameEn) existing.nameEn = d.nameEn;
                    if (d.packet_size) {
                      existing.packet_size = d.packet_size;
                      existing.baseQuantity = d.packet_size;
                      existing.qty = d.packet_size;
                    }
                    if (d.purchase_price !== undefined) existing.purchase_price = d.purchase_price;
                    if (d.selling_price !== undefined) {
                      existing.selling_price = d.selling_price;
                      existing.rate = d.selling_price;
                      existing.mrp = d.selling_price;
                    }
                    if (d.is_active !== undefined) existing.is_active = d.is_active;
                    if (d.status === 'inactive') existing.is_active = false;
                  } else if (d.is_custom === true || parseInt(prodId, 10) > 33) {
                    if (d.is_active !== false && d.status !== 'inactive') {
                      this.products.push(this.normalizeProductRecord({
                        id: parseInt(prodId, 10) || prodId,
                        nameGu: d.nameGu || 'નવી પ્રોડક્ટ',
                        nameEn: d.nameEn || 'New Product',
                        code: d.code || \`CUSTOM-\${prodId}\`,
                        packet_size: d.packet_size || 24,
                        purchase_price: d.purchase_price || 0,
                        selling_price: d.selling_price || 0,
                        rate: d.selling_price || d.rate || 0,
                        mrp: d.mrp || d.selling_price || 0,
                        defaultFat: d.defaultFat || 4.5,
                        defaultSnf: d.defaultSnf || 8.5,
                        icon: d.icon || '🥛',
                        image: d.image || 'images/pro1.jpeg',
                        packType: d.packType || '500 ml',
                        is_active: d.is_active !== false,
                        is_custom: true,
                        distributor_id: distId,
                        created_by: distId
                      }));
                    }
                  }`;

if (!code.includes(oldDistListenerLoop)) {
  throw new Error('Failed to find oldDistListenerLoop in setupFirestoreListeners');
}
code = code.replace(oldDistListenerLoop, newDistListenerLoop);
console.log('✓ Updated distributor_products listener to handle custom products');

// Remove redundant unsubs wipe right after registering distProducts
const oldRedundantUnsub = `      // 2. Distributor-Isolated Customers Realtime Listener
      if (distId && !isAdmin) {
        // Cleanly unsubscribe any previous listeners before attaching new ones
        if (this._firestoreUnsubs && Array.isArray(this._firestoreUnsubs)) {
          this._firestoreUnsubs.forEach(unsub => { try { unsub(); } catch (e) { } });
        }
        this._firestoreUnsubs = [];

        // Increment session generation to invalidate in-flight callbacks from previous sessions`;

const newCleanCustomerListener = `      // 2. Distributor-Isolated Customers Realtime Listener
      if (distId && !isAdmin) {
        // Increment session generation to invalidate in-flight callbacks from previous sessions`;

if (!code.includes(oldRedundantUnsub)) {
  throw new Error('Failed to find oldRedundantUnsub in setupFirestoreListeners');
}
code = code.replace(oldRedundantUnsub, newCleanCustomerListener);
console.log('✓ Removed redundant unsubs wipe in setupFirestoreListeners');

// --------------------------------------------------------------------------
// 8. In handleLogout: Reset this.products to pure shared defaults & clear caches
// --------------------------------------------------------------------------
const oldLogoutState = `    // 5. Clear account-specific in-memory state
    this.offlineStore = null;
    this.membersCache = [];
    this.ordersCache = [];
    this.ledgerCache = [];
    this.user = null;`;

const newLogoutState = `    // 5. Clear account-specific in-memory state
    this.offlineStore = null;
    this.membersCache = [];
    this.ordersCache = [];
    this.ledgerCache = [];
    this.products = (typeof this.getSharedDefaultProducts === 'function') ? this.getSharedDefaultProducts() : [];
    this.user = null;`;

if (!code.includes(oldLogoutState)) {
  throw new Error('Failed to find oldLogoutState in handleLogout');
}
code = code.replace(oldLogoutState, newLogoutState);

const oldLogoutPurge = `    // Purge any legacy global caches
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('amrit_orders_cache') || k.startsWith('amrit_members_cache') || k.startsWith('amrit_ledger_') || k.startsWith('amrit_sub_'))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
    } catch (e) { }`;

const newLogoutPurge = `    // Purge any legacy global caches
    try {
      localStorage.removeItem('amrit_products_cache');
      localStorage.removeItem('amrit_products_active_state');
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('amrit_orders_cache') || k.startsWith('amrit_members_cache') || k.startsWith('amrit_ledger_') || k.startsWith('amrit_sub_'))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
    } catch (e) { }`;

if (!code.includes(oldLogoutPurge)) {
  throw new Error('Failed to find oldLogoutPurge in handleLogout');
}
code = code.replace(oldLogoutPurge, newLogoutPurge);
console.log('✓ Updated handleLogout to reset this.products and purge global product caches');

// --------------------------------------------------------------------------
// 9. In toggleGlobalProductActive: Use tenant-scoped key & persist to Firestore
// --------------------------------------------------------------------------
const oldToggleActive = `  toggleGlobalProductActive(productId) {
    const p = this.products.find(x => x.id === productId);
    if (!p) return;
    p.is_active = (p.is_active === false) ? true : false;

    // Save to localStorage
    try {
      const savedActiveStates = JSON.parse(localStorage.getItem('amrit_products_active_state') || '{}');
      savedActiveStates[p.id] = p.is_active;
      localStorage.setItem('amrit_products_active_state', JSON.stringify(savedActiveStates));
    } catch (e) { }

    // Re-render products list UI smoothly
    this.filterProductsList(this.productSearchQuery || '');

    const statusMsg = p.is_active
      ? (this.lang === 'en' ? 'Product turned ON (Visible in Customer & Order sections)' : 'પ્રોડક્ટ ચાલુ (કસ્ટમર સેક્શનમાં દેખાશે)')
      : (this.lang === 'en' ? 'Product turned OFF (Hidden from Customer & Order sections)' : 'પ્રોડક્ટ બંધ (કસ્ટમર સેક્શનમાંથી હટાવવામાં આવી)');
    this.showToast(\`\${this.getProductName(p)}: \${statusMsg}\`, p.is_active ? 'success' : 'info');
  }`;

const newToggleActive = `  toggleGlobalProductActive(productId) {
    const p = this.products.find(x => x.id === productId);
    if (!p) return;
    p.is_active = (p.is_active === false) ? true : false;

    const distId = this.getDistributorId ? this.getDistributorId() : null;

    // Save to tenant-scoped localStorage
    try {
      const actKey = this.getActiveStateKey();
      const savedActiveStates = JSON.parse(localStorage.getItem(actKey) || '{}');
      savedActiveStates[p.id] = p.is_active;
      localStorage.setItem(actKey, JSON.stringify(savedActiveStates));
    } catch (e) { }

    this.saveProductsToStorage();

    // Persist to distributor_products in Firestore
    if (distId && distId !== 'DIST-DEMO' && typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        db.collection('distributor_products').doc(\`\${distId}_\${p.id}\`).set({
          distributor_id: distId,
          product_id: p.id,
          is_active: p.is_active,
          updated_at: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true }).catch(() => {});
      } catch (e) { }
    }

    // Re-render products list UI smoothly
    this.filterProductsList(this.productSearchQuery || '');

    const statusMsg = p.is_active
      ? (this.lang === 'en' ? 'Product turned ON (Visible in Customer & Order sections)' : 'પ્રોડક્ટ ચાલુ (કસ્ટમર સેક્શનમાં દેખાશે)')
      : (this.lang === 'en' ? 'Product turned OFF (Hidden from Customer & Order sections)' : 'પ્રોડક્ટ બંધ (કસ્ટમર સેક્શનમાંથી હટાવવામાં આવી)');
    this.showToast(\`\${this.getProductName(p)}: \${statusMsg}\`, p.is_active ? 'success' : 'info');
  }`;

if (!code.includes(oldToggleActive)) {
  throw new Error('Failed to find oldToggleActive');
}
code = code.replace(oldToggleActive, newToggleActive);
console.log('✓ Updated toggleGlobalProductActive to use tenant-scoped key & sync to Firestore');

// --------------------------------------------------------------------------
// 10. In handleAddProductSubmit: Enforce distributor ownership, custom IDs,
//     and Firestore persistence
// --------------------------------------------------------------------------
const oldAddSubmit = `      const existingIds = (this.products || []).map(p => Number(p.id) || 0);
      const newId = existingIds.length > 0 ? (Math.max(...existingIds) + 1) : 1;

      const newProd = this.normalizeProductRecord({
        id: newId,
        nameGu,
        nameEn,
        packet_size: packetSizeVal,
        baseQuantity: packetSizeVal,
        qty: packetSizeVal,
        purchase_price: Math.round(purchasePriceVal * 1000) / 1000,
        selling_price: Math.round(sellingPriceVal * 1000) / 1000,
        rate: Math.round(sellingPriceVal * 1000) / 1000,
        mrp: Math.round(sellingPriceVal * 1000) / 1000,
        defaultFat: 4.5,
        defaultSnf: 8.5,
        icon: '🥛',
        image: 'images/pro1.jpeg',
        packType: '500 ml',
        is_active: isActive
      });

      this.products.push(newProd);
      this.orderState.items[newId] = { morning: 0, evening: 0 };
      this.saveProductsToStorage();

      // Persist to distributor_products in Firestore
      const distId = this.getDistributorId ? this.getDistributorId() : null;
      if (distId && distId !== 'DIST-DEMO' && typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
        try {
          const db = window.firebase.firestore();
          await db.collection('distributor_products').doc(\`\${distId}_\${newProd.id}\`).set({
            distributor_id: distId,
            product_id: newProd.id,
            nameGu: newProd.nameGu,
            nameEn: newProd.nameEn,
            packet_size: newProd.packet_size,
            purchase_price: newProd.purchase_price,
            selling_price: newProd.selling_price,
            rate: newProd.rate,
            is_active: isActive,
            image: newProd.image || '',
            updated_at: firebase.firestore.FieldValue.serverTimestamp()
          }, { merge: true });
        } catch (e) {
          console.warn('[Firestore Distributor Product Create Error]', e);
        }
      }`;

const newAddSubmit = `      const distId = this.getDistributorId ? this.getDistributorId() : null;
      if (!distId || distId === 'DIST-DEMO') {
        this.showToast('પ્રોડક્ટ ઉમેરવા માટે ડિસ્ટ્રિબ્યુટર તરીકે લૉગિન કરવું જરૂરી છે.', 'error');
        return;
      }

      const existingIds = (this.products || []).map(p => Number(p.id) || 0);
      const newId = existingIds.length > 0 ? (Math.max(100, ...existingIds) + 1) : 101;

      const newProd = this.normalizeProductRecord({
        id: newId,
        nameGu,
        nameEn,
        code: \`CUSTOM-\${newId}\`,
        packet_size: packetSizeVal,
        baseQuantity: packetSizeVal,
        qty: packetSizeVal,
        purchase_price: Math.round(purchasePriceVal * 1000) / 1000,
        selling_price: Math.round(sellingPriceVal * 1000) / 1000,
        rate: Math.round(sellingPriceVal * 1000) / 1000,
        mrp: Math.round(sellingPriceVal * 1000) / 1000,
        defaultFat: 4.5,
        defaultSnf: 8.5,
        icon: '🥛',
        image: 'images/pro1.jpeg',
        packType: '500 ml',
        is_active: isActive,
        is_custom: true,
        distributor_id: distId,
        created_by: distId,
        status: 'active'
      });

      this.products.push(newProd);
      this.orderState.items[newId] = { morning: 0, evening: 0 };
      this.saveProductsToStorage();

      // Persist to distributor_products in Firestore (Multi-tenant isolated)
      if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
        try {
          const db = window.firebase.firestore();
          await db.collection('distributor_products').doc(\`\${distId}_\${newProd.id}\`).set({
            distributor_id: distId,
            product_id: newProd.id,
            nameGu: newProd.nameGu,
            nameEn: newProd.nameEn,
            code: newProd.code,
            packet_size: newProd.packet_size,
            purchase_price: newProd.purchase_price,
            selling_price: newProd.selling_price,
            rate: newProd.rate,
            is_active: isActive,
            is_custom: true,
            created_by: distId,
            status: 'active',
            image: newProd.image || '',
            updated_at: firebase.firestore.FieldValue.serverTimestamp()
          }, { merge: true });
        } catch (e) {
          console.warn('[Firestore Distributor Product Create Error]', e);
        }
      }`;

if (!code.includes(oldAddSubmit)) {
  throw new Error('Failed to find oldAddSubmit in handleAddProductSubmit');
}
code = code.replace(oldAddSubmit, newAddSubmit);
console.log('✓ Updated handleAddProductSubmit with ownership and custom ID allocation');

// --------------------------------------------------------------------------
// 11. In openEditProductModal: Add Delete button if p.is_custom
// --------------------------------------------------------------------------
const oldModalBtns = `          <!-- Action Buttons -->
          <div class="pt-2 flex space-x-3">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-sm transition active:scale-95 cursor-pointer">
              રદ કરો
            </button>
            <button type="submit" class="flex-1 py-3.5 bg-[#0860BC] hover:bg-[#064a93] text-white font-black rounded-2xl shadow-md text-sm transition active:scale-95 cursor-pointer flex items-center justify-center space-x-1.5">
              <span>💾</span>
              <span>\${this.lang === 'en' ? 'Save Changes' : 'પ્રોડક્ટ અપડેટ કરો'}</span>
            </button>
          </div>`;

const newModalBtns = `          <!-- Action Buttons -->
          <div class="pt-2 flex space-x-3">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-sm transition active:scale-95 cursor-pointer">
              રદ કરો
            </button>
            \${p.is_custom ? \`
            <button type="button" onclick="app.confirmDeleteProduct(\${p.id})" class="px-4 py-3.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-2xl text-sm border border-rose-200 transition active:scale-95 cursor-pointer">
              🗑️ ડિલીટ
            </button>
            \` : ''}
            <button type="submit" class="flex-1 py-3.5 bg-[#0860BC] hover:bg-[#064a93] text-white font-black rounded-2xl shadow-md text-sm transition active:scale-95 cursor-pointer flex items-center justify-center space-x-1.5">
              <span>💾</span>
              <span>\${this.lang === 'en' ? 'Save Changes' : 'પ્રોડક્ટ અપડેટ કરો'}</span>
            </button>
          </div>`;

if (!code.includes(oldModalBtns)) {
  throw new Error('Failed to find oldModalBtns in openEditProductModal');
}
code = code.replace(oldModalBtns, newModalBtns);
console.log('✓ Added custom product delete button to openEditProductModal');

// --------------------------------------------------------------------------
// 12. In handleEditProductSubmit: Tenant overrides and custom product sync
// --------------------------------------------------------------------------
const oldEditSubmitSave = `    // Save active state to distributor key
    try {
      const actKey = this.getActiveStateKey();
      const savedActiveStates = JSON.parse(localStorage.getItem(actKey) || '{}');
      savedActiveStates[p.id] = p.is_active;
      localStorage.setItem(actKey, JSON.stringify(savedActiveStates));
    } catch (e) { }

    this.saveProductsToStorage();

    // Persist to distributor_products in Firestore (Multi-tenant isolated)
    const distId = this.getDistributorId ? this.getDistributorId() : null;
    if (distId && distId !== 'DIST-DEMO' && typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        await db.collection('distributor_products').doc(\`\${distId}_\${p.id}\`).set({
          distributor_id: distId,
          product_id: p.id,
          nameGu: p.nameGu,
          nameEn: p.nameEn,
          packet_size: p.packet_size,
          purchase_price: p.purchase_price,
          selling_price: p.selling_price,
          rate: p.rate,
          is_active: p.is_active,
          image: p.image || '',
          updated_at: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      } catch (e) {
        console.warn('[Firestore Distributor Product Update Error]', e);
      }
    }`;

const newEditSubmitSave = `    const distId = this.getDistributorId ? this.getDistributorId() : null;

    // Save active state to distributor key
    try {
      const actKey = this.getActiveStateKey();
      const savedActiveStates = JSON.parse(localStorage.getItem(actKey) || '{}');
      savedActiveStates[p.id] = p.is_active;
      localStorage.setItem(actKey, JSON.stringify(savedActiveStates));
    } catch (e) { }

    // If shared default product, record tenant override
    if (!p.is_custom) {
      try {
        const ovrKey = \`amrit_product_overrides_\${distId || 'default'}\`;
        const overrides = JSON.parse(localStorage.getItem(ovrKey) || '{}');
        overrides[p.id] = {
          nameGu: p.nameGu,
          nameEn: p.nameEn,
          packet_size: p.packet_size,
          purchase_price: p.purchase_price,
          selling_price: p.selling_price
        };
        localStorage.setItem(ovrKey, JSON.stringify(overrides));
      } catch (e) { }
    }

    this.saveProductsToStorage();

    // Persist to distributor_products in Firestore (Multi-tenant isolated)
    if (distId && distId !== 'DIST-DEMO' && typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        const docPayload = {
          distributor_id: distId,
          product_id: p.id,
          nameGu: p.nameGu,
          nameEn: p.nameEn,
          packet_size: p.packet_size,
          purchase_price: p.purchase_price,
          selling_price: p.selling_price,
          rate: p.rate,
          is_active: p.is_active,
          image: p.image || '',
          updated_at: firebase.firestore.FieldValue.serverTimestamp()
        };
        if (p.is_custom) {
          docPayload.is_custom = true;
          docPayload.created_by = distId;
          docPayload.status = p.is_active ? 'active' : 'inactive';
        }
        await db.collection('distributor_products').doc(\`\${distId}_\${p.id}\`).set(docPayload, { merge: true });
      } catch (e) {
        console.warn('[Firestore Distributor Product Update Error]', e);
      }
    }`;

if (!code.includes(oldEditSubmitSave)) {
  throw new Error('Failed to find oldEditSubmitSave in handleEditProductSubmit');
}
code = code.replace(oldEditSubmitSave, newEditSubmitSave);
console.log('✓ Updated handleEditProductSubmit with tenant override & custom product persistence');

// --------------------------------------------------------------------------
// 13. In confirmDeleteProduct: Protect shared defaults, delete/deactivate custom
// --------------------------------------------------------------------------
const oldConfirmDelete = `  confirmDeleteProduct(id) {
    if (confirm('Remove product from catalog?')) {
      this.products = this.products.filter(x => x.id !== id);
      delete this.orderState.items[id];
      this.showToast('Product removed', 'info');
      this.render();
    }
  }`;

const newConfirmDelete = `  confirmDeleteProduct(id) {
    const p = (this.products || []).find(x => x.id === id || String(x.id) === String(id));
    if (!p) return;

    const distId = this.getDistributorId ? this.getDistributorId() : null;

    if (!p.is_custom || Number(p.id) <= 33) {
      alert(this.lang === 'en' ? 'Shared default products cannot be deleted. You can turn them OFF instead.' : 'શેર્ડ ડિફોલ્ટ પ્રોડક્ટ ડિલીટ કરી શકાતી નથી. તમે તેને બંધ (OFF) કરી શકો છો.');
      return;
    }

    if (p.distributor_id && distId && p.distributor_id !== distId) {
      alert(this.lang === 'en' ? 'Unauthorized to delete this product.' : 'આ પ્રોડક્ટ ડિલીટ કરવાની પરવાનગી નથી.');
      return;
    }

    if (confirm(this.lang === 'en' ? \`Are you sure you want to remove "\${p.nameEn}" from your catalog?\` : \`શું તમે ખરેખર "\${p.nameGu}" ને તમારા કેટાલોગમાંથી દૂર કરવા માંગો છો?\`)) {
      this.products = this.products.filter(x => x.id !== p.id);
      delete this.orderState.items[p.id];
      this.saveProductsToStorage();

      if (distId && typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
        try {
          const db = window.firebase.firestore();
          db.collection('distributor_products').doc(\`\${distId}_\${p.id}\`).set({
            distributor_id: distId,
            product_id: p.id,
            is_active: false,
            status: 'inactive',
            updated_at: firebase.firestore.FieldValue.serverTimestamp()
          }, { merge: true }).catch(() => {});
        } catch (e) { }
      }

      this.showToast(this.lang === 'en' ? 'Product removed from catalog' : 'પ્રોડક્ટ કેટાલોગમાંથી દૂર કરવામાં આવી', 'info');
      this.closeModal();
      this.render();
    }
  }`;

if (!code.includes(oldConfirmDelete)) {
  throw new Error('Failed to find oldConfirmDelete');
}
code = code.replace(oldConfirmDelete, newConfirmDelete);
console.log('✓ Updated confirmDeleteProduct to protect shared defaults and isolate custom deletion');

// --------------------------------------------------------------------------
// 14. In getProductsCacheKey, saveProductsToStorage, loadProductsFromStorage:
//     Eliminate global fallback and implement tenant-isolated custom products
// --------------------------------------------------------------------------
const oldStorageSection = `  getProductsCacheKey() {
    const distId = this.getDistributorId ? this.getDistributorId() : 'default';
    return \`amrit_products_cache_\${distId}\`;
  }

  getActiveStateKey() {
    const distId = this.getDistributorId ? this.getDistributorId() : 'default';
    return \`amrit_products_active_state_\${distId}\`;
  }

  normalizeProductRecord(p) {
    if (!p) return null;
    const packetSize = parseInt(p.packet_size || p.baseQuantity || p.qty, 10) || 24;
    const pSize = packetSize > 0 ? packetSize : 24;

    let purchasePrice = 0;
    if (p.purchase_price !== undefined && !isNaN(parseFloat(p.purchase_price))) {
      purchasePrice = Math.round(parseFloat(p.purchase_price) * 1000) / 1000;
    } else if (p.ada !== undefined && !isNaN(parseFloat(p.ada)) && pSize > 0) {
      purchasePrice = Math.round((parseFloat(p.ada) / pSize) * 1000) / 1000;
    } else if (p.rate !== undefined && !isNaN(parseFloat(p.rate))) {
      purchasePrice = Math.round(parseFloat(p.rate) * 1000) / 1000;
    }

    let sellingPrice = 0;
    if (p.selling_price !== undefined && !isNaN(parseFloat(p.selling_price))) {
      sellingPrice = Math.round(parseFloat(p.selling_price) * 1000) / 1000;
    } else if (p.retailer !== undefined && !isNaN(parseFloat(p.retailer)) && pSize > 0) {
      sellingPrice = Math.round((parseFloat(p.retailer) / pSize) * 1000) / 1000;
    } else if (p.rate !== undefined && !isNaN(parseFloat(p.rate))) {
      sellingPrice = Math.round(parseFloat(p.rate) * 1000) / 1000;
    } else if (p.mrp !== undefined && !isNaN(parseFloat(p.mrp))) {
      sellingPrice = Math.round(parseFloat(p.mrp) * 1000) / 1000;
    }

    return {
      ...p,
      packet_size: pSize,
      baseQuantity: pSize,
      qty: pSize,
      purchase_price: purchasePrice,
      selling_price: sellingPrice,
      rate: sellingPrice,
      mrp: sellingPrice,
      is_active: p.is_active !== false
    };
  }

  saveProductsToStorage() {
    try {
      const key = this.getProductsCacheKey();
      localStorage.setItem(key, JSON.stringify(this.products || []));
    } catch (e) { }
  }

  loadProductsFromStorage() {
    try {
      const key = this.getProductsCacheKey();
      let saved = localStorage.getItem(key);
      if (!saved) {
        saved = localStorage.getItem('amrit_products_cache');
      }
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.products = parsed.map(p => this.normalizeProductRecord(p));
          return this.products;
        }
      }
    } catch (e) { }
    if (Array.isArray(this.products)) {
      this.products = this.products.map(p => this.normalizeProductRecord(p));
    }
    return this.products;
  }`;

const newStorageSection = `  getProductsCacheKey() {
    const distId = this.getDistributorId ? this.getDistributorId() : 'default';
    return \`amrit_products_cache_\${distId}\`;
  }

  getCustomProductsCacheKey() {
    const distId = this.getDistributorId ? this.getDistributorId() : 'default';
    return \`amrit_custom_products_\${distId}\`;
  }

  getActiveStateKey() {
    const distId = this.getDistributorId ? this.getDistributorId() : 'default';
    return \`amrit_products_active_state_\${distId}\`;
  }

  normalizeProductRecord(p) {
    if (!p) return null;
    const packetSize = parseInt(p.packet_size || p.baseQuantity || p.qty, 10) || 24;
    const pSize = packetSize > 0 ? packetSize : 24;

    let purchasePrice = 0;
    if (p.purchase_price !== undefined && !isNaN(parseFloat(p.purchase_price))) {
      purchasePrice = Math.round(parseFloat(p.purchase_price) * 1000) / 1000;
    } else if (p.ada !== undefined && !isNaN(parseFloat(p.ada)) && pSize > 0) {
      purchasePrice = Math.round((parseFloat(p.ada) / pSize) * 1000) / 1000;
    } else if (p.rate !== undefined && !isNaN(parseFloat(p.rate))) {
      purchasePrice = Math.round(parseFloat(p.rate) * 1000) / 1000;
    }

    let sellingPrice = 0;
    if (p.selling_price !== undefined && !isNaN(parseFloat(p.selling_price))) {
      sellingPrice = Math.round(parseFloat(p.selling_price) * 1000) / 1000;
    } else if (p.retailer !== undefined && !isNaN(parseFloat(p.retailer)) && pSize > 0) {
      sellingPrice = Math.round((parseFloat(p.retailer) / pSize) * 1000) / 1000;
    } else if (p.rate !== undefined && !isNaN(parseFloat(p.rate))) {
      sellingPrice = Math.round(parseFloat(p.rate) * 1000) / 1000;
    } else if (p.mrp !== undefined && !isNaN(parseFloat(p.mrp))) {
      sellingPrice = Math.round(parseFloat(p.mrp) * 1000) / 1000;
    }

    return {
      ...p,
      packet_size: pSize,
      baseQuantity: pSize,
      qty: pSize,
      purchase_price: purchasePrice,
      selling_price: sellingPrice,
      rate: sellingPrice,
      mrp: sellingPrice,
      is_active: p.is_active !== false,
      is_custom: p.is_custom === true
    };
  }

  saveProductsToStorage() {
    try {
      const distId = this.getDistributorId ? this.getDistributorId() : null;
      if (!distId || distId === 'DIST-DEMO') {
        const key = this.getProductsCacheKey();
        localStorage.setItem(key, JSON.stringify(this.products || []));
        return;
      }

      // 1. Isolate and persist custom products owned by this distributor
      const customProds = (this.products || []).filter(p => p && (p.is_custom === true || Number(p.id) > 33) && (p.distributor_id === distId || !p.distributor_id));
      customProds.forEach(p => { p.distributor_id = distId; p.is_custom = true; });
      localStorage.setItem(this.getCustomProductsCacheKey(), JSON.stringify(customProds));

      // 2. Persist active states map under tenant key
      const actKey = this.getActiveStateKey();
      let activeStates = {};
      try {
        activeStates = JSON.parse(localStorage.getItem(actKey) || '{}');
      } catch (e) { }
      (this.products || []).forEach(p => {
        if (p.is_active !== undefined) {
          activeStates[p.id] = p.is_active;
        }
      });
      localStorage.setItem(actKey, JSON.stringify(activeStates));

      // 3. Persist full composite product catalog for this distributor
      localStorage.setItem(this.getProductsCacheKey(), JSON.stringify(this.products || []));
    } catch (e) { }
  }

  loadProductsFromStorage() {
    try {
      const distId = this.getDistributorId ? this.getDistributorId() : null;
      // Step A: Always obtain fresh, immutable canonical shared default products
      const baseProds = (typeof this.getSharedDefaultProducts === 'function')
        ? this.getSharedDefaultProducts()
        : (this.products || []).slice(0, 33).map(p => ({ ...p, is_custom: false }));

      if (!distId || distId === 'DIST-DEMO') {
        this.products = baseProds.map(p => this.normalizeProductRecord(p));
        return this.products;
      }

      // Step B: Load tenant-scoped active states
      const actKey = this.getActiveStateKey();
      let activeStates = {};
      try {
        const savedAct = localStorage.getItem(actKey);
        if (savedAct) activeStates = JSON.parse(savedAct);
      } catch (e) { }

      // Apply active states to base products
      baseProds.forEach(p => {
        if (activeStates[p.id] !== undefined) {
          p.is_active = activeStates[p.id];
        } else if (p.is_active === undefined) {
          p.is_active = true;
        }
        p.is_custom = false;
        p.distributor_id = null;
      });

      // Step C: Load tenant-specific custom products ONLY
      const customKey = this.getCustomProductsCacheKey();
      let customProds = [];
      try {
        const savedCustom = localStorage.getItem(customKey);
        if (savedCustom) {
          const parsed = JSON.parse(savedCustom);
          if (Array.isArray(parsed)) {
            parsed.forEach(cp => {
              if (cp && (cp.distributor_id === distId || cp.is_custom === true || Number(cp.id) > 33)) {
                cp.distributor_id = distId;
                cp.is_custom = true;
                if (activeStates[cp.id] !== undefined) {
                  cp.is_active = activeStates[cp.id];
                }
                customProds.push(this.normalizeProductRecord(cp));
              }
            });
          }
        }
      } catch (e) { }

      // Step D: Apply tenant overrides to base products if available
      try {
        const ovrKey = \`amrit_product_overrides_\${distId}\`;
        const savedOvr = localStorage.getItem(ovrKey);
        if (savedOvr) {
          const overrides = JSON.parse(savedOvr);
          baseProds.forEach(p => {
            const ovr = overrides[p.id];
            if (ovr) {
              if (ovr.packet_size) {
                p.packet_size = ovr.packet_size;
                p.baseQuantity = ovr.packet_size;
                p.qty = ovr.packet_size;
              }
              if (ovr.purchase_price !== undefined) p.purchase_price = ovr.purchase_price;
              if (ovr.selling_price !== undefined) {
                p.selling_price = ovr.selling_price;
                p.rate = ovr.selling_price;
                p.mrp = ovr.selling_price;
              }
              if (ovr.nameGu) p.nameGu = ovr.nameGu;
              if (ovr.nameEn) p.nameEn = ovr.nameEn;
            }
          });
        }
      } catch (e) { }

      // Step E: Composite visible products = shared defaults + custom products of authenticated distributor
      this.products = [...baseProds.map(p => this.normalizeProductRecord(p)), ...customProds];
      return this.products;
    } catch (e) {
      if (typeof this.getSharedDefaultProducts === 'function') {
        this.products = this.getSharedDefaultProducts();
      }
      return this.products;
    }
  }`;

if (!code.includes(oldStorageSection)) {
  throw new Error('Failed to find oldStorageSection');
}
code = code.replace(oldStorageSection, newStorageSection);
console.log('✓ Replaced storage methods with tenant-isolated custom product caching');

// --------------------------------------------------------------------------
// 15. In getDefaultSampleProducts: return getSharedDefaultProducts()
// --------------------------------------------------------------------------
const oldSampleMethod = `  getDefaultSampleProducts() {
    return this.products;
  }`;

const newSampleMethod = `  getDefaultSampleProducts() {
    return (typeof this.getSharedDefaultProducts === 'function') ? this.getSharedDefaultProducts() : this.products;
  }`;

if (!code.includes(oldSampleMethod)) {
  throw new Error('Failed to find oldSampleMethod');
}
code = code.replace(oldSampleMethod, newSampleMethod);
console.log('✓ Updated getDefaultSampleProducts to return immutable canonical shared products');

// Write out updated code
fs.writeFileSync(appJsPath, code, 'utf8');
console.log('✓ Saved changes to frontend/public/app.js');

// Verify syntax
try {
  execSync(`node --check "${appJsPath}"`, { stdio: 'inherit' });
  console.log('✅ Syntax verification PASSED on frontend/public/app.js');
} catch (err) {
  console.error('❌ Syntax verification FAILED on frontend/public/app.js');
  process.exit(1);
}
