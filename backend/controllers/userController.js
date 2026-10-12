const bcrypt = require('bcryptjs');
const db = require('../db/db');
const { logAudit } = require('../middleware/audit');

class UserController {
  static async list(req, res) {
    try {
      const centerId = req.centerId;
      const users = db.query(`
        SELECT id, center_id, username, email, full_name, mobile, role, status, last_login, created_at
        FROM users
        WHERE (center_id = ? OR center_id IS NULL)
        ORDER BY id ASC
      `, [centerId]);
      res.json({ success: true, count: users.length, users });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async create(req, res) {
    try {
      const centerId = req.centerId;
      const { username, email, password, full_name, mobile, role = 'operator', status = 'active', member_id = null } = req.body;

      if (!username || !email || !password || !full_name) {
        return res.status(400).json({ success: false, message: 'Username, Email, Full Name and Password are required.' });
      }

      const existing = db.get('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
      if (existing) {
        return res.status(400).json({ success: false, message: 'Username or Email already exists.' });
      }

      const hash = bcrypt.hashSync(password, 10);
      const result = db.run(`
        INSERT INTO users (center_id, username, email, password_hash, full_name, mobile, role, status, member_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [centerId, username, email, hash, full_name, mobile || null, role, status, member_id]);

      const newUser = db.get('SELECT id, center_id, username, email, full_name, mobile, role, status FROM users WHERE id = ?', [result.lastInsertRowid]);
      logAudit(centerId, req.user.id, req.user.full_name, 'CREATE', 'users', newUser.id, null, newUser, `Created ${role} user ${username}`, req);

      res.status(201).json({ success: true, message: 'User created successfully', user: newUser });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async update(req, res) {
    try {
      const { id } = req.params;
      const centerId = req.centerId;
      const oldUser = db.get('SELECT * FROM users WHERE id = ?', [id]);

      if (!oldUser) {
        return res.status(404).json({ success: false, message: 'User not found.' });
      }

      const { full_name, mobile, role, status, password } = req.body;

      let passUpdate = '';
      const params = [full_name || oldUser.full_name, mobile !== undefined ? mobile : oldUser.mobile, role || oldUser.role, status || oldUser.status];

      if (password && password.trim().length > 0) {
        const hash = bcrypt.hashSync(password, 10);
        passUpdate = ', password_hash = ?';
        params.push(hash);
      }
      params.push(id);

      db.run(`
        UPDATE users SET
          full_name = ?,
          mobile = ?,
          role = ?,
          status = ?
          ${passUpdate},
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, params);

      const updated = db.get('SELECT id, center_id, username, email, full_name, mobile, role, status FROM users WHERE id = ?', [id]);
      logAudit(centerId, req.user.id, req.user.full_name, 'UPDATE', 'users', id, oldUser, updated, 'Updated user profile/status', req);

      res.json({ success: true, message: 'User updated successfully', user: updated });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = UserController;
