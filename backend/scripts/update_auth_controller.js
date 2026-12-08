const fs = require('fs');
let code = fs.readFileSync('backend/controllers/authController.js', 'utf8');

const oldTarget = `      const user = db.get(\`
        SELECT u.*, c.name as center_name, c.center_code
        FROM users u
        LEFT JOIN milk_centers c ON u.center_id = c.id
        WHERE (u.username = ? OR u.email = ? OR u.mobile = ?)
      \`, [username, username, username]);`;

const replacement = `      const rawInput = (username || '').trim();
      const digitsOnly = rawInput.replace(/[^0-9]/g, '');
      const last10 = digitsOnly.length >= 10 ? digitsOnly.slice(-10) : '';

      const user = db.get(\`
        SELECT u.*, c.name as center_name, c.center_code
        FROM users u
        LEFT JOIN milk_centers c ON u.center_id = c.id
        WHERE (u.username = ? OR u.email = ? OR u.mobile = ?
               OR (? != '' AND (u.mobile LIKE ? OR u.username LIKE ?)))
      \`, [rawInput, rawInput, rawInput, last10, '%' + last10, '%' + last10]);`;

// Normalize line endings to test
const normCode = code.replace(/\r\n/g, '\n');
const normTarget = oldTarget.replace(/\r\n/g, '\n');

if (normCode.includes(normTarget)) {
  const normReplaced = normCode.replace(normTarget, replacement.replace(/\r\n/g, '\n'));
  fs.writeFileSync('backend/controllers/authController.js', normReplaced, 'utf8');
  console.log('SUCCESS: authController.js updated');
} else {
  console.error('ERROR: oldTarget not found in authController.js');
}
