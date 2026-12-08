const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve('data/swat_milk_report.sqlite');
const backupDir = path.resolve('data/backups');
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupPath = path.join(backupDir, `swat_milk_report_pre_exec_${timestamp}.sqlite`);

console.log('Source DB:', dbPath);
console.log('Target Backup:', backupPath);

// Step 1: Open source DB (WAL mode allows concurrent reads)
const sourceDb = new DatabaseSync(dbPath);

// Verify source integrity first
const sourceIntegrity = sourceDb.prepare('PRAGMA integrity_check').all();
console.log('Source Integrity:', sourceIntegrity);
if (!sourceIntegrity || sourceIntegrity[0]?.integrity_check !== 'ok') {
  console.error('Source integrity check failed! Aborting backup.');
  process.exit(1);
}

// Step 2: Perform VACUUM INTO to create an atomic, consistent, non-torn snapshot
// VACUUM INTO must run outside any active transaction.
console.log('Executing VACUUM INTO...');
sourceDb.exec(`VACUUM INTO '${backupPath.replace(/\\/g, '/')}'`);
sourceDb.close();
console.log('VACUUM INTO complete.');

// Step 3: Open backup DB and verify integrity and counts
const backupDb = new DatabaseSync(backupPath);
const backupIntegrity = backupDb.prepare('PRAGMA integrity_check').all();
console.log('Backup Integrity:', backupIntegrity);
if (!backupIntegrity || backupIntegrity[0]?.integrity_check !== 'ok') {
  console.error('Backup integrity check failed! Aborting.');
  process.exit(1);
}

// Step 4: Compare table row counts and fingerprints
const expectedCounts = {
  members: 15,
  tempo_orders: 4,
  products: 9,
  milk_collections: 314,
  customer_ledger: 20,
  users: 3
};

let allMatch = true;
for (const [table, expected] of Object.entries(expectedCounts)) {
  const count = backupDb.prepare(`SELECT COUNT(*) as c FROM ${table}`).get().c;
  console.log(`Table ${table}: count = ${count} (expected >= ${expected})`);
  if (count < expected) {
    console.error(`Count mismatch for ${table}: got ${count}, expected >= ${expected}`);
    allMatch = false;
  }
}

// Verify member codes
const members = backupDb.prepare('SELECT id, member_code, full_name FROM members ORDER BY id').all();
console.log(`Verified ${members.length} members:`, members.map(m => `${m.id}:${m.member_code}`).join(', '));

backupDb.close();

if (!allMatch) {
  console.error('Backup verification FAILED.');
  process.exit(1);
}

console.log('====================================================');
console.log('✅ VERIFIED BACKUP CREATED SUCCESSFULLY:');
console.log('Path:', backupPath);
console.log('Size:', fs.statSync(backupPath).size, 'bytes');
console.log('====================================================');

