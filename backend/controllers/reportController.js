const db = require('../db/db');
const PdfService = require('../services/pdfService');

class ReportController {
  /**
   * Comprehensive Reports API (Daily, Monthly, Member-wise, Milk-type-wise)
   */
  static async getReport(req, res) {
    try {
      const centerId = req.centerId;
      const {
        type = 'daily',
        start_date = new Date().toISOString().split('T')[0],
        end_date = new Date().toISOString().split('T')[0],
        session = 'all',
        milk_type = 'all'
      } = req.query;

      let sql = `
        SELECT c.*, m.full_name as member_name, m.member_code, m.mobile, m.village
        FROM milk_collections c
        JOIN members m ON c.member_id = m.id
        WHERE c.center_id = ? AND c.is_deleted = 0
          AND c.collection_date >= ? AND c.collection_date <= ?
      `;
      const params = [centerId, start_date, end_date];

      if (session !== 'all') {
        sql += ' AND c.session = ?';
        params.push(session);
      }
      if (milk_type !== 'all') {
        sql += ' AND c.milk_type = ?';
        params.push(milk_type);
      }

      sql += ' ORDER BY c.collection_date DESC, c.session ASC, c.member_code ASC';

      const rows = db.query(sql, params);

      // Aggregates
      const totalQty = rows.reduce((acc, r) => acc + parseFloat(r.quantity), 0);
      const totalAmount = rows.reduce((acc, r) => acc + parseFloat(r.amount), 0);
      const weightedFat = totalQty > 0 ? (rows.reduce((acc, r) => acc + (parseFloat(r.fat) * parseFloat(r.quantity)), 0) / totalQty) : 0;
      const weightedSnf = totalQty > 0 ? (rows.reduce((acc, r) => acc + (parseFloat(r.snf) * parseFloat(r.quantity)), 0) / totalQty) : 0;
      const avgRate = totalQty > 0 ? (totalAmount / totalQty) : 0;

      // Groupings
      const bySession = {
        morning: { qty: 0, amount: 0, count: 0 },
        evening: { qty: 0, amount: 0, count: 0 }
      };

      const byMilkType = {
        cow: { qty: 0, amount: 0, count: 0 },
        buffalo: { qty: 0, amount: 0, count: 0 },
        mixed: { qty: 0, amount: 0, count: 0 },
        other: { qty: 0, amount: 0, count: 0 }
      };

      rows.forEach(r => {
        if (bySession[r.session]) {
          bySession[r.session].qty += parseFloat(r.quantity);
          bySession[r.session].amount += parseFloat(r.amount);
          bySession[r.session].count += 1;
        }
        if (byMilkType[r.milk_type]) {
          byMilkType[r.milk_type].qty += parseFloat(r.quantity);
          byMilkType[r.milk_type].amount += parseFloat(r.amount);
          byMilkType[r.milk_type].count += 1;
        }
      });

      res.json({
        success: true,
        filter: { type, start_date, end_date, session, milk_type },
        summary: {
          totalCount: rows.length,
          totalQuantity: Math.round(totalQty * 100) / 100,
          totalAmount: Math.round(totalAmount * 100) / 100,
          avgFat: Math.round(weightedFat * 100) / 100,
          avgSnf: Math.round(weightedSnf * 100) / 100,
          avgRate: Math.round(avgRate * 100) / 100
        },
        bySession,
        byMilkType,
        rows
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Export Daily Report PDF
   */
  static async getDailyPdf(req, res) {
    try {
      const centerId = req.centerId;
      const { date = new Date().toISOString().split('T')[0], session = 'all' } = req.query;

      const center = db.get('SELECT * FROM milk_centers WHERE id = ?', [centerId]);

      let sql = `
        SELECT c.*, m.full_name, m.member_code
        FROM milk_collections c
        JOIN members m ON c.member_id = m.id
        WHERE c.center_id = ? AND c.collection_date = ? AND c.is_deleted = 0
      `;
      const params = [centerId, date];
      if (session !== 'all') {
        sql += ' AND c.session = ?';
        params.push(session);
      }
      sql += ' ORDER BY c.session ASC, c.member_code ASC';

      const collections = db.query(sql, params);

      const totalQty = collections.reduce((acc, r) => acc + parseFloat(r.quantity), 0);
      const totalAmt = collections.reduce((acc, r) => acc + parseFloat(r.amount), 0);
      const avgFat = totalQty > 0 ? (collections.reduce((acc, r) => acc + (parseFloat(r.fat) * parseFloat(r.quantity)), 0) / totalQty) : 0;
      const avgSnf = totalQty > 0 ? (collections.reduce((acc, r) => acc + (parseFloat(r.snf) * parseFloat(r.quantity)), 0) / totalQty) : 0;

      const summary = {
        totalQuantity: totalQty,
        totalAmount: totalAmt,
        totalCount: collections.length,
        avgFat,
        avgSnf,
        avgRate: totalQty > 0 ? totalAmt / totalQty : 0
      };

      const pdfBuffer = await PdfService.generateDailyCenterReport(center, date, session, collections, summary);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="daily_report_${date}_${session}.pdf"`);
      res.send(pdfBuffer);
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = ReportController;
