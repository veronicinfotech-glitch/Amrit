const db = require('../db/db');

class CenterController {
  static async list(req, res) {
    try {
      const centers = db.query('SELECT * FROM milk_centers WHERE active_status = \'active\' ORDER BY id ASC');
      res.json({ success: true, count: centers.length, centers });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async getById(req, res) {
    try {
      const { id } = req.params;
      const center = db.get('SELECT * FROM milk_centers WHERE id = ?', [id]);
      if (!center) {
        return res.status(404).json({ success: false, message: 'Center not found.' });
      }
      res.json({ success: true, center });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = CenterController;
