const fs = require('fs');
const path = require('path');
const db = require('../db/db');
const bcrypt = require('bcryptjs');

console.log('=== Step 1: Clean Database Orders & Prepare Users ===');
// Clean all orders in tempo_orders
db.run('DELETE FROM tempo_orders');
console.log('Cleared tempo_orders table in SQLite.');

// Ensure VeronicByAmrit has no mobile number
db.run("UPDATE users SET mobile = NULL WHERE username = 'VeronicByAmrit'");

// Ensure user 6352790142 exists as a normal operator/user
const userMobile = '6352790142';
const existing = db.get('SELECT * FROM users WHERE mobile = ? OR username = ?', [userMobile, userMobile]);
if (!existing) {
  const hash = bcrypt.hashSync('635279', 10);
  db.run(`
    INSERT INTO users (username, email, password_hash, role, status, full_name, mobile)
    VALUES (?, ?, ?, 'operator', 'active', 'Amrit Dairy User', ?)
  `, [userMobile, `user${userMobile}@amritmilk.com`, hash, userMobile]);
  console.log(`Created user for ${userMobile} in SQLite.`);
} else {
  console.log(`User for ${userMobile} already exists with id:`, existing.id);
}

// Reset member shifts in SQLite
db.run("UPDATE members SET shift = ''");
console.log('Reset all member shifts in SQLite.');

console.log('Database preparation complete.');
