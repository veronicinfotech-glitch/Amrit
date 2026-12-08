const db = require('../db/db');

console.log('=== All Tables in SQLite ===');
const tables = db.query("SELECT name, sql FROM sqlite_master WHERE type='table'");
tables.forEach(t => {
  console.log('TABLE:', t.name);
});

console.log('=== Recent 15 records in tempo_orders ===');
const rows = db.query("SELECT * FROM tempo_orders ORDER BY id DESC LIMIT 15");
rows.forEach(r => console.log(JSON.stringify(r)));
