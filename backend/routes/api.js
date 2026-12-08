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
const ProductController = require('../controllers/productController');
const OrderController = require('../controllers/orderController');

// 1. PUBLIC ROUTES (Exclusively authentication and registration)
router.post('/auth/login', AuthController.login);
router.post('/auth/google', AuthController.googleLogin);
router.post('/auth/register', AuthController.register);
router.post('/auth/verify-code', AuthController.verifyCode);

// 2. PROTECTED ROUTES (Requires valid JWT authentication)
router.use(authenticate);

// Milk Centers (Tenant directory)
router.get('/centers', CenterController.list);
router.get('/centers/:id', CenterController.getById);

// Orders & Automatic Midnight Archival API
router.get('/orders', OrderController.list);
router.post('/orders', OrderController.create);
router.put('/orders/:id', OrderController.update);
router.post('/orders/:id/payment', OrderController.adjustPayment);
router.delete('/orders/:id', OrderController.delete);
router.post('/orders/midnight-archive', OrderController.midnightArchive);
router.get('/orders/summary', OrderController.summary);

// Products catalog (33 Products)
router.get('/products', ProductController.list);
router.post('/products/:id/favorite', ProductController.toggleFavorite);
router.put('/products/:id', authorize('admin', 'super_admin', 'veronic_admin'), ProductController.updateProduct);

// Bills, Payments & Customer Ledger (Jama / Baki)
router.get('/bills', ProductController.listBills);
router.get('/ledger/:memberId', ProductController.getLedger);
router.post('/ledger/transaction', ProductController.addTransaction);

// Direct Firebase Firestore Sync & Seed (Restricted to platform-wide Veronic Administrators)
router.all('/sync/firestore', authorize('super_admin', 'veronic_admin'), async (req, res) => {
  try {
    const { syncAllData } = require('../scripts/sync-all-to-firestore');
    const result = await syncAllData();
    res.json({ success: true, message: 'Firestore 5-hour sync completed successfully for amrit-c0ccf', result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.all('/firebase/seed', authorize('super_admin', 'veronic_admin'), async (req, res) => {
  try {
    const seedScript = require('../scripts/seed-firestore');
    res.json({ success: true, message: 'Firebase seed triggered successfully for project: ' + (process.env.FIREBASE_PROJECT_ID || 'amrit-c0ccf') });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Centralized Account Data Sync Route (Tenant-Isolated)
router.get('/sync/account-data', async (req, res) => {
  try {
    const isPlatformAdmin = ['super_admin', 'veronic_admin'].includes(req.user.role);
    const tenantId = (isPlatformAdmin && req.centerId) ? req.centerId : req.user.center_id;
    if (!tenantId) {
      return res.status(400).json({ success: false, message: 'Missing tenant identity.' });
    }

    const businessId = String(tenantId);
    const db = require('../db/db');
    const members = db.query("SELECT * FROM members WHERE center_id = ? AND is_deleted = 0", [tenantId]);
    const products = db.query("SELECT * FROM products WHERE is_active = 1");
    const tempoOrders = db.query("SELECT * FROM tempo_orders WHERE center_id = ? AND is_deleted = 0 ORDER BY id DESC LIMIT 200", [tenantId]);
    const payments = db.query("SELECT * FROM payments WHERE center_id = ? AND is_deleted = 0 ORDER BY id DESC LIMIT 100", [tenantId]);

    const formattedOrders = tempoOrders.map(ord => {
      let items = [];
      if (ord.items_json) {
        try { items = JSON.parse(ord.items_json); } catch (e) { }
      }
      return {
        id: ord.id,
        order_no: ord.order_no,
        member_id: ord.member_id,
        member_name: ord.member_name || ord.customer_name,
        total_amount: ord.grand_total || ord.amount,
        items: items,
        date: ord.order_date,
        session: ord.shift ? ord.shift.toLowerCase() : 'morning',
        status: ord.status || 'active'
      };
    });

    res.json({
      success: true,
      businessId,
      timestamp: new Date().toISOString(),
      counts: {
        members: members.length,
        products: products.length,
        orders: formattedOrders.length,
        payments: payments.length
      },
      data: {
        members,
        products,
        orders: formattedOrders,
        payments
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/sync/account-data', async (req, res) => {
  try {
    const isPlatformAdmin = ['super_admin', 'veronic_admin'].includes(req.user.role);
    const tenantId = (isPlatformAdmin && req.centerId) ? req.centerId : req.user.center_id;
    if (!tenantId) {
      return res.status(400).json({ success: false, message: 'Missing tenant identity.' });
    }

    const { members } = req.body;
    const db = require('../db/db');

    if (Array.isArray(members) && members.length > 0) {
      for (const m of members) {
        if (!m.id) continue;
        const exists = db.get("SELECT id FROM members WHERE id = ? AND center_id = ?", [m.id, tenantId]);
        if (exists) {
          db.run(
            "UPDATE members SET full_name = ?, mobile = ?, village = ?, current_balance = ?, shift = ?, show_in_home = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND center_id = ?",
            [m.full_name || '', m.mobile || '', m.village || '', parseFloat(m.balance || 0), m.shift || '', (m.show_in_home !== false ? 1 : 0), m.id, tenantId]
          );
        }
      }
    }

    res.json({
      success: true,
      businessId: String(tenantId),
      message: 'Account data synchronized successfully',
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Platform-level Activation Codes & Admin Users (Restricted to super_admin and veronic_admin)
router.get('/admin/codes', authorize('super_admin', 'veronic_admin'), AuthController.listCodes);
router.get('/admin/all-users', authorize('super_admin', 'veronic_admin'), AuthController.listAdminUsers);
router.post('/admin/codes', authorize('super_admin', 'veronic_admin'), AuthController.generateCode);
router.delete('/admin/codes/:id', authorize('super_admin', 'veronic_admin'), AuthController.deleteCode);

// Auth & User Profile
router.get('/auth/me', AuthController.me);
router.post('/auth/change-password', AuthController.changePassword);

// Dashboard
router.get('/dashboard/stats', DashboardController.getStats);

// Members
router.get('/members', MemberController.list);
router.get('/members/:id', MemberController.getById);
router.post('/members', authorize('admin', 'operator', 'super_admin', 'veronic_admin'), MemberController.create);
router.put('/members/:id', authorize('admin', 'operator', 'super_admin', 'veronic_admin'), MemberController.update);
router.delete('/members/:id', authorize('admin', 'super_admin', 'veronic_admin'), MemberController.delete);

// Milk Collection
router.get('/collections', CollectionController.list);
router.post('/collections', authorize('admin', 'operator', 'super_admin', 'veronic_admin'), CollectionController.create);
router.post('/collections/calculate-rate', CollectionController.calculateLiveRate);
router.put('/collections/:id', authorize('admin', 'operator', 'super_admin', 'veronic_admin'), CollectionController.update);
router.delete('/collections/:id', authorize('admin', 'operator', 'super_admin', 'veronic_admin'), CollectionController.delete);
router.get('/collections/:id/receipt.pdf', CollectionController.getReceiptPdf);

// Offline Sync
router.post('/sync/batch', authorize('admin', 'operator', 'super_admin', 'veronic_admin'), SyncController.batchSync);

// Rates Management
router.get('/rates', RateController.list);
router.get('/rates/active', RateController.getActive);
router.post('/rates', authorize('admin', 'super_admin', 'veronic_admin'), RateController.create);
router.put('/rates/:id', authorize('admin', 'super_admin', 'veronic_admin'), RateController.update);

// Payments & Dues
router.get('/payments', PaymentController.list);
router.post('/payments', authorize('admin', 'operator', 'super_admin', 'veronic_admin'), PaymentController.create);
router.delete('/payments/:id', authorize('admin', 'super_admin', 'veronic_admin'), PaymentController.delete);

// Settlements & Statements
router.get('/settlements/preview', authorize('admin', 'operator', 'super_admin', 'veronic_admin'), SettlementController.preview);
router.post('/settlements/finalize', authorize('admin', 'super_admin', 'veronic_admin'), SettlementController.finalize);
router.get('/settlements/member/:member_id/statement.pdf', SettlementController.getStatementPdf);

// Reports
router.get('/reports', ReportController.getReport);
router.get('/reports/daily.pdf', ReportController.getDailyPdf);

// Settings
router.get('/settings', SettingController.getSettings);
router.put('/settings', authorize('admin', 'super_admin', 'veronic_admin'), SettingController.updateSettings);

// Audit Trail
router.get('/audit-logs', authorize('admin', 'super_admin', 'veronic_admin'), AuditController.list);

// Backup & Restore
router.get('/backups', authorize('admin', 'super_admin', 'veronic_admin'), BackupController.list);
router.post('/backups', authorize('admin', 'super_admin', 'veronic_admin'), BackupController.createBackup);
router.get('/backups/:id/download', authorize('admin', 'super_admin', 'veronic_admin'), BackupController.downloadBackup);

// User Management
router.get('/users', authorize('admin', 'super_admin', 'veronic_admin'), UserController.list);
router.post('/users', authorize('admin', 'super_admin', 'veronic_admin'), UserController.create);
router.put('/users/:id', authorize('admin', 'super_admin', 'veronic_admin'), UserController.update);

// Notifications
router.get('/notifications', NotificationController.list);
router.put('/notifications/:id/read', NotificationController.markRead);

module.exports = router;
