const db = require('../db/db');

class ProductController {
  static async list(req, res) {
    try {
      const { category, search, active = '1' } = req.query;
      let sql = 'SELECT * FROM products WHERE is_active = ?';
      const params = [parseInt(active, 10)];

      if (category) {
        sql += ' AND category = ?';
        params.push(category);
      }
      if (search) {
        sql += ' AND (name_gu LIKE ? OR name_en LIKE ? OR code LIKE ?)';
        const q = `%${search}%`;
        params.push(q, q, q);
      }

      sql += ' ORDER BY is_favorite DESC, id ASC';
      const products = db.query(sql, params);
      res.json({ success: true, count: products.length, products });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async toggleFavorite(req, res) {
    try {
      const { id } = req.params;
      const product = db.get('SELECT * FROM products WHERE id = ?', [id]);
      if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

      const newFav = product.is_favorite ? 0 : 1;
      db.run('UPDATE products SET is_favorite = ? WHERE id = ?', [newFav, id]);
      res.json({ success: true, is_favorite: newFav });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async getLedger(req, res) {
    try {
      const isPlatformAdmin = ['super_admin', 'veronic_admin'].includes(req.user?.role);
      const tenantId = (isPlatformAdmin && req.centerId) ? req.centerId : req.user?.center_id;
      if (!tenantId) {
        return res.status(400).json({ success: false, message: 'Tenant identification required. Missing centerId.' });
      }

      const { memberId } = req.params;
      const member = db.get('SELECT id, center_id, member_code, full_name, mobile, current_balance, total_jama, total_baki FROM members WHERE id = ? AND center_id = ? AND is_deleted = 0', [memberId, tenantId]);
      if (!member) {
        return res.status(404).json({ success: false, message: 'Member not found or unauthorized.' });
      }

      const ledger = db.query(`
        SELECT * FROM customer_ledger 
        WHERE member_id = ? AND center_id = ?
        ORDER BY id DESC LIMIT 50
      `, [memberId, tenantId]);

      res.json({ success: true, member, ledger });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async addTransaction(req, res) {
    try {
      const isPlatformAdmin = ['super_admin', 'veronic_admin'].includes(req.user?.role);
      const tenantId = (isPlatformAdmin && req.centerId) ? req.centerId : req.user?.center_id;
      if (!tenantId) {
        return res.status(400).json({ success: false, message: 'Tenant identification required. Missing centerId.' });
      }

      const { member_id, type, amount, description = '', payment_mode = 'cash', reference_no = '' } = req.body;
      if (!member_id || !type || !amount) {
        return res.status(400).json({ success: false, message: 'member_id, type (jama/baki), and amount are required' });
      }

      const cleanType = String(type).toLowerCase().trim();
      if (!['jama', 'baki'].includes(cleanType)) {
        return res.status(400).json({ success: false, message: 'type must be jama or baki' });
      }

      const numAmount = Math.abs(parseFloat(amount));
      const member = db.get('SELECT * FROM members WHERE id = ? AND center_id = ? AND is_deleted = 0', [member_id, tenantId]);
      if (!member) return res.status(404).json({ success: false, message: 'Member not found or unauthorized.' });

      let currentBal = parseFloat(member.current_balance || 0);
      let newBalance = currentBal;

      if (cleanType === 'jama') {
        // Jama reduces balance due (or increases negative credit)
        newBalance = currentBal - numAmount;
        db.run('UPDATE members SET current_balance = ?, total_jama = total_jama + ? WHERE id = ? AND center_id = ?', [newBalance, numAmount, member_id, tenantId]);
        
        // Also record in payments table
        db.run(`
          INSERT INTO payments (center_id, member_id, payment_date, amount, payment_mode, reference_no, notes, status)
          VALUES (?, ?, DATE('now'), ?, ?, ?, ?, 'completed')
        `, [tenantId, member_id, numAmount, payment_mode, reference_no || 'MANUAL-JAMA', description || 'જમા રકમ']);
      } else {
        // Baki increases balance due
        newBalance = currentBal + numAmount;
        db.run('UPDATE members SET current_balance = ?, total_baki = total_baki + ? WHERE id = ? AND center_id = ?', [newBalance, numAmount, member_id, tenantId]);
      }

      // Record in customer_ledger
      db.run(`
        INSERT INTO customer_ledger (center_id, member_id, member_code, transaction_date, type, amount, reference_type, reference_no, description, balance_after)
        VALUES (?, ?, ?, DATE('now'), ?, ?, ?, ?, ?, ?)
      `, [tenantId, member_id, member.member_code, cleanType, numAmount, cleanType === 'jama' ? 'payment' : 'bill', reference_no || (cleanType.toUpperCase() + '-' + Date.now()), description || (cleanType === 'jama' ? 'જમા રકમ' : 'બાકી બિલ'), newBalance]);

      res.json({
        success: true,
        message: `${cleanType === 'jama' ? 'જમા રકમ' : 'બાકી રકમ'} સફળતાપૂર્વક નોંધાઈ.`,
        current_balance: newBalance
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async listBills(req, res) {
    try {
      const isPlatformAdmin = ['super_admin', 'veronic_admin'].includes(req.user?.role);
      const tenantId = (isPlatformAdmin && req.centerId) ? req.centerId : req.user?.center_id;
      if (!tenantId) {
        return res.status(400).json({ success: false, message: 'Tenant identification required. Missing centerId.' });
      }

      const collections = db.query(`
        SELECT c.*, m.full_name as customer_name, m.mobile as customer_mobile
        FROM milk_collections c
        LEFT JOIN members m ON c.member_id = m.id
        WHERE c.center_id = ? AND c.is_deleted = 0
        ORDER BY c.id DESC LIMIT 100
      `, [tenantId]);
      res.json({ success: true, count: collections.length, bills: collections });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  static async updateProduct(req, res) {
    try {
      const { id } = req.params;
      const { nameGu, nameEn, packType, rate, defaultFat, defaultSnf, image } = req.body;
      const product = db.get('SELECT * FROM products WHERE id = ?', [id]);
      if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

      db.run(`
        UPDATE products 
        SET name_gu = COALESCE(?, name_gu),
            name_en = COALESCE(?, name_en),
            pack_type = COALESCE(?, pack_type),
            mrp = COALESCE(?, mrp),
            default_fat = COALESCE(?, default_fat),
            default_snf = COALESCE(?, default_snf),
            image_url = COALESCE(?, image_url)
        WHERE id = ?
      `, [nameGu, nameEn, packType, rate, defaultFat, defaultSnf, image, id]);

      res.json({ success: true, message: 'Product updated successfully' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = ProductController;
