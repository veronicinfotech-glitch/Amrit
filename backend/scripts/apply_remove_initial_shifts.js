const fs = require('fs');
const path = require('path');
const db = require('../db/db');

console.log('=== Step 1: Set shift = empty for all members in SQLite ===');
db.run("UPDATE members SET shift = ''");
console.log('Reset all SQLite member shifts to empty string.');

console.log('\n=== Step 2: Update frontend/public/app.js ===');
const appPath = path.join(__dirname, '../../frontend/public/app.js');
let code = fs.readFileSync(appPath, 'utf8');

// 1. In getDefaultSampleMembers: Keep all 29 customers, names, mobiles, and selected_products, but set shift: ''
const sampleStart = code.indexOf('getDefaultSampleMembers() {');
const sampleArrayEnd = code.indexOf('];', sampleStart);

const newSampleMembersBlock = `getDefaultSampleMembers() {
    return [
      { id: 1, member_code: 'CUST-0001', full_name: 'ચામુંડા', mobile: '9825100001', village: 'Navagam', balance: 0, shift: '', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3, 5, 12] },
      { id: 2, member_code: 'CUST-0002', full_name: 'One stop mart', mobile: '9825100002', village: 'Gadhada', balance: 0, shift: '', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] },
      { id: 3, member_code: 'CUST-0003', full_name: 'અક્ષર', mobile: '9825100003', village: 'Pipardi', balance: 0, shift: '', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3, 5] },
      { id: 4, member_code: 'CUST-0004', full_name: 'દ્વારકાધીશ', mobile: '9825100004', village: 'Navagam', balance: 0, shift: '', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 4] },
      { id: 5, member_code: 'CUST-0005', full_name: 'હરસિદ્ધિ', mobile: '9825100005', village: 'Mota Vadala', balance: 216, shift: '', bank_name: 'Axis Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 6, member_code: 'CUST-0006', full_name: 'પટેલ પાન', mobile: '9825100006', village: 'Navagam', balance: 0, shift: '', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 5] },
      { id: 7, member_code: 'CUST-0007', full_name: 'તુલસી', mobile: '9825100007', village: 'Samana', balance: 0, shift: '', bank_name: 'Saurashtra Gramin Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 8, member_code: 'CUST-0008', full_name: 'મોમાઈ', mobile: '9825100008', village: 'Pipardi', balance: 0, shift: '', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 9, member_code: 'CUST-0009', full_name: 'મારુતિ', mobile: '9825100009', village: 'Gadhada', balance: 0, shift: '', bank_name: 'ICICI Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 10, member_code: 'CUST-0010', full_name: 'ખોડિયાર પાન', mobile: '9825100010', village: 'Navagam', balance: 0, shift: '', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] },
      { id: 11, member_code: 'CUST-0011', full_name: 'આશાપુરા', mobile: '9825100011', village: 'Samana', balance: 0, shift: '', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 12, member_code: 'CUST-0012', full_name: 'રાજન મિલ્ક', mobile: '9825100012', village: 'Navagam', balance: 0, shift: '', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 4] },
      { id: 13, member_code: 'CUST-0013', full_name: 'જયદીપ', mobile: '9825100013', village: 'Mota Vadala', balance: 0, shift: '', bank_name: 'Canara Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 14, member_code: 'CUST-0014', full_name: 'માધવ', mobile: '9825100014', village: 'Pipardi', balance: 0, shift: '', bank_name: 'Union Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 15, member_code: 'CUST-0015', full_name: 'આલ્ફા માર્ટ', mobile: '9825100015', village: 'Gadhada', balance: 0, shift: '', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 16, member_code: 'CUST-0016', full_name: 'શ્રી રામ શ્રીખંડ', mobile: '9825100016', village: 'Navagam', balance: 0, shift: '', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 5] },
      { id: 17, member_code: 'CUST-0017', full_name: 'ઉદય', mobile: '9825100017', village: 'Samana', balance: 0, shift: '', bank_name: 'Saurashtra Gramin Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 18, member_code: 'CUST-0018', full_name: 'દીપક', mobile: '9825100018', village: 'Pipardi', balance: 0, shift: '', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 19, member_code: 'CUST-0019', full_name: 'અમૂલ', mobile: '9825100019', village: 'Navagam', balance: 0, shift: '', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 4] },
      { id: 20, member_code: 'CUST-0020', full_name: 'કનૈયા પાન વાજડી', mobile: '9825100020', village: 'Gadhada', balance: 0, shift: '', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 21, member_code: 'CUST-0021', full_name: 'શક્તિ કૃપા', mobile: '9825100021', village: 'Mota Vadala', balance: 0, shift: '', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 22, member_code: 'CUST-0022', full_name: 'ખોડિયાર ધાબા', mobile: '9825100022', village: 'Navagam', balance: 0, shift: '', bank_name: 'Axis Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] },
      { id: 23, member_code: 'CUST-0023', full_name: 'જય એન્ટરનેશનલ', mobile: '9825100023', village: 'Samana', balance: 0, shift: '', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 24, member_code: 'CUST-0024', full_name: 'ઠાકરધણી', mobile: '9825100024', village: 'Pipardi', balance: 0, shift: '', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 25, member_code: 'CUST-0025', full_name: 'વરૂડી', mobile: '9825100025', village: 'Gadhada', balance: 0, shift: '', bank_name: 'ICICI Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 26, member_code: 'CUST-0026', full_name: 'બંસી', mobile: '9825100026', village: 'Navagam', balance: 0, shift: '', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 27, member_code: 'CUST-0027', full_name: 'કનૈયા હોટલ', mobile: '9825100027', village: 'Mota Vadala', balance: 0, shift: '', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 28, member_code: 'CUST-0028', full_name: 'દર્શન', mobile: '9825100028', village: 'Samana', balance: 0, shift: '', bank_name: 'Union Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
      { id: 29, member_code: 'CUST-0029', full_name: 'જેકે મોલ', mobile: '9825100029', village: 'Pipardi', balance: 0, shift: '', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] }
    ];`;

code = code.substring(0, sampleStart) + newSampleMembersBlock + code.substring(sampleArrayEnd + 2);
console.log('1. Set shift: "" for all 29 members in getDefaultSampleMembers()');

// 2. In initUserScopedData: Ensure one-time reset of lingering default shifts
const initStart = code.indexOf('initUserScopedData() {');
const initEnd = code.indexOf('if (!this.products || this.products.length < 30)', initStart);

const newInitBlock = `initUserScopedData() {
    // Load global product active states (ON / OFF)
    try {
      const savedActiveStates = JSON.parse(localStorage.getItem('amrit_products_active_state') || '{}');
      this.products.forEach(p => {
        if (savedActiveStates[p.id] !== undefined) {
          p.is_active = savedActiveStates[p.id];
        } else if (p.is_active === undefined) {
          p.is_active = true;
        }
      });
    } catch(e) {}

    const userKey = this.getUserDataKey();
    const userMembersKey = \`amrit_members_user_\${userKey}\`;
    const userOrdersKey = \`amrit_orders_user_\${userKey}\`;

    // Always load existing members or initialize with all 29 default sample members
    const savedMembers = localStorage.getItem(userMembersKey) || localStorage.getItem('amrit_members_cache');
    let loadedMembers = null;
    if (savedMembers) {
      try { loadedMembers = JSON.parse(savedMembers); } catch(e) {}
    }

    if (loadedMembers && Array.isArray(loadedMembers) && loadedMembers.length >= 20) {
      this.membersCache = loadedMembers;
    } else {
      this.membersCache = this.getDefaultSampleMembers();
      this.saveMembersToStorage();
    }

    // USER REQUIREMENT: Initial Home Screen must NOT show 's' or 'b' on any customer card!
    // Shift is displayed ONLY after the user selects a customer and chooses/saves a shift!
    const cleanShiftsDone = localStorage.getItem('amrit_clean_home_shifts_v1');
    if (!cleanShiftsDone) {
      this.membersCache.forEach(m => {
        m.shift = '';
      });
      this.saveMembersToStorage();
      localStorage.setItem('amrit_clean_home_shifts_v1', 'true');
    }

    // Apply permanent visibility map from localStorage
    try {
      const visMap = JSON.parse(localStorage.getItem('amrit_customer_home_visibility') || '{}');
      (this.membersCache || []).forEach(m => {
        if (visMap[m.id] !== undefined) {
          m.show_in_home = visMap[m.id];
        } else if (m.show_in_home === undefined) {
          m.show_in_home = true;
        }
      });
    } catch(e) {}

    // Load user orders
    const savedOrders = localStorage.getItem(userOrdersKey) || localStorage.getItem('amrit_orders_cache');
    let loadedOrders = null;
    if (savedOrders) {
      try { loadedOrders = JSON.parse(savedOrders); } catch(e) {}
    }
    if (loadedOrders && Array.isArray(loadedOrders)) {
      this.ordersCache = this.normalizeOrdersCache(loadedOrders);
      this.saveOrdersToStorage();
    } else {
      this.ordersCache = [];
      this.saveOrdersToStorage();
    }
    `;

code = code.substring(0, initStart) + newInitBlock + code.substring(initEnd);
console.log('2. Updated initUserScopedData to start clean with zero shifts on Home screen.');

fs.writeFileSync(appPath, code, 'utf8');
console.log('Saved frontend/public/app.js.');
