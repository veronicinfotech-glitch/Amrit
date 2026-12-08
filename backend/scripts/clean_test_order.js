const db = require('../db/db');
db.run("DELETE FROM tempo_orders WHERE order_no = 'ORD-TEST-0001'");
console.log('Cleaned test order successfully.');
