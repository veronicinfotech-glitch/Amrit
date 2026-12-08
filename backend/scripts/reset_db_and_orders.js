const db = require('../db/db');

try {
  db.exec('DELETE FROM order_items;');
  console.log('Cleared order_items');
} catch (e) {
  console.log('order_items note:', e.message);
}

try {
  db.exec('DELETE FROM orders;');
  console.log('Cleared orders');
} catch (e) {
  console.log('orders note:', e.message);
}

try {
  db.exec("UPDATE members SET shift = '';");
  console.log('Reset shifts in members table to empty string');
} catch (e) {
  console.log('members note:', e.message);
}

console.log('Backend DB orders cleared and member shifts reset!');
