const db = require('../db/db');
const RateEngine = require('../services/rateEngine');
const { logAudit } = require('../middleware/audit');

class SyncController {
  /**
   * Batch Offline Sync Endpoint
   * Receives an array of locally queued collection records and processes them with conflict/duplicate prevention
   */
  static async batchSync(req, res) {
    try {
      const centerId = req.centerId;
      const { items } = req.body;

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ success: false, message: 'Array of collection items required for sync.' });
      }

      const results = [];
      let successCount = 0;
      let duplicateCount = 0;
      let errorCount = 0;

      for (const item of items) {
        try {
          // Check if offline_id or exact record already exists to prevent duplicate insertion
          let existing = null;
          if (item.offline_id) {
            existing = db.get('SELECT id FROM milk_collections WHERE center_id = ? AND offline_id = ? AND is_deleted = 0', [centerId, item.offline_id]);
          }

          if (existing) {
            results.push({
              offline_id: item.offline_id,
              status: 'duplicate',
              server_id: existing.id,
              message: 'Record already synced previously'
            });
            duplicateCount++;
            continue;
          }

          // Validate member
          const member = db.get('SELECT * FROM members WHERE (id = ? OR member_code = ?) AND center_id = ? AND is_deleted = 0', [item.member_id, item.member_code, centerId]);
          if (!member) {
            results.push({
              offline_id: item.offline_id,
              status: 'failed',
              message: `Member ${item.member_code || item.member_id} not found`
            });
            errorCount++;
            continue;
          }

          const fat = parseFloat(item.fat) || 4.0;
          const snf = item.snf ? parseFloat(item.snf) : (item.clr ? RateEngine.calculateSnfFromClr(fat, item.clr) : 8.5);
          const qty = parseFloat(item.quantity) || 0;
          const milkType = item.milk_type || 'cow';
          const collectionDate = item.collection_date || new Date().toISOString().split('T')[0];

          let rate = item.rate;
          if (!rate) {
            const chart = RateEngine.getActiveRateChart(centerId, milkType, collectionDate);
            rate = RateEngine.calculateRate(chart, fat, snf);
          }
          const amount = item.amount || RateEngine.calculateAmount(qty, rate);

          const insertRes = db.run(`
            INSERT INTO milk_collections (
              center_id, member_id, member_code, collection_date, collection_time,
              session, milk_type, quantity, fat, snf, clr, rate, amount,
              operator_id, operator_name, sync_status, offline_id, notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced', ?, ?)
          `, [
            centerId, member.id, member.member_code, collectionDate,
            item.collection_time || '07:00', item.session || 'morning',
            milkType, qty, fat, snf, item.clr || 0, rate, amount,
            req.user ? req.user.id : null, req.user ? req.user.full_name : 'Operator',
            item.offline_id || `OFF-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            item.notes || null
          ]);

          results.push({
            offline_id: item.offline_id,
            status: 'synced',
            server_id: insertRes.lastInsertRowid,
            amount,
            rate
          });
          successCount++;
        } catch (itemErr) {
          results.push({
            offline_id: item.offline_id,
            status: 'failed',
            message: itemErr.message
          });
          errorCount++;
        }
      }

      logAudit(centerId, req.user.id, req.user.full_name, 'CREATE', 'sync', null, null, { successCount, duplicateCount, errorCount }, `Processed offline batch sync of ${items.length} items`, req);

      res.json({
        success: true,
        summary: { total: items.length, synced: successCount, duplicates: duplicateCount, failed: errorCount },
        results
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = SyncController;
