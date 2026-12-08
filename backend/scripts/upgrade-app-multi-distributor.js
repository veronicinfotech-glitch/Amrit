const fs = require('fs');
const path = require('path');

const filePath = path.resolve('e:/Amrit/Amrit/frontend/public/app.js');
let code = fs.readFileSync(filePath, 'utf8');

console.log('Original app.js length:', code.length);

// 1. UPDATE getDefaultSampleMembers to include all 33 verified shops
const oldMembersTarget = `  getDefaultSampleMembers() {
    return [
      { id: 1, member_code: 'CUST-0001', full_name: 'ચામુંડા', mobile: '9825100001', village: 'Navagam', balance: 0, shift: '', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3, 5, 12] },
      { id: 2, member_code: 'CUST-0002', full_name: 'One stop mart', mobile: '9825100002', village: 'Gadhada', balance: 0, shift: '', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] },
      { id: 3, member_code: 'CUST-0003', full_name: 'અક્ષર', mobile: '9825100003', village: 'Pipardi', balance: 0, shift: '', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3, 5] },
      { id: 4, member_code: 'CUST-0004', full_name: 'દ્વારકાધીશ', mobile: '9825100004', village: 'Navagam', balance: 0, shift: '', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 4] },
      { id: 5, member_code: 'CUST-0005', full_name: 'હરસિદ્ધિ', mobile: '9825100005', village: 'Mota Vadala', balance: 0, shift: '', bank_name: 'Axis Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2] },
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
    ];
  }`;

const newMembersCode = `  getDefaultSampleMembers() {
    return [
      { id: 1, member_code: 'CUST-0001', full_name: 'ચામુંડા', mobile: '9825100001', village: 'Navagam', balance: 0, shift: 'both', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3, 5, 12] },
      { id: 2, member_code: 'CUST-0002', full_name: 'One stop mart', mobile: '9825100002', village: 'Gadhada', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] },
      { id: 3, member_code: 'CUST-0003', full_name: 'અક્ષર', mobile: '9825100003', village: 'Pipardi', balance: 0, shift: 'સ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3, 5] },
      { id: 4, member_code: 'CUST-0004', full_name: 'દ્વારકાધીશ', mobile: '9825100004', village: 'Navagam', balance: 0, shift: 'સ', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 4] },
      { id: 5, member_code: 'CUST-0005', full_name: 'હરસિદ્ધિ', mobile: '9825100005', village: 'Mota Vadala', balance: 0, shift: 'બ', bank_name: 'Axis Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2], has_unresolved_financial_conflict: true },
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
      { id: 29, member_code: 'CUST-0029', full_name: 'જેકે મોલ', mobile: '9825100029', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 3] },
      { id: 30, member_code: 'CUST-0030', full_name: 'શ્રીજી ડેરી ફાર્મ', mobile: '9825100030', village: 'Navagam', balance: 0, shift: 'both', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 5] },
      { id: 31, member_code: 'CUST-0031', full_name: 'શિવ શક્તિ પ્રોવિઝન', mobile: '9825100031', village: 'Gadhada', balance: 0, shift: 'સ', bank_name: 'Bank of Baroda', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 3] },
      { id: 32, member_code: 'CUST-0032', full_name: 'રાધે ડેરી & બેકરી', mobile: '9825100032', village: 'Samana', balance: 0, shift: 'બ', bank_name: 'HDFC Bank', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 2, 12] },
      { id: 33, member_code: 'CUST-0033', full_name: 'ગોકુલ સ્વીટ & મિલ્ક', mobile: '9825100033', village: 'Mota Vadala', balance: 0, shift: 'both', bank_name: 'State Bank of India', default_milk_type: 'cow', show_in_home: true, selected_products: [1, 5, 23] }
    ];
  }`;

if (code.includes(oldMembersTarget)) {
  code = code.replace(oldMembersTarget, newMembersCode);
  console.log('✓ Replaced getDefaultSampleMembers with 33 verified shops');
} else {
  console.warn('⚠️ Could not match oldMembersTarget directly!');
}

// 2. ENHANCE getUserDataKey and add getDistributorId, isAdminUser, getDistributorsList
const oldUserDataKey = `  getUserDataKey() {
    if (!this.user) return 'guest';
    const key = (this.user.username || this.user.mobile || String(this.user.id) || 'guest').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    return key || 'guest';
  }`;

const newUserDataKey = `  getUserDataKey() {
    if (!this.user) return 'guest';
    if (this.user.distributor_id) return this.user.distributor_id.toLowerCase().replace(/[^a-z0-9_]/g, '');
    const key = (this.user.username || this.user.mobile || String(this.user.id) || 'guest').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    return key || 'guest';
  }

  getDistributorId() {
    if (this.user && this.user.distributor_id) return this.user.distributor_id;
    if (this.user && this.user.username) {
      const match = this.user.username.match(/distributor0?([1-9]|1[0-2])/i);
      if (match) {
        return \`DIST-\${String(match[1]).padStart(2, '0')}\`;
      }
    }
    return 'DIST-01';
  }

  isAdminUser() {
    return !!(this.user && (this.user.role === 'admin' || this.user.role === 'super_admin' || this.user.username === 'admin' || this.user.username === 'VeronicByAmrit'));
  }

  getDistributorsList() {
    return [
      { id: 'DIST-01', code: 'DIST-01', name: 'ડિસ્ટ્રિબ્યુટર ૧ (Navagam Route)', email: 'distributor01@amritmilk.com', mobile: '9825110001', route: 'Navagam City' },
      { id: 'DIST-02', code: 'DIST-02', name: 'ડિસ્ટ્રિબ્યુટર ૨ (Gadhada Route)', email: 'distributor02@amritmilk.com', mobile: '9825110002', route: 'Gadhada North' },
      { id: 'DIST-03', code: 'DIST-03', name: 'ડિસ્ટ્રિબ્યુટર ૩ (Pipardi Route)', email: 'distributor03@amritmilk.com', mobile: '9825110003', route: 'Pipardi Circle' },
      { id: 'DIST-04', code: 'DIST-04', name: 'ડિસ્ટ્રિબ્યુટર ૪ (Mota Vadala Route)', email: 'distributor04@amritmilk.com', mobile: '9825110004', route: 'Mota Vadala Highway' },
      { id: 'DIST-05', code: 'DIST-05', name: 'ડિસ્ટ્રિબ્યુટર ૫ (Samana Route)', email: 'distributor05@amritmilk.com', mobile: '9825110005', route: 'Samana Market' },
      { id: 'DIST-06', code: 'DIST-06', name: 'ડિસ્ટ્રિબ્યુટર ૬ (Station Road Route)', email: 'distributor06@amritmilk.com', mobile: '9825110006', route: 'Station Road' },
      { id: 'DIST-07', code: 'DIST-07', name: 'ડિસ્ટ્રિબ્યુટર ૭ (APMC Market Route)', email: 'distributor07@amritmilk.com', mobile: '9825110007', route: 'APMC Market' },
      { id: 'DIST-08', code: 'DIST-08', name: 'ડિસ્ટ્રિબ્યુટર ૮ (Ring Road Route)', email: 'distributor08@amritmilk.com', mobile: '9825110008', route: 'Ring Road' },
      { id: 'DIST-09', code: 'DIST-09', name: 'ડિસ્ટ્રિબ્યુટર ૯ (Kalawad Road Route)', email: 'distributor09@amritmilk.com', mobile: '9825110009', route: 'Kalawad Road' },
      { id: 'DIST-10', code: 'DIST-10', name: 'ડિસ્ટ્રિબ્યુટર ૧૦ (150ft Ring Road Route)', email: 'distributor10@amritmilk.com', mobile: '9825110010', route: '150ft Ring Road' },
      { id: 'DIST-11', code: 'DIST-11', name: 'ડિસ્ટ્રિબ્યુટર ૧૧ (University Road Route)', email: 'distributor11@amritmilk.com', mobile: '9825110011', route: 'University Road' },
      { id: 'DIST-12', code: 'DIST-12', name: 'ડિસ્ટ્રિબ્યુટર ૧૨ (Kuvadva Road Route)', email: 'distributor12@amritmilk.com', mobile: '9825110012', route: 'Kuvadva Road' }
    ];
  }`;

if (code.includes(oldUserDataKey)) {
  code = code.replace(oldUserDataKey, newUserDataKey);
  console.log('✓ Updated getUserDataKey and added distributor helpers');
} else {
  console.warn('⚠️ Could not match oldUserDataKey!');
}

// Write intermediate result
fs.writeFileSync(filePath, code, 'utf8');
console.log('Step 1 and 2 applied successfully.');

