const db = require('../db/db');
const PdfService = require('../services/pdfService');
const { logAudit } = require('../middleware/audit');

class SettlementController {
  /**
   * Preview Settlement for a member or all members in date range
   */
  static async preview(req, res) {
    try {
      const centerId = req.centerId;
      const { start_date, end_date, member_id } = req.query;

      if (!start_date || !end_date) {
        return res.status(400).json({ success: false, message: 'Start date and End date are required.' });
      }

      let memberFilter = '';
      const params = [centerId, start_date, end_date];
      if (member_id) {
        memberFilter = ' AND m.id = ?';
        params.push(member_id);
      }

      const sql = `
        SELECT 
          m.id as member_id,
          m.member_code,
          m.full_name,
          m.mobile,
          m.village,
          m.bank_name,
          m.bank_account_no,
          m.ifsc_code,
          COALESCE(COUNT(c.id), 0) as collection_count,
          COALESCE(SUM(c.quantity), 0) as total_qty,
          COALESCE(SUM(CASE WHEN c.session = 'morning' THEN c.quantity ELSE 0 END), 0) as morning_qty,
          COALESCE(SUM(CASE WHEN c.session = 'evening' THEN c.quantity ELSE 0 END), 0) as evening_qty,
          COALESCE(AVG(c.fat), 0) as avg_fat,
          COALESCE(AVG(c.snf), 0) as avg_snf,
          COALESCE(SUM(c.amount), 0) as gross_amount,
          (
            SELECT COALESCE(SUM(p.amount), 0) 
            FROM payments p 
            WHERE p.member_id = m.id 
              AND p.payment_date >= ? 
              AND p.payment_date <= ? 
              AND p.status = 'completed' 
              AND p.is_deleted = 0
          ) as total_paid
        FROM members m
        LEFT JOIN milk_collections c ON m.id = c.member_id 
          AND c.collection_date >= ? 
          AND c.collection_date <= ? 
          AND c.is_deleted = 0
        WHERE m.center_id = ? AND m.is_deleted = 0 ${memberFilter}
        GROUP BY m.id
        HAVING total_qty > 0
        ORDER BY m.member_code ASC
      `;

      // Parameters order: start_date, end_date (for payments), start_date, end_date (for collections), center_id, (member_id)
      const queryParams = [start_date, end_date, start_date, end_date, centerId];
      if (member_id) queryParams.push(member_id);

      const items = db.query(sql, queryParams);

      const processed = items.map(item => {
        const gross = Math.round(item.gross_amount * 100) / 100;
        const paid = Math.round(item.total_paid * 100) / 100;
        const pending = Math.round((gross - paid) * 100) / 100;
        return {
          ...item,
          gross_amount: gross,
          total_deductions: 0,
          total_bonuses: 0,
          net_payable: gross,
          total_paid: paid,
          pending_balance: pending
        };
      });

      res.json({
        success: true,
        period: { start_date, end_date },
        count: processed.length,
        settlements: processed
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Finalize settlement for a member
   */
  static async finalize(req, res) {
    try {
      const centerId = req.centerId;
      const {
        member_id,
        start_date,
        end_date,
        total_deductions = 0,
        total_bonuses = 0,
        notes = null
      } = req.body;

      if (!member_id || !start_date || !end_date) {
        return res.status(400).json({ success: false, message: 'Member ID, Start Date and End Date are required.' });
      }

      const member = db.get('SELECT * FROM members WHERE id = ? AND center_id = ?', [member_id, centerId]);
      if (!member) {
        return res.status(404).json({ success: false, message: 'Member not found.' });
      }

      // Aggregate collections in period
      const agg = db.get(`
        SELECT 
          COALESCE(SUM(quantity), 0) as total_qty,
          COALESCE(SUM(CASE WHEN session = 'morning' THEN quantity ELSE 0 END), 0) as morning_qty,
          COALESCE(SUM(CASE WHEN session = 'evening' THEN quantity ELSE 0 END), 0) as evening_qty,
          COALESCE(AVG(fat), 0) as avg_fat,
          COALESCE(AVG(snf), 0) as avg_snf,
          COALESCE(SUM(amount), 0) as gross_amount
        FROM milk_collections
        WHERE member_id = ? AND collection_date >= ? AND collection_date <= ? AND is_deleted = 0
      `, [member_id, start_date, end_date]);

      const paidAgg = db.get(`
        SELECT COALESCE(SUM(amount), 0) as total_paid
        FROM payments
        WHERE member_id = ? AND payment_date >= ? AND payment_date <= ? AND status = 'completed' AND is_deleted = 0
      `, [member_id, start_date, end_date]);

      const gross = Math.round(agg.gross_amount * 100) / 100;
      const deductions = parseFloat(total_deductions) || 0;
      const bonuses = parseFloat(total_bonuses) || 0;
      const netPayable = Math.round((gross - deductions + bonuses) * 100) / 100;
      const paid = Math.round(paidAgg.total_paid * 100) / 100;
      const pending = Math.round((netPayable - paid) * 100) / 100;

      const settlementNo = `SET-${member.member_code}-${start_date.replace(/-/g, '')}-${Date.now().toString().slice(-4)}`;

      const result = db.run(`
        INSERT INTO settlements (
          center_id, member_id, settlement_no, start_date, end_date,
          total_milk_qty, morning_qty, evening_qty, avg_fat, avg_snf,
          gross_amount, total_deductions, total_bonuses, net_payable,
          total_paid, pending_balance, settlement_status, finalized_at,
          finalized_by, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'finalized', CURRENT_TIMESTAMP, ?, ?)
      `, [
        centerId, member_id, settlementNo, start_date, end_date,
        agg.total_qty, agg.morning_qty, agg.evening_qty, agg.avg_fat, agg.avg_snf,
        gross, deductions, bonuses, netPayable, paid, pending,
        req.user ? req.user.id : null, notes
      ]);

      const settlement = db.get('SELECT * FROM settlements WHERE id = ?', [result.lastInsertRowid]);

      logAudit(centerId, req.user.id, req.user.full_name, 'SETTLEMENT', 'settlements', settlement.id, null, settlement, `Finalized settlement ${settlementNo}`, req);

      res.status(201).json({
        success: true,
        message: 'Settlement finalized successfully',
        settlement
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Member Statement PDF Generation
   */
  static async getStatementPdf(req, res) {
    try {
      const { member_id } = req.params;
      const centerId = req.centerId;
      const { start_date = '2026-01-01', end_date = '2026-12-31' } = req.query;

      const member = db.get('SELECT * FROM members WHERE id = ? AND center_id = ?', [member_id, centerId]);
      if (!member) {
        return res.status(404).json({ success: false, message: 'Member not found.' });
      }

      const center = db.get('SELECT * FROM milk_centers WHERE id = ?', [centerId]);

      const collections = db.query(`
        SELECT * FROM milk_collections
        WHERE member_id = ? AND collection_date >= ? AND collection_date <= ? AND is_deleted = 0
        ORDER BY collection_date ASC, session ASC
      `, [member_id, start_date, end_date]);

      const payments = db.query(`
        SELECT * FROM payments
        WHERE member_id = ? AND payment_date >= ? AND payment_date <= ? AND status = 'completed' AND is_deleted = 0
        ORDER BY payment_date ASC
      `, [member_id, start_date, end_date]);

      const pdfBuffer = await PdfService.generateMemberStatement(member, center, collections, payments, null, start_date, end_date);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="statement_${member.member_code}_${start_date}_${end_date}.pdf"`);
      res.send(pdfBuffer);
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = SettlementController;
