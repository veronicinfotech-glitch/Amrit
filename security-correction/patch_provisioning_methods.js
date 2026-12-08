const fs = require('fs');
const path = require('path');

const appFile = path.resolve('E:/Amrit/Amrit/frontend/public/app.js');
let content = fs.readFileSync(appFile, 'utf8');

// First run patch_registration_diagnostics
require('./patch_registration_diagnostics.js');

content = fs.readFileSync(appFile, 'utf8');

// Replace ensureDefaultProductsForDistributor
const pStart = content.indexOf('async ensureDefaultProductsForDistributor(');
const pEnd = content.indexOf('async ensureDefaultCustomersForDistributor(', pStart);

if (pStart !== -1 && pEnd !== -1) {
  const oldMethod = content.substring(pStart, pEnd);
  const newMethod = `async ensureDefaultProductsForDistributor(distId, forceDryRun = false) {
    if (!distId || (!/^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$/.test(distId) && !/^TEN-[A-Za-z0-9_-]+$/.test(distId))) {
      console.warn('[Product Provisioning] Invalid distributor ID:', distId);
      return { created: 0, existing: 0, products: [] };
    }

    const defaultProducts = this.getDefaultSampleProducts ? this.getDefaultSampleProducts() : this.products;
    const result = { created: 0, existing: 0, products: [] };

    if (typeof window === 'undefined' || !window.firebase || !window.firebase.firestore) {
      result.products = defaultProducts;
      return result;
    }

    try {
      const db = window.firebase.firestore();
      const col = db.collection('distributor_products');
      let snap = null;
      try {
        if (col && typeof col.where === 'function') {
          const query = col.where('distributor_id', '==', distId);
          snap = (query && typeof query.get === 'function') ? await query.get() : null;
        } else if (col && typeof col.get === 'function') {
          snap = await col.get();
        }
      } catch (qErr) {
        throw this.recordRegistrationDiagnostic(
          'REG_PRODUCT_QUERY',
          qErr,
          \`distributor_products?distributor_id=\${distId}\`,
          this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
          distId,
          'query'
        );
      }

      const existingMap = new Map();
      if (snap) {
        const docs = Array.isArray(snap.docs) ? snap.docs :
          (typeof snap.forEach === 'function' ? snap : []);
        if (typeof docs.forEach === 'function') {
          docs.forEach(doc => {
            const d = typeof doc.data === 'function' ? doc.data() : (doc.data || doc);
            if (d && d.product_id !== undefined) {
              existingMap.set(String(d.product_id), d);
            }
          });
        }
      }

      const toCreate = [];
      for (const defProd of defaultProducts) {
        const pIdStr = String(defProd.id);
        const existing = existingMap.get(pIdStr);

        if (existing) {
          result.existing++;
          result.products.push(existing);
        } else {
          const packetSize = parseInt(defProd.baseQuantity || defProd.qty || 24, 10) || 24;
          const purchasePrice = parseFloat(defProd.ada || defProd.rate || 0) || 0;
          const sellingPrice = parseFloat(defProd.rate || defProd.mrp || 0) || 0;

          const docData = {
            distributor_id: distId,
            product_id: pIdStr,
            nameEn: defProd.nameEn || defProd.nameGu || 'Milk Product',
            nameGu: defProd.nameGu || defProd.nameEn || 'દૂધ',
            code: defProd.code || ('PROD_' + pIdStr),
            packet_size: packetSize,
            purchase_price: purchasePrice,
            selling_price: sellingPrice,
            rate: sellingPrice,
            mrp: parseFloat(defProd.mrp || sellingPrice) || sellingPrice,
            ada: purchasePrice,
            retailer: parseFloat(defProd.retailer || purchasePrice) || purchasePrice,
            packType: defProd.packType || (packetSize + ' Pouch'),
            defaultFat: defProd.defaultFat || 4.5,
            defaultSnf: defProd.defaultSnf || 8.5,
            icon: defProd.icon || '🥛',
            image: defProd.image || 'images/pro1.jpeg',
            isFavorite: !!defProd.isFavorite,
            status: 'active',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          toCreate.push({ docId: \`\${distId}_\${pIdStr}\`, data: docData });
          result.products.push(docData);
        }
      }

      if (!forceDryRun && toCreate.length > 0) {
        try {
          if (typeof db.batch === 'function') {
            const chunkSize = 400;
            for (let i = 0; i < toCreate.length; i += chunkSize) {
              const batch = db.batch();
              const chunk = toCreate.slice(i, i + chunkSize);
              chunk.forEach(item => {
                const docRef = db.collection('distributor_products').doc(item.docId);
                batch.set(docRef, item.data, { merge: true });
              });
              await batch.commit();
              result.created += chunk.length;
            }
          }
        } catch (bErr) {
          throw this.recordRegistrationDiagnostic(
            'REG_PRODUCT_PROVISION',
            bErr,
            \`distributor_products/\${distId}_*\`,
            this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
            distId,
            'batch'
          );
        }
      }

      return result;
    } catch (err) {
      if (err.diagnostic) throw err;
      console.error(\`[Product Provisioning Error for \${distId}]\`, err);
      throw this.recordRegistrationDiagnostic(
        'REG_PRODUCT_PROVISION',
        err,
        \`distributor_products/\${distId}_*\`,
        this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
        distId,
        'batch'
      );
    }
  }

  `;
  content = content.replace(oldMethod, newMethod);
  console.log('Replaced ensureDefaultProductsForDistributor');
}

// Replace ensureDefaultCustomersForDistributor
const cStart = content.indexOf('async ensureDefaultCustomersForDistributor(');
const cEnd = content.indexOf('getDefaultSampleMembers()', cStart);

if (cStart !== -1 && cEnd !== -1) {
  const oldMethod = content.substring(cStart, cEnd);
  const newMethod = `async ensureDefaultCustomersForDistributor(distId, forceDryRun = false) {
    if (!distId || (!/^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$/.test(distId) && !/^TEN-[A-Za-z0-9_-]+$/.test(distId))) {
      console.warn('[Customer Provisioning] Invalid distributor ID:', distId);
      return { created: 0, existing: 0, tombstoned: 0, activeMembers: [] };
    }

    if (this.currentUserProfile || this.user) {
      const currentDistId = this.getDistributorId();
      const isAdmin = this.isAdmin();
      if (!isAdmin && currentDistId && currentDistId !== distId) {
        console.warn('[Customer Provisioning] Unauthorized caller for distributor:', distId);
        return { created: 0, existing: 0, tombstoned: 0, activeMembers: [] };
      }
    }

    const defaultList = this.getDefault29Customers();
    const result = { created: 0, existing: 0, tombstoned: 0, activeMembers: [] };

    if (typeof window === 'undefined' || !window.firebase || !window.firebase.firestore) {
      if (!this.membersCache || this.membersCache.length === 0) {
        this.membersCache = defaultList.map(c => ({
          id: c.id,
          member_code: c.member_code,
          full_name: c.full_name,
          mobile: c.mobile,
          village: c.village,
          shift: c.shift,
          balance: 0,
          total_jama: 0,
          total_baki: 0,
          selected_products: c.selected_products || [1, 2, 3],
          show_in_home: true,
          status: 'active'
        }));
        this.saveMembersToStorage(false);
      }
      result.activeMembers = this.membersCache;
      return result;
    }

    try {
      const db = window.firebase.firestore();
      const col = db.collection('distributor_customers');
      let snap = null;
      try {
        if (col && typeof col.where === 'function') {
          const query = col.where('distributor_id', '==', distId);
          snap = (query && typeof query.get === 'function') ? await query.get() : null;
        } else if (col && typeof col.get === 'function') {
          snap = await col.get();
        }
      } catch (qErr) {
        throw this.recordRegistrationDiagnostic(
          'REG_CUSTOMER_QUERY',
          qErr,
          \`distributor_customers?distributor_id=\${distId}\`,
          this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
          distId,
          'query'
        );
      }

      const existingMap = new Map();
      if (snap) {
        const docs = Array.isArray(snap.docs) ? snap.docs :
          (typeof snap.forEach === 'function' ? snap : []);
        if (typeof docs.forEach === 'function') {
          docs.forEach(doc => {
            const d = typeof doc.data === 'function' ? doc.data() : (doc.data || doc);
            if (d && d.customer_id !== undefined) {
              existingMap.set(String(d.customer_id), d);
            }
          });
        }
      }

      const toCreate = [];
      const activeMembers = [];

      for (const defCust of defaultList) {
        const cIdStr = String(defCust.id);
        const existing = existingMap.get(cIdStr);

        if (existing) {
          if (existing.status === 'inactive') {
            result.tombstoned++;
          } else {
            result.existing++;
            activeMembers.push({
              id: existing.customer_id,
              member_code: existing.customer_code || defCust.member_code,
              full_name: existing.customer_name || existing.name || defCust.full_name,
              mobile: existing.mobile || defCust.mobile,
              village: existing.village || defCust.village,
              shift: existing.shift !== undefined ? existing.shift : defCust.shift,
              balance: parseFloat(existing.current_balance || 0),
              total_jama: parseFloat(existing.total_jama || 0),
              total_baki: parseFloat(existing.total_baki || 0),
              selected_products: existing.selected_products || defCust.selected_products || [1, 2, 3],
              show_in_home: existing.show_in_home !== false,
              is_private: existing.is_private === true,
              status: 'active'
            });
          }
        } else {
          const payload = {
            distributor_id: distId,
            customer_id: String(defCust.id),
            customer_code: defCust.member_code,
            customer_name: defCust.full_name,
            name: defCust.full_name,
            mobile: defCust.mobile,
            village: defCust.village,
            shift: defCust.shift,
            bank_name: defCust.bank_name || 'State Bank of India',
            default_milk_type: defCust.default_milk_type || 'cow',
            selected_products: defCust.selected_products || [1, 2, 3],
            show_in_home: defCust.show_in_home !== false,
            opening_balance: 0,
            current_balance: 0,
            total_baki: 0,
            total_jama: 0,
            last_ledger_id: '',
            status: 'active',
            is_default_seed: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          toCreate.push(payload);
          activeMembers.push({
            id: defCust.id,
            member_code: defCust.member_code,
            full_name: defCust.full_name,
            mobile: defCust.mobile,
            village: defCust.village,
            shift: defCust.shift,
            balance: 0,
            total_jama: 0,
            total_baki: 0,
            selected_products: defCust.selected_products || [1, 2, 3],
            show_in_home: true,
            status: 'active'
          });
        }
      }

      existingMap.forEach((custDoc, cId) => {
        if (!defaultList.some(d => String(d.id) === cId) && custDoc.status === 'active') {
          activeMembers.push({
            id: custDoc.customer_id,
            member_code: custDoc.customer_code || \`CUST-\${String(custDoc.customer_id).padStart(4, '0')}\`,
            full_name: custDoc.customer_name || custDoc.name || 'ગ્રાહક',
            mobile: custDoc.mobile || '',
            village: custDoc.village || '',
            shift: custDoc.shift || '',
            balance: parseFloat(custDoc.current_balance || 0),
            total_jama: parseFloat(custDoc.total_jama || 0),
            total_baki: parseFloat(custDoc.total_baki || 0),
            selected_products: custDoc.selected_products || [1, 2, 3],
            show_in_home: custDoc.show_in_home !== false,
            is_private: custDoc.is_private === true,
            status: 'active'
          });
        }
      });

      if (!forceDryRun && toCreate.length > 0) {
        try {
          if (typeof db.batch === 'function') {
            const batch = db.batch();
            for (const item of toCreate) {
              const docRef = db.collection('distributor_customers').doc(\`\${distId}_\${item.customer_id}\`);
              batch.set(docRef, item, { merge: true });
            }
            await batch.commit();
            result.created = toCreate.length;
          } else {
            for (const item of toCreate) {
              await db.collection('distributor_customers').doc(\`\${distId}_\${item.customer_id}\`).set(item, { merge: true });
            }
            result.created = toCreate.length;
          }
          console.log(\`[Customer Provisioning] Successfully provisioned \${result.created} missing default customers for \${distId}.\`);
        } catch (bErr) {
          throw this.recordRegistrationDiagnostic(
            'REG_CUSTOMER_PROVISION',
            bErr,
            \`distributor_customers/\${distId}_*\`,
            this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
            distId,
            'batch'
          );
        }
      } else if (forceDryRun) {
        result.created = toCreate.length;
      }

      if (this.getDistributorId() === distId) {
        this.membersCache = activeMembers;
        this.saveMembersToStorage(false);
      }
      result.activeMembers = activeMembers;
      return result;
    } catch (err) {
      if (err.diagnostic) throw err;
      console.error(\`[Customer Provisioning Error for \${distId}]\`, err);
      throw this.recordRegistrationDiagnostic(
        'REG_CUSTOMER_PROVISION',
        err,
        \`distributor_customers/\${distId}_*\`,
        this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
        distId,
        'batch'
      );
    }
  }

  `;
  content = content.replace(oldMethod, newMethod);
  console.log('Replaced ensureDefaultCustomersForDistributor');
}

// Replace verifyDistributorProvisioning
const vStart = content.indexOf('async verifyDistributorProvisioning(');
const vEnd = content.indexOf('async checkAndPerformMidnightReset(', vStart);

if (vStart !== -1 && vEnd !== -1) {
  const oldMethod = content.substring(vStart, vEnd);
  const newMethod = `async verifyDistributorProvisioning(distId, db = null) {
    if (!distId) return { success: false, reason: 'missing_distributor_id' };
    const firestore = db || (typeof window !== 'undefined' && window.firebase && window.firebase.firestore ? window.firebase.firestore() : null);
    if (!firestore) return { success: false, reason: 'firestore_unavailable' };

    const canonicalCustomers = this.getDefault29Customers();
    const canonicalProducts = this.products || (this.getDefaultSampleProducts ? this.getDefaultSampleProducts() : []);

    // 1. Verify Customers: Check all 29 canonical customer IDs (CUST-0001 through CUST-0029)
    let custSnap = null;
    try {
      if (typeof firestore.collection === 'function') {
        const col = firestore.collection('distributor_customers');
        if (col && typeof col.where === 'function') {
          custSnap = await col.where('distributor_id', '==', distId).get();
        } else if (col && typeof col.get === 'function') {
          custSnap = await col.get();
        }
      }
    } catch (e) {
      console.error('[Provisioning Verify] Customer query error:', e);
      throw this.recordRegistrationDiagnostic(
        'REG_PROVISIONING_VERIFY',
        e,
        \`distributor_customers?distributor_id=\${distId}\`,
        this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
        distId,
        'query'
      );
    }

    const existingCustMap = new Map();
    if (custSnap) {
      const docs = Array.isArray(custSnap.docs) ? custSnap.docs : (typeof custSnap.forEach === 'function' ? custSnap : []);
      if (typeof docs.forEach === 'function') {
        docs.forEach(doc => {
          const d = typeof doc.data === 'function' ? doc.data() : (doc.data || doc);
          if (d && d.customer_id !== undefined && d.distributor_id === distId) {
            existingCustMap.set(String(d.customer_id), d);
          }
        });
      }
    }

    let missingCusts = canonicalCustomers.filter(c => !existingCustMap.has(String(c.id)));

    // If any customers missing, attempt focused retry for missing items
    if (missingCusts.length > 0) {
      console.warn(\`[Provisioning Verify] Missing \${missingCusts.length}/29 customers for \${distId}. Retrying customer provisioning...\`);
      await this.ensureDefaultCustomersForDistributor(distId);
      // Re-query and re-verify
      try {
        const col = firestore.collection('distributor_customers');
        const retrySnap = (col && typeof col.where === 'function') ? await col.where('distributor_id', '==', distId).get() : null;
        if (retrySnap) {
          existingCustMap.clear();
          const docs = Array.isArray(retrySnap.docs) ? retrySnap.docs : (typeof retrySnap.forEach === 'function' ? retrySnap : []);
          if (typeof docs.forEach === 'function') {
            docs.forEach(doc => {
              const d = typeof doc.data === 'function' ? doc.data() : (doc.data || doc);
              if (d && d.customer_id !== undefined && d.distributor_id === distId) {
                existingCustMap.set(String(d.customer_id), d);
              }
            });
          }
        }
      } catch (reErr) {
        throw this.recordRegistrationDiagnostic(
          'REG_PROVISIONING_VERIFY',
          reErr,
          \`distributor_customers?distributor_id=\${distId}\`,
          this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
          distId,
          'query'
        );
      }
      missingCusts = canonicalCustomers.filter(c => !existingCustMap.has(String(c.id)));
    }

    if (missingCusts.length > 0) {
      return {
        success: false,
        reason: 'customers_incomplete',
        missingCustomers: missingCusts.map(c => c.member_code || c.id),
        verifiedCount: 29 - missingCusts.length
      };
    }

    // 2. Verify Products: Check all 30 canonical product IDs
    let prodSnap = null;
    try {
      if (typeof firestore.collection === 'function') {
        const col = firestore.collection('distributor_products');
        if (col && typeof col.where === 'function') {
          prodSnap = await col.where('distributor_id', '==', distId).get();
        } else if (col && typeof col.get === 'function') {
          prodSnap = await col.get();
        }
      }
    } catch (e) {
      console.error('[Provisioning Verify] Product query error:', e);
      throw this.recordRegistrationDiagnostic(
        'REG_PROVISIONING_VERIFY',
        e,
        \`distributor_products?distributor_id=\${distId}\`,
        this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
        distId,
        'query'
      );
    }

    const existingProdMap = new Map();
    if (prodSnap) {
      const docs = Array.isArray(prodSnap.docs) ? prodSnap.docs : (typeof prodSnap.forEach === 'function' ? prodSnap : []);
      if (typeof docs.forEach === 'function') {
        docs.forEach(doc => {
          const d = typeof doc.data === 'function' ? doc.data() : (doc.data || doc);
          if (d && d.product_id !== undefined && d.distributor_id === distId) {
            existingProdMap.set(String(d.product_id), d);
          }
        });
      }
    }

    const targetProds = canonicalProducts.slice(0, 30);
    let missingProds = targetProds.filter(p => !existingProdMap.has(String(p.id)));

    // If any products missing, attempt focused retry for missing items
    if (missingProds.length > 0) {
      console.warn(\`[Provisioning Verify] Missing \${missingProds.length}/30 products for \${distId}. Retrying product provisioning...\`);
      await this.ensureDefaultProductsForDistributor(distId);
      // Re-query and re-verify
      try {
        const col = firestore.collection('distributor_products');
        const retrySnap = (col && typeof col.where === 'function') ? await col.where('distributor_id', '==', distId).get() : null;
        if (retrySnap) {
          existingProdMap.clear();
          const docs = Array.isArray(retrySnap.docs) ? retrySnap.docs : (typeof retrySnap.forEach === 'function' ? retrySnap : []);
          if (typeof docs.forEach === 'function') {
            docs.forEach(doc => {
              const d = typeof doc.data === 'function' ? doc.data() : (doc.data || doc);
              if (d && d.product_id !== undefined && d.distributor_id === distId) {
                existingProdMap.set(String(d.product_id), d);
              }
            });
          }
        }
      } catch (reErr) {
        throw this.recordRegistrationDiagnostic(
          'REG_PROVISIONING_VERIFY',
          reErr,
          \`distributor_products?distributor_id=\${distId}\`,
          this.user ? this.user.uid : (distId.startsWith('TEN-') ? distId.substring(4) : null),
          distId,
          'query'
        );
      }
      missingProds = targetProds.filter(p => !existingProdMap.has(String(p.id)));
    }

    if (missingProds.length > 0) {
      return {
        success: false,
        reason: 'products_incomplete',
        missingProducts: missingProds.map(p => p.code || p.id),
        verifiedCount: 30 - missingProds.length
      };
    }

    return {
      success: true,
      verifiedCustomers: 29,
      verifiedProducts: 30
    };
  }

  `;
  content = content.replace(oldMethod, newMethod);
  console.log('Replaced verifyDistributorProvisioning');
}

fs.writeFileSync(appFile, content, 'utf8');

// Copy bit-for-bit to android assets
const androidFile = path.resolve('E:/Amrit/Amrit/android-app/app/src/main/assets/app.js');
fs.copyFileSync(appFile, androidFile);
console.log('Copied updated app.js to android assets');
