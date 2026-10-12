const db = require('../db/db');

class NotificationController {
  static async list(req, res) {
    try {
      const centerId = req.centerId;
      const userId = req.user.id;

      const notifications = db.query(`
        SELECT * FROM notifications 
        WHERE center_id = ? AND (user_id = ? OR user_id IS NULL)
        ORDER BY created_at DESC 
        LIMIT 50
      `, [centerId, userId]);

      const unreadCount = db.get(`
        SELECT COUNT(*) as count FROM notifications 
        WHERE center_id = ? AND (user_id = ? OR user_id IS NULL) AND is_read = 0
      `, [centerId, userId]).count;

      res.json({ success: true, unreadCount, count: notifications.length, notifications });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async markRead(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      if (id === 'all') {
        db.run('UPDATE notifications SET is_read = 1 WHERE user_id = ? OR user_id IS NULL', [userId]);
      } else {
        db.run('UPDATE notifications SET is_read = 1 WHERE id = ?', [id]);
      }

      res.json({ success: true, message: 'Notification(s) marked as read' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = NotificationController;
