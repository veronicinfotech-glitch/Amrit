const fs = require('fs');
const path = require('path');
const db = require('../db/db');
const { logAudit } = require('../middleware/audit');

class BackupController {
  static async list(req, res) {
    try {
      const centerId = req.centerId;
      const backups = db.query('SELECT * FROM backups WHERE center_id = ? ORDER BY created_at DESC', [centerId]);
      res.json({ success: true, backups });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async createBackup(req, res) {
    try {
      const centerId = req.centerId;
      const backupDir = path.join(__dirname, '../../backups');
      if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir, { recursive: true });
      }

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupFilename = `backup_swatmilk_center_${centerId}_${timestamp}.json`;
      const backupFilePath = path.join(backupDir, backupFilename);

      // Export all center data as structured JSON snapshot
      const exportData = {
        center: db.get('SELECT * FROM milk_centers WHERE id = ?', [centerId]),
        members: db.query('SELECT * FROM members WHERE center_id = ?', [centerId]),
        rates: db.query('SELECT * FROM milk_rates WHERE center_id = ?', [centerId]),
        collections: db.query('SELECT * FROM milk_collections WHERE center_id = ?', [centerId]),
        payments: db.query('SELECT * FROM payments WHERE center_id = ?', [centerId]),
        settlements: db.query('SELECT * FROM settlements WHERE center_id = ?', [centerId]),
        settings: db.query('SELECT * FROM settings WHERE center_id = ?', [centerId]),
        exported_at: new Date().toISOString()
      };

      const fileContent = JSON.stringify(exportData, null, 2);
      fs.writeFileSync(backupFilePath, fileContent, 'utf8');

      const stats = fs.statSync(backupFilePath);

      const result = db.run(`
        INSERT INTO backups (center_id, backup_name, file_path, file_size_bytes, backup_type, status, notes)
        VALUES (?, ?, ?, ?, 'manual', 'completed', 'Full JSON Database Snapshot')
      `, [centerId, backupFilename, backupFilePath, stats.size]);

      const backupEntry = db.get('SELECT * FROM backups WHERE id = ?', [result.lastInsertRowid]);

      logAudit(centerId, req.user.id, req.user.full_name, 'CREATE', 'backup', backupEntry.id, null, { backupFilename, size: stats.size }, 'Created database backup snapshot', req);

      res.status(201).json({
        success: true,
        message: 'Database backup created successfully',
        backup: backupEntry
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async downloadBackup(req, res) {
    try {
      const { id } = req.params;
      const centerId = req.centerId;
      const backup = db.get('SELECT * FROM backups WHERE id = ? AND center_id = ?', [id, centerId]);

      if (!backup || !fs.existsSync(backup.file_path)) {
        return res.status(404).json({ success: false, message: 'Backup file not found.' });
      }

      res.download(backup.file_path, backup.backup_name);
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = BackupController;
