const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const dbPath = process.env.DB_PATH || path.resolve('data/swat_milk_report.sqlite');
console.log('Running migration on:', dbPath);

const db = new DatabaseSync(dbPath);

// Step 1: Pre-migration integrity check
const preIntegrity = db.prepare('PRAGMA integrity_check').all();
console.log('Pre-migration integrity check:', preIntegrity);
if (!preIntegrity || preIntegrity[0]?.integrity_check !== 'ok') {
  console.error('Integrity check failed prior to migration. Aborting.');
  process.exit(1);
}

const preMembersCount = db.prepare('SELECT COUNT(*) as c FROM members').get().c;
const preOrdersCount = db.prepare('SELECT COUNT(*) as c FROM tempo_orders').get().c;

console.log(`Pre-migration row counts: members=${preMembersCount}, tempo_orders=${preOrdersCount}`);

// Step 2: Migrate members columns
const memberCols = db.prepare('PRAGMA table_info(members)').all().map(c => c.name);
console.log('Current members columns:', memberCols);

db.exec('BEGIN IMMEDIATE;');
try {
  if (!memberCols.includes('shift')) {
    console.log('Adding column members.shift...');
    db.exec("ALTER TABLE members ADD COLUMN shift TEXT DEFAULT '';");
  }
  if (!memberCols.includes('shift_conflict_json')) {
    console.log('Adding column members.shift_conflict_json...');
    db.exec("ALTER TABLE members ADD COLUMN shift_conflict_json TEXT DEFAULT NULL;");
  }
  if (!memberCols.includes('show_in_home')) {
    console.log('Adding column members.show_in_home...');
    db.exec("ALTER TABLE members ADD COLUMN show_in_home INTEGER DEFAULT 1;");
  }
  db.exec('COMMIT;');
  console.log('Members table migration committed successfully.');
} catch (err) {
  db.exec('ROLLBACK;');
  console.error('Error migrating members table:', err);
  process.exit(1);
}

// Step 3: Migrate tempo_orders columns
const orderCols = db.prepare('PRAGMA table_info(tempo_orders)').all().map(c => c.name);
console.log('Current tempo_orders columns:', orderCols);

db.exec('BEGIN IMMEDIATE;');
try {
  const desiredOrderCols = [
    { name: 'is_archived', def: 'INTEGER DEFAULT 0' },
    { name: 'archived_at', def: 'DATETIME DEFAULT NULL' },
    { name: 'base_quantity', def: 'REAL DEFAULT 1' },
    { name: 'order_multiplier', def: 'REAL DEFAULT 1' },
    { name: 'final_quantity', def: 'REAL DEFAULT 1' },
    { name: 'items_json', def: 'TEXT DEFAULT NULL' },
    { name: 'total_items', def: 'INTEGER DEFAULT 1' },
    { name: 'grand_total', def: 'REAL DEFAULT 0' },
    { name: 'paid_amount', def: 'REAL DEFAULT 0' },
    { name: 'remaining_balance', def: 'REAL DEFAULT 0' },
    { name: 'morning_order_status', def: "TEXT DEFAULT 'none'" },
    { name: 'evening_order_status', def: "TEXT DEFAULT 'none'" }
  ];

  for (const col of desiredOrderCols) {
    if (!orderCols.includes(col.name)) {
      console.log(`Adding column tempo_orders.${col.name}...`);
      db.exec(`ALTER TABLE tempo_orders ADD COLUMN ${col.name} ${col.def};`);
    }
  }
  db.exec('COMMIT;');
  console.log('tempo_orders table migration committed successfully.');
} catch (err) {
  db.exec('ROLLBACK;');
  console.error('Error migrating tempo_orders table:', err);
  process.exit(1);
}

// Step 4: Post-migration integrity check
const postIntegrity = db.prepare('PRAGMA integrity_check').all();
console.log('Post-migration integrity check:', postIntegrity);
if (!postIntegrity || postIntegrity[0]?.integrity_check !== 'ok') {
  console.error('Post-migration integrity check failed!');
  process.exit(1);
}

const postMembersCount = db.prepare('SELECT COUNT(*) as c FROM members').get().c;
const postOrdersCount = db.prepare('SELECT COUNT(*) as c FROM tempo_orders').get().c;

console.log(`Post-migration row counts: members=${postMembersCount}, tempo_orders=${postOrdersCount}`);
if (preMembersCount !== postMembersCount || preOrdersCount !== postOrdersCount) {
  console.error('FATAL: Row count mismatch after migration!');
  process.exit(1);
}

// Step 5: Verify members shift data
const members = db.prepare('SELECT id, member_code, full_name, shift, show_in_home FROM members').all();
console.log('Sample members after migration:');
members.slice(0, 5).forEach(m => console.log(`  ${m.member_code} (${m.full_name}): shift='${m.shift}', show_in_home=${m.show_in_home}`));

db.close();
console.log('====================================================');
console.log('✅ DATABASE MIGRATION APPLIED AND VERIFIED SUCCESSFULLY');
console.log('====================================================');
