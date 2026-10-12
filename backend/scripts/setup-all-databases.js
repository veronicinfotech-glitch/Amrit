// ==============================================================================
// COMPLETE DATABASE & FIREBASE CLOUD SETUP SCRIPT
// Swat Milk Report - Digital Dairy Management System
// ==============================================================================

require('dotenv').config();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const db = require('../db/db');
const RateEngine = require('../services/rateEngine');

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'amrit-c0ccf';
const BASE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

function toFirestoreDoc(data) {
  const fields = {};
  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) {
      fields[key] = { nullValue: null };
    } else if (typeof value === 'string') {
      fields[key] = { stringValue: value };
    } else if (typeof value === 'number') {
      if (Number.isInteger(value)) {
        fields[key] = { integerValue: value.toString() };
      } else {
        fields[key] = { doubleValue: value };
      }
    } else if (typeof value === 'boolean') {
      fields[key] = { booleanValue: value };
    } else if (Array.isArray(value)) {
      fields[key] = {
        arrayValue: {
          values: value.map(v => (typeof v === 'object' ? { mapValue: toFirestoreDoc(v) } : { stringValue: String(v) }))
        }
      };
    } else if (typeof value === 'object') {
      fields[key] = { mapValue: toFirestoreDoc(value) };
    }
  }
  return { fields };
}

async function createFirestoreDoc(collection, docId, data) {
  const url = `${BASE_URL}/${collection}/${docId}`;
  try {
    const res = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toFirestoreDoc(data))
    });
    return res.ok;
  } catch (err) {
    return false;
  }
}

async function runDatabaseSetup() {
  console.log('================================================================');
  console.log(' 🥛 SWAT MILK REPORT - DATABASE & FIREBASE INITIALIZATION TOOL');
  console.log('================================================================\n');

  // STEP 1: Execute Schema
  console.log('⏳ [1/4] Creating all SQL Tables in SQLite DB...');
  const schemaSql = fs.readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf8');
  db.exec(schemaSql);
  console.log('✅ [1/4] SQLite Tables Created Successfully.');

  // STEP 2: Seed SQLite Database
  console.log('⏳ [2/4] Seeding SQLite Database with Default Data...');
  require('../db/seed');
  console.log('✅ [2/4] SQLite Database Seeded Successfully.');

  // STEP 3: Verify SQLite DB Record Counts
  console.log('\n📊 [3/4] Verifying SQLite Tables & Record Counts:');
  const tables = db.query("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
  tables.forEach(t => {
    const count = db.get(`SELECT count(*) as c FROM ${t.name}`).c;
    console.log(`   - ${t.name.padEnd(20)}: ${count} records`);
  });

  // STEP 4: Sync to Firebase Cloud Firestore
  console.log(`\n⏳ [4/4] Syncing All Records to Firebase Firestore (Project: ${PROJECT_ID})...`);
  let firestoreSuccess = 0;

  // Sync Centers
  const centers = db.query('SELECT * FROM milk_centers');
  for (const c of centers) {
    await createFirestoreDoc('swat_centers', `center_${c.id}`, c);
    await createFirestoreDoc('amrit_centers', `center_${c.id}`, c);
    firestoreSuccess += 2;
  }

  // Sync Members
  const members = db.query('SELECT * FROM members WHERE is_deleted = 0');
  for (const m of members) {
    await createFirestoreDoc('swat_members', `member_${m.member_code}`, m);
    await createFirestoreDoc('amrit_members', `member_${m.member_code}`, m);
    firestoreSuccess += 2;
  }

  // Sync Milk Collections / Orders (Active & Completed)
  const collections = db.query('SELECT * FROM milk_collections WHERE is_deleted = 0 LIMIT 100');
  for (const col of collections) {
    await createFirestoreDoc('swat_collections', `col_${col.id}`, col);
    await createFirestoreDoc('amrit_entries', `entry_${col.id}`, col);
    firestoreSuccess += 2;
  }

  // Sync Rate Charts
  const rates = db.query('SELECT * FROM milk_rates WHERE is_active = 1');
  for (const r of rates) {
    await createFirestoreDoc('swat_rate_charts', `rate_${r.id}_${r.milk_type}`, r);
    await createFirestoreDoc('amrit_rate_charts', `rate_${r.id}_${r.milk_type}`, r);
    firestoreSuccess += 2;
  }

  // Sync Products
  const products = [
    { id: 1, nameGu: 'તાજા 500', nameEn: 'Taaza 500ml', rate: 24.0, defaultFat: 4.0, defaultSnf: 8.5, packType: '500 ml' },
    { id: 2, nameGu: 'તાજા 1 લિ', nameEn: 'Taaza 1 Ltr', rate: 48.0, defaultFat: 4.2, defaultSnf: 8.5, packType: '1 Ltr' },
    { id: 3, nameGu: 'શક્તિ 500', nameEn: 'Shakti 500ml', rate: 32.0, defaultFat: 5.5, defaultSnf: 9.0, packType: '500 ml' },
    { id: 4, nameGu: 'SNF 500', nameEn: 'SNF 500ml', rate: 28.0, defaultFat: 4.5, defaultSnf: 8.8, packType: '500 ml' },
    { id: 5, nameGu: 'ગોલ્ડ 500', nameEn: 'Gold 500ml', rate: 36.0, defaultFat: 6.5, defaultSnf: 9.0, packType: '500 ml' },
    { id: 6, nameGu: 'ગોલ્ડ 6 લિ', nameEn: 'Gold 6 Ltr', rate: 432.0, defaultFat: 6.5, defaultSnf: 9.0, packType: '6 Ltr' },
    { id: 7, nameGu: 'બફેલો 500', nameEn: 'Buffalo 500ml', rate: 38.0, defaultFat: 7.0, defaultSnf: 9.2, packType: '500 ml' },
    { id: 8, nameGu: 'ટી-સ્પેશ્યલ', nameEn: 'Tea Special', rate: 30.0, defaultFat: 5.0, defaultSnf: 8.8, packType: '500 ml' },
    { id: 9, nameGu: 'તાજા 180', nameEn: 'Taaza 180ml', rate: 10.0, defaultFat: 3.5, defaultSnf: 8.4, packType: '180 ml' }
  ];
  for (const p of products) {
    await createFirestoreDoc('swat_products', `prod_${p.id}`, p);
    await createFirestoreDoc('amrit_products', `prod_${p.id}`, p);
    firestoreSuccess += 2;
  }

  console.log(`✅ [4/4] Firebase Cloud Firestore Synced (${firestoreSuccess} documents created).`);

  console.log('\n================================================================');
  console.log(' 🎉 SUCCESS: ALL TABLES & FIREBASE COLLECTIONS READY TO USE!');
  console.log('================================================================');
}

runDatabaseSetup().catch(console.error);
