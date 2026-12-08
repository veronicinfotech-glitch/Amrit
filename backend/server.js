const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const db = require('./db/db');
const apiRoutes = require('./routes/api');
const { syncAllData } = require('./scripts/sync-all-to-firestore');

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Database Schema if not initialized
try {
  const schemaPath = path.join(__dirname, 'db/schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);
  console.log('[Database] Schema verified and loaded successfully.');
} catch (err) {
  console.error('[Database] Schema initialization error:', err.message);
}

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`);
    }
  });
  next();
});

// API Routes
app.use('/api', apiRoutes);

// Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    system: 'Amrit Milk Report Dairy Management API',
    version: '2.0.0',
    timestamp: new Date().toISOString()
  });
});

// Direct Mobile APK Download Route
app.get(['/download-apk', '/amrit-milk-report.apk'], (req, res) => {
  const apkPath = path.join(__dirname, '../android-app/app/build/outputs/apk/debug/app-debug.apk');
  if (fs.existsSync(apkPath)) {
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', 'attachment; filename="AmritMilkReport.apk"');
    res.download(apkPath, 'AmritMilkReport.apk');
  } else {
    res.status(404).send('APK file not found. Please build the APK first using: cd android-app && gradle assembleDebug');
  }
});

// Static frontend serving if built
const frontendDist = path.join(__dirname, '../frontend/dist');
const frontendPublic = path.join(__dirname, '../frontend/public');

if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(frontendDist, 'index.html'));
    }
  });
} else if (fs.existsSync(frontendPublic)) {
  app.use(express.static(frontendPublic));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(frontendPublic, 'index.html'));
    }
  });
}

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {})
  });
});

// 5-Hour Automated Background Firestore Synchronization
const FIVE_HOURS_MS = 5 * 60 * 60 * 1000;
setInterval(() => {
  console.log(`[5-Hour Scheduler] Executing automated Firebase Firestore sync... (${new Date().toLocaleTimeString()})`);
  syncAllData().catch(err => console.error('[5-Hour Sync Error]', err.message));
}, FIVE_HOURS_MS);

// Server-side Automated Midnight (12:00 AM Asia/Kolkata) Daily Order Archive & Reset
const OrderController = require('./controllers/orderController');

function scheduleMidnightArchival() {
  function getMsUntilNextMidnightIST() {
    const now = new Date();
    const istString = now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
    const istDate = new Date(istString);
    const nextMidnightIST = new Date(istDate);
    nextMidnightIST.setHours(24, 0, 0, 0);
    return Math.max(1000, nextMidnightIST.getTime() - istDate.getTime());
  }

  const msToMidnight = getMsUntilNextMidnightIST();
  const nextDateIST = new Date(Date.now() + msToMidnight).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  console.log(`[Midnight Scheduler] Scheduled next automatic order reset in ${Math.round(msToMidnight / 60000)} minutes (at 12:00 AM IST on ${nextDateIST})`);

  function archiveAllActiveCenters() {
    try {
      const centers = db.query("SELECT id FROM milk_centers WHERE active_status = 'active'");
      centers.forEach(c => {
        try {
          OrderController.archivePreviousDayOrders(c.id);
        } catch (err) {
          console.error(`[Archive Error for Center ${c.id}]`, err.message);
        }
      });
    } catch (err) {
      console.error('[Archive All Centers Error]', err.message);
    }
  }

  setTimeout(() => {
    console.log(`[Midnight Scheduler Triggered] 12:00 AM IST reached. Archiving previous day orders for all centers...`);
    archiveAllActiveCenters();
    setInterval(() => {
      console.log(`[Midnight Scheduler Triggered] 24h recurring midnight reached. Archiving previous day orders...`);
      archiveAllActiveCenters();
    }, 24 * 60 * 60 * 1000);
  }, msToMidnight);
}

// Initial Sync & Past-Date Archival shortly after launch
setTimeout(() => {
  console.log('[Startup Sync] Running initial synchronization with Firebase Firestore amrit-c0ccf...');
  syncAllData().catch(err => console.error('[Startup Sync Error]', err.message));
  try {
    const centers = db.query("SELECT id FROM milk_centers WHERE active_status = 'active'");
    centers.forEach(c => OrderController.archivePreviousDayOrders(c.id));
  } catch (e) { }
  scheduleMidnightArchival();
}, 2500);

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(` AMRIT MILK REPORT - Production Dairy Management API`);
    console.log(` Server running on http://0.0.0.0:${PORT}`);
    console.log(` Database: SQLite (WAL Mode, Relational Constraints)`);
    console.log(` Cloud Sync: Firebase Firestore amrit-c0ccf (Every 5 Hours)`);
    console.log(`====================================================`);
  });
}

module.exports = app;
