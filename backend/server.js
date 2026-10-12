require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const db = require('./db/db');
const apiRoutes = require('./routes/api');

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
    version: '1.0.0',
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

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(` SWAT MILK REPORT - Production Dairy Management API`);
    console.log(` Server running on http://0.0.0.0:${PORT}`);
    console.log(` Database: SQLite (WAL Mode, Relational Constraints)`);
    console.log(`====================================================`);
  });
}

module.exports = app;
