const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const rawDbPath = process.env.DB_PATH;
const dbPath = rawDbPath
  ? (path.isAbsolute(rawDbPath) ? rawDbPath : path.resolve(__dirname, '..', rawDbPath))
  : path.join(dbDir, 'swat_milk_report.sqlite');
const db = new DatabaseSync(dbPath);

// Enable Foreign Keys and WAL mode
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

// Ensure customer_visits table exists
db.exec(`
CREATE TABLE IF NOT EXISTS customer_visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  visit_id TEXT UNIQUE NOT NULL,
  center_id INTEGER NOT NULL,
  distributor_id TEXT NOT NULL,
  customer_id TEXT NOT NULL,
  business_date DATE NOT NULL,
  shift TEXT NOT NULL CHECK (shift IN ('morning', 'evening', 'Morning', 'Evening')),
  status TEXT NOT NULL DEFAULT 'visited_no_order',
  created_by TEXT,
  sync_status TEXT DEFAULT 'synced',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(center_id, customer_id, business_date, shift)
);
`);

const sanitizeParams = (params) => (Array.isArray(params) ? params.map(p => p === undefined ? null : p) : params);

const query = (sql, params = []) => {
  try {
    const stmt = db.prepare(sql);
    return stmt.all(...sanitizeParams(params));
  } catch (err) {
    console.error('Database query error:', err.message, 'SQL:', sql, 'Params:', params);
    throw err;
  }
};

const get = (sql, params = []) => {
  try {
    const stmt = db.prepare(sql);
    return stmt.get(...sanitizeParams(params)) || null;
  } catch (err) {
    console.error('Database get error:', err.message, 'SQL:', sql, 'Params:', params);
    throw err;
  }
};

const run = (sql, params = []) => {
  try {
    const stmt = db.prepare(sql);
    return stmt.run(...sanitizeParams(params));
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
