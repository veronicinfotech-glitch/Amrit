const db = require('../db/db');
const RateEngine = require('../services/rateEngine');
const PdfService = require('../services/pdfService');
const { logAudit } = require('../middleware/audit');

class CollectionController {
  /**
   * Rapid Milk Collection Entry
   */
  static async create(req, res) {
    try {
      const centerId = req.centerId;
      const {
        member_id,
        member_code,
        collection_date = new Date().toISOString().split('T')[0],
        collection_time = new Date().toTimeString().split(' ')[0].substring(0, 5),
        session = (new Date().getHours() < 14 ? 'morning' : 'evening'),
        milk_type = 'cow',
        quantity,
        fat,
        snf,
        clr = 0,
        manual_rate = null,
        notes = null,
        offline_id = null
      } = req.body;

      if (!quantity || parseFloat(quantity) <= 0) {
        return res.status(400).json({ success: false, message: 'Valid milk quantity is required.' });
      }

      // Find member
      let member;
      if (member_id) {
        member = db.get('SELECT * FROM members WHERE id = ? AND center_id = ? AND is_deleted = 0', [member_id, centerId]);
      } else if (member_code) {
        member = db.get('SELECT * FROM members WHERE member_code = ? AND center_id = ? AND is_deleted = 0', [member_code, centerId]);
      }

      if (!member) {
        return res.status(404).json({ success: false, message: 'Member not found or inactive.' });
      }

      // Calculate SNF if CLR is provided and SNF not explicitly set
      let finalSnf = snf ? parseFloat(snf) : (clr ? RateEngine.calculateSnfFromClr(fat, clr) : 8.5);
      const finalFat = parseFloat(fat) || 4.0;
      const finalQty = parseFloat(quantity);

      // Determine Rate from active chart or manual rate
      let rate;
      if (manual_rate !== null && manual_rate !== undefined && req.user.role === 'admin') {
        rate = parseFloat(manual_rate);
      } else {
        const rateChart = RateEngine.getActiveRateChart(centerId, milk_type, collection_date);
        rate = RateEngine.calculateRate(rateChart, finalFat, finalSnf);
      }

      const amount = RateEngine.calculateAmount(finalQty, rate);

      const result = db.run(`
        INSERT INTO milk_collections (
          center_id, member_id, member_code, collection_date, collection_time,
          session, milk_type, quantity, fat, snf, clr, rate, amount,
          operator_id, operator_name, sync_status, offline_id, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced', ?, ?)
      `, [
        centerId, member.id, member.member_code, collection_date, collection_time,
        session, milk_type, finalQty, finalFat, finalSnf, clr || 0, rate, amount,
        req.user ? req.user.id : null, req.user ? req.user.full_name : 'Operator',
        offline_id, notes
      ]);

      const inserted = db.get('SELECT * FROM milk_collections WHERE id = ?', [result.lastInsertRowid]);

      // Create notification for member
      if (member.id) {
        db.run(`
          INSERT INTO notifications (center_id, user_id, title, message, type, metadata_json)
          VALUES (?, (SELECT id FROM users WHERE member_id = ? LIMIT 1), ?, ?, 'collection', ?)
        `, [
          centerId,
          member.id,
          'Milk Collection Recorded',
          `${finalQty}L of ${milk_type.toUpperCase()} milk received. Amount: Rs. ${amount.toFixed(2)}`,
          JSON.stringify({ collection_id: inserted.id, date: collection_date, amount })
        ]);
      }

      res.status(201).json({
        success: true,
        message: 'Milk collection entry recorded successfully',
        collection: {
          ...inserted,
          member_name: member.full_name,
          mobile: member.mobile
        }
      });
    } catch (err) {
      console.error('Collection create error:', err);
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * List collections with rich filtering
   */
  static async list(req, res) {
    try {
      const centerId = req.centerId;
      const {
        start_date,
        end_date,
        date,
        session,
        milk_type,
        member_id,
        search,
        limit = 100,
        offset = 0
      } = req.query;

      let sql = `
        SELECT c.*, m.full_name as member_name, m.mobile as member_mobile, m.village
        FROM milk_collections c
        JOIN members m ON c.member_id = m.id
        WHERE c.center_id = ? AND c.is_deleted = 0
      `;
      const params = [centerId];

      if (date) {
        sql += ' AND c.collection_date = ?';
        params.push(date);
      } else {
        if (start_date) {
          sql += ' AND c.collection_date >= ?';
          params.push(start_date);
        }
        if (end_date) {
          sql += ' AND c.collection_date <= ?';
          params.push(end_date);
        }
      }

      if (session && session !== 'all') {
        sql += ' AND c.session = ?';
        params.push(session);
      }

      if (milk_type && milk_type !== 'all') {
        sql += ' AND c.milk_type = ?';
        params.push(milk_type);
      }

      if (member_id) {
        sql += ' AND c.member_id = ?';
        params.push(member_id);
      }

      if (search) {
        sql += ' AND (m.full_name LIKE ? OR c.member_code LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
      }

      sql += ' ORDER BY c.collection_date DESC, c.id DESC LIMIT ? OFFSET ?';
      params.push(parseInt(limit), parseInt(offset));

      const collections = db.query(sql, params);

      // Aggregate stats for filtered result
      let aggSql = `
        SELECT 
          COUNT(c.id) as count,
          COALESCE(SUM(c.quantity), 0) as total_qty,
          COALESCE(SUM(c.amount), 0) as total_amount,
          COALESCE(AVG(c.fat), 0) as avg_fat,
          COALESCE(AVG(c.snf), 0) as avg_snf,
          COALESCE(AVG(c.rate), 0) as avg_rate
        FROM milk_collections c
        JOIN members m ON c.member_id = m.id
        WHERE c.center_id = ? AND c.is_deleted = 0
      `;
      const aggParams = [centerId];
      if (date) { aggSql += ' AND c.collection_date = ?'; aggParams.push(date); }
      if (start_date && !date) { aggSql += ' AND c.collection_date >= ?'; aggParams.push(start_date); }
      if (end_date && !date) { aggSql += ' AND c.collection_date <= ?'; aggParams.push(end_date); }
      if (session && session !== 'all') { aggSql += ' AND c.session = ?'; aggParams.push(session); }
      if (milk_type && milk_type !== 'all') { aggSql += ' AND c.milk_type = ?'; aggParams.push(milk_type); }
      if (member_id) { aggSql += ' AND c.member_id = ?'; aggParams.push(member_id); }

      const summary = db.get(aggSql, aggParams);

      res.json({
        success: true,
        count: collections.length,
        summary,
        collections
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Calculate simulated live rate
   */
  static async calculateLiveRate(req, res) {
    try {
      const centerId = req.centerId;
      const { milk_type = 'cow', fat = 4.0, snf = 8.5, clr = 0, quantity = 1, date } = req.body;
      
      const finalSnf = snf ? parseFloat(snf) : (clr ? RateEngine.calculateSnfFromClr(fat, clr) : 8.5);
      const rateChart = RateEngine.getActiveRateChart(centerId, milk_type, date);
      const rate = RateEngine.calculateRate(rateChart, parseFloat(fat), finalSnf);
      const amount = RateEngine.calculateAmount(parseFloat(quantity || 1), rate);

      res.json({
        success: true,
        fat: parseFloat(fat),
        snf: finalSnf,
        rate,
        quantity: parseFloat(quantity),
        amount,
        rate_chart_name: rateChart ? rateChart.rate_chart_name : 'Default Standard'
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Edit collection with required audit reason
   */
  static async update(req, res) {
    try {
      const { id } = req.params;
      const centerId = req.centerId;
      const { quantity, fat, snf, clr, rate: customRate, reason, session, milk_type } = req.body;

      const auditReason = (reason && reason.trim().length >= 3) ? reason.trim() : 'Updated by user';

      const oldCollection = db.get('SELECT * FROM milk_collections WHERE id = ? AND center_id = ? AND is_deleted = 0', [id, centerId]);
      if (!oldCollection) {
        return res.status(404).json({ success: false, message: 'Collection record not found.' });
      }

      const finalQty = quantity !== undefined ? parseFloat(quantity) : oldCollection.quantity;
      const finalFat = fat !== undefined ? parseFloat(fat) : oldCollection.fat;
      const finalSnf = snf !== undefined ? parseFloat(snf) : oldCollection.snf;
      const finalType = milk_type || oldCollection.milk_type;
      const finalSession = session || oldCollection.session;

      let newRate = customRate !== undefined ? parseFloat(customRate) : oldCollection.rate;
      if (customRate === undefined && (fat !== undefined || snf !== undefined || milk_type !== undefined)) {
        const rateChart = RateEngine.getActiveRateChart(centerId, finalType, oldCollection.collection_date);
        newRate = RateEngine.calculateRate(rateChart, finalFat, finalSnf);
      }

      const newAmount = RateEngine.calculateAmount(finalQty, newRate);

      db.run(`
        UPDATE milk_collections SET
          quantity = ?,
          fat = ?,
          snf = ?,
          clr = COALESCE(?, clr),
          rate = ?,
          amount = ?,
          session = ?,
          milk_type = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ? AND center_id = ?
      `, [
        finalQty, finalFat, finalSnf, clr !== undefined ? clr : null,
        newRate, newAmount, finalSession, finalType, id, centerId
      ]);

      const updated = db.get('SELECT * FROM milk_collections WHERE id = ?', [id]);

      logAudit(centerId, req.user ? req.user.id : null, req.user ? req.user.full_name : 'Operator', 'UPDATE', 'collections', id, oldCollection, updated, auditReason, req);

      res.json({
        success: true,
        message: 'Collection record corrected successfully',
        collection: updated
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Delete collection (soft delete with audit reason)
   */
  static async delete(req, res) {
    try {
      const { id } = req.params;
      const centerId = req.centerId;
      const reason = (req.body && req.body.reason) ? req.body.reason : 'Deleted by user';

      const oldCollection = db.get('SELECT * FROM milk_collections WHERE id = ? AND center_id = ? AND is_deleted = 0', [id, centerId]);
      if (!oldCollection) {
        return res.status(404).json({ success: false, message: 'Collection record not found.' });
      }

      db.run('UPDATE milk_collections SET is_deleted = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [id]);

      logAudit(centerId, req.user ? req.user.id : null, req.user ? req.user.full_name : 'Operator', 'DELETE', 'collections', id, oldCollection, null, reason, req);

      res.json({ success: true, message: 'Collection record deleted successfully.' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Download / View PDF Receipt
   */
  static async getReceiptPdf(req, res) {
    try {
      const { id } = req.params;
      const centerId = req.centerId;

      const collection = db.get('SELECT * FROM milk_collections WHERE id = ? AND center_id = ? AND is_deleted = 0', [id, centerId]);
      if (!collection) {
        return res.status(404).json({ success: false, message: 'Collection not found.' });
      }

      const center = db.get('SELECT * FROM milk_centers WHERE id = ?', [centerId]);
      const member = db.get('SELECT * FROM members WHERE id = ?', [collection.member_id]);

      const pdfBuffer = await PdfService.generateCollectionReceipt(collection, center, member);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="receipt_${collection.id}.pdf"`);
      res.send(pdfBuffer);
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = CollectionController;
