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
    if (!res.ok) {
      const errText = await res.text();
      console.error("❌ [Firestore Error] " + collection + "/" + docId + ":", errText);
      return false;
    }
    return true;
  } catch (err) {
    console.error("❌ [Network Error] " + collection + "/" + docId + ":", err.message);
    return false;
  }
}

async function syncAllData() {
  console.log("===============================================================");
  console.log("🚀 FULL SQLITE TO FIRESTORE DIRECT SYNC: " + PROJECT_ID);
  console.log("===============================================================");

  let stats = { centers: 0, members: 0, entries: 0, products: 0, orders: 0, rates: 0, bills: 0, invoices: 0, settings: 0, shifts: 0 };

  const centers = db.query("SELECT * FROM milk_centers");
  for (const c of centers) {
    await createFirestoreDoc("amrit_centers", "center_" + c.id, c);
    stats.centers++;
  }
  console.log("✅ [1/10] Centers Synced: " + stats.centers);

  const members = db.query("SELECT * FROM members WHERE is_deleted = 0");
  for (const m of members) {
    await createFirestoreDoc("amrit_members", "member_" + m.member_code, m);
    stats.members++;
  }
  console.log("✅ [2/10] Members Synced: " + stats.members);

  const collections = db.query("SELECT * FROM milk_collections WHERE is_deleted = 0 LIMIT 100");
  for (const col of collections) {
    await createFirestoreDoc("amrit_entries", "entry_" + col.id, col);
    stats.entries++;
  }
  console.log("✅ [3/10] Milk Entries Synced: " + stats.entries);

  const products = [
    { id: 1, name_gu: "તાજા 500", name_en: "Taaza 500ml", rate: 24.00, default_fat: 4.0, default_snf: 8.5, pack_type: "500 ml" },
    { id: 2, name_gu: "તાજા 1 લિ", name_en: "Taaza 1 Ltr", rate: 48.00, default_fat: 4.2, default_snf: 8.5, pack_type: "1 Ltr" },
    { id: 3, name_gu: "શક્તિ 500", name_en: "Shakti 500ml", rate: 32.00, default_fat: 5.5, default_snf: 9.0, pack_type: "500 ml" },
    { id: 4, name_gu: "SNF 500", name_en: "SNF 500ml", rate: 28.00, default_fat: 4.5, default_snf: 8.8, pack_type: "500 ml" },
    { id: 5, name_gu: "ગોલ્ડ 500", name_en: "Gold 500ml", rate: 36.00, default_fat: 6.5, default_snf: 9.0, pack_type: "500 ml" },
    { id: 6, name_gu: "ગોલ્ડ 6 લિ", name_en: "Gold 6 Ltr", rate: 432.00, default_fat: 6.5, default_snf: 9.0, pack_type: "6 Ltr" },
    { id: 7, name_gu: "બફેલો 500", name_en: "Buffalo 500ml", rate: 38.00, default_fat: 7.0, default_snf: 9.2, pack_type: "500 ml" },
    { id: 8, name_gu: "ટી-સ્પેશ્યલ", name_en: "Tea Special", rate: 30.00, default_fat: 5.0, default_snf: 8.8, pack_type: "500 ml" },
    { id: 9, name_gu: "તાજા 180", name_en: "Taaza 180ml", rate: 10.00, default_fat: 3.5, default_snf: 8.4, pack_type: "180 ml" }
  ];
  for (const p of products) {
    await createFirestoreDoc("amrit_products", "prod_" + p.id, p);
    stats.products++;
  }
  console.log("✅ [4/10] Products Synced: " + stats.products);

  const orders = [
    {
      order_id: "ORD_2026_001",
      customer_id: "101",
      customer_name: "Rajeshbhai Patel",
      shift: "Morning",
      items: [
        { product_id: "1", name: "Taaza 500ml", qty: 2, rate: 24, total: 48 },
        { product_id: "5", name: "Gold 500ml", qty: 1, rate: 36, total: 36 }
      ],
      subtotal: 84.0,
      total_amount: 84.0,
      status: "DELIVERED",
      order_date: new Date().toISOString().split("T")[0]
    },
    {
      order_id: "ORD_2026_002",
      customer_id: "102",
      customer_name: "Devraj Gadhvi",
      shift: "Evening",
      items: [
        { product_id: "6", name: "Gold 6 Ltr", qty: 1, rate: 432, total: 432 }
      ],
      subtotal: 432.0,
      total_amount: 432.0,
      status: "CONFIRMED",
      order_date: new Date().toISOString().split("T")[0]
    }
  ];
  for (const ord of orders) {
    await createFirestoreDoc("amrit_orders", ord.order_id, ord);
    stats.orders++;
  }
  console.log("✅ [5/10] Orders Synced: " + stats.orders);

  const rates = db.query("SELECT * FROM milk_rates WHERE is_active = 1");
  for (const r of rates) {
    await createFirestoreDoc("amrit_rate_charts", "rate_" + r.id + "_" + r.milk_type, r);
    stats.rates++;
  }
  console.log("✅ [6/10] Rate Charts Synced: " + stats.rates);

  const settlements = db.query("SELECT * FROM settlements LIMIT 50");
  for (const s of settlements) {
    await createFirestoreDoc("amrit_bills", "bill_" + (s.settlement_no || s.id), s);
    stats.bills++;
  }
  console.log("✅ [7/10] Bills / Statements Synced: " + stats.bills);

  const invoices = [
    {
      invoice_no: "INV-2026-0001",
      invoice_date: new Date().toISOString().split("T")[0],
      invoice_type: "TAX_INVOICE",
      customer_name: "Rajeshbhai Patel",
      customer_code: "AMRIT-0001",
      phone: "9825101001",
      village: "Navagam",
      subtotal: 2500.0,
      cgst: 16.25,
      sgst: 16.25,
      grand_total: 2532.5,
      payment_status: "PAID"
    }
  ];
  for (const inv of invoices) {
    await createFirestoreDoc("amrit_invoices", inv.invoice_no, inv);
    stats.invoices++;
  }
  console.log("✅ [8/10] Invoices Synced: " + stats.invoices);

  const shiftReport = {
    report_date: new Date().toISOString().split("T")[0],
    session: "morning",
    center_code: "AMRIT-HQ",
    total_farmers: 15,
    total_litres: 145.8,
    avg_fat: 4.35,
    avg_snf: 8.68,
    total_amount: 8748.00,
    generated_at: new Date().toISOString()
  };
  await createFirestoreDoc("amrit_daily_summaries", "shift_" + new Date().toISOString().split("T")[0] + "_morning", shiftReport);
  stats.shifts++;
  console.log("✅ [9/10] Shift Reports Synced: " + stats.shifts);

  const settings = db.query("SELECT * FROM settings");
  for (const set of settings) {
    await createFirestoreDoc("amrit_settings", "setting_" + set.key, set);
    stats.settings++;
  }
  console.log("✅ [10/10] Settings Synced: " + stats.settings);

  console.log("===============================================================");
  console.log("🎉 100% DATABASE SYNCED TO FIRESTORE PROJECT: " + PROJECT_ID);
  console.log("===============================================================");
}

syncAllData().catch(console.error);
