require("dotenv").config();
const path = require("path");
const db = require("../db/db");

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "amrit-c0ccf";
const BASE_URL = "https://firestore.googleapis.com/v1/projects/" + PROJECT_ID + "/databases/(default)/documents";

function toFirestoreDoc(data) {
  const fields = {};
  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) {
      fields[key] = { nullValue: null };
    } else if (typeof value === "string") {
      fields[key] = { stringValue: value };
    } else if (typeof value === "number") {
      if (Number.isInteger(value)) {
        fields[key] = { integerValue: value.toString() };
      } else {
        fields[key] = { doubleValue: value };
      }
    } else if (typeof value === "boolean") {
      fields[key] = { booleanValue: value };
    } else if (Array.isArray(value)) {
      fields[key] = {
        arrayValue: {
          values: value.map(v => typeof v === "object" ? { mapValue: toFirestoreDoc(v) } : { stringValue: String(v) })
        }
      };
    } else if (typeof value === "object") {
      fields[key] = { mapValue: toFirestoreDoc(value) };
    }
  }
  return { fields };
}

async function createFirestoreDoc(collection, docId, data) {
  const url = BASE_URL + "/" + collection + "/" + docId;
  try {
    const res = await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(toFirestoreDoc(data))
    });
    return res.ok;
  } catch (err) {
    console.error("❌ [Network Error] " + collection + "/" + docId + ":", err.message);
    return false;
  }
}

async function syncAllData() {
  console.log("===============================================================");
  console.log("🚀 [5-HOUR AUTO-SYNC] SQLITE TO FIRESTORE DIRECT SYNC: " + PROJECT_ID);
  console.log("===============================================================");

  let stats = { centers: 0, members: 0, entries: 0, products: 0, payments: 0, ledger: 0, orders: 0 };

  try {
    const centers = db.query("SELECT * FROM milk_centers");
    for (const c of centers) {
      await createFirestoreDoc("amrit_centers", "center_" + c.id, c);
      stats.centers++;
    }

    const members = db.query("SELECT * FROM members WHERE is_deleted = 0");
    for (const m of members) {
      await createFirestoreDoc("amrit_members", "member_" + m.member_code, m);
      stats.members++;
    }

    const products = db.query("SELECT * FROM products WHERE is_active = 1");
    for (const p of products) {
      await createFirestoreDoc("amrit_products", "prod_" + p.id, p);
      stats.products++;
    }

    const collections = db.query("SELECT * FROM milk_collections WHERE is_deleted = 0 LIMIT 100");
    for (const col of collections) {
      await createFirestoreDoc("amrit_entries", "entry_" + col.id, col);
      stats.entries++;
    }

    const payments = db.query("SELECT * FROM payments WHERE is_deleted = 0 LIMIT 100");
    for (const pay of payments) {
      await createFirestoreDoc("amrit_payments", "pay_" + pay.id, pay);
      stats.payments++;
    }

    const ledger = db.query("SELECT * FROM customer_ledger ORDER BY id DESC LIMIT 100");
    for (const led of ledger) {
      await createFirestoreDoc("amrit_customer_ledger", "led_" + led.id, led);
      stats.ledger++;
    }

    const orders = db.query("SELECT * FROM tempo_orders WHERE is_deleted = 0 ORDER BY id DESC LIMIT 200");
    for (const ord of orders) {
      let items = [];
      if (ord.items_json) {
        try { items = JSON.parse(ord.items_json); } catch(e) {}
      }
      if (!items || items.length === 0) {
        items = [{
          productCode: '',
          productName: ord.product_name,
          quantity: ord.final_quantity || ord.quantity || 1,
          unitPrice: ord.rate || 0,
          totalPrice: ord.amount || 0
        }];
      }

      const formattedItems = items.map(it => ({
        productCode: it.productCode || it.code || '',
        productName: it.productName || it.nameGu || 'Product',
        quantity: parseFloat(it.quantity) || 1,
        unitPrice: parseFloat(it.unitPrice || it.rate) || 0,
        totalPrice: parseFloat(it.totalPrice || it.amount) || 0
      }));

      const grandTotal = parseFloat(ord.grand_total || ord.amount || 0);
      const remainingBalance = parseFloat(ord.remaining_balance !== null && ord.remaining_balance !== undefined ? ord.remaining_balance : 0);
      const paidAmount = parseFloat(ord.paid_amount !== null && ord.paid_amount !== undefined ? ord.paid_amount : Math.max(0, grandTotal - remainingBalance));

      // EXACT STRUCTURE FROM SECTION 3 OF MASTER PROMPT:
      const firestoreOrderDoc = {
        orderId: ord.order_no || ('ORD-' + ord.id),
        customerId: ord.member_code || ('CUST-' + ord.member_id),
        customerName: ord.member_name,
        orderDate: ord.order_date || ord.created_at || new Date().toISOString(),
        items: formattedItems,
        totalItems: formattedItems.length,
        grandTotal: grandTotal,
        paidAmount: paidAmount,
        remainingBalance: remainingBalance,
        status: ord.status || 'pending'
      };

      await createFirestoreDoc("amrit_orders", "order_" + (ord.order_no || ord.id), firestoreOrderDoc);
      stats.orders++;
    }

    console.log(`✅ [Firestore Sync Complete] Members: ${stats.members}, Products: ${stats.products}, Entries: ${stats.entries}, Payments: ${stats.payments}, Orders: ${stats.orders}`);
  } catch (err) {
    console.error('[Firestore Sync Error]', err.message);
  }

  return stats;
}

if (require.main === module) {
  syncAllData().catch(console.error);
}

module.exports = { syncAllData, createFirestoreDoc };
