const db = require('../db/db');

class DashboardController {
  static async getStats(req, res) {
    try {
      const centerId = req.centerId;
      const today = new Date().toISOString().split('T')[0];
      const monthStart = `${today.substring(0, 7)}-01`;

      // 1. Members count
      const memberStats = db.get(`
        SELECT 
          COUNT(id) as total_members,
          SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_members
        FROM members
        WHERE center_id = ? AND is_deleted = 0
      `, [centerId]);

      // 2. Today's collections
      const todayStats = db.get(`
        SELECT 
          COALESCE(SUM(quantity), 0) as today_qty,
          COALESCE(SUM(amount), 0) as today_amount,
          COALESCE(AVG(fat), 0) as today_avg_fat,
          COALESCE(AVG(snf), 0) as today_avg_snf,
          COALESCE(SUM(CASE WHEN session = 'morning' THEN quantity ELSE 0 END), 0) as morning_qty,
          COALESCE(SUM(CASE WHEN session = 'evening' THEN quantity ELSE 0 END), 0) as evening_qty,
          COALESCE(SUM(CASE WHEN session = 'morning' THEN amount ELSE 0 END), 0) as morning_amount,
          COALESCE(SUM(CASE WHEN session = 'evening' THEN amount ELSE 0 END), 0) as evening_amount,
          COUNT(id) as today_entries
        FROM milk_collections
        WHERE center_id = ? AND collection_date = ? AND is_deleted = 0
      `, [centerId, today]);

      // 3. Month to date collections
      const monthStats = db.get(`
        SELECT 
          COALESCE(SUM(quantity), 0) as month_qty,
          COALESCE(SUM(amount), 0) as month_amount,
          COALESCE(AVG(fat), 0) as month_avg_fat,
          COALESCE(AVG(snf), 0) as month_avg_snf,
          COUNT(id) as month_entries
        FROM milk_collections
        WHERE center_id = ? AND collection_date >= ? AND is_deleted = 0
      `, [centerId, monthStart]);

      // 4. Pending payment balance
      const totalAllMilkAmount = db.get(`
        SELECT COALESCE(SUM(amount), 0) as total FROM milk_collections WHERE center_id = ? AND is_deleted = 0
      `, [centerId]).total;

      const totalAllPayments = db.get(`
        SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE center_id = ? AND status = 'completed' AND is_deleted = 0
      `, [centerId]).total;

      const totalPendingBalance = Math.round((totalAllMilkAmount - totalAllPayments) * 100) / 100;

      // 5. 7-Day Trend
      const sevenDaysAgo = new Date(Date.now() - 6 * 86400000).toISOString().split('T')[0];
      const trendRows = db.query(`
        SELECT 
          collection_date as date,
          SUM(quantity) as total_qty,
          SUM(amount) as total_amount,
          SUM(CASE WHEN session = 'morning' THEN quantity ELSE 0 END) as morning_qty,
          SUM(CASE WHEN session = 'evening' THEN quantity ELSE 0 END) as evening_qty
        FROM milk_collections
        WHERE center_id = ? AND collection_date >= ? AND is_deleted = 0
        GROUP BY collection_date
        ORDER BY collection_date ASC
      `, [centerId, sevenDaysAgo]);

      // 6. Milk type breakdown (Last 30 days)
      const typeBreakdown = db.query(`
        SELECT 
          milk_type,
          SUM(quantity) as total_qty,
          SUM(amount) as total_amount,
          COUNT(id) as count
        FROM milk_collections
        WHERE center_id = ? AND collection_date >= ? AND is_deleted = 0
        GROUP BY milk_type
      `, [centerId, monthStart]);

      // 7. Recent 5 Collections
      const recentCollections = db.query(`
        SELECT c.*, m.full_name as member_name
        FROM milk_collections c
        JOIN members m ON c.member_id = m.id
        WHERE c.center_id = ? AND c.is_deleted = 0
        ORDER BY c.collection_date DESC, c.id DESC
        LIMIT 6
      `, [centerId]);

      // 8. Recent 5 Payments
      const recentPayments = db.query(`
        SELECT p.*, m.full_name as member_name, m.member_code
        FROM payments p
        JOIN members m ON p.member_id = m.id
        WHERE p.center_id = ? AND p.is_deleted = 0
        ORDER BY p.payment_date DESC, p.id DESC
        LIMIT 6
      `, [centerId]);

      res.json({
        success: true,
        stats: {
          members: memberStats,
          today: todayStats,
          month: monthStats,
          pending_balance: totalPendingBalance,
          seven_day_trend: trendRows,
          milk_type_distribution: typeBreakdown,
          recent_collections: recentCollections,
          recent_payments: recentPayments
        }
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = DashboardController;
