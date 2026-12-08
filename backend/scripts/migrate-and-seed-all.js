// ==============================================================================
// COMPREHENSIVE SEEDING & MIGRATION FOR AMRIT MILK REPORT
// Imports 33 Products from PDF & 29 Customers from PDF with Jama/Baki Ledgers
// ==============================================================================

const db = require('../db/db');
const bcrypt = require('bcryptjs');

console.log('[Migration] Starting database migration & synchronization...');

// 1. Ensure required columns in products table
try {
  const prodCols = db.query('PRAGMA table_info(products)').map(c => c.name);
  if (!prodCols.includes('product_code')) db.exec('ALTER TABLE products ADD COLUMN product_code TEXT;');
  if (!prodCols.includes('qty')) db.exec('ALTER TABLE products ADD COLUMN qty INTEGER DEFAULT 1;');
  if (!prodCols.includes('ada')) db.exec('ALTER TABLE products ADD COLUMN ada REAL DEFAULT 0;');
  if (!prodCols.includes('mrp')) db.exec('ALTER TABLE products ADD COLUMN mrp REAL DEFAULT 0;');
  if (!prodCols.includes('retailer')) db.exec('ALTER TABLE products ADD COLUMN retailer REAL DEFAULT 0;');
  if (!prodCols.includes('is_favorite')) db.exec('ALTER TABLE products ADD COLUMN is_favorite INTEGER DEFAULT 0;');
  console.log('[Migration] Products table schema confirmed.');
} catch (e) {
  console.log('[Migration] Schema alteration check:', e.message);
}

// 2. Clear old data cleanly
db.exec(`
  PRAGMA foreign_keys = OFF;
  DELETE FROM customer_ledger;
  DELETE FROM tempo_orders;
  DELETE FROM milk_collections;
  DELETE FROM payments;
  DELETE FROM settlements;
  DELETE FROM members;
  DELETE FROM products;
  PRAGMA foreign_keys = ON;
`);
console.log('[Migration] Cleared previous members and products.');

// 3. Insert 33 Complete Products from PDF
const products = [
  { id: 1, nameGu: 'TAAZA 500X24 ML', nameEn: 'Taaza 500ml x 24', code: 'TONCP02', qty: 24, ada: 663.48, mrp: 29.00, retailer: 674.76, isFavorite: 1, packType: '500 ml', pouches: 24, fat: 4.0, snf: 8.5 },
  { id: 2, nameGu: 'CHAI 500X24 ML', nameEn: 'Chai 500ml x 24', code: 'TONCP35', qty: 24, ada: 662.48, mrp: 29.00, retailer: 674.76, isFavorite: 1, packType: '500 ml', pouches: 24, fat: 4.0, snf: 8.5 },
  { id: 3, nameGu: 'CHAI 1X12 LTR', nameEn: 'Chai 1L x 12 Ltr', code: 'TONCP28', qty: 12, ada: 650.40, mrp: 57.00, retailer: 662.16, isFavorite: 1, packType: '1 Ltr', pouches: 12, fat: 4.0, snf: 8.5 },
  { id: 4, nameGu: 'TAAZA 6 LTR', nameEn: 'Taaza 6 Ltr', code: 'TONP14', qty: 2, ada: 619.20, mrp: 315.00, retailer: 624.24, isFavorite: 0, packType: '6 Ltr', pouches: 2, fat: 4.0, snf: 8.5 },
  { id: 5, nameGu: 'GOLD 500X24 ML', nameEn: 'Gold 500ml x 24', code: 'FCLCP01', qty: 24, ada: 806.88, mrp: 35.00, retailer: 818.45, isFavorite: 1, packType: '500 ml', pouches: 24, fat: 6.5, snf: 9.0 },
  { id: 6, nameGu: 'GOLD 6 LTR', nameEn: 'Gold 6 Ltr', code: 'FCLP09', qty: 2, ada: 774.00, mrp: 395.00, retailer: 780.00, isFavorite: 0, packType: '6 Ltr', pouches: 2, fat: 6.5, snf: 9.0 },
  { id: 7, nameGu: 'Amul Buffalo Milk 24x500 ml (6%)', nameEn: 'Amul Buffalo Milk 24x500 ml (6%)', code: 'BFMCP09', qty: 24, ada: 824.28, mrp: 36.00, retailer: 838.08, isFavorite: 0, packType: '500 ml', pouches: 24, fat: 6.0, snf: 9.0 },
  { id: 8, nameGu: 'Amul Buffalo Milk 2x6 L (6%)', nameEn: 'Amul Buffalo Milk 2x6 L (6%)', code: 'BFMCP11', qty: 2, ada: 786.00, mrp: 402.00, retailer: 792.00, isFavorite: 0, packType: '6 Ltr', pouches: 2, fat: 6.0, snf: 9.0 },
  { id: 9, nameGu: 'TSP 12X1 LTR', nameEn: 'TSP 12X1 Ltr', code: 'TSPCP02', qty: 12, ada: 758.88, mrp: 66.00, retailer: 770.40, isFavorite: 1, packType: '1 Ltr', pouches: 12, fat: 4.5, snf: 8.8 },
  { id: 10, nameGu: 'AMUL TAAZA 60X150 ML POUCH', nameEn: 'Amul Taaza 60x150 ml Pouch', code: 'TONCP04', qty: 60, ada: 516.03, mrp: 10.00, retailer: 539.07, isFavorite: 1, packType: '150 ml', pouches: 60, fat: 3.5, snf: 8.5 },
  { id: 11, nameGu: 'AMUL COW MILK 24X500', nameEn: 'Amul Cow Milk 24x500 ml', code: 'CWMCP01', qty: 24, ada: 684.72, mrp: 30.00, retailer: 697.20, isFavorite: 0, packType: '500 ml', pouches: 24, fat: 3.8, snf: 8.5 },
  { id: 12, nameGu: 'GOPAL B.M 24X300', nameEn: 'Gopal Butter Milk 24x300 ml', code: 'BMKGP10', qty: 24, ada: 207.77, mrp: 9.00, retailer: 214.80, isFavorite: 1, packType: '300 ml', pouches: 24, fat: 1.5, snf: 8.0 },
  { id: 13, nameGu: 'GOPAL BUTTER MILK 16X650 ML', nameEn: 'Gopal Butter Milk 16x650 ml', code: 'BMKGP12', qty: 14, ada: 276.32, mrp: 20.00, retailer: 286.40, isFavorite: 0, packType: '650 ml', pouches: 14, fat: 1.5, snf: 8.0 },
  { id: 14, nameGu: 'GOPAL SOUR B.M 18X530', nameEn: 'Gopal Sour Butter Milk 18x530 ml', code: 'BMKKT05', qty: 18, ada: 142.20, mrp: 10.00, retailer: 151.65, isFavorite: 1, packType: '530 ml', pouches: 18, fat: 1.5, snf: 8.0 },
  { id: 15, nameGu: 'Gopal Dahi Pouch 30X400', nameEn: 'Gopal Dahi Pouch 30x400 gm', code: 'GOPDP05', qty: 30, ada: 890.14, mrp: 35.00, retailer: 939.75, isFavorite: 0, packType: '400 gm', pouches: 30, fat: 3.5, snf: 8.5 },
  { id: 16, nameGu: 'Gopal Dahi Pouch 12X1 KG', nameEn: 'Gopal Dahi Pouch 12x1 Kg', code: 'GOPDP06', qty: 12, ada: 832.81, mrp: 78.00, retailer: 862.29, isFavorite: 0, packType: '1 Kg', pouches: 12, fat: 3.5, snf: 8.5 },
  { id: 17, nameGu: 'Gopal Dahi Pouch 2X5 Kg', nameEn: 'Gopal Dahi Pouch 2x5 Kg', code: 'GOPDP04', qty: 2, ada: 680.59, mrp: 360.00, retailer: 695.51, isFavorite: 1, packType: '5 Kg', pouches: 2, fat: 3.5, snf: 8.5 },
  { id: 18, nameGu: 'GOPAL DAHI CUP 66X90 GM', nameEn: 'Gopal Dahi Cup 66x90 gm', code: 'GOPDC06', qty: 48, ada: 559.58, mrp: 11.00, retailer: 587.40, isFavorite: 1, packType: '90 gm', pouches: 48, fat: 3.5, snf: 8.5 },
  { id: 19, nameGu: 'Gopal Dahi cup 28X200', nameEn: 'Gopal Dahi Cup 28x200 gm', code: 'GOPDC05', qty: 22, ada: 571.38, mrp: 25.00, retailer: 608.13, isFavorite: 0, packType: '200 gm', pouches: 22, fat: 3.5, snf: 8.5 },
  { id: 20, nameGu: 'Amul Pro. Buttermilk 30x400 ml Pouch', nameEn: 'Amul Pro. Buttermilk 30x400 ml', code: 'BMKCP84', qty: 30, ada: 379.13, mrp: 15.00, retailer: 402.75, isFavorite: 0, packType: '400 ml', pouches: 30, fat: 1.5, snf: 8.0 },
  { id: 21, nameGu: 'Amul Pro. Buttermilk 16x650 ml Pouch', nameEn: 'Amul Pro. Buttermilk 16x650 ml', code: 'BMKCP86', qty: 16, ada: 284.72, mrp: 20.00, retailer: 294.80, isFavorite: 1, packType: '650 ml', pouches: 16, fat: 1.5, snf: 8.0 },
  { id: 22, nameGu: 'Amul Buttermilk 6X2', nameEn: 'Amul Buttermilk 6x2 Ltr', code: 'BMKIP03', qty: 2, ada: 322.42, mrp: 174.00, retailer: 329.73, isFavorite: 0, packType: '2 Ltr', pouches: 2, fat: 1.5, snf: 8.0 },
  { id: 23, nameGu: 'Amul Masti Dahi Pouch 30x380 gm Crate', nameEn: 'Amul Masti Dahi Pouch 30x380 gm', code: 'CUDCP168', qty: 30, ada: 890.14, mrp: 35.00, retailer: 939.75, isFavorite: 1, packType: '380 gm', pouches: 30, fat: 3.5, snf: 8.5 },
  { id: 24, nameGu: 'AMUL MASTI DAHI 12x1 KG', nameEn: 'Amul Masti Dahi 12x1 Kg', code: 'CUDCP96', qty: 12, ada: 854.10, mrp: 80.00, retailer: 884.40, isFavorite: 1, packType: '1 Kg', pouches: 12, fat: 3.5, snf: 8.5 },
  { id: 25, nameGu: 'AMUL MASTI DAHI 5 KG', nameEn: 'Amul Masti Dahi 5 Kg', code: 'CUDBP01', qty: 2, ada: 690.14, mrp: 365.00, retailer: 705.47, isFavorite: 1, packType: '5 Kg', pouches: 2, fat: 3.5, snf: 8.5 },
  { id: 26, nameGu: 'Amul Masti Dahi Cup 48x80 gm Crate', nameEn: 'Amul Masti Dahi Cup 48x80 gm', code: 'CUDCP175', qty: 48, ada: 404.40, mrp: 10.00, retailer: 429.60, isFavorite: 1, packType: '80 gm', pouches: 48, fat: 3.5, snf: 8.5 },
  { id: 27, nameGu: 'Amul Masti Dahi Cup 28x200 Gm Crate', nameEn: 'Amul Masti Dahi Cup 28x200 gm', code: 'CUDCP92', qty: 28, ada: 571.38, mrp: 25.00, retailer: 608.13, isFavorite: 0, packType: '200 gm', pouches: 28, fat: 3.5, snf: 8.5 },
  { id: 28, nameGu: 'AMUL CREAMY DAHI 16x700 GM', nameEn: 'Amul Creamy Dahi 16x700 gm', code: 'CUDCP170', qty: 16, ada: 682.40, mrp: 50.00, retailer: 716.00, isFavorite: 1, packType: '700 gm', pouches: 16, fat: 4.5, snf: 8.5 },
  { id: 29, nameGu: 'AMUL CREAMY DAHI 2X5 KG', nameEn: 'Amul Creamy Dahi 2x5 Kg', code: 'CUDBP49', qty: 2, ada: 7576.69, mrp: 300.00, retailer: 7582.99, isFavorite: 0, packType: '5 Kg', pouches: 2, fat: 4.5, snf: 8.5 },
  { id: 30, nameGu: 'AMUL BUCKET 6X1 KG', nameEn: 'Amul Bucket 6x1 Kg', code: 'CUDCP127', qty: 6, ada: 2581.13, mrp: 115.00, retailer: 2617.55, isFavorite: 0, packType: '1 Kg', pouches: 6, fat: 4.5, snf: 8.5 },
  { id: 31, nameGu: 'Amul Fresh Paneer 60X100 gm', nameEn: 'Amul Fresh Paneer 60x100 gm', code: 'FRPCP06', qty: 60, ada: 2408.28, mrp: 47.00, retailer: 2515.44, isFavorite: 0, packType: '100 gm', pouches: 60, fat: 50.0, snf: 12.0 },
  { id: 32, nameGu: 'Amul Fresh Paneer Block 45x200 Gm Carton', nameEn: 'Amul Fresh Paneer Block 45x200 gm', code: 'FRPCP04', qty: 45, ada: 3995.56, mrp: 92.00, retailer: 4092.88, isFavorite: 0, packType: '200 gm', pouches: 45, fat: 50.0, snf: 12.0 },
  { id: 33, nameGu: 'Amul Fresh Paneer Block 14x1 Kg', nameEn: 'Amul Fresh Paneer Block 14x1 Kg', code: 'FRPCP03', qty: 14, ada: 5141.08, mrp: 430.00, retailer: 5360.84, isFavorite: 0, packType: '1 Kg', pouches: 14, fat: 50.0, snf: 12.0 }
];

for (const p of products) {
  db.run(`
    INSERT INTO products (
      id, center_id, name_gu, name_en, rate, default_fat, default_snf,
      pack_type, pouches_per_crate, is_active, product_code, qty, ada, mrp, retailer, is_favorite
    ) VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?)
  `, [p.id, p.nameGu, p.nameEn, p.retailer, p.fat, p.snf, p.packType, p.pouches, p.code, p.qty, p.ada, p.mrp, p.retailer, p.isFavorite]);
}
console.log(`[Migration] Inserted ${products.length} Products from PDF.`);

// 4. Insert 29 Customers from PDF 2 (Harsiddhi with -216 Balance)
const customers = [
  { id: 1, code: 'CUST-0001', name: 'ચામુંડા', mobile: '9825100001', village: 'Navagam', balance: 0 },
  { id: 2, code: 'CUST-0002', name: 'ગ્રાહક ૨', mobile: '9825100002', village: 'Gadhada', balance: 0 },
  { id: 3, code: 'CUST-0003', name: 'અક્ષર', mobile: '9825100003', village: 'Pipardi', balance: 0 },
  { id: 4, code: 'CUST-0004', name: 'દ્વારકાધીશ', mobile: '9825100004', village: 'Navagam', balance: 0 },
  { id: 5, code: 'CUST-0005', name: 'હરસિદ્ધિ', mobile: '9825100005', village: 'Mota Vadala', balance: -216.0 },
  { id: 6, code: 'CUST-0006', name: 'પટેલ પાન', mobile: '9825100006', village: 'Navagam', balance: 0 },
  { id: 7, code: 'CUST-0007', name: 'તુલસી', mobile: '9825100007', village: 'Samana', balance: 0 },
  { id: 8, code: 'CUST-0008', name: 'મોમાઈ', mobile: '9825100008', village: 'Pipardi', balance: 0 },
  { id: 9, code: 'CUST-0009', name: 'ભારતી', mobile: '9825100009', village: 'Gadhada', balance: 0 },
  { id: 10, code: 'CUST-0010', name: 'ખોડિયાર પાન', mobile: '9825100010', village: 'Navagam', balance: 0 },
  { id: 11, code: 'CUST-0011', name: 'આશાપુરા', mobile: '9825100011', village: 'Samana', balance: 0 },
  { id: 12, code: 'CUST-0012', name: 'રાજન મિલ્ક', mobile: '9825100012', village: 'Navagam', balance: 0 },
  { id: 13, code: 'CUST-0013', name: 'જયદીપ', mobile: '9825100013', village: 'Mota Vadala', balance: 0 },
  { id: 14, code: 'CUST-0014', name: 'માધવ', mobile: '9825100014', village: 'Pipardi', balance: 0 },
  { id: 15, code: 'CUST-0015', name: 'આહલાદ માર્ટ', mobile: '9825100015', village: 'Gadhada', balance: 0 },
  { id: 16, code: 'CUST-0016', name: 'શ્રી રામ શ્રીજી', mobile: '9825100016', village: 'Navagam', balance: 0 },
  { id: 17, code: 'CUST-0017', name: 'ઉદય', mobile: '9825100017', village: 'Samana', balance: 0 },
  { id: 18, code: 'CUST-0018', name: 'દીપક', mobile: '9825100018', village: 'Pipardi', balance: 0 },
  { id: 19, code: 'CUST-0019', name: 'અમૂલ', mobile: '9825100019', village: 'Navagam', balance: 0 },
  { id: 20, code: 'CUST-0020', name: 'કનૈયા પાન વાળી', mobile: '9825100020', village: 'Gadhada', balance: 0 },
  { id: 21, code: 'CUST-0021', name: 'શક્તિ કૃપા', mobile: '9825100021', village: 'Mota Vadala', balance: 0 },
  { id: 22, code: 'CUST-0022', name: 'ખોડિયાર ધાબા', mobile: '9825100022', village: 'Navagam', balance: 0 },
  { id: 23, code: 'CUST-0023', name: 'જય એન્ટરપ્રાઇઝ', mobile: '9825100023', village: 'Samana', balance: 0 },
  { id: 24, code: 'CUST-0024', name: 'ઠાકરરાણી', mobile: '9825100024', village: 'Pipardi', balance: 0 },
  { id: 25, code: 'CUST-0025', name: 'વડકી', mobile: '9825100025', village: 'Gadhada', balance: 0 },
  { id: 26, code: 'CUST-0026', name: 'બંસી', mobile: '9825100026', village: 'Navagam', balance: 0 },
  { id: 27, code: 'CUST-0027', name: 'કનૈયા હોટેલ', mobile: '9825100027', village: 'Mota Vadala', balance: 0 },
  { id: 28, code: 'CUST-0028', name: 'દર્શન', mobile: '9825100028', village: 'Samana', balance: 0 },
  { id: 29, code: 'CUST-0029', name: 'જેડે મોબ', mobile: '9825100029', village: 'Pipardi', balance: 0 }
];

for (const c of customers) {
  const isHarsiddhi = c.id === 5;
  const jama = isHarsiddhi ? 216.0 : 0.0;
  const baki = 0.0;
  const currentBal = isHarsiddhi ? -216.0 : 0.0;

  db.run(`
    INSERT INTO members (
      id, center_id, member_code, full_name, father_name, mobile,
      village, district, bank_name, bank_account_no, ifsc_code,
      joining_date, status, default_milk_type, previous_balance, total_jama, total_baki, current_balance
    ) VALUES (
      ?, 1, ?, ?, 'Dairy Customer', ?, ?, 'Saurashtra',
      'State Bank of India', '38192000' || ?, 'SBIN0001234',
      '2026-01-01', 'active', 'cow', 0.0, ?, ?, ?
    )
  `, [c.id, c.code, c.name, c.mobile, c.village, String(c.id).padStart(3, '0'), jama, baki, currentBal]);
}
console.log(`[Migration] Inserted ${customers.length} Customers from PDF.`);

// 5. Insert Realistic Test Records & Customer Ledgers (Collections, Orders & Payments)
const today = new Date().toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

// Customer #5 Harsiddhi has Advance Jama of 216
db.run(`
  INSERT INTO payments (center_id, member_id, payment_date, amount, payment_mode, reference_no, notes, status)
  VALUES (1, 5, ?, 216.0, 'cash', 'ADV-216-JAMA', 'એડવાન્સ જમા રકમ (Advance Payment)', 'completed')
`, [today]);

db.run(`
  INSERT INTO customer_ledger (center_id, member_id, member_code, transaction_date, type, amount, reference_type, reference_no, description, balance_after)
  VALUES (1, 5, 'CUST-0005', ?, 'jama', 216.0, 'payment', 'ADV-216-JAMA', 'ગ્રાહક એડવાન્સ જમા (Credit)', -216.0)
`, [today]);

// Add test milk collections & deliveries for Chamunda, Akshar, Dwarkadhish, Harsiddhi, Patel Pan
const testDeliveries = [
  { memberId: 1, code: 'CUST-0001', name: 'ચામુંડા', prodId: 1, prodName: 'TAAZA 500X24 ML', qty: 24, rate: 29.0, amount: 696.0, session: 'morning', date: today },
  { memberId: 1, code: 'CUST-0001', name: 'ચામુંડા', prodId: 12, prodName: 'GOPAL B.M 24X300', qty: 24, rate: 9.0, amount: 216.0, session: 'morning', date: today },
  { memberId: 3, code: 'CUST-0003', name: 'અક્ષર', prodId: 5, prodName: 'GOLD 500X24 ML', qty: 24, rate: 35.0, amount: 840.0, session: 'morning', date: today },
  { memberId: 4, code: 'CUST-0004', name: 'દ્વારકાધીશ', prodId: 2, prodName: 'CHAI 500X24 ML', qty: 24, rate: 29.0, amount: 696.0, session: 'morning', date: today },
  { memberId: 5, code: 'CUST-0005', name: 'હરસિદ્ધિ', prodId: 10, prodName: 'AMUL TAAZA 60X150 ML POUCH', qty: 60, rate: 10.0, amount: 600.0, session: 'evening', date: yesterday },
  { memberId: 6, code: 'CUST-0006', name: 'પટેલ પાન', prodId: 14, prodName: 'GOPAL SOUR B.M 18X530', qty: 18, rate: 10.0, amount: 180.0, session: 'morning', date: today },
  { memberId: 10, code: 'CUST-0010', name: 'ખોડિયાર પાન', prodId: 18, prodName: 'GOPAL DAHI CUP 66X90 GM', qty: 48, rate: 11.0, amount: 528.0, session: 'morning', date: today },
  { memberId: 12, code: 'CUST-0012', name: 'રાજન મિલ્ક', prodId: 3, prodName: 'CHAI 1X12 LTR', qty: 12, rate: 57.0, amount: 684.0, session: 'morning', date: today },
  { memberId: 23, code: 'CUST-0023', name: 'જય એન્ટરપ્રાઇઝ', prodId: 23, prodName: 'Amul Masti Dahi Pouch 30x380 gm Crate', qty: 30, rate: 35.0, amount: 1050.0, session: 'evening', date: yesterday }
];

for (const d of testDeliveries) {
  db.run(`
    INSERT INTO milk_collections (
      center_id, member_id, member_code, collection_date, collection_time,
      session, milk_type, quantity, fat, snf, clr, rate, amount,
      operator_id, operator_name, sync_status
    ) VALUES (
      1, ?, ?, ?, '07:00', ?, 'cow', ?, 4.0, 8.5, 28.0, ?, ?, 1, 'Operator', 'synced'
    )
  `, [d.memberId, d.code, d.date, d.session, d.qty, d.rate, d.amount]);

  // Insert into customer ledger as Bill (baki)
  db.run(`
    INSERT INTO customer_ledger (center_id, member_id, member_code, transaction_date, type, amount, reference_type, reference_no, description, balance_after)
    VALUES (1, ?, ?, ?, 'baki', ?, 'invoice', 'BILL-' || ?, ? || ' સપ્લાય બિલ', ?)
  `, [d.memberId, d.code, d.date, d.amount, d.memberId, d.prodName, d.amount]);

  // Corresponding payment settlement for clear balance (except Harsiddhi)
  if (d.memberId !== 5) {
    db.run(`
      INSERT INTO payments (center_id, member_id, payment_date, amount, payment_mode, reference_no, notes, status)
      VALUES (1, ?, ?, ?, 'cash', 'PAY-' || ?, 'રોકડ ચુકવણી (Paid in full)', 'completed')
    `, [d.memberId, d.date, d.amount, d.memberId]);

    db.run(`
      INSERT INTO customer_ledger (center_id, member_id, member_code, transaction_date, type, amount, reference_type, reference_no, description, balance_after)
      VALUES (1, ?, ?, ?, 'jama', ?, 'payment', 'PAY-' || ?, 'રોકડ જમા રકમ', 0.0)
    `, [d.memberId, d.code, d.date, d.amount, d.memberId]);
  }
}

console.log(`[Migration] Seeded ${testDeliveries.length} Test Orders, Bills & Payments with Jama/Baki.`);

// 6. Verify Totals
const memCount = db.get('SELECT count(*) as c FROM members').c;
const prodCount = db.get('SELECT count(*) as c FROM products').c;
const harsiddhiBal = db.get('SELECT current_balance FROM members WHERE id = 5').current_balance;

console.log(`\n=============================================================`);
console.log(` ✅ MIGRATION COMPLETE:`);
console.log(` - Total Members: ${memCount} (Expected: 29)`);
console.log(` - Total Products: ${prodCount} (Expected: 33)`);
console.log(` - Harsiddhi Balance: ₹${harsiddhiBal} (Expected: -216.0)`);
console.log(`=============================================================\n`);
