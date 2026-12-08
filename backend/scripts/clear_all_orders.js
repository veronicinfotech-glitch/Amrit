const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve('data/swat_milk_report.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection error:', err.message);
    process.exit(1);
  }

  db.serialize(() => {
    db.run('DELETE FROM order_items;', (err) => {
      if (err) console.warn('order_items delete note:', err.message);
      else console.log('Cleared order_items table.');
    });

    db.run('DELETE FROM orders;', (err) => {
      if (err) console.warn('orders delete note:', err.message);
      else console.log('Cleared orders table.');
    });

    db.run("UPDATE members SET shift = '';", (err) => {
      if (err) console.warn('members shift reset note:', err.message);
      else console.log('Reset all member shifts in SQLite to empty.');
    });

    db.close((closeErr) => {
      if (closeErr) console.error('Error closing db:', closeErr);
      else console.log('All orders successfully removed and shifts reset in SQLite!');
    });
  });
});
