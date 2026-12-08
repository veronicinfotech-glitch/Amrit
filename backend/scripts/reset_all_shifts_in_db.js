const db = require('../db/db');
db.run("UPDATE members SET shift = ''");
db.run("UPDATE members SET current_balance = 0 WHERE current_balance > 0");
const remaining = db.query("SELECT id, member_code, full_name, shift, current_balance FROM members WHERE (shift != '' AND shift IS NOT NULL) OR current_balance > 0");
console.log('Members with shift or balance remaining:', remaining.length);
console.log('All members reset to 0 shifts and 0 baki!');
