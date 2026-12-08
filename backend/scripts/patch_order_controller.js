const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, '..', 'controllers', 'orderController.js');
let content = fs.readFileSync(filePath, 'utf8');

// 1. summary method
const oldSummary = `  // GET /api/orders/summary
  static summary(req, res) {
    try {
      const todayIST = getKolkataDate();
      const activeSummary = db.get(\`
        SELECT COUNT(*) as count, COALESCE(SUM(COALESCE(grand_total, amount)), 0) as totalAmount, COALESCE(SUM(crates), 0) as totalCrates, COALESCE(SUM(quantity), 0) as totalQty
        FROM tempo_orders
        WHERE (order_date = ? OR order_date IS NULL) AND (is_archived = 0 OR is_archived IS NULL) AND status != 'completed' AND is_deleted = 0
      \`, [todayIST]);

      const historySummary = db.get(\`
        SELECT COUNT(*) as count, COALESCE(SUM(COALESCE(grand_total, amount)), 0) as totalAmount
        FROM tempo_orders
        WHERE (order_date < ? OR is_archived = 1 OR status = 'completed') AND is_deleted = 0
      \`, [todayIST]);

      const availableDates = db.query(\`
        SELECT DISTINCT order_date 
        FROM tempo_orders 
        WHERE is_deleted = 0 
        ORDER BY order_date DESC
      \`).map(r => r.order_date).filter(Boolean);`;

const newSummary = `  // GET /api/orders/summary
  static summary(req, res) {
    try {
      const isPlatformAdmin = ['super_admin', 'veronic_admin'].includes(req.user?.role);
      const tenantId = (isPlatformAdmin && req.centerId) ? req.centerId : req.user?.center_id;
      if (!tenantId) {
        return res.status(400).json({ success: false, message: 'Tenant identification required. Missing centerId.' });
      }

      const todayIST = getKolkataDate();
      const activeSummary = db.get(\`
        SELECT COUNT(*) as count, COALESCE(SUM(COALESCE(grand_total, amount)), 0) as totalAmount, COALESCE(SUM(crates), 0) as totalCrates, COALESCE(SUM(quantity), 0) as totalQty
        FROM tempo_orders
        WHERE center_id = ? AND (order_date = ? OR order_date IS NULL) AND (is_archived = 0 OR is_archived IS NULL) AND status != 'completed' AND is_deleted = 0
      \`, [tenantId, todayIST]);

      const historySummary = db.get(\`
        SELECT COUNT(*) as count, COALESCE(SUM(COALESCE(grand_total, amount)), 0) as totalAmount
        FROM tempo_orders
        WHERE center_id = ? AND (order_date < ? OR is_archived = 1 OR status = 'completed') AND is_deleted = 0
      \`, [tenantId, todayIST]);

      const availableDates = db.query(\`
        SELECT DISTINCT order_date 
        FROM tempo_orders 
        WHERE center_id = ? AND is_deleted = 0 
        ORDER BY order_date DESC
      \`, [tenantId]).map(r => r.order_date).filter(Boolean);`;

if (!content.includes(oldSummary)) {
  console.error('Failed to locate oldSummary');
  process.exit(1);
}
content = content.replace(oldSummary, newSummary);

// 2. adjustPayment method
const oldAdjust = `  // POST /api/orders/:id/payment (Adjust Jama / Baki on existing order)
  static adjustPayment(req, res) {
    try {
      const { id } = req.params;
      const { type = 'jama', amount = 0 } = req.body;
      const num = Math.abs(parseFloat(amount) || 0);
      if (num <= 0 || !Number.isFinite(num)) {
        return res.status(400).json({ success: false, message: 'Invalid payment amount.' });
      }

      const order = db.get('SELECT * FROM tempo_orders WHERE (id = ? OR order_no = ?) AND is_deleted = 0', [id, id]);
      if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

      const grandTotal = parseFloat(order.grand_total || order.amount || 0);
      let currentPaid = parseFloat(order.paid_amount || 0);
      let currentRemaining = parseFloat(order.remaining_balance !== null && order.remaining_balance !== undefined ? order.remaining_balance : (grandTotal - currentPaid));

      let newPaid = currentPaid;
      let newRemaining = currentRemaining;

      db.exec('BEGIN IMMEDIATE;');
      try {
        if (type === 'jama') {
          // Pay towards due: reduces remaining, increases paid
          const payAmt = Math.min(currentRemaining, num);
          newRemaining = Math.max(0, currentRemaining - payAmt);
          newPaid = Math.max(0, grandTotal - newRemaining);

          // Reduce member balance UNCLAMPED
          if (order.member_id && payAmt > 0) {
            db.run('UPDATE members SET current_balance = current_balance - ?, total_jama = total_jama + ? WHERE id = ?', [payAmt, payAmt, order.member_id]);
            db.run(\`INSERT INTO payments (center_id, member_id, payment_date, amount, payment_mode, reference_no, notes, status) VALUES (1, ?, DATE('now'), ?, 'cash', ?, 'ઓર્ડર ચુકવણી જમા', 'completed')\`, [order.member_id, payAmt, 'PAY-' + (order.order_no || order.id)]);
            db.run(\`INSERT INTO customer_ledger (center_id, member_id, member_code, transaction_date, type, amount, reference_type, reference_no, description, balance_after) VALUES (1, ?, ?, DATE('now'), 'jama', ?, 'payment', ?, 'ઓર્ડર ચુકવણી જમા', (SELECT current_balance FROM members WHERE id = ?))\`, [order.member_id, order.member_code, payAmt, 'PAY-' + (order.order_no || order.id), order.member_id]);
          }
        } else {
          // Add baki: increases remaining, reduces paid
          const addAmt = Math.min(currentPaid, num);
          newRemaining = Math.min(grandTotal, currentRemaining + addAmt);
          newPaid = Math.max(0, grandTotal - newRemaining);

          // Increase member balance UNCLAMPED
          if (order.member_id && addAmt > 0) {
            db.run('UPDATE members SET current_balance = current_balance + ?, total_baki = total_baki + ? WHERE id = ?', [addAmt, addAmt, order.member_id]);
            db.run(\`INSERT INTO customer_ledger (center_id, member_id, member_code, transaction_date, type, amount, reference_type, reference_no, description, balance_after) VALUES (1, ?, ?, DATE('now'), 'baki', ?, 'invoice', ?, 'ઓર્ડર નવી બાકી', (SELECT current_balance FROM members WHERE id = ?))\`, [order.member_id, order.member_code, addAmt, 'BAKI-' + (order.order_no || order.id), order.member_id]);
          }
        }`;

const newAdjust = `  // POST /api/orders/:id/payment (Adjust Jama / Baki on existing order)
  static adjustPayment(req, res) {
    try {
      const isPlatformAdmin = ['super_admin', 'veronic_admin'].includes(req.user?.role);
      const tenantId = (isPlatformAdmin && req.centerId) ? req.centerId : req.user?.center_id;
      if (!tenantId) {
        return res.status(400).json({ success: false, message: 'Tenant identification required. Missing centerId.' });
      }

      const { id } = req.params;
      const { type = 'jama', amount = 0 } = req.body;
      const num = Math.abs(parseFloat(amount) || 0);
      if (num <= 0 || !Number.isFinite(num)) {
        return res.status(400).json({ success: false, message: 'Invalid payment amount.' });
      }

      const order = db.get('SELECT * FROM tempo_orders WHERE (id = ? OR order_no = ?) AND center_id = ? AND is_deleted = 0', [id, id, tenantId]);
      if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });

      const grandTotal = parseFloat(order.grand_total || order.amount || 0);
      let currentPaid = parseFloat(order.paid_amount || 0);
      let currentRemaining = parseFloat(order.remaining_balance !== null && order.remaining_balance !== undefined ? order.remaining_balance : (grandTotal - currentPaid));

      let newPaid = currentPaid;
      let newRemaining = currentRemaining;

      db.exec('BEGIN IMMEDIATE;');
      try {
        if (type === 'jama') {
          // Pay towards due: reduces remaining, increases paid
          const payAmt = Math.min(currentRemaining, num);
          newRemaining = Math.max(0, currentRemaining - payAmt);
          newPaid = Math.max(0, grandTotal - newRemaining);

          // Reduce member balance UNCLAMPED
          if (order.member_id && payAmt > 0) {
            db.run('UPDATE members SET current_balance = current_balance - ?, total_jama = total_jama + ? WHERE id = ? AND center_id = ?', [payAmt, payAmt, order.member_id, tenantId]);
            db.run(\`INSERT INTO payments (center_id, member_id, payment_date, amount, payment_mode, reference_no, notes, status) VALUES (?, ?, DATE('now'), ?, 'cash', ?, 'ઓર્ડર ચુકવણી જમા', 'completed')\`, [tenantId, order.member_id, payAmt, 'PAY-' + (order.order_no || order.id)]);
            db.run(\`INSERT INTO customer_ledger (center_id, member_id, member_code, transaction_date, type, amount, reference_type, reference_no, description, balance_after) VALUES (?, ?, ?, DATE('now'), 'jama', ?, 'payment', ?, 'ઓર્ડર ચુકવણી જમા', (SELECT current_balance FROM members WHERE id = ? AND center_id = ?))\`, [tenantId, order.member_id, order.member_code, payAmt, 'PAY-' + (order.order_no || order.id), order.member_id, tenantId]);
          }
        } else {
          // Add baki: increases remaining, reduces paid
          const addAmt = Math.min(currentPaid, num);
          newRemaining = Math.min(grandTotal, currentRemaining + addAmt);
          newPaid = Math.max(0, grandTotal - newRemaining);

          // Increase member balance UNCLAMPED
          if (order.member_id && addAmt > 0) {
            db.run('UPDATE members SET current_balance = current_balance + ?, total_baki = total_baki + ? WHERE id = ? AND center_id = ?', [addAmt, addAmt, order.member_id, tenantId]);
            db.run(\`INSERT INTO customer_ledger (center_id, member_id, member_code, transaction_date, type, amount, reference_type, reference_no, description, balance_after) VALUES (?, ?, ?, DATE('now'), 'baki', ?, 'invoice', ?, 'ઓર્ડર નવી બાકી', (SELECT current_balance FROM members WHERE id = ? AND center_id = ?))\`, [tenantId, order.member_id, order.member_code, addAmt, 'BAKI-' + (order.order_no || order.id), order.member_id, tenantId]);
          }
        }`;

if (!content.includes(oldAdjust)) {
  console.error('Failed to locate oldAdjust');
  process.exit(1);
}
content = content.replace(oldAdjust, newAdjust);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Successfully updated orderController.js summary and adjustPayment methods with tenant scoping.');
