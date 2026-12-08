-- Swat Milk Report - Complete Production Relational Database Schema

CREATE TABLE IF NOT EXISTS milk_centers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  center_code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  tagline TEXT DEFAULT 'Pure Milk, Transparent Payments',
  address TEXT,
  village TEXT,
  district TEXT,
  state TEXT,
  pin_code TEXT,
  contact_number TEXT,
  email TEXT,
  owner_name TEXT,
  active_status TEXT DEFAULT 'active',
  logo_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  center_id INTEGER REFERENCES milk_centers(id) ON DELETE SET NULL,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  mobile TEXT,
  role TEXT NOT NULL CHECK (role IN ('admin', 'operator', 'member')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  member_id INTEGER,
  last_login DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS roles_permissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role_name TEXT UNIQUE NOT NULL,
  description TEXT,
  permissions_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  center_id INTEGER NOT NULL REFERENCES milk_centers(id) ON DELETE CASCADE,
  member_code TEXT NOT NULL,
  full_name TEXT NOT NULL,
  father_name TEXT,
  mobile TEXT NOT NULL,
  alt_mobile TEXT,
  address TEXT,
  village TEXT,
  district TEXT,
  bank_name TEXT,
  bank_account_no TEXT,
  ifsc_code TEXT,
  joining_date DATE DEFAULT (DATE('now')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  photo_url TEXT,
  default_milk_type TEXT DEFAULT 'cow' CHECK (default_milk_type IN ('cow', 'buffalo', 'mixed', 'other')),
  notes TEXT,
  shift TEXT DEFAULT '',
  shift_conflict_json TEXT DEFAULT NULL,
  show_in_home INTEGER DEFAULT 1,
  is_deleted INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(center_id, member_code)
);

CREATE TABLE IF NOT EXISTS milk_rates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  center_id INTEGER NOT NULL REFERENCES milk_centers(id) ON DELETE CASCADE,
  rate_chart_name TEXT NOT NULL,
  milk_type TEXT NOT NULL CHECK (milk_type IN ('cow', 'buffalo', 'mixed', 'other')),
  rate_type TEXT DEFAULT 'slab' CHECK (rate_type IN ('slab', 'formula', 'flat')),
  base_rate REAL NOT NULL,
  base_fat REAL NOT NULL,
  base_snf REAL NOT NULL,
  fat_rate_factor REAL DEFAULT 0,
  snf_rate_factor REAL DEFAULT 0,
  min_fat REAL DEFAULT 2.0,
  max_fat REAL DEFAULT 15.0,
  min_snf REAL DEFAULT 5.0,
  max_snf REAL DEFAULT 12.0,
  effective_from DATE NOT NULL,
  effective_to DATE,
  is_active INTEGER DEFAULT 1,
  slabs_json TEXT, -- JSON matrix of Fat & SNF slabs to Rate
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS milk_collections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  center_id INTEGER NOT NULL REFERENCES milk_centers(id) ON DELETE CASCADE,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE RESTRICT,
  member_code TEXT NOT NULL,
  collection_date DATE NOT NULL,
  collection_time TEXT NOT NULL,
  session TEXT NOT NULL CHECK (session IN ('morning', 'evening')),
  milk_type TEXT NOT NULL CHECK (milk_type IN ('cow', 'buffalo', 'mixed', 'other')),
  quantity REAL NOT NULL CHECK (quantity > 0),
  fat REAL NOT NULL CHECK (fat >= 0),
  snf REAL NOT NULL CHECK (snf >= 0),
  clr REAL DEFAULT 0,
  rate REAL NOT NULL CHECK (rate >= 0),
  amount REAL NOT NULL CHECK (amount >= 0),
  operator_id INTEGER REFERENCES users(id),
  operator_name TEXT,
  sync_status TEXT DEFAULT 'synced' CHECK (sync_status IN ('synced', 'pending', 'failed')),
  offline_id TEXT,
  notes TEXT,
  is_deleted INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  center_id INTEGER NOT NULL REFERENCES milk_centers(id) ON DELETE CASCADE,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE RESTRICT,
  payment_date DATE NOT NULL,
  amount REAL NOT NULL CHECK (amount > 0),
  payment_mode TEXT NOT NULL CHECK (payment_mode IN ('cash', 'upi', 'bank_transfer', 'cheque', 'other')),
  reference_no TEXT,
  settlement_id INTEGER,
  notes TEXT,
  status TEXT DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'cancelled')),
  created_by INTEGER REFERENCES users(id),
  is_deleted INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS settlements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  center_id INTEGER NOT NULL REFERENCES milk_centers(id) ON DELETE CASCADE,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE RESTRICT,
  settlement_no TEXT UNIQUE NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_milk_qty REAL NOT NULL,
  morning_qty REAL DEFAULT 0,
  evening_qty REAL DEFAULT 0,
  avg_fat REAL DEFAULT 0,
  avg_snf REAL DEFAULT 0,
  gross_amount REAL NOT NULL,
  total_deductions REAL DEFAULT 0,
  total_bonuses REAL DEFAULT 0,
  net_payable REAL NOT NULL,
  total_paid REAL DEFAULT 0,
  pending_balance REAL NOT NULL,
  settlement_status TEXT DEFAULT 'finalized' CHECK (settlement_status IN ('draft', 'finalized', 'paid')),
  finalized_at DATETIME,
  finalized_by INTEGER REFERENCES users(id),
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  center_id INTEGER REFERENCES milk_centers(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'system' CHECK (type IN ('collection', 'payment', 'settlement', 'system', 'alert')),
  is_read INTEGER DEFAULT 0,
  metadata_json TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  center_id INTEGER REFERENCES milk_centers(id) ON DELETE SET NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  user_name TEXT NOT NULL,
  action TEXT NOT NULL,
  module TEXT NOT NULL,
  record_id TEXT,
  old_values_json TEXT,
  new_values_json TEXT,
  reason TEXT,
  ip_address TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  center_id INTEGER REFERENCES milk_centers(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  group_name TEXT DEFAULT 'general',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(center_id, key)
);

CREATE TABLE IF NOT EXISTS backups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  center_id INTEGER REFERENCES milk_centers(id) ON DELETE CASCADE,
  backup_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size_bytes INTEGER,
  backup_type TEXT DEFAULT 'manual' CHECK (backup_type IN ('auto', 'manual')),
  status TEXT DEFAULT 'completed',
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS activation_codes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL,
  target_user TEXT,
  plan_key TEXT NOT NULL,
  plan_name TEXT NOT NULL,
  days INTEGER NOT NULL,
  is_used INTEGER DEFAULT 0,
  used_by_user TEXT,
  used_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- CREATE INDEXES FOR RAPID SEARCH & REPORTING
CREATE INDEX IF NOT EXISTS idx_members_center_code ON members(center_id, member_code);
CREATE INDEX IF NOT EXISTS idx_members_mobile ON members(mobile);
CREATE INDEX IF NOT EXISTS idx_collections_center_date ON milk_collections(center_id, collection_date);
CREATE INDEX IF NOT EXISTS idx_collections_member_date ON milk_collections(member_id, collection_date);
CREATE INDEX IF NOT EXISTS idx_collections_session ON milk_collections(session);
CREATE INDEX IF NOT EXISTS idx_payments_member_date ON payments(member_id, payment_date);
CREATE INDEX IF NOT EXISTS idx_settlements_member ON settlements(member_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_rates_active ON milk_rates(center_id, milk_type, is_active, effective_from);

CREATE TABLE IF NOT EXISTS customer_ledger (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  center_id INTEGER REFERENCES milk_centers(id) ON DELETE CASCADE,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  member_code TEXT NOT NULL,
  transaction_date DATE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('jama', 'baki')),
  amount REAL NOT NULL CHECK (amount >= 0),
  reference_type TEXT DEFAULT 'payment' CHECK (reference_type IN ('payment', 'invoice', 'milk_bill', 'opening_balance', 'adjustment')),
  reference_no TEXT,
  description TEXT,
  balance_after REAL NOT NULL DEFAULT 0.0,
  created_by INTEGER REFERENCES users(id),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tempo_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  center_id INTEGER REFERENCES milk_centers(id) ON DELETE CASCADE,
  order_no TEXT NOT NULL,
  member_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
  member_code TEXT,
  member_name TEXT NOT NULL,
  mobile TEXT,
  village TEXT,
  shift TEXT NOT NULL CHECK (shift IN ('Morning', 'Evening', 'All')),
  order_date DATE NOT NULL,
  product_id INTEGER REFERENCES products(id),
  product_name TEXT NOT NULL,
  quantity REAL NOT NULL DEFAULT 1,
  pouches INTEGER NOT NULL DEFAULT 1,
  crates REAL NOT NULL DEFAULT 0.04,
  rate REAL NOT NULL DEFAULT 0,
  amount REAL NOT NULL DEFAULT 0,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'delivered', 'completed', 'cancelled')),
  completed_at DATETIME,
  is_deleted INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_archived INTEGER DEFAULT 0,
  archived_at DATETIME DEFAULT NULL,
  base_quantity REAL DEFAULT 1,
  order_multiplier REAL DEFAULT 1,
  final_quantity REAL DEFAULT 1,
  items_json TEXT DEFAULT NULL,
  total_items INTEGER DEFAULT 1,
  grand_total REAL DEFAULT 0,
  paid_amount REAL DEFAULT 0,
  remaining_balance REAL DEFAULT 0,
  morning_order_status TEXT DEFAULT 'none',
  evening_order_status TEXT DEFAULT 'none'
);

CREATE TABLE IF NOT EXISTS customer_visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  visit_id TEXT UNIQUE NOT NULL,
  center_id INTEGER NOT NULL REFERENCES milk_centers(id) ON DELETE CASCADE,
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

