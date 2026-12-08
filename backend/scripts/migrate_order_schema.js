const fs = require('fs');
const db = require('../db/db');

console.log('--- Applying schema additions to tempo_orders if not present ---');
const cols = db.query("PRAGMA table_info(tempo_orders)").map(c => c.name);
console.log('Existing columns:', cols);

const newCols = [
  { name: 'items_json', sql: 'ALTER TABLE tempo_orders ADD COLUMN items_json TEXT' },
  { name: 'total_items', sql: 'ALTER TABLE tempo_orders ADD COLUMN total_items INTEGER DEFAULT 1' },
  { name: 'grand_total', sql: 'ALTER TABLE tempo_orders ADD COLUMN grand_total REAL DEFAULT 0' },
  { name: 'paid_amount', sql: 'ALTER TABLE tempo_orders ADD COLUMN paid_amount REAL DEFAULT 0' },
  { name: 'remaining_balance', sql: 'ALTER TABLE tempo_orders ADD COLUMN remaining_balance REAL DEFAULT 0' }
];

newCols.forEach(col => {
  if (!cols.includes(col.name)) {
    db.run(col.sql);
    console.log(`Added column: ${col.name}`);
  } else {
    console.log(`Column ${col.name} already exists`);
  }
});

console.log('PRAGMA table_info completed successfully.');
