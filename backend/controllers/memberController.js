const db = require('../db/db');
const { logAudit } = require('../middleware/audit');

class MemberController {
  /**
   * List members with filtering & search
   */
  static async list(req, res) {
    try {
      const centerId = req.centerId || req.body?.centerId || 1;
      const { search, status = 'active', limit = 100, offset = 0 } = req.query;

      let sql = `
        SELECT m.*, 
          COALESCE((SELECT SUM(quantity) FROM milk_collections WHERE member_id = m.id AND is_deleted = 0), 0) as total_litres,
          COALESCE((SELECT SUM(amount) FROM milk_collections WHERE member_id = m.id AND is_deleted = 0), 0) as total_earnings,
          COALESCE((SELECT SUM(amount) FROM payments WHERE member_id = m.id AND status = 'completed' AND is_deleted = 0), 0) as total_paid
        FROM members m
        WHERE m.center_id = ? AND m.is_deleted = 0
      `;
      const params = [centerId];

      if (status && status !== 'all') {
        sql += ' AND m.status = ?';
        params.push(status);
      }

      if (search) {
        sql += ' AND (m.full_name LIKE ? OR m.member_code LIKE ? OR m.mobile LIKE ? OR m.village LIKE ?)';
        const term = `%${search}%`;
        params.push(term, term, term, term);
      }

      sql += ' ORDER BY m.member_code ASC LIMIT ? OFFSET ?';
      params.push(parseInt(limit), parseInt(offset));

      const members = db.query(sql, params);
      const enriched = members.map(m => ({
        ...m,
        pending_balance: Math.round((m.total_earnings - m.total_paid) * 100) / 100
      }));

      const totalCount = db.get(`
        SELECT COUNT(*) as count FROM members WHERE center_id = ? AND is_deleted = 0
      `, [centerId]).count;

      res.json({ success: true, count: enriched.length, total: totalCount, members: enriched });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Get member details by ID or code
   */
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const centerId = req.centerId || req.body?.centerId || 1;

      let member;
      if (isNaN(id)) {
        member = db.get('SELECT * FROM members WHERE center_id = ? AND member_code = ? AND is_deleted = 0', [centerId, id]);
      } else {
        member = db.get('SELECT * FROM members WHERE center_id = ? AND id = ? AND is_deleted = 0', [centerId, id]);
      }

      if (!member) {
        return res.status(404).json({ success: false, message: 'Member not found.' });
      }

      // Calculate Lifetime stats
      const stats = db.get(`
        SELECT 
          COALESCE(SUM(quantity), 0) as total_milk,
          COALESCE(SUM(amount), 0) as total_earnings,
          COALESCE(AVG(fat), 0) as avg_fat,
          COALESCE(AVG(snf), 0) as avg_snf,
          COUNT(id) as total_collections
        FROM milk_collections 
        WHERE member_id = ? AND is_deleted = 0
      `, [member.id]);

      const paymentStats = db.get(`
        SELECT COALESCE(SUM(amount), 0) as total_paid
        FROM payments 
        WHERE member_id = ? AND status = 'completed' AND is_deleted = 0
      `, [member.id]);

      const recentCollections = db.query(`
        SELECT * FROM milk_collections 
        WHERE member_id = ? AND is_deleted = 0 
        ORDER BY collection_date DESC, id DESC 
        LIMIT 10
      `, [member.id]);

      const recentPayments = db.query(`
        SELECT * FROM payments 
        WHERE member_id = ? AND is_deleted = 0 
        ORDER BY payment_date DESC, id DESC 
        LIMIT 10
      `, [member.id]);

      const pendingBalance = Math.round(((stats.total_earnings || 0) - (paymentStats.total_paid || 0)) * 100) / 100;

      res.json({
        success: true,
        member,
        summary: {
          ...stats,
          total_paid: paymentStats.total_paid,
          pending_balance: pendingBalance
        },
        recentCollections,
        recentPayments
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Helper to normalize and validate customer permanent shift
   */
  static normalizeShift(shiftVal, allowUndefined = true) {
    if (shiftVal === undefined) {
      return allowUndefined ? undefined : '';
    }
    if (shiftVal === null || typeof shiftVal === 'boolean' || typeof shiftVal === 'number') {
      throw new Error(`Explicit invalid shift value '${shiftVal}'. Allowed shift values: 'સ', 'બ', 'both', ''`);
    }
    const raw = String(shiftVal).trim().toLowerCase();
    if (['morning', 'સવાર', 'સ'].includes(raw)) return 'સ';
    if (['evening', 'સાંજ', 'બ'].includes(raw)) return 'બ';
    if (['both', 'both_shifts', 'સ+બ', 'બંને', 'all'].includes(raw)) return 'both';
    if (raw === '') return '';
    throw new Error(`Invalid shift value '${shiftVal}'. Allowed values: 'સ' (Morning), 'બ' (Evening), 'both' (Both), '' (Unconfigured).`);
  }

  /**
   * Create new member (Auto SWAT-XXXX ID generation)
   */
  static async create(req, res) {
    try {
      const centerId = req.centerId || req.body?.centerId || 1;
      const {
        full_name,
        father_name,
        mobile,
        alt_mobile,
        address,
        village,
        district,
        bank_name,
        bank_account_no,
        ifsc_code,
        joining_date,
        default_milk_type = 'cow',
        notes,
        shift = '',
        show_in_home = 1,
        shift_conflict_json = null
      } = req.body;

      if (!full_name || !mobile) {
        return res.status(400).json({ success: false, message: 'Full Name and Mobile number are required.' });
      }

      let validatedShift = '';
      try {
        validatedShift = MemberController.normalizeShift(shift, false);
      } catch (e) {
        return res.status(400).json({ success: false, message: e.message });
      }

      // Generate Auto Member Code: SWAT-0001 format
      const lastMember = db.get(`
        SELECT member_code FROM members 
        WHERE center_id = ? 
        ORDER BY id DESC LIMIT 1
      `, [centerId]);

      let nextNum = 1;
      if (lastMember && lastMember.member_code) {
        const match = lastMember.member_code.match(/\d+/);
        if (match) {
          nextNum = parseInt(match[0], 10) + 1;
        }
      }
      const member_code = req.body.member_code || `SWAT-${String(nextNum).padStart(4, '0')}`;

      const result = db.run(`
        INSERT INTO members (
          center_id, member_code, full_name, father_name, mobile, alt_mobile,
          address, village, district, bank_name, bank_account_no, ifsc_code,
          joining_date, default_milk_type, notes, shift, show_in_home, shift_conflict_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, COALESCE(?, DATE('now')), ?, ?, ?, ?, ?)
      `, [
        centerId, member_code, full_name, father_name || null, mobile, alt_mobile || null,
        address || null, village || null, district || null, bank_name || null,
        bank_account_no || null, ifsc_code || null, joining_date || null,
        default_milk_type, notes || null, validatedShift, show_in_home !== false ? 1 : 0, shift_conflict_json || null
      ]);

      const newMember = db.get('SELECT * FROM members WHERE id = ?', [result.lastInsertRowid]);

      if (req.user) {
        logAudit(centerId, req.user.id, req.user.full_name, 'CREATE', 'members', newMember.id, null, newMember, 'Registered new member', req);
      }

      res.status(201).json({
        success: true,
        message: `Member ${member_code} created successfully`,
        member: newMember
      });
    } catch (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ success: false, message: 'Member code already exists in this center.' });
      }
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Update member
   */
  static async update(req, res) {
    try {
      const { id } = req.params;
      const centerId = req.centerId || req.body?.centerId || 1;
      const oldMember = db.get('SELECT * FROM members WHERE id = ? AND center_id = ?', [id, centerId]);

      if (!oldMember) {
        return res.status(404).json({ success: false, message: 'Member not found.' });
      }

      const {
        full_name, father_name, mobile, alt_mobile, address, village, district,
        bank_name, bank_account_no, ifsc_code, status, default_milk_type, notes,
        shift, show_in_home, shift_conflict_json
      } = req.body;

      let normalizedShift = oldMember.shift || '';
      if (shift !== undefined) {
        try {
          normalizedShift = MemberController.normalizeShift(shift, false);
        } catch (e) {
          return res.status(400).json({ success: false, message: e.message });
        }
      }

      const validatedShowInHome = (show_in_home !== undefined)
        ? (show_in_home ? 1 : 0)
        : (oldMember.show_in_home !== undefined ? oldMember.show_in_home : 1);

      const validatedConflictJson = (shift_conflict_json !== undefined)
        ? (shift_conflict_json ? (typeof shift_conflict_json === 'object' ? JSON.stringify(shift_conflict_json) : String(shift_conflict_json)) : null)
        : oldMember.shift_conflict_json;

      db.run(`
        UPDATE members SET
          full_name = COALESCE(?, full_name),
          father_name = COALESCE(?, father_name),
          mobile = COALESCE(?, mobile),
          alt_mobile = COALESCE(?, alt_mobile),
          address = COALESCE(?, address),
          village = COALESCE(?, village),
          district = COALESCE(?, district),
          bank_name = COALESCE(?, bank_name),
          bank_account_no = COALESCE(?, bank_account_no),
          ifsc_code = COALESCE(?, ifsc_code),
          status = COALESCE(?, status),
          default_milk_type = COALESCE(?, default_milk_type),
          notes = COALESCE(?, notes),
          shift = ?,
          show_in_home = ?,
          shift_conflict_json = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ? AND center_id = ?
      `, [
        full_name !== undefined ? full_name : null,
        father_name !== undefined ? father_name : null,
        mobile !== undefined ? mobile : null,
        alt_mobile !== undefined ? alt_mobile : null,
        address !== undefined ? address : null,
        village !== undefined ? village : null,
        district !== undefined ? district : null,
        bank_name !== undefined ? bank_name : null,
        bank_account_no !== undefined ? bank_account_no : null,
        ifsc_code !== undefined ? ifsc_code : null,
        status !== undefined ? status : null,
        default_milk_type !== undefined ? default_milk_type : null,
        notes !== undefined ? notes : null,
        normalizedShift, validatedShowInHome, validatedConflictJson,
        id, centerId
      ]);

      const updatedMember = db.get('SELECT * FROM members WHERE id = ?', [id]);
      if (req.user) {
        logAudit(centerId, req.user.id, req.user.full_name, 'UPDATE', 'members', id, oldMember, updatedMember, req.body.reason || 'Updated member details', req);
      }

      res.json({ success: true, message: 'Member updated successfully', member: updatedMember });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  /**
   * Soft delete member
   */
  static async delete(req, res) {
    try {
      const { id } = req.params;
      const centerId = req.centerId || req.body?.centerId || 1;
      const oldMember = db.get('SELECT * FROM members WHERE id = ? AND center_id = ?', [id, centerId]);

      if (!oldMember) {
        return res.status(404).json({ success: false, message: 'Member not found.' });
      }

      db.run('UPDATE members SET is_deleted = 1, status = \'inactive\', updated_at = CURRENT_TIMESTAMP WHERE id = ?', [id]);
      logAudit(centerId, req.user.id, req.user.full_name, 'DELETE', 'members', id, oldMember, null, req.body.reason || 'Deactivated/deleted member', req);

      res.json({ success: true, message: 'Member deactivated/removed successfully.' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = MemberController;
