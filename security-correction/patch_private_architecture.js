const fs = require('fs');
const path = require('path');

const appPath = 'E:/Amrit/Amrit/frontend/public/app.js';
let code = fs.readFileSync(appPath, 'utf8');

console.log('[1] Patching app.js for Private Enterprise Architecture...');

// 1. Remove subscription & licensing variables from constructor
const oldConstVars = `    this.subscription = null;
    this.subscriptionState = 'checking';
    this.adminTab = 'overview'; // 'overview', 'generate', 'codes', 'active_subs', 'expired_subs', 'distributors', 'history', 'settings'
    this.adminAuditLogs = [];`;

const newConstVars = `    this.adminTab = 'overview'; // 'overview', 'distributors', 'create_account', 'account_mgmt', 'customer_prov', 'activity_logs', 'security_settings'
    this.adminAuditLogs = [];
    this.selectedAdminDistributor = 'DIST-01';`;

if (code.includes(oldConstVars)) {
  code = code.replace(oldConstVars, newConstVars);
  console.log('✓ Updated constructor variables.');
}

// 2. Add ensureDefaultCustomersForDistributor and getDefault29Customers after getDefaultSampleMembers
const sampleMembersAnchor = `getDefaultSampleMembers() {`;
const ensureCustomersCode = `
  getDefault29Customers() {
    return [
      { id: 1, member_code: 'CUST-0001', full_name: 'ચામુંડા', mobile: '9825100001', village: 'Navagam', balance: 0, shift: 'both', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3, 5, 12] },
      { id: 2, member_code: 'CUST-0002', full_name: 'One stop mart', mobile: '9825100002', village: 'Gadhada', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] },
      { id: 3, member_code: 'CUST-0003', full_name: 'અક્ષર', mobile: '9825100003', village: 'Pipardi', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3, 5] },
      { id: 4, member_code: 'CUST-0004', full_name: 'દ્વારકાધીશ', mobile: '9825100004', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 4] },
      { id: 5, member_code: 'CUST-0005', full_name: 'હરસિદ્ધિ', mobile: '9825100005', village: 'Mota Vadala', balance: 0, shift: 'બ', bank_name: 'Axis Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 6, member_code: 'CUST-0006', full_name: 'પટેલ પાન', mobile: '9825100006', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 5] },
      { id: 7, member_code: 'CUST-0007', full_name: 'તુલસી', mobile: '9825100007', village: 'Samana', balance: 0, shift: 'બ', bank_name: 'Saurashtra Gramin Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 8, member_code: 'CUST-0008', full_name: 'મોમાઈ', mobile: '9825100008', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 9, member_code: 'CUST-0009', full_name: 'મારુતિ', mobile: '9825100009', village: 'Gadhada', balance: 0, shift: 'સ', bank_name: 'ICICI Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 10, member_code: 'CUST-0010', full_name: 'ખોડિયાર પાન', mobile: '9825100010', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] },
      { id: 11, member_code: 'CUST-0011', full_name: 'આશાપુરા', mobile: '9825100011', village: 'Samana', balance: 0, shift: 'બ', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 12, member_code: 'CUST-0012', full_name: 'રાજન મિલ્ક', mobile: '9825100012', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 4] },
      { id: 13, member_code: 'CUST-0013', full_name: 'જયદીપ', mobile: '9825100013', village: 'Mota Vadala', balance: 0, shift: 'બ', bank_name: 'Canara Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 14, member_code: 'CUST-0014', full_name: 'માધવ', mobile: '9825100014', village: 'Pipardi', balance: 0, shift: 'સ', bank_name: 'Union Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 15, member_code: 'CUST-0015', full_name: 'આલ્ફા માર્ટ', mobile: '9825100015', village: 'Gadhada', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 16, member_code: 'CUST-0016', full_name: 'શ્રી રામ શ્રીખંડ', mobile: '9825100016', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 5] },
      { id: 17, member_code: 'CUST-0017', full_name: 'ઉદય', mobile: '9825100017', village: 'Samana', balance: 0, shift: 'સ', bank_name: 'Saurashtra Gramin Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 18, member_code: 'CUST-0018', full_name: 'દીપક', mobile: '9825100018', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 19, member_code: 'CUST-0019', full_name: 'અમૂલ', mobile: '9825100019', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 4] },
      { id: 20, member_code: 'CUST-0020', full_name: 'કનૈયા પાન વાજડી', mobile: '9825100020', village: 'Gadhada', balance: 0, shift: 'સ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 21, member_code: 'CUST-0021', full_name: 'શક્તિ કૃપા', mobile: '9825100021', village: 'Mota Vadala', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 22, member_code: 'CUST-0022', full_name: 'ખોડિયાર ધાબા', mobile: '9825100022', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'Axis Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] },
      { id: 23, member_code: 'CUST-0023', full_name: 'જય એન્ટરનેશનલ', mobile: '9825100023', village: 'Samana', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 24, member_code: 'CUST-0024', full_name: 'ઠાકરધણી', mobile: '9825100024', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 25, member_code: 'CUST-0025', full_name: 'વરૂડી', mobile: '9825100025', village: 'Gadhada', balance: 0, shift: 'સ', bank_name: 'ICICI Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 26, member_code: 'CUST-0026', full_name: 'બંસી', mobile: '9825100026', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 27, member_code: 'CUST-0027', full_name: 'કનૈયા હોટલ', mobile: '9825100027', village: 'Mota Vadala', balance: 0, shift: 'બ', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 28, member_code: 'CUST-0028', full_name: 'દર્શન', mobile: '9825100028', village: 'Samana', balance: 0, shift: 'સ', bank_name: 'Union Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 29, member_code: 'CUST-0029', full_name: 'જેકે મોલ', mobile: '9825100029', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] }
    ];
  }

  async ensureDefaultCustomersForDistributor(distId, forceDryRun = false) {
    if (!distId || !/^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$/.test(distId)) {
      console.warn('[Customer Provisioning] Invalid distributor ID:', distId);
      return { created: 0, existing: 0, tombstoned: 0, activeMembers: [] };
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
      const snap = await db.collection('distributor_customers')
        .where('distributor_id', '==', distId)
        .get();

      const existingMap = new Map();
      if (snap && !snap.empty) {
        snap.forEach(doc => {
          const d = doc.data();
          if (d && d.customer_id !== undefined) {
            existingMap.set(String(d.customer_id), d);
          }
        });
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
        const batch = db.batch();
        for (const item of toCreate) {
          const docRef = db.collection('distributor_customers').doc(\`\${distId}_\${item.customer_id}\`);
          batch.set(docRef, item);
        }
        await batch.commit();
        result.created = toCreate.length;
        console.log(\`[Customer Provisioning] Successfully provisioned \${toCreate.length} missing default customers for \${distId}.\`);
      } else if (forceDryRun) {
        result.created = toCreate.length;
      }

      if (this.getDistributorId() === distId) {
        this.membersCache = activeMembers;
        this.saveMembersToStorage(false);
      }
      result.activeMembers = activeMembers;
      return result;
    } catch(err) {
      console.error(\`[Customer Provisioning Error for \${distId}]\`, err);
      return result;
    }
  }
`;

if (!code.includes('getDefault29Customers()')) {
  code = code.replace(sampleMembersAnchor, ensureCustomersCode + '\n  ' + sampleMembersAnchor);
  console.log('✓ Injected getDefault29Customers & ensureDefaultCustomersForDistributor.');
}

// 3. Update syncCloudData('pull') to call ensureDefaultCustomersForDistributor when custSnap is empty
const oldSyncFallback = `            if (cloudMembers.length > 0) {
              this.membersCache = cloudMembers;
              this.saveMembersToStorage(false);
              pulledFromFirestore = true;
              console.log(\`[Cloud Sync] Pulled \${cloudMembers.length} customers for distributor \${distId}\`);
            }
          }`;

const newSyncFallback = `            if (cloudMembers.length > 0) {
              this.membersCache = cloudMembers;
              this.saveMembersToStorage(false);
              pulledFromFirestore = true;
              console.log(\`[Cloud Sync] Pulled \${cloudMembers.length} customers for distributor \${distId}\`);
            }
          } else {
            console.log(\`[Cloud Sync] No customer records in Firestore for \${distId}. Auto-ensuring 29 default customers...\`);
            await this.ensureDefaultCustomersForDistributor(distId);
            pulledFromFirestore = true;
          }`;

if (code.includes(oldSyncFallback)) {
  code = code.replace(oldSyncFallback, newSyncFallback);
  console.log('✓ Updated syncCloudData with auto-provisioning fallback.');
}

fs.writeFileSync(appPath, code, 'utf8');
console.log('Completed step 1 of app.js patch.');
