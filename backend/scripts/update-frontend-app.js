const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
let appJs = fs.readFileSync(appJsPath, 'utf8');

// 1. Prepare PDF_PRODUCTS definition
const productsCode = `
    // 33 COMPLETE PRODUCT RECORDS FROM OFFICIAL PDF
    this.products = [
      { id: 1, nameGu: 'TAAZA 500X24 ML', nameEn: 'Taaza 500ml x 24', code: 'TONCP02', qty: 24, ada: 663.48, mrp: 29.00, retailer: 674.76, isFavorite: true, packType: '500 ml', defaultFat: 4.0, defaultSnf: 8.5, icon: '🥛', image: 'images/pro1.jpeg', rate: 29.00 },
      { id: 2, nameGu: 'CHAI 500X24 ML', nameEn: 'Chai 500ml x 24', code: 'TONCP35', qty: 24, ada: 662.48, mrp: 29.00, retailer: 674.76, isFavorite: true, packType: '500 ml', defaultFat: 4.0, defaultSnf: 8.5, icon: '☕', image: 'images/pro1.jpeg', rate: 29.00 },
      { id: 3, nameGu: 'CHAI 1X12 LTR', nameEn: 'Chai 1L x 12 Ltr', code: 'TONCP28', qty: 12, ada: 650.40, mrp: 57.00, retailer: 662.16, isFavorite: true, packType: '1 Ltr', defaultFat: 4.0, defaultSnf: 8.5, icon: '🫖', image: 'images/pro2.png', rate: 57.00 },
      { id: 4, nameGu: 'TAAZA 6 LTR', nameEn: 'Taaza 6 Ltr', code: 'TONP14', qty: 2, ada: 619.20, mrp: 315.00, retailer: 624.24, isFavorite: false, packType: '6 Ltr', defaultFat: 4.0, defaultSnf: 8.5, icon: '🛢️', image: 'images/pro6.jpeg', rate: 315.00 },
      { id: 5, nameGu: 'GOLD 500X24 ML', nameEn: 'Gold 500ml x 24', code: 'FCLCP01', qty: 24, ada: 806.88, mrp: 35.00, retailer: 818.45, isFavorite: true, packType: '500 ml', defaultFat: 6.5, defaultSnf: 9.0, icon: '🧈', image: 'images/pro5.jpeg', rate: 35.00 },
      { id: 6, nameGu: 'GOLD 6 LTR', nameEn: 'Gold 6 Ltr', code: 'FCLP09', qty: 2, ada: 774.00, mrp: 395.00, retailer: 780.00, isFavorite: false, packType: '6 Ltr', defaultFat: 6.5, defaultSnf: 9.0, icon: '🛢️', image: 'images/pro6.jpeg', rate: 395.00 },
      { id: 7, nameGu: 'Amul Buffalo Milk 24x500 ml (6%)', nameEn: 'Amul Buffalo Milk 24x500 ml', code: 'BFMCP09', qty: 24, ada: 824.28, mrp: 36.00, retailer: 838.08, isFavorite: false, packType: '500 ml', defaultFat: 6.0, defaultSnf: 9.0, icon: '🐃', image: 'images/pro7.webp', rate: 36.00 },
      { id: 8, nameGu: 'Amul Buffalo Milk 2x6 L (6%)', nameEn: 'Amul Buffalo Milk 2x6 L', code: 'BFMCP11', qty: 2, ada: 786.00, mrp: 402.00, retailer: 792.00, isFavorite: false, packType: '6 Ltr', defaultFat: 6.0, defaultSnf: 9.0, icon: '🐃', image: 'images/pro6.jpeg', rate: 402.00 },
      { id: 9, nameGu: 'TSP 12X1 LTR', nameEn: 'TSP 12X1 Ltr', code: 'TSPCP02', qty: 12, ada: 758.88, mrp: 66.00, retailer: 770.40, isFavorite: true, packType: '1 Ltr', defaultFat: 4.5, defaultSnf: 8.8, icon: '🍶', image: 'images/pro2.png', rate: 66.00 },
      { id: 10, nameGu: 'AMUL TAAZA 60X150 ML POUCH', nameEn: 'Amul Taaza 60x150 ml Pouch', code: 'TONCP04', qty: 60, ada: 516.03, mrp: 10.00, retailer: 539.07, isFavorite: true, packType: '150 ml', defaultFat: 3.5, defaultSnf: 8.5, icon: '🧃', image: 'images/pro1.jpeg', rate: 10.00 },
      { id: 11, nameGu: 'AMUL COW MILK 24X500', nameEn: 'Amul Cow Milk 24x500 ml', code: 'CWMCP01', qty: 24, ada: 684.72, mrp: 30.00, retailer: 697.20, isFavorite: false, packType: '500 ml', defaultFat: 3.8, defaultSnf: 8.5, icon: '🐄', image: 'images/pro1.jpeg', rate: 30.00 },
      { id: 12, nameGu: 'GOPAL B.M 24X300', nameEn: 'Gopal Butter Milk 24x300 ml', code: 'BMKGP10', qty: 24, ada: 207.77, mrp: 9.00, retailer: 214.80, isFavorite: true, packType: '300 ml', defaultFat: 1.5, defaultSnf: 8.0, icon: '🥛', image: 'images/pro4.jpeg', rate: 9.00 },
      { id: 13, nameGu: 'GOPAL BUTTER MILK 16X650 ML', nameEn: 'Gopal Butter Milk 16x650 ml', code: 'BMKGP12', qty: 14, ada: 276.32, mrp: 20.00, retailer: 286.40, isFavorite: false, packType: '650 ml', defaultFat: 1.5, defaultSnf: 8.0, icon: '🥛', image: 'images/pro4.jpeg', rate: 20.00 },
      { id: 14, nameGu: 'GOPAL SOUR B.M 18X530', nameEn: 'Gopal Sour Butter Milk 18x530 ml', code: 'BMKKT05', qty: 18, ada: 142.20, mrp: 10.00, retailer: 151.65, isFavorite: true, packType: '530 ml', defaultFat: 1.5, defaultSnf: 8.0, icon: '🥛', image: 'images/pro4.jpeg', rate: 10.00 },
      { id: 15, nameGu: 'Gopal Dahi Pouch 30X400', nameEn: 'Gopal Dahi Pouch 30x400 gm', code: 'GOPDP05', qty: 30, ada: 890.14, mrp: 35.00, retailer: 939.75, isFavorite: false, packType: '400 gm', defaultFat: 3.5, defaultSnf: 8.5, icon: '🥣', image: 'images/pro5.jpeg', rate: 35.00 },
      { id: 16, nameGu: 'Gopal Dahi Pouch 12X1 KG', nameEn: 'Gopal Dahi Pouch 12x1 Kg', code: 'GOPDP06', qty: 12, ada: 832.81, mrp: 78.00, retailer: 862.29, isFavorite: false, packType: '1 Kg', defaultFat: 3.5, defaultSnf: 8.5, icon: '🥣', image: 'images/pro5.jpeg', rate: 78.00 },
      { id: 17, nameGu: 'Gopal Dahi Pouch 2X5 Kg', nameEn: 'Gopal Dahi Pouch 2x5 Kg', code: 'GOPDP04', qty: 2, ada: 680.59, mrp: 360.00, retailer: 695.51, isFavorite: true, packType: '5 Kg', defaultFat: 3.5, defaultSnf: 8.5, icon: '🥣', image: 'images/pro5.jpeg', rate: 360.00 },
      { id: 18, nameGu: 'GOPAL DAHI CUP 66X90 GM', nameEn: 'Gopal Dahi Cup 66x90 gm', code: 'GOPDC06', qty: 48, ada: 559.58, mrp: 11.00, retailer: 587.40, isFavorite: true, packType: '90 gm', defaultFat: 3.5, defaultSnf: 8.5, icon: '🍧', image: 'images/pro5.jpeg', rate: 11.00 },
      { id: 19, nameGu: 'Gopal Dahi cup 28X200', nameEn: 'Gopal Dahi Cup 28x200 gm', code: 'GOPDC05', qty: 22, ada: 571.38, mrp: 25.00, retailer: 608.13, isFavorite: false, packType: '200 gm', defaultFat: 3.5, defaultSnf: 8.5, icon: '🍧', image: 'images/pro5.jpeg', rate: 25.00 },
      { id: 20, nameGu: 'Amul Pro. Buttermilk 30x400 ml Pouch', nameEn: 'Amul Pro. Buttermilk 30x400 ml', code: 'BMKCP84', qty: 30, ada: 379.13, mrp: 15.00, retailer: 402.75, isFavorite: false, packType: '400 ml', defaultFat: 1.5, defaultSnf: 8.0, icon: '🥛', image: 'images/pro4.jpeg', rate: 15.00 },
      { id: 21, nameGu: 'Amul Pro. Buttermilk 16x650 ml Pouch', nameEn: 'Amul Pro. Buttermilk 16x650 ml', code: 'BMKCP86', qty: 16, ada: 284.72, mrp: 20.00, retailer: 294.80, isFavorite: true, packType: '650 ml', defaultFat: 1.5, defaultSnf: 8.0, icon: '🥛', image: 'images/pro4.jpeg', rate: 20.00 },
      { id: 22, nameGu: 'Amul Buttermilk 6X2', nameEn: 'Amul Buttermilk 6x2 Ltr', code: 'BMKIP03', qty: 2, ada: 322.42, mrp: 174.00, retailer: 329.73, isFavorite: false, packType: '2 Ltr', defaultFat: 1.5, defaultSnf: 8.0, icon: '🥛', image: 'images/pro4.jpeg', rate: 174.00 },
      { id: 23, nameGu: 'Amul Masti Dahi Pouch 30x380 gm Crate', nameEn: 'Amul Masti Dahi Pouch 30x380 gm', code: 'CUDCP168', qty: 30, ada: 890.14, mrp: 35.00, retailer: 939.75, isFavorite: true, packType: '380 gm', defaultFat: 3.5, defaultSnf: 8.5, icon: '🥣', image: 'images/pro5.jpeg', rate: 35.00 },
      { id: 24, nameGu: 'AMUL MASTI DAHI 12x1 KG', nameEn: 'Amul Masti Dahi 12x1 Kg', code: 'CUDCP96', qty: 12, ada: 854.10, mrp: 80.00, retailer: 884.40, isFavorite: true, packType: '1 Kg', defaultFat: 3.5, defaultSnf: 8.5, icon: '🥣', image: 'images/pro5.jpeg', rate: 80.00 },
      { id: 25, nameGu: 'AMUL MASTI DAHI 5 KG', nameEn: 'Amul Masti Dahi 5 Kg', code: 'CUDBP01', qty: 2, ada: 690.14, mrp: 365.00, retailer: 705.47, isFavorite: true, packType: '5 Kg', defaultFat: 3.5, defaultSnf: 8.5, icon: '🥣', image: 'images/pro5.jpeg', rate: 365.00 },
      { id: 26, nameGu: 'Amul Masti Dahi Cup 48x80 gm Crate', nameEn: 'Amul Masti Dahi Cup 48x80 gm', code: 'CUDCP175', qty: 48, ada: 404.40, mrp: 10.00, retailer: 429.60, isFavorite: true, packType: '80 gm', defaultFat: 3.5, defaultSnf: 8.5, icon: '🍧', image: 'images/pro5.jpeg', rate: 10.00 },
      { id: 27, nameGu: 'Amul Masti Dahi Cup 28x200 Gm Crate', nameEn: 'Amul Masti Dahi Cup 28x200 gm', code: 'CUDCP92', qty: 28, ada: 571.38, mrp: 25.00, retailer: 608.13, isFavorite: false, packType: '200 gm', defaultFat: 3.5, defaultSnf: 8.5, icon: '🍧', image: 'images/pro5.jpeg', rate: 25.00 },
      { id: 28, nameGu: 'AMUL CREAMY DAHI 16x700 GM', nameEn: 'Amul Creamy Dahi 16x700 gm', code: 'CUDCP170', qty: 16, ada: 682.40, mrp: 50.00, retailer: 716.00, isFavorite: true, packType: '700 gm', defaultFat: 4.5, defaultSnf: 8.5, icon: '🥣', image: 'images/pro5.jpeg', rate: 50.00 },
      { id: 29, nameGu: 'AMUL CREAMY DAHI 2X5 KG', nameEn: 'Amul Creamy Dahi 2x5 Kg', code: 'CUDBP49', qty: 2, ada: 7576.69, mrp: 300.00, retailer: 7582.99, isFavorite: false, packType: '5 Kg', defaultFat: 4.5, defaultSnf: 8.5, icon: '🥣', image: 'images/pro5.jpeg', rate: 300.00 },
      { id: 30, nameGu: 'AMUL BUCKET 6X1 KG', nameEn: 'Amul Bucket 6x1 Kg', code: 'CUDCP127', qty: 6, ada: 2581.13, mrp: 115.00, retailer: 2617.55, isFavorite: false, packType: '1 Kg', defaultFat: 4.5, defaultSnf: 8.5, icon: '🪣', image: 'images/pro5.jpeg', rate: 115.00 },
      { id: 31, nameGu: 'Amul Fresh Paneer 60X100 gm', nameEn: 'Amul Fresh Paneer 60x100 gm', code: 'FRPCP06', qty: 60, ada: 2408.28, mrp: 47.00, retailer: 2515.44, isFavorite: false, packType: '100 gm', defaultFat: 50.0, defaultSnf: 12.0, icon: '🧀', image: 'images/pro7.jpg', rate: 47.00 },
      { id: 32, nameGu: 'Amul Fresh Paneer Block 45x200 Gm Carton', nameEn: 'Amul Fresh Paneer Block 45x200 gm', code: 'FRPCP04', qty: 45, ada: 3995.56, mrp: 92.00, retailer: 4092.88, isFavorite: false, packType: '200 gm', defaultFat: 50.0, defaultSnf: 12.0, icon: '🧀', image: 'images/pro7.jpg', rate: 92.00 },
      { id: 33, nameGu: 'Amul Fresh Paneer Block 14x1 Kg', nameEn: 'Amul Fresh Paneer Block 14x1 Kg', code: 'FRPCP03', qty: 14, ada: 5141.08, mrp: 430.00, retailer: 5360.84, isFavorite: false, packType: '1 Kg', defaultFat: 50.0, defaultSnf: 12.0, icon: '🧀', image: 'images/pro7.jpg', rate: 430.00 }
    ];
`;

// Replace this.products = [...]
const prodRegex = /this\.products\s*=\s*\[[\s\S]*?\];/;
if (prodRegex.test(appJs)) {
  appJs = appJs.replace(prodRegex, productsCode.trim());
  console.log('✅ Replaced this.products in constructor');
} else {
  console.log('❌ Could not find this.products in constructor');
}

// 2. Prepare getDefaultSampleMembers (29 Customers)
const sampleMembersCode = `
  getDefaultSampleMembers() {
    return [
      { id: 1, member_code: 'CUST-0001', full_name: 'ચામુંડા', mobile: '9825100001', village: 'Navagam', balance: 0, bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 2, member_code: 'CUST-0002', full_name: 'ગ્રાહક ૨', mobile: '9825100002', village: 'Gadhada', balance: 0, bank_name: 'Bank of Baroda', default_milk_type: 'cow' },
      { id: 3, member_code: 'CUST-0003', full_name: 'અક્ષર', mobile: '9825100003', village: 'Pipardi', balance: 0, bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 4, member_code: 'CUST-0004', full_name: 'દ્વારકાધીશ', mobile: '9825100004', village: 'Navagam', balance: 0, bank_name: 'HDFC Bank', default_milk_type: 'cow' },
      { id: 5, member_code: 'CUST-0005', full_name: 'હરસિદ્ધિ', mobile: '9825100005', village: 'Mota Vadala', balance: -216, bank_name: 'Axis Bank', default_milk_type: 'cow' },
      { id: 6, member_code: 'CUST-0006', full_name: 'પટેલ પાન', mobile: '9825100006', village: 'Navagam', balance: 0, bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 7, member_code: 'CUST-0007', full_name: 'તુલસી', mobile: '9825100007', village: 'Samana', balance: 0, bank_name: 'Saurashtra Gramin Bank', default_milk_type: 'cow' },
      { id: 8, member_code: 'CUST-0008', full_name: 'મોમાઈ', mobile: '9825100008', village: 'Pipardi', balance: 0, bank_name: 'Bank of Baroda', default_milk_type: 'cow' },
      { id: 9, member_code: 'CUST-0009', full_name: 'ભારતી', mobile: '9825100009', village: 'Gadhada', balance: 0, bank_name: 'ICICI Bank', default_milk_type: 'cow' },
      { id: 10, member_code: 'CUST-0010', full_name: 'ખોડિયાર પાન', mobile: '9825100010', village: 'Navagam', balance: 0, bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 11, member_code: 'CUST-0011', full_name: 'આશાપુરા', mobile: '9825100011', village: 'Samana', balance: 0, bank_name: 'HDFC Bank', default_milk_type: 'cow' },
      { id: 12, member_code: 'CUST-0012', full_name: 'રાજન મિલ્ક', mobile: '9825100012', village: 'Navagam', balance: 0, bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 13, member_code: 'CUST-0013', full_name: 'જયદીપ', mobile: '9825100013', village: 'Mota Vadala', balance: 0, bank_name: 'Canara Bank', default_milk_type: 'cow' },
      { id: 14, member_code: 'CUST-0014', full_name: 'માધવ', mobile: '9825100014', village: 'Pipardi', balance: 0, bank_name: 'Union Bank of India', default_milk_type: 'cow' },
      { id: 15, member_code: 'CUST-0015', full_name: 'આહલાદ માર્ટ', mobile: '9825100015', village: 'Gadhada', balance: 0, bank_name: 'Bank of Baroda', default_milk_type: 'cow' },
      { id: 16, member_code: 'CUST-0016', full_name: 'શ્રી રામ શ્રીજી', mobile: '9825100016', village: 'Navagam', balance: 0, bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 17, member_code: 'CUST-0017', full_name: 'ઉદય', mobile: '9825100017', village: 'Samana', balance: 0, bank_name: 'Saurashtra Gramin Bank', default_milk_type: 'cow' },
      { id: 18, member_code: 'CUST-0018', full_name: 'દીપક', mobile: '9825100018', village: 'Pipardi', balance: 0, bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 19, member_code: 'CUST-0019', full_name: 'અમૂલ', mobile: '9825100019', village: 'Navagam', balance: 0, bank_name: 'HDFC Bank', default_milk_type: 'cow' },
      { id: 20, member_code: 'CUST-0020', full_name: 'કનૈયા પાન વાળી', mobile: '9825100020', village: 'Gadhada', balance: 0, bank_name: 'Bank of Baroda', default_milk_type: 'cow' },
      { id: 21, member_code: 'CUST-0021', full_name: 'શક્તિ કૃપા', mobile: '9825100021', village: 'Mota Vadala', balance: 0, bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 22, member_code: 'CUST-0022', full_name: 'ખોડિયાર ધાબા', mobile: '9825100022', village: 'Navagam', balance: 0, bank_name: 'Axis Bank', default_milk_type: 'cow' },
      { id: 23, member_code: 'CUST-0023', full_name: 'જય એન્ટરપ્રાઇઝ', mobile: '9825100023', village: 'Samana', balance: 0, bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 24, member_code: 'CUST-0024', full_name: 'ઠાકરરાણી', mobile: '9825100024', village: 'Pipardi', balance: 0, bank_name: 'Bank of Baroda', default_milk_type: 'cow' },
      { id: 25, member_code: 'CUST-0025', full_name: 'વડકી', mobile: '9825100025', village: 'Gadhada', balance: 0, bank_name: 'ICICI Bank', default_milk_type: 'cow' },
      { id: 26, member_code: 'CUST-0026', full_name: 'બંસી', mobile: '9825100026', village: 'Navagam', balance: 0, bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 27, member_code: 'CUST-0027', full_name: 'કનૈયા હોટેલ', mobile: '9825100027', village: 'Mota Vadala', balance: 0, bank_name: 'HDFC Bank', default_milk_type: 'cow' },
      { id: 28, member_code: 'CUST-0028', full_name: 'દર્શન', mobile: '9825100028', village: 'Samana', balance: 0, bank_name: 'Union Bank of India', default_milk_type: 'cow' },
      { id: 29, member_code: 'CUST-0029', full_name: 'જેડે મોબ', mobile: '9825100029', village: 'Pipardi', balance: 0, bank_name: 'State Bank of India', default_milk_type: 'cow' }
    ];
  }
`;

const sampleMemRegex = /getDefaultSampleMembers\(\)\s*\{[\s\S]*?^\s*\}/m;
if (sampleMemRegex.test(appJs)) {
  appJs = appJs.replace(sampleMemRegex, sampleMembersCode.trim());
  console.log('✅ Replaced getDefaultSampleMembers with 29 Customers');
} else {
  console.log('❌ Could not find getDefaultSampleMembers');
}

// 3. Prepare getDefaultSampleOrders
const sampleOrdersCode = `
  getDefaultSampleOrders() {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    return [
      { id: 101, member_id: 1, member_code: 'CUST-0001', member_name: 'ચામુંડા', mobile: '9825100001', product_id: 1, product_name: 'TAAZA 500X24 ML', quantity: 24, rate: 29.00, amount: 696.00, session: 'morning', date: today, status: 'active', fat: 4.0, snf: 8.5 },
      { id: 102, member_id: 1, member_code: 'CUST-0001', member_name: 'ચામુંડા', mobile: '9825100001', product_id: 12, product_name: 'GOPAL B.M 24X300', quantity: 24, rate: 9.00, amount: 216.00, session: 'morning', date: today, status: 'active', fat: 1.5, snf: 8.0 },
      { id: 103, member_id: 3, member_code: 'CUST-0003', member_name: 'અક્ષર', mobile: '9825100003', product_id: 5, product_name: 'GOLD 500X24 ML', quantity: 24, rate: 35.00, amount: 840.00, session: 'morning', date: today, status: 'active', fat: 6.5, snf: 9.0 },
      { id: 104, member_id: 4, member_code: 'CUST-0004', member_name: 'દ્વારકાધીશ', mobile: '9825100004', product_id: 2, product_name: 'CHAI 500X24 ML', quantity: 24, rate: 29.00, amount: 696.00, session: 'morning', date: today, status: 'active', fat: 4.0, snf: 8.5 },
      { id: 105, member_id: 5, member_code: 'CUST-0005', member_name: 'હરસિદ્ધિ', mobile: '9825100005', product_id: 10, product_name: 'AMUL TAAZA 60X150 ML POUCH', quantity: 60, rate: 10.00, amount: 600.00, session: 'evening', date: yesterday, status: 'completed', fat: 3.5, snf: 8.5 },
      { id: 106, member_id: 6, member_code: 'CUST-0006', member_name: 'પટેલ પાન', mobile: '9825100006', product_id: 14, product_name: 'GOPAL SOUR B.M 18X530', quantity: 18, rate: 10.00, amount: 180.00, session: 'morning', date: today, status: 'active', fat: 1.5, snf: 8.0 },
      { id: 107, member_id: 10, member_code: 'CUST-0010', member_name: 'ખોડિયાર પાન', mobile: '9825100010', product_id: 18, product_name: 'GOPAL DAHI CUP 66X90 GM', quantity: 48, rate: 11.00, amount: 528.00, session: 'morning', date: today, status: 'active', fat: 3.5, snf: 8.5 },
      { id: 108, member_id: 12, member_code: 'CUST-0012', member_name: 'રાજન મિલ્ક', mobile: '9825100012', product_id: 3, product_name: 'CHAI 1X12 LTR', quantity: 12, rate: 57.00, amount: 684.00, session: 'morning', date: today, status: 'active', fat: 4.0, snf: 8.5 }
    ];
  }
`;

const sampleOrdRegex = /getDefaultSampleOrders\(\)\s*\{[\s\S]*?^\s*\}/m;
if (sampleOrdRegex.test(appJs)) {
  appJs = appJs.replace(sampleOrdRegex, sampleOrdersCode.trim());
  console.log('✅ Replaced getDefaultSampleOrders with test records');
} else {
  console.log('❌ Could not find getDefaultSampleOrders');
}

// 4. Update initUserScopedData to enforce auto-migration if old customers exist
const initScopedCode = `
  initUserScopedData() {
    const userKey = this.getUserDataKey();
    const userMembersKey = \`amrit_members_user_\${userKey}\`;
    const userOrdersKey = \`amrit_orders_user_\${userKey}\`;

    const savedMembers = localStorage.getItem(userMembersKey);
    let loadedMembers = [];
    if (savedMembers) {
      try { loadedMembers = JSON.parse(savedMembers); } catch(e) {}
    }

    // Auto-migrate: If cache has old customers (e.g. Rajeshbhai) or fewer than 29 customers, replace with 29 PDF customers
    const hasOldMembers = !loadedMembers || loadedMembers.length < 25 || loadedMembers.some(m => m.full_name === 'Rajeshbhai Patel');
    if (hasOldMembers) {
      this.membersCache = this.getDefaultSampleMembers();
      this.saveMembersToStorage();
    } else {
      this.membersCache = loadedMembers;
    }

    const savedOrders = localStorage.getItem(userOrdersKey);
    let loadedOrders = [];
    if (savedOrders) {
      try { loadedOrders = JSON.parse(savedOrders); } catch(e) {}
    }
    const hasOldOrders = !loadedOrders || loadedOrders.length === 0 || loadedOrders.some(o => o.member_name === 'Rajeshbhai Patel');
    if (hasOldOrders) {
      this.ordersCache = this.getDefaultSampleOrders();
      this.saveOrdersToStorage();
    } else {
      this.ordersCache = loadedOrders;
    }

    // Auto-migrate products to 33 PDF records
    if (!this.products || this.products.length < 30) {
      this.products = this.getDefaultSampleProducts ? this.getDefaultSampleProducts() : this.products;
    }

    if (this.membersCache && this.membersCache.length > 0) {
      this.orderState.selectedMemberId = String(this.membersCache[0].id);
    }
  }
`;

const initScopedRegex = /initUserScopedData\(\)\s*\{[\s\S]*?^\s*if \(this\.membersCache && this\.membersCache\.length > 0\)[\s\S]*?^\s*\}/m;
if (initScopedRegex.test(appJs)) {
  appJs = appJs.replace(initScopedRegex, initScopedCode.trim());
  console.log('✅ Replaced initUserScopedData with Auto-Migration');
} else {
  console.log('❌ Could not find initUserScopedData');
}

fs.writeFileSync(appJsPath, appJs);
console.log('✅ Successfully updated frontend/public/app.js base data!');
