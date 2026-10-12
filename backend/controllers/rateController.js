const db = require('../db/db');
const { logAudit } = require('../middleware/audit');

class RateController {
  static async list(req, res) {
    try {
      const centerId = req.centerId;
      const rates = db.query(`
        SELECT * FROM milk_rates 
        WHERE center_id = ? 
        ORDER BY is_active DESC, effective_from DESC, id DESC
      `, [centerId]);

      const parsed = rates.map(r => ({
        ...r,
        slabs: r.slabs_json ? JSON.parse(r.slabs_json) : []
      }));

      res.json({ success: true, count: parsed.length, rates: parsed });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async getActive(req, res) {
    try {
      const centerId = req.centerId;
      const { date = new Date().toISOString().split('T')[0] } = req.query;

      const types = ['cow', 'buffalo', 'mixed', 'other'];
      const activeCharts = {};

      for (const t of types) {
        const chart = db.get(`
          SELECT * FROM milk_rates 
          WHERE center_id = ? AND milk_type = ? AND is_active = 1 AND effective_from <= ?
            AND (effective_to IS NULL OR effective_to >= ?)
          ORDER BY effective_from DESC, id DESC LIMIT 1
        `, [centerId, t, date, date]);

        if (chart) {
          activeCharts[t] = {
            ...chart,
            slabs: chart.slabs_json ? JSON.parse(chart.slabs_json) : []
          };
        }
      }

      res.json({ success: true, activeCharts });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async create(req, res) {
    try {
      const centerId = req.centerId;
      const {
        rate_chart_name,
        milk_type = 'cow',
        rate_type = 'slab',
        base_rate = 40.0,
        base_fat = 4.0,
        base_snf = 8.5,
        fat_rate_factor = 6.0,
        snf_rate_factor = 3.0,
        min_fat = 2.0,
        max_fat = 12.0,
        min_snf = 5.0,
        max_snf = 11.0,
        effective_from = new Date().toISOString().split('T')[0],
        effective_to = null,
        is_active = 1,
        slabs = [],
        notes = null
      } = req.body;

      if (!rate_chart_name || !milk_type) {
        return res.status(400).json({ success: false, message: 'Rate Chart Name and Milk Type are required.' });
      }

      // If active, deactivate other charts of same milk_type overlapping
      if (is_active) {
        db.run('UPDATE milk_rates SET is_active = 0 WHERE center_id = ? AND milk_type = ?', [centerId, milk_type]);
      }

      const result = db.run(`
        INSERT INTO milk_rates (
          center_id, rate_chart_name, milk_type, rate_type, base_rate, base_fat, base_snf,
          fat_rate_factor, snf_rate_factor, min_fat, max_fat, min_snf, max_snf,
          effective_from, effective_to, is_active, slabs_json, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        centerId, rate_chart_name, milk_type, rate_type, base_rate, base_fat, base_snf,
        fat_rate_factor, snf_rate_factor, min_fat, max_fat, min_snf, max_snf,
        effective_from, effective_to, is_active ? 1 : 0, JSON.stringify(slabs || []), notes
      ]);

      const newRate = db.get('SELECT * FROM milk_rates WHERE id = ?', [result.lastInsertRowid]);
      logAudit(centerId, req.user.id, req.user.full_name, 'CREATE', 'rates', newRate.id, null, newRate, 'Created rate chart', req);

      res.status(201).json({ success: true, message: 'Rate chart created successfully', rate: newRate });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async update(req, res) {
    try {
      const { id } = req.params;
      const centerId = req.centerId;
      const oldRate = db.get('SELECT * FROM milk_rates WHERE id = ? AND center_id = ?', [id, centerId]);

      if (!oldRate) {
        return res.status(404).json({ success: false, message: 'Rate chart not found.' });
      }

      const {
        rate_chart_name, rate_type, base_rate, base_fat, base_snf,
        fat_rate_factor, snf_rate_factor, min_fat, max_fat, min_snf, max_snf,
        effective_from, effective_to, is_active, slabs, notes
      } = req.body;

      db.run(`
        UPDATE milk_rates SET
          rate_chart_name = COALESCE(?, rate_chart_name),
          rate_type = COALESCE(?, rate_type),
          base_rate = COALESCE(?, base_rate),
          base_fat = COALESCE(?, base_fat),
          base_snf = COALESCE(?, base_snf),
          fat_rate_factor = COALESCE(?, fat_rate_factor),
          snf_rate_factor = COALESCE(?, snf_rate_factor),
          min_fat = COALESCE(?, min_fat),
          max_fat = COALESCE(?, max_fat),
          min_snf = COALESCE(?, min_snf),
          max_snf = COALESCE(?, max_snf),
          effective_from = COALESCE(?, effective_from),
          effective_to = COALESCE(?, effective_to),
          is_active = COALESCE(?, is_active),
          slabs_json = COALESCE(?, slabs_json),
          notes = COALESCE(?, notes),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ? AND center_id = ?
      `, [
        rate_chart_name, rate_type, base_rate, base_fat, base_snf,
        fat_rate_factor, snf_rate_factor, min_fat, max_fat, min_snf, max_snf,
        effective_from, effective_to, is_active !== undefined ? (is_active ? 1 : 0) : null,
        slabs ? JSON.stringify(slabs) : null, notes, id, centerId
      ]);

      const updated = db.get('SELECT * FROM milk_rates WHERE id = ?', [id]);
      logAudit(centerId, req.user.id, req.user.full_name, 'UPDATE', 'rates', id, oldRate, updated, 'Updated rate chart', req);

      res.json({ success: true, message: 'Rate chart updated successfully', rate: updated });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = RateController;
