const db = require('../db/db');

const logAudit = (centerId, userId, userName, action, module, recordId, oldValues, newValues, reason = null, req = null) => {
  try {
    const ip = req ? (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1') : '127.0.0.1';
    db.run(`
      INSERT INTO audit_logs (center_id, user_id, user_name, action, module, record_id, old_values_json, new_values_json, reason, ip_address)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      centerId,
      userId,
      userName || 'System',
      action,
      module,
      String(recordId || ''),
      oldValues ? JSON.stringify(oldValues) : null,
      newValues ? JSON.stringify(newValues) : null,
      reason,
      ip
    ]);
  } catch (err) {
    console.error('Failed to log audit event:', err.message);
  }
};

module.exports = { logAudit };
