const db = require('../db/db');

class AuditController {
  static async list(req, res) {
    try {
      const centerId = req.centerId;
      const { module, action, limit = 100, offset = 0 } = req.query;

      let sql = 'SELECT * FROM audit_logs WHERE (center_id = ? OR center_id IS NULL)';
      const params = [centerId];

      if (module && module !== 'all') {
        sql += ' AND module = ?';
        params.push(module);
      }
      if (action && action !== 'all') {
        sql += ' AND action = ?';
        params.push(action);
      }

      sql += ' ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?';
      params.push(parseInt(limit), parseInt(offset));

      const logs = db.query(sql, params);
      const totalCount = db.get('SELECT COUNT(*) as count FROM audit_logs WHERE center_id = ? OR center_id IS NULL', [centerId]).count;

      const parsed = logs.map(l => ({
        ...l,
        old_values: l.old_values_json ? JSON.parse(l.old_values_json) : null,
        new_values: l.new_values_json ? JSON.parse(l.new_values_json) : null
      }));

      res.json({ success: true, count: parsed.length, total: totalCount, logs: parsed });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = AuditController;
