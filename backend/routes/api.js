const express = require('express');
const router = express.Router();

const { authenticate, authorize } = require('../middleware/auth');

const AuthController = require('../controllers/authController');
const CenterController = require('../controllers/centerController');
const DashboardController = require('../controllers/dashboardController');
const MemberController = require('../controllers/memberController');
const CollectionController = require('../controllers/collectionController');
const RateController = require('../controllers/rateController');
const PaymentController = require('../controllers/paymentController');
const SettlementController = require('../controllers/settlementController');
const ReportController = require('../controllers/reportController');
const SyncController = require('../controllers/syncController');
const SettingController = require('../controllers/settingController');
const AuditController = require('../controllers/auditController');
const BackupController = require('../controllers/backupController');
const UserController = require('../controllers/userController');
const NotificationController = require('../controllers/notificationController');

// 1. PUBLIC ROUTES
router.post('/auth/login', AuthController.login);
router.post('/auth/google', AuthController.googleLogin);
router.post('/auth/register', AuthController.register);
router.post('/auth/verify-code', AuthController.verifyCode);
router.get('/centers', CenterController.list);
router.get('/centers/:id', CenterController.getById);

// Direct Firebase Firestore Seed API Route
router.all('/firebase/seed', async (req, res) => {
  try {
    const seedScript = require('../scripts/seed-firestore');
    res.json({ success: true, message: 'Firebase seed triggered successfully for project: ' + (process.env.FIREBASE_PROJECT_ID || 'amrit-c0ccf') });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});


// 2. PROTECTED ROUTES (Requires valid JWT)
router.use(authenticate);

// Activation Codes (Admin)
router.get('/admin/codes', authorize('admin'), AuthController.listCodes);
router.post('/admin/codes', authorize('admin'), AuthController.generateCode);
router.delete('/admin/codes/:id', authorize('admin'), AuthController.deleteCode);

// Auth & User Profile
router.get('/auth/me', AuthController.me);
router.post('/auth/change-password', AuthController.changePassword);

// Dashboard
router.get('/dashboard/stats', DashboardController.getStats);

// Members
router.get('/members', MemberController.list);
router.get('/members/:id', MemberController.getById);
router.post('/members', authorize('admin', 'operator'), MemberController.create);
router.put('/members/:id', authorize('admin', 'operator'), MemberController.update);
router.delete('/members/:id', authorize('admin'), MemberController.delete);

// Milk Collection
router.get('/collections', CollectionController.list);
router.post('/collections', authorize('admin', 'operator'), CollectionController.create);
router.post('/collections/calculate-rate', CollectionController.calculateLiveRate);
router.put('/collections/:id', authorize('admin', 'operator'), CollectionController.update);
router.delete('/collections/:id', authorize('admin', 'operator'), CollectionController.delete);
router.get('/collections/:id/receipt.pdf', CollectionController.getReceiptPdf);

// Offline Sync
router.post('/sync/batch', authorize('admin', 'operator'), SyncController.batchSync);

// Rates Management
router.get('/rates', RateController.list);
router.get('/rates/active', RateController.getActive);
router.post('/rates', authorize('admin'), RateController.create);
router.put('/rates/:id', authorize('admin'), RateController.update);

// Payments & Dues
router.get('/payments', PaymentController.list);
router.post('/payments', authorize('admin', 'operator'), PaymentController.create);
router.delete('/payments/:id', authorize('admin'), PaymentController.delete);

// Settlements & Statements
router.get('/settlements/preview', authorize('admin', 'operator'), SettlementController.preview);
router.post('/settlements/finalize', authorize('admin'), SettlementController.finalize);
router.get('/settlements/member/:member_id/statement.pdf', SettlementController.getStatementPdf);

// Reports
router.get('/reports', ReportController.getReport);
router.get('/reports/daily.pdf', ReportController.getDailyPdf);

// Settings
router.get('/settings', SettingController.getSettings);
router.put('/settings', authorize('admin'), SettingController.updateSettings);

// Audit Trail
router.get('/audit-logs', authorize('admin'), AuditController.list);

// Backup & Restore
router.get('/backups', authorize('admin'), BackupController.list);
router.post('/backups', authorize('admin'), BackupController.createBackup);
router.get('/backups/:id/download', authorize('admin'), BackupController.downloadBackup);

// User Management
router.get('/users', authorize('admin'), UserController.list);
router.post('/users', authorize('admin'), UserController.create);
router.put('/users/:id', authorize('admin'), UserController.update);

// Notifications
router.get('/notifications', NotificationController.list);
router.put('/notifications/:id/read', NotificationController.markRead);

module.exports = router;
