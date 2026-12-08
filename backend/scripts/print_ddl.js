const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('data/swat_milk_report.sqlite');
console.log(db.prepare("SELECT sql FROM sqlite_master WHERE name='customer_ledger'").get().sql);
console.log('---');
console.log(db.prepare("SELECT sql FROM sqlite_master WHERE name='tempo_orders'").get().sql);
db.close();

