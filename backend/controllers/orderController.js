const db = require('../db/db');

// Helper to get current Indian Standard Time (Asia/Kolkata) date string YYYY-MM-DD
function getKolkataDate() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

class OrderController {
  /**
   * Helper to normalize a session string to 'morning' or 'evening'
   */
  static normalizeSessionValue(val) {
    if (val === undefined || val === null) {
      throw new Error("Session is required. Allowed values are 'morning' or 'evening'.");
    }
    if (typeof val !== 'string') {
      throw new Error(`Invalid session type '${typeof val}'. Expected string 'morning' or 'evening'.`);
    }
    const clean = val.trim().toLowerCase();
    if (clean === 'morning' || clean === 'સવાર' || clean === 'સ') {
      return 'morning';
    }
    if (clean === 'evening' || clean === 'સાંજ' || clean === 'બ') {
      return 'evening';
    }
    throw new Error(`Unsupported session value '${val}'. Allowed values are 'morning' or 'evening'.`);
  }

  /**
   * Strict validation & resolution of order session
   */
  static validateAndResolveSession({ body, member, isUpdate = false, existingOrder = null }) {
    const rawSession = body.session;
    const rawShift = body.shift;

    let requestedSession = null;

    if (rawSession !== undefined && rawShift !== undefined) {
      // Both supplied: both must be non-null and must match exactly
      if (rawSession === null || rawSession === '' || rawShift === null || rawShift === '') {
        throw new Error("Both session and shift were provided, but one or both are empty/null.");
      }
      const s1 = OrderController.normalizeSessionValue(rawSession);
      const s2 = OrderController.normalizeSessionValue(rawShift);
      if (s1 !== s2) {
        throw new Error(`Conflicting session parameters: session='${rawSession}' and shift='${rawShift}' do not match.`);
      }
      requestedSession = s1;
    } else if (rawSession !== undefined) {
      if (rawSession === null || rawSession === '') {
        throw new Error("Session was explicitly provided as empty or null.");
      }
      requestedSession = OrderController.normalizeSessionValue(rawSession);
    } else if (rawShift !== undefined) {
      if (rawShift === null || rawShift === '') {
        throw new Error("Shift was explicitly provided as empty or null.");
      }
      requestedSession = OrderController.normalizeSessionValue(rawShift);
    }

    if (isUpdate) {
      // For updates, if session/shift is omitted, preserve existing order session
      if (!requestedSession) {
        const existingSession = existingOrder.shift
          ? (existingOrder.shift.toLowerCase() === 'evening' ? 'evening' : 'morning')
          : 'morning';
        return existingSession;
      }
      // If supplied, must match existing session (session is immutable)
      const existingSession = existingOrder.shift
        ? (existingOrder.shift.toLowerCase() === 'evening' ? 'evening' : 'morning')
        : 'morning';
      if (requestedSession !== existingSession) {
        throw new Error(`Existing order session is immutable and cannot be changed from '${existingOrder.shift}' to '${requestedSession}'.`);
      }
      return requestedSession;
    }

    // For new order creation: session is mandatory
    if (!requestedSession) {
      throw new Error("Order session is required. Specify 'morning' or 'evening'.");
    }

    // Permanent customer shift validation
    const custShift = member ? (member.shift || '').trim() : '';
    if (!custShift) {
      throw new Error(`Customer ${member ? member.member_code : ''} does not have a registered shift. Orders cannot be booked for unconfigured customers.`);
    }

    if (member && member.shift_conflict_json) {
      throw new Error(`Customer ${member.member_code} has an unresolved shift conflict. Delivery updates and new orders are blocked until resolved in Customer Page.`);
    }

    if (custShift === 'સ' && requestedSession !== 'morning') {
      throw new Error(`Customer ${member.member_code} is registered for Morning shift only. Cannot place '${requestedSession}' order.`);
    }
    if (custShift === 'બ' && requestedSession !== 'evening') {
      throw new Error(`Customer ${member.member_code} is registered for Evening shift only. Cannot place '${requestedSession}' order.`);
    }
    if (custShift !== 'સ' && custShift !== 'બ' && custShift !== 'both') {
      throw new Error(`Customer has invalid registered shift '${custShift}'. Allowed customer shifts are 'સ', 'બ', or 'both'.`);
    }

    return requestedSession;
  }

  /**
   * Validate order items against authoritative products database
   */
  static validateOrderItems({ items, resolvedSession, fallbackSingleItem = null }) {
    let rawItems = Array.isArray(items) && items.length > 0 ? items : null;
    if (!rawItems && fallbackSingleItem && (fallbackSingleItem.productId || fallbackSingleItem.product_id)) {
      rawItems = [fallbackSingleItem];
    }

    if (!rawItems || rawItems.length === 0) {
      throw new Error("Order must contain at least one valid item.");
    }

    const validatedItems = [];
    let grandTotal = 0;
    let totalQty = 0;
    let totalCrates = 0;

    for (let i = 0; i < rawItems.length; i++) {
      const it = rawItems[i];
      if (!it || typeof it !== 'object') {
        throw new Error(`Item at index ${i} is invalid or malformed.`);
      }

      const pId = parseInt(it.productId || it.product_id || it.id, 10);
      if (!pId || isNaN(pId)) {
        throw new Error(`Item at index ${i} is missing a valid product ID.`);
      }

      const product = db.get("SELECT * FROM products WHERE id = ? AND is_active = 1", [pId]);
      if (!product) {
        throw new Error(`Product ID ${pId} was not found or is inactive.`);
      }

      const pouchesPerCrate = parseInt(product.pouches_per_crate, 10);
      if (!pouchesPerCrate || pouchesPerCrate <= 0 || !Number.isFinite(pouchesPerCrate)) {
        throw new Error(`Product ${product.name_gu} has invalid crate configuration (${product.pouches_per_crate}).`);
      }

      const authoritativeRate = parseFloat(product.rate) || 0;
      const baseQty = pouchesPerCrate;

      // Validate session multipliers if provided
      if (it.morningMultiplier !== undefined && it.morningMultiplier !== null) {
        const mm = Number(it.morningMultiplier);
        if (!Number.isFinite(mm) || mm < 0) {
          throw new Error(`Item ${product.name_gu}: morningMultiplier must be a finite non-negative number.`);
        }
        if (resolvedSession === 'evening' && mm > 0) {
          throw new Error(`Item ${product.name_gu}: evening order cannot contain positive morningMultiplier (${mm}).`);
        }
      }

      if (it.eveningMultiplier !== undefined && it.eveningMultiplier !== null) {
        const em = Number(it.eveningMultiplier);
        if (!Number.isFinite(em) || em < 0) {
          throw new Error(`Item ${product.name_gu}: eveningMultiplier must be a finite non-negative number.`);
        }
        if (resolvedSession === 'morning' && em > 0) {
          throw new Error(`Item ${product.name_gu}: morning order cannot contain positive eveningMultiplier (${em}).`);
        }
      }

      // Determine item multiplier & quantity
      let multiplier = 1;
      if (resolvedSession === 'morning' && it.morningMultiplier !== undefined && it.morningMultiplier !== null) {
        multiplier = Number(it.morningMultiplier);
      } else if (resolvedSession === 'evening' && it.eveningMultiplier !== undefined && it.eveningMultiplier !== null) {
        multiplier = Number(it.eveningMultiplier);
      } else if (it.orderMultiplier !== undefined && it.orderMultiplier !== null) {
        multiplier = Number(it.orderMultiplier);
      } else if (it.multiplier !== undefined && it.multiplier !== null) {
        multiplier = Number(it.multiplier);
      } else if (it.quantity !== undefined && it.quantity !== null) {
        multiplier = Number(it.quantity) / baseQty;
      }

      if (!Number.isFinite(multiplier) || multiplier <= 0) {
        throw new Error(`Item ${product.name_gu}: quantity/multiplier must be a finite positive number.`);
      }

      let quantity = multiplier * baseQty;
      if (it.finalQuantity !== undefined && it.finalQuantity !== null) {
        const fq = Number(it.finalQuantity);
        if (Number.isFinite(fq) && fq > 0) {
          quantity = fq;
        }
      } else if (it.quantity !== undefined && it.quantity !== null) {
        const q = Number(it.quantity);
        if (Number.isFinite(q) && q > 0) {
          quantity = q;
        }
      }

      const crates = quantity / pouchesPerCrate;
      const totalPrice = Math.round((quantity * authoritativeRate) * 100) / 100;

      validatedItems.push({
        productId: product.id,
        productCode: product.pack_type || '',
        productName: product.name_gu || product.name_en,
        nameGu: product.name_gu,
        nameEn: product.name_en,
        baseQuantity: baseQty,
        orderMultiplier: multiplier,
        morningMultiplier: resolvedSession === 'morning' ? multiplier : 0,
        eveningMultiplier: resolvedSession === 'evening' ? multiplier : 0,
        session: resolvedSession,
        quantity: quantity,
        unitPrice: authoritativeRate,
        rate: authoritativeRate,
        crates: crates,
        totalPrice: totalPrice,
        amount: totalPrice
      });

      grandTotal += totalPrice;
      totalQty += quantity;
      totalCrates += crates;
    }

    grandTotal = Math.round(grandTotal * 100) / 100;
    return { validatedItems, grandTotal, totalQty, totalCrates };
  }

  /**
   * Classify update request payload
   */
  static classifyUpdatePayload(body) {
    const keys = Object.keys(body);
    const deliveryFields = [
      'items', 'product_id', 'product_name', 'quantity', 'pouches', 'crates',
      'rate', 'amount', 'grand_total', 'grandTotal', 'order_multiplier',
      'orderMultiplier', 'base_quantity', 'baseQuantity', 'final_quantity',
      'finalQuantity', 'session', 'shift'
    ];
    const paymentFields = [
      'paid_amount', 'paidAmount', 'remaining_balance', 'remainingBalance',
      'type', 'amount', 'payment_mode', 'reference_no', 'notes', 'reason'
    ];

    const hasDelivery = keys.some(k => deliveryFields.includes(k));
    const hasPayment = keys.some(k => paymentFields.includes(k));

    if (hasDelivery && !hasPayment) return 'DELIVERY_UPDATE';
    if (hasPayment && !hasDelivery) return 'PAYMENT_ONLY_UPDATE';
    if (hasDelivery && hasPayment) return 'DELIVERY_UPDATE'; // mixed update handled with full delivery validation
    return 'UNSUPPORTED';
  }

  // Archive previous day orders into history
  static archivePreviousDayOrders(centerId = null, beforeDate = null) {
    if (centerId === null || centerId === undefined || centerId === '' || isNaN(parseInt(centerId, 10))) {
      throw new Error('Tenant identification (centerId) is required for archival. Global archival is rejected.');
    }
    const resolvedCenterId = parseInt(centerId, 10);
    const todayIST = beforeDate || getKolkataDate();
    try {
      const res = db.run(`
        UPDATE tempo_orders 
        SET is_archived = 1, archived_at = CURRENT_TIMESTAMP 
        WHERE order_date < ? 
          AND center_id = ?
          AND (is_archived = 0 OR is_archived IS NULL)
          AND is_deleted = 0
      `, [todayIST, resolvedCenterId]);

      const archivedCount = res?.changes || 0;
      if (archivedCount > 0) {
        console.log(`[Automatic Midnight Archive] Archived ${archivedCount} orders prior to ${todayIST} for center ${resolvedCenterId} into Order History.`);
      }
      return { success: true, todayIST, archivedCount, centerId: resolvedCenterId };
    } catch (err) {
      console.error('[Automatic Midnight Archive Error]', err);
      return { success: false, error: err.message };
    }
  }

  // GET /api/orders
  static list(req, res) {
    try {
      const isPlatformAdmin = ['super_admin', 'veronic_admin'].includes(req.user?.role);
      const tenantId = (isPlatformAdmin && req.centerId) ? req.centerId : req.user?.center_id;
      if (!tenantId) {
        return res.status(400).json({ success: false, message: 'Tenant identification required. Missing centerId.' });
      }

      const todayIST = getKolkataDate();
      const { type = 'active', date, session, member_id, search, limit = 500, offset = 0 } = req.query;

      let conditions = ['is_deleted = 0', 'center_id = ?'];
      let params = [tenantId];

      if (type === 'active') {
        conditions.push(`(order_date = ? OR order_date IS NULL) AND (is_archived = 0 OR is_archived IS NULL) AND status != 'completed'`);
        params.push(todayIST);
      } else if (type === 'history') {
        if (date) {
          conditions.push(`order_date = ?`);
          params.push(date);
        } else {
          conditions.push(`(order_date < ? OR is_archived = 1 OR status = 'completed')`);
          params.push(todayIST);
        }
      } else {
        if (date) {
          conditions.push(`order_date = ?`);
          params.push(date);
        }
      }

      if (session && session !== 'all') {
        const cleanSess = session.toLowerCase();
        if (cleanSess === 'morning' || cleanSess === 'સવાર' || cleanSess === 'સ') {
          conditions.push(`LOWER(shift) = 'morning'`);
        } else if (cleanSess === 'evening' || cleanSess === 'સાંજ' || cleanSess === 'બ') {
          conditions.push(`LOWER(shift) = 'evening'`);
        }
      }

      if (member_id) {
        conditions.push(`member_id = ?`);
        params.push(member_id);
      }

      if (search) {
        const q = `%${search.trim().toLowerCase()}%`;
        conditions.push(`(LOWER(member_name) LIKE ? OR LOWER(member_code) LIKE ? OR LOWER(product_name) LIKE ? OR LOWER(order_no) LIKE ?)`);
        params.push(q, q, q, q);
      }

      const whereClause = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

      const countRow = db.get(`SELECT COUNT(*) as count, COALESCE(SUM(COALESCE(grand_total, amount)), 0) as totalAmount, COALESCE(SUM(crates), 0) as totalCrates, COALESCE(SUM(quantity), 0) as totalQty FROM tempo_orders ${whereClause}`, params);

      const rawOrders = db.query(`
        SELECT * FROM tempo_orders 
        ${whereClause} 
        ORDER BY id DESC 
        LIMIT ? OFFSET ?
      `, [...params, parseInt(limit, 10), parseInt(offset, 10)]);

      const orders = rawOrders.map(o => {
        let items = [];
        if (o.items_json) {
          try { items = JSON.parse(o.items_json); } catch (e) { }
        }
        if (!items || items.length === 0) {
          items = [{
            productId: o.product_id,
            productCode: '',
            productName: o.product_name,
            quantity: o.final_quantity || o.quantity || 1,
            unitPrice: o.rate || 0,
            totalPrice: o.amount || 0
          }];
        }
        const gTotal = parseFloat(o.grand_total || o.amount || 0);
        const pAmt = parseFloat(o.paid_amount || 0);
        const rBal = parseFloat(o.remaining_balance !== null && o.remaining_balance !== undefined ? o.remaining_balance : (gTotal - pAmt));

        const normalizedSession = (o.shift || '').toLowerCase() === 'evening' ? 'evening' : 'morning';

        return {
          ...o,
          session: normalizedSession,
          orderId: o.order_no,
          customerId: o.member_code || ('CUST-' + o.member_id),
          customerName: o.member_name,
          items,
          totalItems: o.total_items || items.length,
          grandTotal: gTotal,
          paidAmount: pAmt,
          remainingBalance: rBal
        };
      });

      res.json({
        success: true,
        businessDateIST: todayIST,
        type,
        count: countRow?.count || 0,
        totalAmount: countRow?.totalAmount || 0,
        totalCrates: countRow?.totalCrates || 0,
        totalQty: countRow?.totalQty || 0,
        orders
      });
    } catch (err) {
      console.error('[OrderController.list Error]', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  // POST /api/orders (Creates ONE order document containing all items)
  static async create(req, res) {
    try {
      const isPlatformAdmin = ['super_admin', 'veronic_admin'].includes(req.user?.role);
      const tenantId = (isPlatformAdmin && req.centerId) ? req.centerId : req.user?.center_id;
      if (!tenantId) {
        return res.status(400).json({ success: false, message: 'Tenant identification required. Missing centerId.' });
      }

      const todayIST = getKolkataDate();
      const {
        order_no,
        orderId,
        member_id,
        member_code,
        member_name,
        customerName,
        mobile,
        village,
        items,
        paidAmount,
        paid_amount,
        remainingBalance,
        remaining_balance,
        status = 'pending',
        product_id,
        product_name,
        base_quantity,
        order_multiplier,
        final_quantity,
        quantity,
        rate,
        amount
      } = req.body;

      // Identify member from SQLite scoped to tenantId
      const targetMemberId = member_id || req.body.memberId || req.body.customerId;
      let member = null;
      if (targetMemberId) {
        member = db.get("SELECT * FROM members WHERE id = ? AND center_id = ? AND is_deleted = 0", [targetMemberId, tenantId]);
      } else if (member_code) {
        member = db.get("SELECT * FROM members WHERE member_code = ? AND center_id = ? AND is_deleted = 0", [member_code, tenantId]);
      } else if (member_name || customerName) {
        const name = (member_name || customerName).trim();
        member = db.get("SELECT * FROM members WHERE full_name = ? AND center_id = ? AND is_deleted = 0", [name, tenantId]);
      }

      if (!member) {
        return res.status(400).json({
          success: false,
          message: "A valid customer/member belonging to your center is required to create an order."
        });
      }

      // Strict session validation
      let resolvedSession;
      try {
        resolvedSession = OrderController.validateAndResolveSession({
          body: req.body,
          member,
          isUpdate: false
        });
      } catch (sessErr) {
        return res.status(400).json({ success: false, message: sessErr.message });
      }

      // Authoritative product and item validation
      let validatedResult;
      try {
        validatedResult = OrderController.validateOrderItems({
          items,
          resolvedSession,
          fallbackSingleItem: {
            productId: product_id,
            productName: product_name,
            baseQuantity: base_quantity,
            orderMultiplier: order_multiplier,
            finalQuantity: final_quantity || quantity,
            quantity: quantity,
            rate: rate,
            amount: amount
          }
        });
      } catch (itemErr) {
        return res.status(400).json({ success: false, message: itemErr.message });
      }

      const { validatedItems, grandTotal, totalQty, totalCrates } = validatedResult;

      const cleanOrderNo = order_no || orderId || ('ORD-' + Date.now().toString().slice(-6) + '-' + Math.floor(100 + Math.random() * 900));

      // Calculate paid and remaining balance cleanly
      const reqPaid = (paid_amount !== undefined && paid_amount !== null) ? paid_amount : paidAmount;
      const reqRemaining = (remaining_balance !== undefined && remaining_balance !== null) ? remaining_balance : remainingBalance;

      let paid = 0;
      let remaining = 0;

      if (reqRemaining !== undefined && reqRemaining !== null && reqRemaining !== '') {
        const numRem = Number(reqRemaining);
        if (Number.isFinite(numRem)) {
          remaining = Math.round(numRem * 100) / 100;
          paid = Math.round((grandTotal - remaining) * 100) / 100;
        } else {
          return res.status(400).json({ success: false, message: "Invalid remaining_balance value." });
        }
      } else if (reqPaid !== undefined && reqPaid !== null && reqPaid !== '') {
        const numPaid = Number(reqPaid);
        if (Number.isFinite(numPaid) && numPaid >= 0) {
          paid = Math.round(numPaid * 100) / 100;
          remaining = Math.round((grandTotal - paid) * 100) / 100;
        } else {
          return res.status(400).json({ success: false, message: "Invalid paid_amount value." });
        }
      } else {
        // Default: Full Jama, Zero Baki
        paid = grandTotal;
        remaining = 0;
      }

      const itemsJson = JSON.stringify(validatedItems);
      const firstItem = validatedItems[0] || {};
      const summaryProductName = validatedItems.length > 1
        ? `${validatedItems.length} Products (${firstItem.productName} + ${validatedItems.length - 1} more)`
        : (firstItem.productName || 'Milk Product');

      const dbShift = resolvedSession === 'evening' ? 'Evening' : 'Morning';
      const morningStatus = resolvedSession === 'morning' ? 'completed' : 'none';
      const eveningStatus = resolvedSession === 'evening' ? 'completed' : 'none';

      let orderDbId;

      // Atomic write transaction
      db.exec('BEGIN IMMEDIATE;');
      try {
        const insertRes = db.run(`
          INSERT INTO tempo_orders (
            center_id, order_no, member_id, member_code, member_name, mobile, village,
            shift, order_date, product_id, product_name, quantity, pouches,
            crates, rate, amount, status, is_archived, base_quantity, order_multiplier, final_quantity,
            items_json, total_items, grand_total, paid_amount, remaining_balance,
            morning_order_status, evening_order_status,
            created_at, updated_at
          ) VALUES (
            ?, ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?, 0, ?, ?, ?,
            ?, ?, ?, ?, ?,
            ?, ?,
            CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
          )
        `, [
          tenantId,
          cleanOrderNo,
          member.id,
          member.member_code,
          member.full_name,
          mobile || member.mobile || '',
          village || member.village || '',
          dbShift,
          todayIST,
          firstItem.productId,
          summaryProductName,
          totalQty,
          Math.round(totalQty),
          totalCrates,
          validatedItems.length === 1 ? firstItem.unitPrice : 0,
          grandTotal,
          remaining === 0 ? 'completed' : (status || 'pending'),
          firstItem.baseQuantity || 24,
          firstItem.orderMultiplier || 1,
          totalQty,
          itemsJson,
          validatedItems.length,
          grandTotal,
          paid,
          remaining,
          morningStatus,
          eveningStatus
        ]);
        orderDbId = insertRes.lastInsertRowid;

        // Record financial adjustments UNCLAMPED
        if (remaining !== 0 || paid > 0) {
          db.run(`
            UPDATE members SET
              current_balance = current_balance + ?,
              total_baki = total_baki + ?,
              total_jama = total_jama + ?,
              updated_at = CURRENT_TIMESTAMP
            WHERE id = ? AND center_id = ?
          `, [remaining, grandTotal, paid, member.id, tenantId]);

          db.run(`
            INSERT INTO payments (
              center_id, member_id, payment_date, amount, payment_mode, reference_no, notes, status
            ) VALUES (1, ?, DATE('now'), ?, 'cash', ?, 'ઓર્ડર ચુકવણી જમા', 'completed')
          `, [member.id, paid, 'PAY-' + cleanOrderNo]);

          db.run(`
            INSERT INTO customer_ledger (
              center_id, member_id, member_code, transaction_date, type, amount, reference_type, reference_no, description, balance_after
            ) VALUES (1, ?, ?, DATE('now'), 'jama', ?, 'payment', ?, 'ઓર્ડર ચુકવણી જમા', (SELECT current_balance FROM members WHERE id = ?))
          `, [member.id, member.member_code, paid, 'PAY-' + cleanOrderNo, member.id]);
        }

        db.exec('COMMIT;');
      } catch (dbErr) {
        db.exec('ROLLBACK;');
        throw dbErr;
      }

      const createdOrder = db.get('SELECT * FROM tempo_orders WHERE id = ?', [orderDbId]);
      if (createdOrder) {
        createdOrder.session = resolvedSession;
        createdOrder.items = validatedItems;
        createdOrder.orderId = createdOrder.order_no;
        createdOrder.customerId = createdOrder.member_code || ('CUST-' + createdOrder.member_id);
        createdOrder.customerName = createdOrder.member_name;
        createdOrder.totalItems = validatedItems.length;
        createdOrder.grandTotal = grandTotal;
        createdOrder.paidAmount = paid;
        createdOrder.remainingBalance = remaining;
      }

      // Background Sync to Firestore (preserving existing synchronization)
      try {
        const { createFirestoreDoc } = require('../scripts/sync-all-to-firestore');
        const firestoreOrderDoc = {
          orderId: cleanOrderNo,
          customerId: member.member_code,
          customerName: member.full_name,
          orderDate: todayIST,
          items: validatedItems,
          totalItems: validatedItems.length,
          grandTotal: grandTotal,
          paidAmount: paid,
          remainingBalance: remaining,
          shift: dbShift,
          session: resolvedSession,
          morningOrderStatus: morningStatus,
          eveningOrderStatus: eveningStatus,
          status: remaining === 0 ? 'completed' : (status || 'pending')
        };
        createFirestoreDoc("amrit_orders", "order_" + cleanOrderNo, firestoreOrderDoc).catch(() => { });
      } catch (e) { }

      res.status(201).json({
        success: true,
        message: 'Order created successfully.',
        order: createdOrder
      });
    } catch (err) {
      console.error('[OrderController.create Error]', err);
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // PUT /api/orders/:id (Update existing order)
  static async update(req, res) {
    try {
      const isPlatformAdmin = ['super_admin', 'veronic_admin'].includes(req.user?.role);
      const tenantId = (isPlatformAdmin && req.centerId) ? req.centerId : req.user?.center_id;
      if (!tenantId) {
        return res.status(400).json({ success: false, message: 'Tenant identification required. Missing centerId.' });
      }

      const { id } = req.params;
      const order = db.get("SELECT * FROM tempo_orders WHERE (id = ? OR order_no = ?) AND center_id = ? AND is_deleted = 0", [id, id, tenantId]);
      if (!order) {
        return res.status(404).json({ success: false, message: `Order '${id}' not found.` });
      }

      const member = db.get("SELECT * FROM members WHERE id = ? AND center_id = ? AND is_deleted = 0", [order.member_id, tenantId]);

      const updateType = OrderController.classifyUpdatePayload(req.body);
      if (updateType === 'UNSUPPORTED') {
        return res.status(400).json({ success: false, message: "Unsupported update payload. Must be payment or delivery fields." });
      }

      const todayIST = getKolkataDate();

      if (updateType === 'PAYMENT_ONLY_UPDATE') {
        const rawPaid = req.body.paid_amount !== undefined ? req.body.paid_amount : req.body.paidAmount;
        const reqPaid = rawPaid !== undefined ? rawPaid : order.paid_amount;
        const grandTotal = parseFloat(order.grand_total || order.amount || 0);

        if (reqPaid === null || !Number.isFinite(Number(reqPaid)) || Number(reqPaid) < 0) {
          return res.status(400).json({ success: false, message: "Valid paid_amount is required for payment update." });
        }

        const newPaid = Math.round(Number(reqPaid) * 100) / 100;
        const newRemaining = Math.round((grandTotal - newPaid) * 100) / 100;
        const oldPaid = parseFloat(order.paid_amount || 0);
        const deltaPaid = Math.round((newPaid - oldPaid) * 100) / 100;

        db.exec('BEGIN IMMEDIATE;');
        try {
          db.run(`
            UPDATE tempo_orders SET
              paid_amount = ?,
              remaining_balance = ?,
              status = ?,
              updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `, [newPaid, newRemaining, newRemaining === 0 ? 'completed' : 'pending', order.id]);

          if (deltaPaid !== 0 && member) {
            // Unclamped balance update
            db.run(`
              UPDATE members SET
                current_balance = current_balance - ?,
                total_jama = total_jama + ?,
                updated_at = CURRENT_TIMESTAMP
              WHERE id = ?
            `, [deltaPaid, deltaPaid > 0 ? deltaPaid : 0, member.id]);

            if (deltaPaid > 0) {
              db.run(`
                INSERT INTO payments (
                  center_id, member_id, payment_date, amount, payment_mode, reference_no, notes, status
                ) VALUES (1, ?, DATE('now'), ?, 'cash', ?, 'ઓર્ડર ચુકવણી અપડેટ', 'completed')
              `, [member.id, deltaPaid, 'PAY-' + order.order_no]);

              db.run(`
                INSERT INTO customer_ledger (
                  center_id, member_id, member_code, transaction_date, type, amount, reference_type, reference_no, description, balance_after
                ) VALUES (1, ?, ?, DATE('now'), 'jama', ?, 'payment', ?, 'ઓર્ડર ચુકવણી અપડેટ', (SELECT current_balance FROM members WHERE id = ?))
              `, [member.id, member.member_code, deltaPaid, 'PAY-' + order.order_no, member.id]);
            } else {
              db.run(`
                INSERT INTO customer_ledger (
                  center_id, member_id, member_code, transaction_date, type, amount, reference_type, reference_no, description, balance_after
                ) VALUES (1, ?, ?, DATE('now'), 'baki', ?, 'adjustment', ?, 'ઓર્ડર ચુકવણી એડજસ્ટમેન્ટ', (SELECT current_balance FROM members WHERE id = ?))
              `, [member.id, member.member_code, Math.abs(deltaPaid), 'ADJ-' + order.order_no, member.id]);
            }
          }

          db.exec('COMMIT;');
        } catch (dbErr) {
          db.exec('ROLLBACK;');
          throw dbErr;
        }

        const updatedOrder = db.get("SELECT * FROM tempo_orders WHERE id = ?", [order.id]);
        if (updatedOrder) {
          updatedOrder.session = (updatedOrder.shift || '').toLowerCase();
        }
        return res.json({
          success: true,
          message: "Order payment updated successfully.",
          order: updatedOrder
        });
      }

      // DELIVERY_UPDATE:
      // Block if customer has unresolved shift conflict
      if (member && member.shift_conflict_json) {
        return res.status(400).json({
          success: false,
          message: `Customer ${member.member_code} has an unresolved shift conflict. Delivery updates are blocked.`
        });
      }

      // Session immutability check
      let resolvedSession;
      try {
        resolvedSession = OrderController.validateAndResolveSession({
          body: req.body,
          member,
          isUpdate: true,
          existingOrder: order
        });
      } catch (sessErr) {
        return res.status(400).json({ success: false, message: sessErr.message });
      }

      // Validate items
      let validatedResult;
      try {
        validatedResult = OrderController.validateOrderItems({
          items: req.body.items,
          resolvedSession,
          fallbackSingleItem: {
            productId: req.body.product_id || order.product_id,
            quantity: req.body.quantity || order.quantity,
            rate: req.body.rate || order.rate,
            amount: req.body.amount || order.amount
          }
        });
      } catch (itemErr) {
        return res.status(400).json({ success: false, message: itemErr.message });
      }

      const { validatedItems, grandTotal, totalQty, totalCrates } = validatedResult;
      const itemsJson = JSON.stringify(validatedItems);
      const firstItem = validatedItems[0] || {};
      const summaryProductName = validatedItems.length > 1
        ? `${validatedItems.length} Products (${firstItem.productName} + ${validatedItems.length - 1} more)`
        : (firstItem.productName || 'Milk Product');

      const newPaid = parseFloat(order.paid_amount || 0);
      const newRemaining = Math.round((grandTotal - newPaid) * 100) / 100;

      db.exec('BEGIN IMMEDIATE;');
      try {
        db.run(`
          UPDATE tempo_orders SET
            product_id = ?,
            product_name = ?,
            quantity = ?,
            pouches = ?,
            crates = ?,
            rate = ?,
            amount = ?,
            grand_total = ?,
            paid_amount = ?,
            remaining_balance = ?,
            items_json = ?,
            total_items = ?,
            base_quantity = ?,
            order_multiplier = ?,
            final_quantity = ?,
            status = ?,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `, [
          firstItem.productId,
          summaryProductName,
          totalQty,
          Math.round(totalQty),
          totalCrates,
          validatedItems.length === 1 ? firstItem.unitPrice : 0,
          grandTotal,
          grandTotal,
          newPaid,
          newRemaining,
          itemsJson,
          validatedItems.length,
          firstItem.baseQuantity || 24,
          firstItem.orderMultiplier || 1,
          totalQty,
          newRemaining === 0 ? 'completed' : (order.status || 'pending'),
          order.id
        ]);
        db.exec('COMMIT;');
      } catch (dbErr) {
        db.exec('ROLLBACK;');
        throw dbErr;
      }

      const updatedOrder = db.get("SELECT * FROM tempo_orders WHERE id = ?", [order.id]);
      if (updatedOrder) {
        updatedOrder.session = (updatedOrder.shift || '').toLowerCase();
      }
      res.json({
        success: true,
        message: "Order updated successfully.",
        order: updatedOrder
      });
    } catch (err) {
      console.error('[OrderController.update Error]', err);
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // DELETE /api/orders/:id (Cancel / Delete Order & Reset Status)
  static delete(req, res) {
    try {
      const isPlatformAdmin = ['super_admin', 'veronic_admin'].includes(req.user?.role);
      const tenantId = (isPlatformAdmin && req.centerId) ? req.centerId : req.user?.center_id;
      if (!tenantId) {
        return res.status(400).json({ success: false, message: 'Tenant identification required. Missing centerId.' });
      }

      const { id } = req.params;
      const order = db.get('SELECT * FROM tempo_orders WHERE (id = ? OR order_no = ?) AND center_id = ? AND is_deleted = 0', [id, id, tenantId]);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found.' });
      }

      db.exec('BEGIN IMMEDIATE;');
      try {
        db.run('UPDATE tempo_orders SET is_deleted = 1, status = "cancelled", updated_at = CURRENT_TIMESTAMP WHERE id = ? AND center_id = ?', [order.id, tenantId]);

        // Adjust customer balance unclamped if order had remaining due
        if (order.member_id && order.remaining_balance > 0) {
          db.run('UPDATE members SET current_balance = current_balance - ?, total_baki = total_baki - ? WHERE id = ? AND center_id = ?', [order.remaining_balance, order.remaining_balance, order.member_id, tenantId]);
        }
        db.exec('COMMIT;');
      } catch (err) {
        db.exec('ROLLBACK;');
        throw err;
      }

      // Sync cancellation to Firestore in background
      try {
        const { createFirestoreDoc } = require('../scripts/sync-all-to-firestore');
        createFirestoreDoc("amrit_orders", "order_" + (order.order_no || order.id), {
          status: 'cancelled',
          is_deleted: true
        }).catch(() => { });
      } catch (e) { }

      res.json({ success: true, message: 'Order cancelled / deleted successfully and status reset.' });
    } catch (err) {
      console.error('[OrderController.delete Error]', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  // POST /api/orders/midnight-archive
  static midnightArchive(req, res) {
    try {
      // 1. Authentication check
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Authentication required. No verified user session.' });
      }
      if (req.user.status !== 'active') {
        return res.status(403).json({ success: false, message: 'Inactive user account.' });
      }

      const isPlatformAdmin = ['super_admin', 'veronic_admin'].includes(req.user.role);

      // Check for client-supplied cross-tenant headers or body values
      const clientHeaderCenter = req.headers['x-center-id'] || req.headers['x-distributor-id'];
      const clientBodyCenter = req.body?.center_id || req.body?.centerId || req.body?.distributor_id;
      const requestedCenterRaw = clientHeaderCenter || clientBodyCenter;

      let tenantId;
      if (isPlatformAdmin) {
        // Platform Super Admin can specify a tenant or fallback to authenticated center
        const candidate = requestedCenterRaw ? parseInt(requestedCenterRaw, 10) : (req.centerId || req.user.center_id);
        tenantId = candidate;
      } else {
        // Ordinary Center Admin / Distributor: client-supplied values MUST NOT override identity
        if (requestedCenterRaw !== undefined && requestedCenterRaw !== null && requestedCenterRaw !== '') {
          if (parseInt(requestedCenterRaw, 10) !== req.user.center_id) {
            return res.status(403).json({
              success: false,
              message: 'Access denied: Client-supplied tenant does not match authenticated identity. Cross-tenant archival is prohibited.'
            });
          }
        }
        tenantId = req.user.center_id;
      }

      if (!tenantId || isNaN(tenantId)) {
        return res.status(400).json({
          success: false,
          message: 'Missing or invalid tenant identity. Global archival is rejected.'
        });
      }

      // 2. Validate cutoff date
      const todayIST = getKolkataDate();
      let beforeDate = req.body?.before_date || req.body?.today_ist || req.headers['x-business-date'] || todayIST;

      if (typeof beforeDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(beforeDate)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid before_date format. Expected YYYY-MM-DD.'
        });
      }

      const [y, m, d] = beforeDate.split('-').map(Number);
      const parsedDate = new Date(y, m - 1, d);
      if (parsedDate.getFullYear() !== y || parsedDate.getMonth() !== m - 1 || parsedDate.getDate() !== d) {
        return res.status(400).json({
          success: false,
          message: 'Invalid before_date calendar value.'
        });
      }

      if (beforeDate > todayIST) {
        return res.status(400).json({
          success: false,
          message: `before_date cannot be in the future (today IST is ${todayIST}).`
        });
      }

      const result = OrderController.archivePreviousDayOrders(tenantId, beforeDate);
      if (!result.success) {
        return res.status(500).json(result);
      }
      return res.json(result);
    } catch (err) {
      console.error('[OrderController.midnightArchive Error]', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  // GET /api/orders/summary
  static summary(req, res) {
    try {
      const isPlatformAdmin = ['super_admin', 'veronic_admin'].includes(req.user?.role);
      const tenantId = (isPlatformAdmin && req.centerId) ? req.centerId : req.user?.center_id;
      if (!tenantId) {
        return res.status(400).json({ success: false, message: 'Tenant identification required. Missing centerId.' });
      }

      const todayIST = getKolkataDate();
      const activeSummary = db.get(`
        SELECT COUNT(*) as count, COALESCE(SUM(COALESCE(grand_total, amount)), 0) as totalAmount, COALESCE(SUM(crates), 0) as totalCrates, COALESCE(SUM(quantity), 0) as totalQty
        FROM tempo_orders
        WHERE center_id = ? AND (order_date = ? OR order_date IS NULL) AND (is_archived = 0 OR is_archived IS NULL) AND status != 'completed' AND is_deleted = 0
      `, [tenantId, todayIST]);

      const historySummary = db.get(`
        SELECT COUNT(*) as count, COALESCE(SUM(COALESCE(grand_total, amount)), 0) as totalAmount
        FROM tempo_orders
        WHERE center_id = ? AND (order_date < ? OR is_archived = 1 OR status = 'completed') AND is_deleted = 0
      `, [tenantId, todayIST]);

      const availableDates = db.query(`
        SELECT DISTINCT order_date 
        FROM tempo_orders 
        WHERE center_id = ? AND is_deleted = 0 
        ORDER BY order_date DESC
      `, [tenantId]).map(r => r.order_date).filter(Boolean);

      res.json({
        success: true,
        todayIST,
        active: {
          count: activeSummary?.count || 0,
          totalAmount: activeSummary?.totalAmount || 0,
          totalCrates: activeSummary?.totalCrates || 0,
          totalQty: activeSummary?.totalQty || 0
        },
        history: {
          count: historySummary?.count || 0,
          totalAmount: historySummary?.totalAmount || 0
        },
        availableDates
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  }

  // POST /api/orders/:id/payment (Adjust Jama / Baki on existing order)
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
            db.run(`INSERT INTO payments (center_id, member_id, payment_date, amount, payment_mode, reference_no, notes, status) VALUES (?, ?, DATE('now'), ?, 'cash', ?, 'ઓર્ડર ચુકવણી જમા', 'completed')`, [tenantId, order.member_id, payAmt, 'PAY-' + (order.order_no || order.id)]);
            db.run(`INSERT INTO customer_ledger (center_id, member_id, member_code, transaction_date, type, amount, reference_type, reference_no, description, balance_after) VALUES (?, ?, ?, DATE('now'), 'jama', ?, 'payment', ?, 'ઓર્ડર ચુકવણી જમા', (SELECT current_balance FROM members WHERE id = ? AND center_id = ?))`, [tenantId, order.member_id, order.member_code, payAmt, 'PAY-' + (order.order_no || order.id), order.member_id, tenantId]);
          }
        } else {
          // Add baki: increases remaining, reduces paid
          const addAmt = Math.min(currentPaid, num);
          newRemaining = Math.min(grandTotal, currentRemaining + addAmt);
          newPaid = Math.max(0, grandTotal - newRemaining);

          // Increase member balance UNCLAMPED
          if (order.member_id && addAmt > 0) {
            db.run('UPDATE members SET current_balance = current_balance + ?, total_baki = total_baki + ? WHERE id = ? AND center_id = ?', [addAmt, addAmt, order.member_id, tenantId]);
            db.run(`INSERT INTO customer_ledger (center_id, member_id, member_code, transaction_date, type, amount, reference_type, reference_no, description, balance_after) VALUES (?, ?, ?, DATE('now'), 'baki', ?, 'invoice', ?, 'ઓર્ડર નવી બાકી', (SELECT current_balance FROM members WHERE id = ? AND center_id = ?))`, [tenantId, order.member_id, order.member_code, addAmt, 'BAKI-' + (order.order_no || order.id), order.member_id, tenantId]);
          }
        }

        const newStatus = newRemaining === 0 ? 'completed' : 'pending';
        db.run('UPDATE tempo_orders SET paid_amount = ?, remaining_balance = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [newPaid, newRemaining, newStatus, order.id]);

        db.exec('COMMIT;');
      } catch (dbErr) {
        db.exec('ROLLBACK;');
        throw dbErr;
      }

      const newStatus = newRemaining === 0 ? 'completed' : 'pending';

      // Sync updated order to Firestore in background
      try {
        const { createFirestoreDoc } = require('../scripts/sync-all-to-firestore');
        createFirestoreDoc("amrit_orders", "order_" + (order.order_no || order.id), {
          paidAmount: newPaid,
          remainingBalance: newRemaining,
          status: newStatus,
          updatedAt: new Date().toISOString()
        }).catch(() => { });
      } catch (e) { }

      res.json({
        success: true,
        message: 'Order balance updated successfully.',
        order: {
          ...order,
          paid_amount: newPaid,
          paidAmount: newPaid,
          remaining_balance: newRemaining,
          remainingBalance: newRemaining,
          status: newStatus
        }
      });
    } catch (err) {
      console.error('[OrderController.adjustPayment Error]', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }
}

module.exports = OrderController;
