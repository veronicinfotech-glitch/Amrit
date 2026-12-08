const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('data/swat_milk_report.sqlite');
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();
console.log('Tables:', tables.map(t => t.name));
for (const t of tables) {
  const count = db.prepare(`SELECT COUNT(*) as c FROM ${t.name}`).get().c;
  const cols = db.prepare(`PRAGMA table_info(${t.name})`).all();
  console.log(`Table: ${t.name} (rows: ${count})`);
  console.log('  Columns:', cols.map(c => `${c.name} (${c.type})`).join(', '));
}
const integrity = db.prepare('PRAGMA integrity_check').all();
console.log('Integrity check:', integrity);
db.close();

