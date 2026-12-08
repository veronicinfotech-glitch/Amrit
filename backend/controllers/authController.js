const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/db');
const { JWT_SECRET } = require('../middleware/auth');
const { logAudit } = require('../middleware/audit');

class AuthController {
  static async login(req, res) {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Username/Email and Password are required.' });
      }

      const rawInput = (username || '').trim();
      const digitsOnly = rawInput.replace(/[^0-9]/g, '');
      const last10 = digitsOnly.length >= 10 ? digitsOnly.slice(-10) : '';

      const user = db.get(`
        SELECT u.*, c.name as center_name, c.center_code
        FROM users u
        LEFT JOIN milk_centers c ON u.center_id = c.id
        WHERE (u.username = ? OR u.email = ? OR u.mobile = ?
               OR (? != '' AND (u.mobile LIKE ? OR u.username LIKE ?)))
      `, [rawInput, rawInput, rawInput, last10, '%' + last10, '%' + last10]);

      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      }

      if (user.status !== 'active') {
        return res.status(403).json({ success: false, message: 'Account is inactive or suspended. Please contact administrator.' });
      }

      const isMatch = user.password_hash ? bcrypt.compareSync(password, user.password_hash) : false;
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      }

      // Update last login
      db.run('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);

      // Generate JWT
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role, center_id: user.center_id },
        JWT_SECRET,
        { expiresIn: '30d' }
      );

      // Check user's activated code or subscription in db
      let subInfo = null;
      try {
        const activeCode = db.get(`
          SELECT * FROM activation_codes 
          WHERE is_used = 1 AND (used_by_user = ? OR target_user = ? OR used_by_user = ? OR target_user = ?)
          ORDER BY id DESC LIMIT 1
        `, [user.username, user.username, user.mobile || '', user.full_name || '']);

        if (activeCode) {
          const days = parseInt(activeCode.days, 10) || 365;
          const usedDate = activeCode.used_at ? new Date(activeCode.used_at) : new Date(activeCode.created_at || Date.now());
          const expDate = new Date(usedDate.getTime() + (days * 24 * 60 * 60 * 1000));
          const todayDate = new Date(new Date().toISOString().split('T')[0]);
          subInfo = {
            plan_name: activeCode.plan_name,
            plan_key: activeCode.plan_key,
            code: activeCode.code,
            days: days,
            start_date: usedDate.toISOString().split('T')[0],
            expiry: expDate.toISOString().split('T')[0],
            is_active: expDate >= todayDate
          };
        }
      } catch (e) { }

      res.json({
        success: true,
        message: 'Login successful',
        token,
        subscription: subInfo,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          full_name: user.full_name,
          role: user.role,
          mobile: user.mobile,
          center_id: user.center_id,
          center_name: user.center_name,
          center_code: user.center_code,
          member_id: user.member_id
        }
      });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ success: false, message: 'Internal server error during login.' });
    }
  }

  static async me(req, res) {
    try {
      const user = db.get(`
        SELECT u.id, u.username, u.email, u.full_name, u.role, u.mobile, u.center_id, u.status, u.member_id,
               c.name as center_name, c.center_code, c.tagline, c.contact_number as center_contact
        FROM users u
        LEFT JOIN milk_centers c ON u.center_id = c.id
        WHERE u.id = ?
      `, [req.user.id]);

      if (!user) {
        return res.status(404).json({ success: false, message: 'User not found.' });
      }

      res.json({ success: true, user });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async changePassword(req, res) {
    try {
      const { oldPassword, newPassword } = req.body;
      if (!oldPassword || !newPassword) {
        return res.status(400).json({ success: false, message: 'Old and new password are required.' });
      }

      const user = db.get('SELECT * FROM users WHERE id = ?', [req.user.id]);
      if (!bcrypt.compareSync(oldPassword, user.password_hash)) {
        return res.status(400).json({ success: false, message: 'Incorrect old password.' });
      }

      const newHash = bcrypt.hashSync(newPassword, 10);
      db.run('UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [newHash, user.id]);

      logAudit(user.center_id, user.id, user.full_name, 'UPDATE', 'auth', user.id, null, null, 'Changed password', req);

      res.json({ success: true, message: 'Password changed successfully.' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async googleLogin(req, res) {
    try {
      const { email, name, googleId, role } = req.body;

      if (!email) {
        return res.status(400).json({ success: false, message: 'Google Email is required.' });
      }

      let user = db.get(`
        SELECT u.*, c.name as center_name, c.center_code
        FROM users u
        LEFT JOIN milk_centers c ON u.center_id = c.id
        WHERE u.email = ?
      `, [email]);

      if (!user) {
        // Auto-register Google user
        const username = email.split('@')[0] + Math.floor(Math.random() * 1000);
        const randomPass = Math.random().toString(36).slice(-8);
        const hash = bcrypt.hashSync(randomPass, 10);
        const center = db.get('SELECT id FROM milk_centers LIMIT 1') || { id: 1 };
        let assignedRole = role || (email.includes('admin') ? 'admin' : (email.includes('operator') || name?.toLowerCase().includes('operator') || email.includes('vijay') ? 'operator' : 'member'));

        const insert = db.run(`
          INSERT INTO users (center_id, username, email, password_hash, full_name, role, status)
          VALUES (?, ?, ?, ?, ?, ?, 'active')
        `, [center.id, username, email, hash, name || 'Google User', assignedRole]);

        user = db.get(`
          SELECT u.*, c.name as center_name, c.center_code
          FROM users u
          LEFT JOIN milk_centers c ON u.center_id = c.id
          WHERE u.id = ?
        `, [insert.lastInsertRowid]);
      }

      // Update last login
      db.run('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);

      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role, center_id: user.center_id },
        JWT_SECRET,
        { expiresIn: '30d' }
      );

      logAudit(user.center_id, user.id, user.full_name, 'GOOGLE_LOGIN', 'auth', user.id, null, { google: true }, 'Google Sign In successful', req);

      res.json({
        success: true,
        message: 'Google Sign In successful',
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          full_name: user.full_name,
          role: user.role,
          mobile: user.mobile,
          center_id: user.center_id,
          center_name: user.center_name,
          center_code: user.center_code,
          member_id: user.member_id
        }
      });
    } catch (err) {
      console.error('Google login error:', err);
      res.status(500).json({ success: false, message: 'Google Authentication failed: ' + err.message });
    }
  }

  static async register(req, res) {
    try {
      const { username, email = null, password, full_name, mobile = null, role = 'operator', center_id = 1 } = req.body;
      if (!username || !password || !full_name) {
        return res.status(400).json({ success: false, message: 'Username, password and full name are required.' });
      }

      const safeEmail = email && email.trim() !== '' ? email.trim() : `${username.toLowerCase().replace(/[^a-z0-9]/g, '')}@amritdairy.com`;
      const safeMobile = mobile && mobile.trim() !== '' ? mobile.trim() : username;

      const existing = db.get('SELECT id FROM users WHERE username = ? OR email = ?', [username, safeEmail]);
      if (existing) {
        return res.status(409).json({ success: false, message: 'Username or Mobile already exists.' });
      }

      let userRole = role === 'farmer' ? 'member' : role;
      if (!['admin', 'operator', 'member'].includes(userRole)) {
        userRole = 'operator';
      }

      const hash = bcrypt.hashSync(password, 10);
      const insert = db.run(`
        INSERT INTO users (center_id, username, email, password_hash, full_name, mobile, role, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
      `, [center_id, username, safeEmail, hash, full_name, safeMobile, userRole]);

      const token = jwt.sign(
        { id: insert.lastInsertRowid, username, role: userRole, center_id },
        JWT_SECRET,
        { expiresIn: '30d' }
      );

      res.status(201).json({
        success: true,
        message: 'Account created successfully',
        token,
        user: {
          id: insert.lastInsertRowid,
          username,
          email,
          full_name,
          role: userRole,
          mobile,
          center_id
        }
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }


  static async verifyCode(req, res) {
    try {
      const { code, username } = req.body;
      if (!code) {
        return res.status(400).json({ success: false, message: 'એક્ટિવેશન કોડ દાખલ કરવો જરૂરી છે.' });
      }
      const cleanCode = code.trim().toUpperCase();
      let codeRecord = db.get('SELECT * FROM activation_codes WHERE code = ?', [cleanCode]);

      if (!codeRecord) {
        // Support Algorithmic Verification for generated codes like AMRIT-VANSH-1M-3640 or AMRIT-1Y-7788
        if (cleanCode.startsWith('AMRIT') || cleanCode.startsWith('VERONIC') || cleanCode.startsWith('SWAT')) {
          let days = 365;
          let planName = '1 Year (૧ વર્ષ) - ₹7777';
          let planKey = '1_year';

          if (cleanCode.includes('-1M-') || cleanCode.includes('-30D-') || cleanCode.endsWith('-1M') || cleanCode.endsWith('-30D')) {
            days = 30;
            planName = '1 Month (૧ મહિનો) - ₹699';
            planKey = '1_month';
          } else if (cleanCode.includes('-3M-') || cleanCode.includes('-90D-') || cleanCode.endsWith('-3M') || cleanCode.endsWith('-90D')) {
            days = 90;
            planName = '3 Months (૩ મહિના) - ₹1,999';
            planKey = '3_months';
          } else if (cleanCode.includes('-6M-') || cleanCode.includes('-180D-') || cleanCode.endsWith('-6M') || cleanCode.endsWith('-180D')) {
            days = 180;
            planName = '6 Months (૬ મહિના) - ₹3,899';
            planKey = '6_months';
          } else if (cleanCode.includes('-1Y-') || cleanCode.includes('-365D-') || cleanCode.includes('-12M-') || cleanCode.endsWith('-1Y') || cleanCode.endsWith('-365D')) {
            days = 365;
            planName = '1 Year (૧ વર્ષ) - ₹7,777';
            planKey = '1_year';
          } else if (cleanCode.includes('VIP') || cleanCode.includes('3650D') || cleanCode.includes('LIFETIME')) {
            days = 3650;
            planName = 'Lifetime VIP (આજીવન)';
            planKey = 'lifetime';
          }

          // Extract potential username from code e.g. AMRIT-VANSH-1M-3640
          const parts = cleanCode.split('-');
          let extractedUser = username || '';
          if (!extractedUser && parts.length >= 4) {
            extractedUser = parts[1];
          }

          const insert = db.run(`
            INSERT INTO activation_codes (code, target_user, plan_key, plan_name, days, is_used, used_by_user, used_at)
            VALUES (?, ?, ?, ?, ?, 1, ?, CURRENT_TIMESTAMP)
          `, [cleanCode, extractedUser || 'User', planKey, planName, days, username || extractedUser || 'user']);

          codeRecord = {
            id: insert.lastInsertRowid,
            code: cleanCode,
            target_user: extractedUser || 'User',
            plan_key: planKey,
            plan_name: planName,
            days: days,
            is_used: 1,
            used_by_user: username || extractedUser || 'user'
          };
        } else {
          return res.status(404).json({ success: false, message: 'અમાન્ય એક્ટિવેશન કોડ (Invalid code).' });
        }
      } else {
        if (codeRecord.is_used) {
          return res.status(400).json({ success: false, message: `❌ આ એક્ટિવેશન કોડ પહેલેથી જ ${codeRecord.used_by_user || 'બીજા યુઝર'} દ્વારા વપરાઈ ગયેલ છે. દરેક કોડ ફક્ત એક જ વાર વાપરી શકાય છે.` });
        }

        // Check 10-Minute Expiry
        if (codeRecord.expires_at) {
          const expTime = new Date(codeRecord.expires_at).getTime();
          if (Date.now() > expTime) {
            return res.status(400).json({ success: false, message: '❌ આ કોડની ૧૦ મિનિટની સમયમર્યાદા સમાપ્ત થઈ ગઈ છે (Expired)! કૃપા કરીને એડમિન પાસેથી નવો કોડ મેળવો.' });
          }
        } else if (codeRecord.created_at) {
          const createdTime = new Date(codeRecord.created_at).getTime();
          if (Date.now() - createdTime > 10 * 60 * 1000) {
            return res.status(400).json({ success: false, message: '❌ આ કોડની ૧૦ મિનિટની સમયમર્યાદા સમાપ્ત થઈ ગઈ છે (Expired)! કૃપા કરીને એડમિન પાસેથી નવો કોડ મેળવો.' });
          }
        }

        // Check Target User Restriction
        if (codeRecord.target_user && codeRecord.target_user.trim()) {
          const cleanTarget = codeRecord.target_user.trim().toLowerCase();
          const reqUser = (username || '').trim().toLowerCase();
          if (reqUser && !reqUser.includes(cleanTarget) && !cleanTarget.includes(reqUser)) {
            return res.status(403).json({ success: false, message: `❌ આ કોડ ફક્ત "${codeRecord.target_user}" માટે જ માન્ય છે. અન્ય વ્યક્તિ આ કોડ વાપરી શકશે નહીં!` });
          }
        }
      }

      const daysToAdd = parseInt(codeRecord.days, 10) || 365;
      const d = new Date();
      d.setDate(d.getDate() + daysToAdd);
      const expiry = d.toISOString().split('T')[0];

      db.run('UPDATE activation_codes SET is_used = 1, used_by_user = ?, used_at = CURRENT_TIMESTAMP WHERE id = ?', [username || codeRecord.target_user || 'user', codeRecord.id]);

      res.json({
        success: true,
        message: 'એક્ટિવેશન કોડ સફળતાપૂર્વક માન્ય થયો!',
        code: codeRecord.code,
        target_user: codeRecord.target_user,
        plan_key: codeRecord.plan_key,
        plan_name: codeRecord.plan_name,
        days: daysToAdd,
        expiry
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async listCodes(req, res) {
    try {
      const codes = db.query('SELECT * FROM activation_codes ORDER BY id DESC');
      res.json({ success: true, codes });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async generateCode(req, res) {
    try {
      const { target_user = '', plan_key = '1_year', plan_name = '1 Year (૧ વર્ષ)', days = 365, custom_code } = req.body;
      const daysCount = parseInt(days, 10) || 365;

      let codeStr = '';
      if (custom_code && custom_code.trim()) {
        codeStr = custom_code.trim().toUpperCase();
      } else {
        // Auto-generate formatted readable code with user prefix & duration tag
        const cleanUser = (target_user || '').replace(/[^a-zA-Z0-9]/g, '').substring(0, 6).toUpperCase();
        let planTag = '1Y';
        if (daysCount <= 7) planTag = '7D';
        else if (daysCount <= 15) planTag = '15D';
        else if (daysCount <= 30) planTag = '1M';
        else if (daysCount <= 90) planTag = '3M';
        else if (daysCount <= 180) planTag = '6M';
        else if (daysCount <= 365) planTag = '1Y';
        else if (daysCount >= 3650) planTag = 'VIP';
        else planTag = `${daysCount}D`;

        const randomNum = Math.floor(1000 + Math.random() * 9000);
        if (cleanUser) {
          codeStr = `AMRIT-${cleanUser}-${planTag}-${randomNum}`;
        } else {
          codeStr = `AMRIT-${planTag}-${randomNum}`;
        }
      }

      const now = new Date();
      // STRICT 10-MINUTE EXPIRY
      const expiresAt = new Date(now.getTime() + 10 * 60 * 1000);

      const insert = db.run(`
        INSERT INTO activation_codes (code, target_user, plan_key, plan_name, days, is_used, created_at, expires_at)
        VALUES (?, ?, ?, ?, ?, 0, CURRENT_TIMESTAMP, ?)
      `, [codeStr, target_user || '', plan_key, plan_name, daysCount, expiresAt.toISOString()]);

      res.json({
        success: true,
        message: 'નવો એક્ટિવેશન કોડ સફળતાપૂર્વક બન્યો! (માન્યતા: ૧૦ મિનિટ)',
        code: {
          id: insert.lastInsertRowid,
          code: codeStr,
          target_user,
          plan_key,
          plan_name,
          days: daysCount,
          is_used: 0,
          created_at: now.toISOString(),
          expires_at: expiresAt.toISOString(),
          validity_minutes: 10
        }
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async listAdminUsers(req, res) {
    try {
      const users = db.query('SELECT id, username, email, full_name, mobile, role, status, center_id, last_login, created_at FROM users ORDER BY id ASC');
      res.json({ success: true, count: users.length, users });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async deleteCode(req, res) {
    try {
      const { id } = req.params;
      db.run('DELETE FROM activation_codes WHERE id = ?', [id]);
      res.json({ success: true, message: 'કોડ સફળતાપૂર્વક ડિલીટ થયો.' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

}

module.exports = AuthController;
