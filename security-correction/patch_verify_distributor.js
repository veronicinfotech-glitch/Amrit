const fs = require('fs');
const path = require('path');

const appFile = path.resolve('E:/Amrit/Amrit/frontend/public/app.js');
let content = fs.readFileSync(appFile, 'utf8');

const vStart = content.indexOf('async verifyDistributorProvisioning(');
const vEnd = content.indexOf('async resumeDistributorProvisioning(', vStart);

console.log('vStart:', vStart, 'vEnd:', vEnd);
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
  fs.writeFileSync(appFile, content, 'utf8');
  fs.copyFileSync(appFile, path.resolve('E:/Amrit/Amrit/android-app/app/src/main/assets/app.js'));
  console.log('Successfully replaced verifyDistributorProvisioning and synced to android assets!');
}
