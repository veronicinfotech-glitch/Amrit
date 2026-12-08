const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const admin = require("firebase-admin");

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

// Helper: Get current IST date string YYYY-MM-DD
function getKolkataDate() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

// Helper: Resolve trusted user & distributor context
async function getCallerContext(auth) {
  if (!auth || !auth.uid) {
    throw new HttpsError("unauthenticated", "Authentication required.");
  }
  const userDoc = await db.collection("users").doc(auth.uid).get();
  if (!userDoc.exists) {
    throw new HttpsError("permission-denied", "User profile not found.");
  }
  const userData = userDoc.data();
  if (userData.status === "inactive") {
    throw new HttpsError("permission-denied", "Account is inactive.");
  }
  return {
    uid: auth.uid,
    email: auth.token.email || userData.email,
    role: userData.role || "distributor",
    distributorId: userData.distributor_id || null,
    fullName: userData.full_name || userData.username || "User"
  };
}

/**
 * 1. createOrder
 * Server-side validated order placement with atomic balance & ledger updates.
 */
exports.createOrder = onCall({ cors: true }, async (request) => {
  const caller = await getCallerContext(request.auth);
  const data = request.data || {};

  // Resolve target distributor ID
  let targetDistributorId = caller.distributorId;
  if (caller.role === "admin" && data.distributor_id) {
    targetDistributorId = data.distributor_id;
  }
  if (!targetDistributorId) {
    throw new HttpsError("failed-precondition", "No distributor ID associated with this account.");
  }

  const {
    customer_id,
    session,
    order_date,
    items,
    paid_amount = 0,
    payment_mode = "cash",
    idempotency_key
  } = data;

  if (!customer_id) throw new HttpsError("invalid-argument", "Customer ID is required.");
  if (!session || !["morning", "evening"].includes(session.toLowerCase())) {
    throw new HttpsError("invalid-argument", "Session must be 'morning' or 'evening'.");
  }
  if (!Array.isArray(items) || items.length === 0) {
    throw new HttpsError("invalid-argument", "Order must contain at least one item.");
  }

  const cleanSession = session.toLowerCase();
  const todayIST = getKolkataDate();
  const effectiveDate = order_date || todayIST;

  // Check idempotency if key provided
  if (idempotency_key) {
    const existingSnap = await db.collection("orders")
      .where("idempotency_key", "==", idempotency_key)
      .limit(1)
      .get();
    if (!existingSnap.empty) {
      return { success: true, order: existingSnap.docs[0].data(), duplicate: true };
    }
  }

  // Find customer assignment
  const assignmentSnap = await db.collection("distributor_customers")
    .where("distributor_id", "==", targetDistributorId)
    .where("customer_id", "==", customer_id)
    .limit(1)
    .get();

  if (assignmentSnap.empty) {
    throw new HttpsError("not-found", `Customer ${customer_id} is not assigned to distributor ${targetDistributorId}.`);
  }

  const assignmentDoc = assignmentSnap.docs[0];
  const assignment = assignmentDoc.data();

  if (assignment.status === "inactive") {
    throw new HttpsError("failed-precondition", "This customer is currently inactive in your list.");
  }

  // Validate permanent shift rule
  const custShift = (assignment.shift || "").trim();
  if (!custShift) {
    throw new HttpsError("failed-precondition", "Customer shift is unconfigured. Please configure shift in Customer page.");
  }
  if (custShift === "સ" && cleanSession !== "morning") {
    throw new HttpsError("failed-precondition", "This customer is registered for Morning shift only.");
  }
  if (custShift === "બ" && cleanSession !== "evening") {
    throw new HttpsError("failed-precondition", "This customer is registered for Evening shift only.");
  }

  // Validate items against authoritative products catalogue
  let totalOrderAmount = 0;
  const validatedItems = [];

  for (const itm of items) {
    const pId = String(itm.productId || itm.product_id || itm.id);
    const prodDoc = await db.collection("products").doc(pId).get();
    if (!prodDoc.exists) {
      throw new HttpsError("not-found", `Product ID ${pId} not found in catalogue.`);
    }
    const prod = prodDoc.data();
    if (prod.is_active === false) {
      throw new HttpsError("failed-precondition", `Product '${prod.name_gu || pId}' is inactive.`);
    }

    const officialRate = parseFloat(prod.retailer || prod.rate || prod.mrp);
    if (isNaN(officialRate) || officialRate <= 0) {
      throw new HttpsError("failed-precondition", `Retailer price missing for product '${prod.name_gu}'.`);
    }

    const mult = parseFloat(itm.multiplier || 1);
    const baseQty = parseFloat(prod.base_quantity || itm.baseQuantity || 1);
    const finalQty = parseFloat(itm.finalQuantity || itm.quantity || (mult * baseQty));
    const itemTotal = Math.round(finalQty * officialRate * 100) / 100;

    totalOrderAmount += itemTotal;
    validatedItems.push({
      productId: Number(pId) || pId,
      productCode: prod.product_code || "",
      productName: prod.name_gu || prod.name_en || "",
      nameEn: prod.name_en || "",
      multiplier: mult,
      baseQuantity: baseQty,
      quantity: finalQty,
      pouches: finalQty,
      crates: Math.round((finalQty / baseQty) * 100) / 100,
      rate: officialRate,
      amount: itemTotal
    });
  }

  totalOrderAmount = Math.round(totalOrderAmount * 100) / 100;
  const cleanPaid = Math.min(totalOrderAmount, Math.max(0, parseFloat(paid_amount) || 0));
  const remainingBal = Math.round((totalOrderAmount - cleanPaid) * 100) / 100;

  // BLOCK balance-affecting operations on customer with unresolved financial conflict
  if (assignment.has_unresolved_financial_conflict) {
    if (remainingBal > 0) {
      throw new HttpsError(
        "failed-precondition",
        "This customer has an unresolved historical balance conflict under audit. Credit / Baki order creation is strictly blocked until reviewed."
      );
    }
  }

  // Execute atomic write transaction
  const orderRef = db.collection("orders").doc();
  const orderId = orderRef.id;
  const orderNo = `ORD-${targetDistributorId}-${Date.now().toString().slice(-6)}`;

  const orderData = {
    id: orderId,
    order_no: orderNo,
    distributor_id: targetDistributorId,
    customer_id: customer_id,
    customer_code: assignment.customer_code || "",
    customer_name: assignment.customer_name || "",
    session: cleanSession,
    order_date: effectiveDate,
    items: validatedItems,
    total_items: validatedItems.length,
    grand_total: totalOrderAmount,
    amount: totalOrderAmount,
    paid_amount: cleanPaid,
    remaining_balance: remainingBal,
    status: "active",
    is_archived: 0,
    created_by: caller.uid,
    created_at: admin.firestore.FieldValue.serverTimestamp(),
    updated_at: admin.firestore.FieldValue.serverTimestamp()
  };
  if (idempotency_key) orderData.idempotency_key = idempotency_key;

  await db.runTransaction(async (t) => {
    // 1. Write order
    t.set(orderRef, orderData);

    // 2. Update customer balance in distributor_customers
    const currentBal = parseFloat(assignment.current_balance || 0);
    const newBal = Math.round((currentBal + remainingBal) * 100) / 100;
    const newBaki = Math.round(((parseFloat(assignment.total_baki || 0)) + totalOrderAmount) * 100) / 100;
    const newJama = Math.round(((parseFloat(assignment.total_jama || 0)) + cleanPaid) * 100) / 100;

    t.update(assignmentDoc.ref, {
      current_balance: newBal,
      total_baki: newBaki,
      total_jama: newJama,
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    });

    // 3. Ledger entry for order bill (Baki)
    const ledgerRef = db.collection("customer_ledger").doc();
    t.set(ledgerRef, {
      id: ledgerRef.id,
      distributor_id: targetDistributorId,
      customer_id: customer_id,
      customer_code: assignment.customer_code || "",
      transaction_date: effectiveDate,
      type: "baki",
      amount: totalOrderAmount,
      reference_type: "order",
      reference_no: orderNo,
      description: `ઓર્ડર બિલ (${cleanSession === "morning" ? "સવાર" : "સાંજ"})`,
      balance_after: Math.round((currentBal + totalOrderAmount) * 100) / 100,
      created_by: caller.uid,
      created_at: admin.firestore.FieldValue.serverTimestamp()
    });

    // 4. Payment & Ledger entry if paid
    if (cleanPaid > 0) {
      const payRef = db.collection("payments").doc();
      t.set(payRef, {
        id: payRef.id,
        distributor_id: targetDistributorId,
        customer_id: customer_id,
        payment_date: effectiveDate,
        amount: cleanPaid,
        payment_mode: payment_mode,
        reference_no: orderNo,
        notes: "ઓર્ડર સમયે રોકડ/UPI ચુકવણી",
        created_by: caller.uid,
        created_at: admin.firestore.FieldValue.serverTimestamp()
      });

      const payLedgerRef = db.collection("customer_ledger").doc();
      t.set(payLedgerRef, {
        id: payLedgerRef.id,
        distributor_id: targetDistributorId,
        customer_id: customer_id,
        customer_code: assignment.customer_code || "",
        transaction_date: effectiveDate,
        type: "jama",
        amount: cleanPaid,
        reference_type: "payment",
        reference_no: orderNo,
        description: "ઓર્ડર ચુકવણી જમા",
        balance_after: newBal,
        created_by: caller.uid,
        created_at: admin.firestore.FieldValue.serverTimestamp()
      });
    }

    // 5. Audit Log
    const auditRef = db.collection("audit_logs").doc();
    t.set(auditRef, {
      id: auditRef.id,
      actor_uid: caller.uid,
      actor_email: caller.email,
      distributor_id: targetDistributorId,
      action: "order_create",
      target_type: "orders",
      target_id: orderId,
      details: { orderNo, customer_id, total: totalOrderAmount, session: cleanSession },
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });
  });

  return { success: true, order: orderData };
});

/**
 * 2. manageCustomerAssignment
 * Handles customer assignment lifecycle: add_private, deactivate, reactivate, update_shift.
 */
exports.manageCustomerAssignment = onCall({ cors: true }, async (request) => {
  const caller = await getCallerContext(request.auth);
  const { action, customer_id, data: payload = {} } = request.data || {};

  let targetDistributorId = caller.distributorId;
  if (caller.role === "admin" && payload.distributor_id) {
    targetDistributorId = payload.distributor_id;
  }
  if (!targetDistributorId) {
    throw new HttpsError("failed-precondition", "No distributor ID associated with this account.");
  }

  if (action === "add_private") {
    // Add private customer owned solely by this distributor
    const { name, mobile = "", village = "", shift = "", selected_products = [1, 2, 3] } = payload;
    if (!name || !name.trim()) throw new HttpsError("invalid-argument", "Customer name is required.");

    const newCustId = `PRIV-${Date.now().toString().slice(-6)}`;
    const custCountSnap = await db.collection("distributor_customers")
      .where("distributor_id", "==", targetDistributorId)
      .count()
      .get();
    const custNum = custCountSnap.data().count + 1;
    const custCode = `CUST-${String(custNum).padStart(4, "0")}`;

    const docRef = db.collection("distributor_customers").doc(`${targetDistributorId}_${newCustId}`);
    const record = {
      id: `${targetDistributorId}_${newCustId}`,
      distributor_id: targetDistributorId,
      customer_id: newCustId,
      customer_code: custCode,
      customer_name: name.trim(),
      mobile: mobile.trim(),
      village: village.trim(),
      shift: shift || "",
      is_private: true,
      status: "active",
      current_balance: 0,
      total_jama: 0,
      total_baki: 0,
      selected_products: selected_products,
      show_in_home: true,
      created_by: caller.uid,
      created_at: admin.firestore.FieldValue.serverTimestamp(),
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    };
    await docRef.set(record);
    return { success: true, customer: record };
  }

  if (action === "deactivate_default" || action === "remove") {
    // Soft remove: deactivates assignment for this distributor only!
    if (!customer_id) throw new HttpsError("invalid-argument", "Customer ID is required.");
    const docRef = db.collection("distributor_customers").doc(`${targetDistributorId}_${customer_id}`);
    const doc = await docRef.get();
    if (!doc.exists) {
      throw new HttpsError("not-found", "Customer assignment not found.");
    }
    await docRef.update({
      status: "inactive",
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    });
    return { success: true, message: "Customer removed from your active list." };
  }

  if (action === "reactivate_default" || action === "restore") {
    if (!customer_id) throw new HttpsError("invalid-argument", "Customer ID is required.");
    const docRef = db.collection("distributor_customers").doc(`${targetDistributorId}_${customer_id}`);
    const doc = await docRef.get();
    if (!doc.exists) {
      throw new HttpsError("not-found", "Customer assignment not found.");
    }
    await docRef.update({
      status: "active",
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    });
    return { success: true, message: "Customer reactivated in your active list." };
  }

  if (action === "update_shift") {
    if (!customer_id) throw new HttpsError("invalid-argument", "Customer ID is required.");
    const { shift } = payload;
    const allowed = ["સ", "બ", "both", ""];
    if (shift !== undefined && !allowed.includes(shift)) {
      throw new HttpsError("invalid-argument", "Shift must be 'સ', 'બ', 'both', or empty string.");
    }
    const docRef = db.collection("distributor_customers").doc(`${targetDistributorId}_${customer_id}`);
    await docRef.update({
      shift: shift || "",
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    });
    return { success: true, shift: shift || "" };
  }

  throw new HttpsError("invalid-argument", `Unsupported action '${action}'.`);
});

/**
 * 3. recordPayment
 * Records a customer payment, updates ledger and balance.
 */
exports.recordPayment = onCall({ cors: true }, async (request) => {
  const caller = await getCallerContext(request.auth);
  const { customer_id, amount, payment_mode = "cash", notes = "", idempotency_key } = request.data || {};

  let targetDistributorId = caller.distributorId;
  if (caller.role === "admin" && request.data.distributor_id) {
    targetDistributorId = request.data.distributor_id;
  }

  const numAmount = parseFloat(amount);
  if (isNaN(numAmount) || numAmount <= 0) {
    throw new HttpsError("invalid-argument", "Amount must be a positive number.");
  }

  // Idempotency check
  if (idempotency_key) {
    const existingSnap = await db.collection("payments")
      .where("idempotency_key", "==", idempotency_key)
      .limit(1)
      .get();
    if (!existingSnap.empty) {
      return { success: true, payment: existingSnap.docs[0].data(), duplicate: true };
    }
  }

  const assignmentRef = db.collection("distributor_customers").doc(`${targetDistributorId}_${customer_id}`);
  const assignmentDoc = await assignmentRef.get();
  if (!assignmentDoc.exists) {
    throw new HttpsError("not-found", "Customer assignment not found.");
  }

  const assignment = assignmentDoc.data();

  // BLOCK payments on customer with unresolved financial conflict
  if (assignment.has_unresolved_financial_conflict) {
    throw new HttpsError(
      "failed-precondition",
      "This customer has an unresolved financial conflict under audit. Payments and balance-affecting operations are strictly blocked."
    );
  }

  const currentBal = parseFloat(assignment.current_balance || 0);
  const newBal = Math.round((currentBal - numAmount) * 100) / 100;
  const newJama = Math.round(((parseFloat(assignment.total_jama || 0)) + numAmount) * 100) / 100;

  const todayIST = getKolkataDate();
  const payRef = db.collection("payments").doc();
  const ledgerRef = db.collection("customer_ledger").doc();

  const payData = {
    id: payRef.id,
    distributor_id: targetDistributorId,
    customer_id: customer_id,
    payment_date: todayIST,
    amount: numAmount,
    payment_mode: payment_mode,
    reference_no: `PAY-${Date.now().toString().slice(-6)}`,
    notes: notes || "રોકડ/UPI ચુકવણી",
    created_by: caller.uid,
    created_at: admin.firestore.FieldValue.serverTimestamp()
  };
  if (idempotency_key) payData.idempotency_key = idempotency_key;

  await db.runTransaction(async (t) => {
    t.update(assignmentRef, {
      current_balance: newBal,
      total_jama: newJama,
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    });

    t.set(payRef, payData);

    t.set(ledgerRef, {
      id: ledgerRef.id,
      distributor_id: targetDistributorId,
      customer_id: customer_id,
      customer_code: assignment.customer_code || "",
      transaction_date: todayIST,
      type: "jama",
      amount: numAmount,
      reference_type: "payment",
      reference_no: payRef.id,
      description: notes || "રોકડ જમા રકમ",
      balance_after: newBal,
      created_by: caller.uid,
      created_at: admin.firestore.FieldValue.serverTimestamp()
    });
  });

  return { success: true, new_balance: newBal };
});

/**
 * 4. initializeDistributorAssignments
 * Initializes the 33 default shops for a distributor. Idempotent.
 */
exports.initializeDistributorAssignments = onCall({ cors: true }, async (request) => {
  const caller = await getCallerContext(request.auth);
  let targetDistributorId = caller.distributorId;
  if (caller.role === "admin" && request.data?.distributor_id) {
    targetDistributorId = request.data.distributor_id;
  }
  if (!targetDistributorId) {
    throw new HttpsError("failed-precondition", "No distributor ID specified.");
  }

  const defaultShopsSnap = await db.collection("default_customers").get();
  if (defaultShopsSnap.empty) {
    return { success: false, message: "Default customers collection is empty." };
  }

  const batch = db.batch();
  let initializedCount = 0;

  for (const doc of defaultShopsSnap.docs) {
    const shop = doc.data();
    const docId = `${targetDistributorId}_${shop.id}`;
    const assignRef = db.collection("distributor_customers").doc(docId);
    const existing = await assignRef.get();

    if (!existing.exists) {
      batch.set(assignRef, {
        id: docId,
        distributor_id: targetDistributorId,
        customer_id: shop.id,
        customer_code: shop.shop_code || `CUST-${String(shop.id).padStart(4, "0")}`,
        customer_name: shop.name,
        mobile: shop.mobile || "",
        village: shop.village || "",
        bank_name: shop.bank_name || "",
        default_milk_type: shop.default_milk_type || "cow",
        shift: shop.default_shift || "",
        is_private: false,
        status: "active",
        current_balance: shop.opening_balance || 0,
        total_jama: 0,
        total_baki: 0,
        selected_products: shop.selected_products || [1, 2, 3, 5],
        show_in_home: true,
        created_at: admin.firestore.FieldValue.serverTimestamp(),
        updated_at: admin.firestore.FieldValue.serverTimestamp()
      });
      initializedCount++;
    }
  }

  if (initializedCount > 0) {
    await batch.commit();
  }

  return { success: true, initializedCount, totalDefaultShops: defaultShopsSnap.size };
});

/**
 * 5. archiveMidnightOrders
 * Scheduled Daily Midnight IST Archiver (Runs at 00:00 AM IST every night).
 * 
 * Safety & Preservation Guarantees:
 * - Schedule: "0 0 * * *" with timeZone: "Asia/Kolkata"
 * - Idempotent: Only updates unarchived past orders (is_archived == 0 / false); re-runs do not duplicate.
 * - Non-destructive: Never deletes historical orders (delete() is forbidden).
 * - Zero Financial Mutation: Does not create, modify, or duplicate ledger entries, payments, or customer balances.
 * - Identity Preservation: Keeps distributor_id, customer_id, order_no, session, items, amounts, and dates intact.
 */
exports.archiveMidnightOrders = onSchedule(
  {
    schedule: "0 0 * * *",
    timeZone: "Asia/Kolkata"
  },
  async (event) => {
    const todayIST = getKolkataDate();
    console.log(`[Midnight Archival] Starting automated midnight archival for orders prior to ${todayIST} (Asia/Kolkata)...`);

    let totalArchived = 0;
    const batchSize = 400; // Safe threshold well within Firestore 500 operations per batch

    while (true) {
      // Find past orders that are not yet archived (numeric 0)
      const pastOrdersSnap = await db.collection("orders")
        .where("order_date", "<", todayIST)
        .where("is_archived", "==", 0)
        .limit(batchSize)
        .get();

      if (pastOrdersSnap.empty) {
        break;
      }

      const batch = db.batch();
      pastOrdersSnap.forEach((doc) => {
        const orderData = doc.data() || {};
        const updatePayload = {
          is_archived: 1,
          archived_at: admin.firestore.FieldValue.serverTimestamp()
        };
        // Transition 'active' orders to 'completed'; preserve cancelled or existing statuses intact
        if (orderData.status === "active") {
          updatePayload.status = "completed";
        }
        batch.update(doc.ref, updatePayload);
      });

      await batch.commit();
      totalArchived += pastOrdersSnap.size;

      // If fewer than batchSize retrieved, we have processed the last page
      if (pastOrdersSnap.size < batchSize) {
        break;
      }
    }

    // Secondary pass for any boolean false legacy records
    const legacySnap = await db.collection("orders")
      .where("order_date", "<", todayIST)
      .where("is_archived", "==", false)
      .limit(batchSize)
      .get();

    if (!legacySnap.empty) {
      const legacyBatch = db.batch();
      legacySnap.forEach((doc) => {
        const orderData = doc.data() || {};
        const updatePayload = {
          is_archived: 1,
          archived_at: admin.firestore.FieldValue.serverTimestamp()
        };
        if (orderData.status === "active") {
          updatePayload.status = "completed";
        }
        legacyBatch.update(doc.ref, updatePayload);
      });
      await legacyBatch.commit();
      totalArchived += legacySnap.size;
    }

    console.log(`[Midnight Archival] Complete. Total orders archived: ${totalArchived} for date ${todayIST}.`);
    return { success: true, date: todayIST, total_archived: totalArchived };
  }
);

