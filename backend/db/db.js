const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = process.env.DB_PATH || path.join(dbDir, 'swat_milk_report.sqlite');
const db = new DatabaseSync(dbPath);

// Enable Foreign Keys and WAL mode
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

const query = (sql, params = []) => {
  try {
    const stmt = db.prepare(sql);
    return stmt.all(...params);
  } catch (err) {
    console.error('Database query error:', err.message, 'SQL:', sql, 'Params:', params);
    throw err;
  }
};

const get = (sql, params = []) => {
  try {
    const stmt = db.prepare(sql);
    return stmt.get(...params) || null;
  } catch (err) {
    console.error('Database get error:', err.message, 'SQL:', sql, 'Params:', params);
    throw err;
  }
};

const run = (sql, params = []) => {
  try {
    const stmt = db.prepare(sql);
    return stmt.run(...params);
  } catch (err) {
    console.error('Database run error:', err.message, 'SQL:', sql, 'Params:', params);
    throw err;
  }
};

const exec = (sql) => {
  return db.exec(sql);
};

const transaction = (fn) => {
  try {
    db.exec('BEGIN TRANSACTION;');
    const result = fn();
    db.exec('COMMIT;');
    return result;
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
};

module.exports = {
  db,
  query,
  get,
  run,
  exec,
  transaction,
  dbPath
};
