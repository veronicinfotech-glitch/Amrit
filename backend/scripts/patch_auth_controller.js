const fs = require('fs');

let code = fs.readFileSync('backend/controllers/authController.js', 'utf8');

// 1. Update generateCode to include 10 minutes expiry
const oldGenerateCode = `      const insert = db.run(\`
        INSERT INTO activation_codes (code, target_user, plan_key, plan_name, days, is_used)
        VALUES (?, ?, ?, ?, ?, 0)
      \`, [codeStr, target_user || '', plan_key, plan_name, daysCount]);

      res.json({
        success: true,
        message: 'નવો એક્ટિવેશન કોડ સફળતાપૂર્વક બન્યો!',
        code: {
          id: insert.lastInsertRowid,
          code: codeStr,
          target_user,
          plan_key,
          plan_name,
          days: daysCount,
          is_used: 0
        }
      });`;

const newGenerateCode = `      const now = new Date();
      // STRICT 10-MINUTE EXPIRY
      const expiresAt = new Date(now.getTime() + 10 * 60 * 1000);

      const insert = db.run(\`
        INSERT INTO activation_codes (code, target_user, plan_key, plan_name, days, is_used, created_at, expires_at)
        VALUES (?, ?, ?, ?, ?, 0, CURRENT_TIMESTAMP, ?)
      \`, [codeStr, target_user || '', plan_key, plan_name, daysCount, expiresAt.toISOString()]);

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
      });`;

if (code.includes(oldGenerateCode)) {
  code = code.replace(oldGenerateCode, newGenerateCode);
  console.log('✓ Updated generateCode with 10-minute expiry');
} else {
  console.warn('✗ oldGenerateCode not found');
}

// 2. Update verifyCode to enforce 10-minute expiry and target user restriction
const oldVerifyCheck = `      } else {
        if (codeRecord.is_used) {
          return res.status(400).json({ success: false, message: \`આ એક્ટિવેશન કોડ પહેલેથી જ \${codeRecord.used_by_user || 'બીજા યુઝર'} દ્વારા વપરાઈ ગયેલ છે.\` });
        }
      }`;

const newVerifyCheck = `      } else {
        if (codeRecord.is_used) {
          return res.status(400).json({ success: false, message: \`❌ આ એક્ટિવેશન કોડ પહેલેથી જ \${codeRecord.used_by_user || 'બીજા યુઝર'} દ્વારા વપરાઈ ગયેલ છે. દરેક કોડ ફક્ત એક જ વાર વાપરી શકાય છે.\` });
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
            return res.status(403).json({ success: false, message: \`❌ આ કોડ ફક્ત "\${codeRecord.target_user}" માટે જ માન્ય છે. અન્ય વ્યક્તિ આ કોડ વાપરી શકશે નહીં!\` });
          }
        }
      }`;

if (code.includes(oldVerifyCheck)) {
  code = code.replace(oldVerifyCheck, newVerifyCheck);
  console.log('✓ Updated verifyCode with expiry & target user checks');
} else {
  console.warn('✗ oldVerifyCheck not found');
}

// 3. Add listAdminUsers method
const deleteCodeBlock = `  static async deleteCode(req, res) {`;
const newAdminMethods = `  static async listAdminUsers(req, res) {
    try {
      const users = db.query('SELECT id, username, email, full_name, mobile, role, status, center_id, last_login, created_at FROM users ORDER BY id ASC');
      res.json({ success: true, count: users.length, users });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async deleteCode(req, res) {`;

if (code.includes(deleteCodeBlock)) {
  code = code.replace(deleteCodeBlock, newAdminMethods);
  console.log('✓ Added listAdminUsers to AuthController');
} else {
  console.warn('✗ deleteCodeBlock not found');
}

fs.writeFileSync('backend/controllers/authController.js', code, 'utf8');
console.log('Successfully updated backend/controllers/authController.js');
