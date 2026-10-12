const bcrypt = require('bcryptjs');
const db = require('./db');
const fs = require('fs');
const path = require('path');
const RateEngine = require('../services/rateEngine');

console.log('[Seed] Starting database migration & seeding...');

// 1. Ensure schema is loaded
const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schemaSql);

// 2. Clear old data & reset sqlite_sequence for clean autoincrements
db.exec(`
  PRAGMA foreign_keys = OFF;
  DELETE FROM audit_logs;
  DELETE FROM notifications;
  DELETE FROM settlements;
  DELETE FROM payments;
  DELETE FROM milk_collections;
  DELETE FROM milk_rates;
  DELETE FROM members;
  DELETE FROM users;
  DELETE FROM settings;
  DELETE FROM milk_centers;
  DELETE FROM sqlite_sequence WHERE name IN (
    'audit_logs', 'notifications', 'settlements', 'payments',
    'milk_collections', 'milk_rates', 'members', 'users', 'settings', 'milk_centers'
  );
  PRAGMA foreign_keys = ON;
`);

// 3. Create Milk Center
const centerRes = db.run(`
  INSERT INTO milk_centers (
    center_code, name, tagline, address, village, district, state, pin_code, contact_number, email, owner_name
  ) VALUES (
    'SWAT-HQ', 'Swat Dairy & Milk Collection Center', 'Pure Milk, Transparent Payments & Rapid Accounting',
    'Main Dairy Road, Near APMC Market', 'Swat Valley Milk Zone', 'West Zone', 'Gujarat', '360001',
    '+91 98765 43210', 'contact@swatmilk.com', 'Sardar Swat Singh'
  )
`);
const centerId = centerRes.lastInsertRowid;
console.log(`[Seed] Created Milk Center ID: ${centerId}`);

// 4. Create Users (Admin, Operator, Member)
const adminHash = bcrypt.hashSync('Admin@123', 10);
const operatorHash = bcrypt.hashSync('Operator@123', 10);
const memberHash = bcrypt.hashSync('Farmer@123', 10);

const adminUser = db.run(`
  INSERT INTO users (center_id, username, email, password_hash, full_name, mobile, role, status)
  VALUES (?, 'admin', 'admin@swatmilk.com', ?, 'Swat Milk Admin', '9876543210', 'admin', 'active')
`, [centerId, adminHash]);
const adminId = adminUser.lastInsertRowid;

const operatorUser = db.run(`
  INSERT INTO users (center_id, username, email, password_hash, full_name, mobile, role, status)
  VALUES (?, 'operator', 'operator@swatmilk.com', ?, 'Ramesh Kumar (Operator)', '9876543211', 'operator', 'active')
`, [centerId, operatorHash]);
const operatorId = operatorUser.lastInsertRowid;

// 5. Create Configurable Rate Charts (Cow & Buffalo with Fat/SNF Slab Matrix)
const cowSlabs = [
  { minFat: 3.0, maxFat: 3.4, minSnf: 8.0, maxSnf: 8.4, rate: 36.50 },
  { minFat: 3.0, maxFat: 3.4, minSnf: 8.5, maxSnf: 9.0, rate: 38.00 },
  { minFat: 3.5, maxFat: 3.9, minSnf: 8.0, maxSnf: 8.4, rate: 39.50 },
  { minFat: 3.5, maxFat: 3.9, minSnf: 8.5, maxSnf: 9.0, rate: 41.50 },
  { minFat: 4.0, maxFat: 4.4, minSnf: 8.2, maxSnf: 8.6, rate: 43.50 },
  { minFat: 4.0, maxFat: 4.4, minSnf: 8.7, maxSnf: 9.2, rate: 45.00 },
  { minFat: 4.5, maxFat: 5.5, minSnf: 8.5, maxSnf: 9.5, rate: 48.00 }
];

const buffaloSlabs = [
  { minFat: 5.5, maxFat: 6.2, minSnf: 8.5, maxSnf: 9.0, rate: 58.00 },
  { minFat: 6.3, maxFat: 7.0, minSnf: 8.8, maxSnf: 9.2, rate: 66.50 },
  { minFat: 7.1, maxFat: 8.0, minSnf: 9.0, maxSnf: 9.5, rate: 74.00 },
  { minFat: 8.1, maxFat: 9.0, minSnf: 9.0, maxSnf: 9.8, rate: 82.50 },
  { minFat: 9.1, maxFat: 12.0, minSnf: 9.0, maxSnf: 10.5, rate: 90.00 }
];

db.run(`
  INSERT INTO milk_rates (
    center_id, rate_chart_name, milk_type, rate_type, base_rate, base_fat, base_snf,
    fat_rate_factor, snf_rate_factor, effective_from, is_active, slabs_json, notes
  ) VALUES (
    ?, 'Standard Cow Milk Slab Chart 2026', 'cow', 'slab', 42.00, 4.0, 8.5,
    6.5, 3.5, '2026-01-01', 1, ?, 'Standard dairy society cow milk slabs'
  )
`, [centerId, JSON.stringify(cowSlabs)]);

db.run(`
  INSERT INTO milk_rates (
    center_id, rate_chart_name, milk_type, rate_type, base_rate, base_fat, base_snf,
    fat_rate_factor, snf_rate_factor, effective_from, is_active, slabs_json, notes
  ) VALUES (
    ?, 'Premium Buffalo Milk Slabs 2026', 'buffalo', 'slab', 68.00, 6.5, 9.0,
    8.5, 4.0, '2026-01-01', 1, ?, 'High Fat buffalo milk rate matrix'
  )
`, [centerId, JSON.stringify(buffaloSlabs)]);

db.run(`
  INSERT INTO milk_rates (
    center_id, rate_chart_name, milk_type, rate_type, base_rate, base_fat, base_snf,
    fat_rate_factor, snf_rate_factor, effective_from, is_active, notes
  ) VALUES (
    ?, 'Mixed Milk Formula Chart', 'mixed', 'formula', 46.00, 4.5, 8.5,
    6.0, 3.0, '2026-01-01', 1, 'Formula based rate calculation'
  )
`, [centerId]);

console.log('[Seed] Seeded Rate Charts.');

// 6. Seed 15 Members/Farmers
const memberList = [
  { code: 'SWAT-0001', name: 'Rajeshbhai Patel', father: 'Khimjibhai Patel', mobile: '9825101001', village: 'Navagam', default_type: 'cow', bank: 'State Bank of India', acc: '38192019281', ifsc: 'SBIN0001234' },
  { code: 'SWAT-0002', name: 'Devraj Gadhvi', father: 'Pababhai Gadhvi', mobile: '9825101002', village: 'Gadhada', default_type: 'buffalo', bank: 'Bank of Baroda', acc: '04918291029', ifsc: 'BARB0GADHAD' },
  { code: 'SWAT-0003', name: 'Kiranben Ahir', father: 'Ranmal Ahir', mobile: '9825101003', village: 'Mota Vadala', default_type: 'cow', bank: 'HDFC Bank', acc: '501002910291', ifsc: 'HDFC0000492' },
  { code: 'SWAT-0004', name: 'Vikram Rathod', father: 'Harisinh Rathod', mobile: '9825101004', village: 'Navagam', default_type: 'buffalo', bank: 'Axis Bank', acc: '918020019283', ifsc: 'UTIB0000812' },
  { code: 'SWAT-0005', name: 'Manish Vala', father: 'Naranbhai Vala', mobile: '9825101005', village: 'Pipardi', default_type: 'cow', bank: 'State Bank of India', acc: '39201920192', ifsc: 'SBIN0001234' },
  { code: 'SWAT-0006', name: 'Haresh Rabari', father: 'Govind Rabari', mobile: '9825101006', village: 'Samana', default_type: 'buffalo', bank: 'Saurashtra Gramin Bank', acc: '82019201920', ifsc: 'SGBA0000123' },
  { code: 'SWAT-0007', name: 'Bharat Chavda', father: 'Dhanjibhai Chavda', mobile: '9825101007', village: 'Gadhada', default_type: 'cow', bank: 'ICICI Bank', acc: '109201920192', ifsc: 'ICIC0000192' },
  { code: 'SWAT-0008', name: 'Shantaben Solanki', father: 'Devabhai Solanki', mobile: '9825101008', village: 'Navagam', default_type: 'buffalo', bank: 'Bank of Baroda', acc: '04918291888', ifsc: 'BARB0GADHAD' },
  { code: 'SWAT-0009', name: 'Pravin Makwana', father: 'Karsanbhai Makwana', mobile: '9825101009', village: 'Samana', default_type: 'cow', bank: 'State Bank of India', acc: '38192019999', ifsc: 'SBIN0001234' },
  { code: 'SWAT-0010', name: 'Dilip Dodiya', father: 'Valabhai Dodiya', mobile: '9825101010', village: 'Pipardi', default_type: 'buffalo', bank: 'Canara Bank', acc: '29102910291', ifsc: 'CNRB0001928' },
  { code: 'SWAT-0011', name: 'Jayesh Parmar', father: 'Babubhai Parmar', mobile: '9825101011', village: 'Navagam', default_type: 'cow', bank: 'Union Bank of India', acc: '58192019201', ifsc: 'UBIN0532019' },
  { code: 'SWAT-0012', name: 'Anil Odedra', father: 'Nathabhai Odedra', mobile: '9825101012', village: 'Mota Vadala', default_type: 'buffalo', bank: 'State Bank of India', acc: '38192017777', ifsc: 'SBIN0001234' },
  { code: 'SWAT-0013', name: 'Sanjay Jadeja', father: 'Mahipatsinh Jadeja', mobile: '9825101013', village: 'Samana', default_type: 'cow', bank: 'HDFC Bank', acc: '501002918888', ifsc: 'HDFC0000492' },
  { code: 'SWAT-0014', name: 'Mahesh Boricha', father: 'Arjanbhai Boricha', mobile: '9825101014', village: 'Gadhada', default_type: 'buffalo', bank: 'Bank of Baroda', acc: '04918297777', ifsc: 'BARB0GADHAD' },
  { code: 'SWAT-0015', name: 'Kanti Vaghela', father: 'Jadavbhai Vaghela', mobile: '9825101015', village: 'Pipardi', default_type: 'cow', bank: 'State Bank of India', acc: '38192015555', ifsc: 'SBIN0001234' }
];

const memberIdMap = {};
memberList.forEach(m => {
  const res = db.run(`
    INSERT INTO members (
      center_id, member_code, full_name, father_name, mobile,
      village, district, bank_name, bank_account_no, ifsc_code,
      joining_date, status, default_milk_type
    ) VALUES (?, ?, ?, ?, ?, ?, 'Swat District', ?, ?, ?, '2026-01-01', 'active', ?)
  `, [centerId, m.code, m.name, m.father, m.mobile, m.village, m.bank, m.acc, m.ifsc, m.default_type]);
  memberIdMap[m.code] = res.lastInsertRowid;
});

console.log(`[Seed] Seeded ${memberList.length} Members.`);

// Link SWAT-0001 to the farmer user
db.run(`
  INSERT INTO users (center_id, username, email, password_hash, full_name, mobile, role, status, member_id)
  VALUES (?, 'farmer', 'farmer@swatmilk.com', ?, 'Rajeshbhai Patel (Farmer)', '9825101001', 'member', 'active', ?)
`, [centerId, memberHash, memberIdMap['SWAT-0001']]);

// 7. Seed Past 14 Days of Milk Collections (Morning & Evening shifts)
const cowChart = RateEngine.getActiveRateChart(centerId, 'cow');
const buffaloChart = RateEngine.getActiveRateChart(centerId, 'buffalo');

const now = new Date();
for (let d = 13; d >= 0; d--) {
  const targetDate = new Date(now.getTime() - d * 86400000);
  const dateStr = targetDate.toISOString().split('T')[0];

  memberList.forEach((m, idx) => {
    const isCow = m.default_type === 'cow';
    const mQty = Math.round((isCow ? (8.0 + (idx % 6) * 2.2) : (5.0 + (idx % 5) * 1.8)) * 10) / 10;
    const mFat = Math.round((isCow ? (3.8 + ((idx * 3 + d) % 8) * 0.1) : (6.5 + ((idx * 2 + d) % 9) * 0.2)) * 10) / 10;
    const mSnf = Math.round((isCow ? (8.4 + ((idx + d) % 5) * 0.1) : (8.9 + ((idx + d) % 6) * 0.1)) * 10) / 10;
    const mRate = RateEngine.calculateRate(isCow ? cowChart : buffaloChart, mFat, mSnf);
    const mAmt = RateEngine.calculateAmount(mQty, mRate);

    db.run(`
      INSERT INTO milk_collections (
        center_id, member_id, member_code, collection_date, collection_time,
        session, milk_type, quantity, fat, snf, clr, rate, amount,
        operator_id, operator_name, sync_status
      ) VALUES (?, ?, ?, ?, '06:45', 'morning', ?, ?, ?, ?, 28.5, ?, ?, ?, 'Ramesh Kumar (Operator)', 'synced')
    `, [centerId, memberIdMap[m.code], m.code, dateStr, m.default_type, mQty, mFat, mSnf, mRate, mAmt, operatorId]);

    if (idx % 7 !== 0) {
      const eQty = Math.round((mQty * 0.9) * 10) / 10;
      const eFat = Math.round((mFat + 0.1) * 10) / 10;
      const eSnf = mSnf;
      const eRate = RateEngine.calculateRate(isCow ? cowChart : buffaloChart, eFat, eSnf);
      const eAmt = RateEngine.calculateAmount(eQty, eRate);

      db.run(`
        INSERT INTO milk_collections (
          center_id, member_id, member_code, collection_date, collection_time,
          session, milk_type, quantity, fat, snf, clr, rate, amount,
          operator_id, operator_name, sync_status
        ) VALUES (?, ?, ?, ?, '18:30', 'evening', ?, ?, ?, ?, 29.0, ?, ?, ?, 'Ramesh Kumar (Operator)', 'synced')
      `, [centerId, memberIdMap[m.code], m.code, dateStr, m.default_type, eQty, eFat, eSnf, eRate, eAmt, operatorId]);
    }
  });
}

console.log('[Seed] Seeded 14 days of Morning & Evening Milk Collections.');

// 8. Seed Payments
memberList.forEach((m, idx) => {
  const memberId = memberIdMap[m.code];
  const totalEarned = db.get('SELECT SUM(amount) as sum FROM milk_collections WHERE member_id = ?', [memberId]).sum;
  const payoutAmount = Math.floor((totalEarned * 0.70) / 500) * 500;
  if (payoutAmount > 0) {
    db.run(`
      INSERT INTO payments (
        center_id, member_id, payment_date, amount, payment_mode, reference_no, notes, status, created_by
      ) VALUES (?, ?, '2026-09-18', ?, ?, ?, '10-Day Cycle Milk Payout', 'completed', ?)
    `, [
      centerId, memberId, payoutAmount,
      idx % 2 === 0 ? 'bank_transfer' : 'upi',
      `TXN-${Date.now().toString().slice(-6)}-${idx}`,
      adminId
    ]);
  }
});

console.log('[Seed] Seeded Payments.');

// 9. Seed Settings
const defaultSettings = {
  center_name: 'Swat Dairy & Milk Collection Center',
  tagline: 'Pure Milk, Transparent Payments',
  currency_symbol: 'Rs.',
  fat_decimal_places: '1',
  snf_decimal_places: '2',
  qty_decimal_places: '2',
  amount_decimal_places: '2',
  morning_start_time: '05:30',
  morning_end_time: '11:00',
  evening_start_time: '16:30',
  evening_end_time: '21:00',
  receipt_printer_type: 'thermal_58mm',
  sms_notifications_enabled: 'true',
  auto_backup_frequency: 'daily'
};

for (const [k, v] of Object.entries(defaultSettings)) {
  db.run(`
    INSERT INTO settings (center_id, key, value, group_name)
    VALUES (?, ?, ?, 'general')
  `, [centerId, k, v]);
}

// 10. Seed Notifications
db.run(`
  INSERT INTO notifications (center_id, user_id, title, message, type)
  VALUES (?, NULL, 'Swat Milk Report System Initialized', 'Welcome to Swat Milk Report. All center modules are online.', 'system')
`, [centerId]);

// 11. Initial Audit Log
db.run(`
  INSERT INTO audit_logs (center_id, user_id, user_name, action, module, record_id, reason)
  VALUES (?, ?, 'Swat Milk Admin', 'CREATE', 'system', '1', 'Initial database seeding completed successfully')
`, [centerId, adminId]);

console.log('===========================================================');
console.log(' SUCCESS: Swat Milk Report Database Seeded Successfully!');
console.log(' Accounts:');
console.log('   Admin:    admin@swatmilk.com    / Admin@123');
console.log('   Operator: operator@swatmilk.com / Operator@123');
console.log('   Farmer:   farmer@swatmilk.com   / Farmer@123');
console.log('===========================================================');
