const db = require('../db/db');
const { logAudit } = require('../middleware/audit');

class PaymentController {
  static async list(req, res) {
    try {
      const centerId = req.centerId;
      const { member_id, start_date, end_date, payment_mode, limit = 100, offset = 0 } = req.query;

      let sql = `
        SELECT p.*, m.full_name as member_name, m.member_code, m.mobile as member_mobile,
               u.full_name as created_by_name
        FROM payments p
        JOIN members m ON p.member_id = m.id
        LEFT JOIN users u ON p.created_by = u.id
        WHERE p.center_id = ? AND p.is_deleted = 0
      `;
      const params = [centerId];

      if (member_id) {
        sql += ' AND p.member_id = ?';
        params.push(member_id);
      }
      if (start_date) {
        sql += ' AND p.payment_date >= ?';
        params.push(start_date);
      }
      if (end_date) {
        sql += ' AND p.payment_date <= ?';
        params.push(end_date);
      }
      if (payment_mode && payment_mode !== 'all') {
        sql += ' AND p.payment_mode = ?';
        params.push(payment_mode);
      }

      sql += ' ORDER BY p.payment_date DESC, p.id DESC LIMIT ? OFFSET ?';
      params.push(parseInt(limit), parseInt(offset));

      const payments = db.query(sql, params);

      const totalPaid = db.get(`
        SELECT COALESCE(SUM(amount), 0) as total 
        FROM payments 
        WHERE center_id = ? AND status = 'completed' AND is_deleted = 0
      `, [centerId]).total;

      res.json({ success: true, totalPaid, count: payments.length, payments });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async create(req, res) {
    try {
      const centerId = req.centerId;
      const {
        member_id,
        member_code,
        payment_date = new Date().toISOString().split('T')[0],
        amount,
        payment_mode = 'cash',
        reference_no = null,
        settlement_id = null,
        notes = null
      } = req.body;

      if (!amount || parseFloat(amount) <= 0) {
        return res.status(400).json({ success: false, message: 'Valid payment amount is required.' });
      }

      let member;
      if (member_id) {
        member = db.get('SELECT * FROM members WHERE id = ? AND center_id = ? AND is_deleted = 0', [member_id, centerId]);
      } else if (member_code) {
        member = db.get('SELECT * FROM members WHERE member_code = ? AND center_id = ? AND is_deleted = 0', [member_code, centerId]);
      }

      if (!member) {
        return res.status(404).json({ success: false, message: 'Member not found.' });
      }

      const result = db.run(`
        INSERT INTO payments (
          center_id, member_id, payment_date, amount, payment_mode, reference_no,
          settlement_id, notes, status, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'completed', ?)
      `, [
        centerId, member.id, payment_date, parseFloat(amount), payment_mode,
        reference_no, settlement_id, notes, req.user ? req.user.id : null
      ]);

      const newPayment = db.get('SELECT * FROM payments WHERE id = ?', [result.lastInsertRowid]);

      // Notification
      db.run(`
        INSERT INTO notifications (center_id, user_id, title, message, type, metadata_json)
        VALUES (?, (SELECT id FROM users WHERE member_id = ? LIMIT 1), ?, ?, 'payment', ?)
      `, [
        centerId,
        member.id,
        'Payment Disbursed',
        `Payment of Rs. ${parseFloat(amount).toFixed(2)} recorded via ${payment_mode.toUpperCase()}. Ref: ${reference_no || 'N/A'}`,
        JSON.stringify({ payment_id: newPayment.id, amount })
      ]);

      logAudit(centerId, req.user.id, req.user.full_name, 'CREATE', 'payments', newPayment.id, null, newPayment, `Recorded payment of Rs. ${amount}`, req);

      res.status(201).json({
        success: true,
        message: 'Payment recorded successfully',
        payment: {
          ...newPayment,
          member_name: member.full_name,
          member_code: member.member_code
        }
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async delete(req, res) {
    try {
      const { id } = req.params;
      const centerId = req.centerId;
      const { reason } = req.body;

      if (!reason) {
        return res.status(400).json({ success: false, message: 'Reason for payment cancellation is required for audit trail.' });
      }

      const oldPayment = db.get('SELECT * FROM payments WHERE id = ? AND center_id = ? AND is_deleted = 0', [id, centerId]);
      if (!oldPayment) {
        return res.status(404).json({ success: false, message: 'Payment record not found.' });
      }

      db.run('UPDATE payments SET is_deleted = 1, status = \'cancelled\', updated_at = CURRENT_TIMESTAMP WHERE id = ?', [id]);
      logAudit(centerId, req.user.id, req.user.full_name, 'DELETE', 'payments', id, oldPayment, null, reason, req);

      res.json({ success: true, message: 'Payment cancelled successfully.' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = PaymentController;
