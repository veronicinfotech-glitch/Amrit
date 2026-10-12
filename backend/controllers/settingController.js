const db = require('../db/db');
const { logAudit } = require('../middleware/audit');

class SettingController {
  static async getSettings(req, res) {
    try {
      const centerId = req.centerId;
      const rows = db.query('SELECT key, value, group_name FROM settings WHERE center_id = ?', [centerId]);
      
      const settingsMap = {};
      rows.forEach(r => {
        settingsMap[r.key] = r.value;
      });

      const center = db.get('SELECT * FROM milk_centers WHERE id = ?', [centerId]);

      res.json({
        success: true,
        center,
        settings: settingsMap
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async updateSettings(req, res) {
    try {
      const centerId = req.centerId;
      const { center, settings } = req.body;

      // Update Center details
      if (center) {
        db.run(`
          UPDATE milk_centers SET
            name = COALESCE(?, name),
            tagline = COALESCE(?, tagline),
            contact_number = COALESCE(?, contact_number),
            email = COALESCE(?, email),
            address = COALESCE(?, address),
            village = COALESCE(?, village),
            district = COALESCE(?, district),
            state = COALESCE(?, state),
            owner_name = COALESCE(?, owner_name),
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `, [
          center.name, center.tagline, center.contact_number, center.email,
          center.address, center.village, center.district, center.state,
          center.owner_name, centerId
        ]);
      }

      // Update Key-Value Settings
      if (settings && typeof settings === 'object') {
        for (const [key, value] of Object.entries(settings)) {
          db.run(`
            INSERT INTO settings (center_id, key, value, group_name)
            VALUES (?, ?, ?, 'general')
            ON CONFLICT(center_id, key) DO UPDATE SET
              value = excluded.value,
              updated_at = CURRENT_TIMESTAMP
          `, [centerId, key, String(value)]);
        }
      }

      logAudit(centerId, req.user.id, req.user.full_name, 'UPDATE', 'settings', centerId, null, { center, settings }, 'Updated dairy & system settings', req);

      res.json({ success: true, message: 'Settings updated successfully.' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = SettingController;
