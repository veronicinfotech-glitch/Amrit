const fs = require('fs');
const file = 'backend/routes/api.js';
let content = fs.readFileSync(file, 'utf8');

const oldUpdate = `db.run(
            "UPDATE members SET full_name = ?, mobile = ?, village = ?, current_balance = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            [m.full_name || '', m.mobile || '', m.village || '', parseFloat(m.balance || 0), m.id]
          );`;

const newUpdate = `db.run(
            "UPDATE members SET full_name = ?, mobile = ?, village = ?, current_balance = ?, shift = ?, show_in_home = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            [m.full_name || '', m.mobile || '', m.village || '', parseFloat(m.balance || 0), m.shift || '', (m.show_in_home !== false ? 1 : 0), m.id]
          );`;

if (content.includes(oldUpdate)) {
  content = content.replace(oldUpdate, newUpdate);
  fs.writeFileSync(file, content, 'utf8');
  console.log('Updated SQL update statement in api.js');
} else {
  console.log('Update statement already modified or not found');
}
