const db = require('../db/db');
const bcrypt = require('bcryptjs');

const pass = 'amrit.veronic.25.09.2026';
const passHash = bcrypt.hashSync(pass, 10);

// Update user 5
db.run(
  'UPDATE users SET username = ?, email = ?, full_name = ?, password_hash = ?, mobile = ?, status = ? WHERE id = ?',
  ['6352790142', 'amrit.veronic@gmail.com', 'Amrit Veronic', passHash, '6352790142', 'active', 5]
);

// Check if username 'amrit.veronic' exists
const userCheck = db.get("SELECT * FROM users WHERE username = 'amrit.veronic'");
if (!userCheck) {
  db.run(
    'INSERT INTO users (username, email, password_hash, full_name, role, status, mobile, center_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    ['amrit.veronic', 'amrit.veronic@gmail.com', passHash, 'Amrit Veronic', 'operator', 'active', '6352790142', 1]
  );
} else {
  db.run(
    'UPDATE users SET password_hash = ?, status = ? WHERE username = ?',
    [passHash, 'active', 'amrit.veronic']
  );
}

// Add activation code record
db.run(
  "INSERT OR REPLACE INTO activation_codes (id, code, target_user, plan_key, plan_name, days, is_used, used_by_user, used_at, created_at, expires_at) VALUES (999, 'AMRIT-VERONIC-2026', '6352790142', '1_year', 'Amrit 1 Year Plan', 365, 1, '6352790142', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, '2026-09-25T23:59:59.000Z')"
);

console.log('Successfully updated Amrit Veronic user in SQLite database!');
const allUsers = db.query("SELECT id, username, email, full_name, mobile, status FROM users WHERE username IN ('6352790142', 'amrit.veronic', 'VeronicByAmrit')");
console.log('Target users:', allUsers);
