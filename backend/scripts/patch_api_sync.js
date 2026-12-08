const fs = require('fs');
const file = 'backend/routes/api.js';
let content = fs.readFileSync(file, 'utf8');

const syncRoutes = `
// Centralized Account Data Sync Route (for Multi-Device Firestore & Cloud Sync)
router.get('/sync/account-data', async (req, res) => {
  try {
    const businessId = req.query.businessId || '6352790142';
    const db = require('../db/db');
    const members = db.query("SELECT * FROM members WHERE is_deleted = 0");
    const products = db.query("SELECT * FROM products WHERE is_active = 1");
    const tempoOrders = db.query("SELECT * FROM tempo_orders WHERE is_deleted = 0 ORDER BY id DESC LIMIT 200");
    const payments = db.query("SELECT * FROM payments WHERE is_deleted = 0 ORDER BY id DESC LIMIT 100");

    const formattedOrders = tempoOrders.map(ord => {
      let items = [];
      if (ord.items_json) {
        try { items = JSON.parse(ord.items_json); } catch(e) {}
      }
      return {
        id: ord.id,
        order_no: ord.order_no,
        member_id: ord.member_id,
        member_name: ord.customer_name,
        total_amount: ord.total_amount,
        items: items,
        date: ord.delivery_date || ord.order_date,
        session: ord.shift || 'morning',
        status: ord.status || 'active'
      };
    });

    res.json({
      success: true,
      businessId,
      timestamp: new Date().toISOString(),
      counts: {
        members: members.length,
        products: products.length,
        orders: formattedOrders.length,
        payments: payments.length
      },
      data: {
        members,
        products,
        orders: formattedOrders,
        payments
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/sync/account-data', async (req, res) => {
  try {
    const { businessId, members, orders, payments } = req.body;
    const db = require('../db/db');
    
    if (Array.isArray(members) && members.length > 0) {
      for (const m of members) {
        if (!m.id) continue;
        const exists = db.get("SELECT id FROM members WHERE id = ?", [m.id]);
        if (exists) {
          db.run(
            "UPDATE members SET full_name = ?, mobile = ?, village = ?, current_balance = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            [m.full_name || '', m.mobile || '', m.village || '', parseFloat(m.balance || 0), m.id]
          );
        }
      }
    }

    res.json({
      success: true,
      businessId: businessId || '6352790142',
      message: 'Account data synchronized successfully',
      timestamp: new Date().toISOString()
    });
  } catch(err) {
    res.status(500).json({ success: false, error: err.message });
  }
});
`;

if (!content.includes('/sync/account-data')) {
  content = content.replace("// 2. PROTECTED ROUTES", syncRoutes + "\n// 2. PROTECTED ROUTES");
  fs.writeFileSync(file, content, 'utf8');
  console.log('Added /sync/account-data routes to api.js');
} else {
  console.log('Routes already present');
}
