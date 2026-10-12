// ==============================================================================
// COMPREHENSIVE FIRESTORE SEEDER FOR AMIRT DAIRY MANAGEMENT SYSTEM
// Project: amrit-c0ccf (Default Database)
// Collections: amrit_members, amrit_entries, amrit_bills, amrit_invoices,
//              amrit_orders, amrit_products, amrit_rate_charts, amrit_payments,
//              amrit_daily_summaries, amrit_centers, amrit_settings
// ==============================================================================

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'amrit-c0ccf';
const BASE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

// Helper to convert JS object to Firestore Document Format
function toFirestoreDoc(data) {
  const fields = {};
  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) {
      fields[key] = { nullValue: null };
    } else if (typeof value === 'string') {
      fields[key] = { stringValue: value };
    } else if (typeof value === 'number') {
      if (Number.isInteger(value)) {
        fields[key] = { integerValue: value.toString() };
      } else {
        fields[key] = { doubleValue: value };
      }
    } else if (typeof value === 'boolean') {
      fields[key] = { booleanValue: value };
    } else if (Array.isArray(value)) {
      fields[key] = {
        arrayValue: {
          values: value.map(v => typeof v === 'object' ? { mapValue: toFirestoreDoc(v) } : { stringValue: String(v) })
        }
      };
    } else if (typeof value === 'object') {
      fields[key] = { mapValue: toFirestoreDoc(value) };
    }
  }
  return { fields };
}

async function createFirestoreDoc(collection, docId, data) {
  const url = `${BASE_URL}/${collection}/${docId}`;
  try {
    const res = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(toFirestoreDoc(data))
    });
    if (!res.ok) {
      const errText = await res.text();
      console.error(`❌ [Firestore Error] ${collection}/${docId}:`, errText);
      return false;
    }
    console.log(`✅ [Firestore Success] Table: ${collection.padEnd(20)} | ID: ${docId}`);
    return true;
  } catch (err) {
    console.error(`❌ [Network Error] ${collection}/${docId}:`, err.message);
    return false;
  }
}

async function runFullSeed() {
  console.log(`=================================================================`);
  console.log(` 🚀 SEEDING ALL TABLES & COLLECTIONS IN FIRESTORE: ${PROJECT_ID}`);
  console.log(`=================================================================`);

  // 1. amrit_centers (Dairy Collection Centers)
  console.log(`\n📦 [1/10] Creating Dairy Centers (amrit_centers)...`);
  const centers = [
    {
      center_code: 'CENTER-01',
      name: 'Amrit Dairy & Milk Collection Center',
      tagline: 'Pure Milk, Transparent Payments & Automated Billing',
      village: 'Anand',
      district: 'Anand',
      state: 'Gujarat',
      pin_code: '388001',
      contact_number: '+91 98765 43210',
      email: 'contact@amritdairy.com',
      owner_name: 'Amritbhai Patel',
      status: 'active'
    }
  ];
  for (const c of centers) {
    await createFirestoreDoc('amrit_centers', c.center_code, c);
  }

  // 2. amrit_members (Farmers / Suppliers)
  console.log(`\n📦 [2/10] Creating Members / Farmers (amrit_members)...`);
  const members = [
    { code: '101', name: 'Rameshbhai Patel', father_name: 'Khimjibhai', phone: '9825101001', cattle_type: 'COW', village: 'Navagam', bank_name: 'State Bank of India', account_no: '38192019281', ifsc_code: 'SBIN0001234', balance: 1250, status: 'active' },
    { code: '102', name: 'Devrajbhai Gadhvi', father_name: 'Pababhai', phone: '9825101002', cattle_type: 'BUFFALO', village: 'Gadhada', bank_name: 'Bank of Baroda', account_no: '04918291029', ifsc_code: 'BARB0GADHAD', balance: 3400, status: 'active' },
    { code: '103', name: 'Kiranben Ahir', father_name: 'Ranmalbhai', phone: '9825101003', cattle_type: 'COW', village: 'Mota Vadala', bank_name: 'HDFC Bank', account_no: '501002910291', ifsc_code: 'HDFC0000492', balance: 800, status: 'active' },
    { code: '104', name: 'Vikramsinh Rathod', father_name: 'Harisinh', phone: '9825101004', cattle_type: 'BUFFALO', village: 'Navagam', bank_name: 'Axis Bank', account_no: '918020019283', ifsc_code: 'UTIB0000812', balance: 2150, status: 'active' },
    { code: '105', name: 'Manishbhai Vala', father_name: 'Naranbhai', phone: '9825101005', cattle_type: 'COW', village: 'Pipardi', bank_name: 'State Bank of India', account_no: '39201920192', ifsc_code: 'SBIN0001234', balance: 500, status: 'active' }
  ];
  for (const m of members) {
    await createFirestoreDoc('amrit_members', m.code, m);
  }

  // 3. amrit_entries (Milk Collection Records)
  console.log(`\n📦 [3/10] Creating Milk Collection Entries (amrit_entries)...`);
  const entries = [
    { entry_id: 'ENT_1001', date: '2026-09-25', shift: 'MORNING', member_code: '101', member_name: 'Rameshbhai Patel', cattle_type: 'COW', liters: 12.5, fat: 4.2, snf: 8.6, clr: 28.5, rate: 45.8, amount: 572.5, synced: true, operator: 'Admin' },
    { entry_id: 'ENT_1002', date: '2026-09-25', shift: 'MORNING', member_code: '102', member_name: 'Devrajbhai Gadhvi', cattle_type: 'BUFFALO', liters: 9.0, fat: 7.2, snf: 9.1, clr: 29.5, rate: 75.0, amount: 675.0, synced: true, operator: 'Admin' },
    { entry_id: 'ENT_1003', date: '2026-09-25', shift: 'MORNING', member_code: '103', member_name: 'Kiranben Ahir', cattle_type: 'COW', liters: 15.0, fat: 4.0, snf: 8.5, clr: 28.0, rate: 42.0, amount: 630.0, synced: true, operator: 'Admin' },
    { entry_id: 'ENT_1004', date: '2026-09-25', shift: 'MORNING', member_code: '104', member_name: 'Vikramsinh Rathod', cattle_type: 'BUFFALO', liters: 8.5, fat: 6.8, snf: 9.0, clr: 29.0, rate: 70.5, amount: 599.25, synced: true, operator: 'Admin' },
    { entry_id: 'ENT_1005', date: '2026-09-25', shift: 'MORNING', member_code: '105', member_name: 'Manishbhai Vala', cattle_type: 'COW', liters: 11.2, fat: 4.4, snf: 8.7, clr: 28.8, rate: 47.2, amount: 528.64, synced: true, operator: 'Admin' },
    { entry_id: 'ENT_1006', date: '2026-09-24', shift: 'EVENING', member_code: '101', member_name: 'Rameshbhai Patel', cattle_type: 'COW', liters: 11.8, fat: 4.3, snf: 8.6, clr: 28.6, rate: 46.2, amount: 545.16, synced: true, operator: 'Admin' },
    { entry_id: 'ENT_1007', date: '2026-09-24', shift: 'EVENING', member_code: '102', member_name: 'Devrajbhai Gadhvi', cattle_type: 'BUFFALO', liters: 8.8, fat: 7.3, snf: 9.2, clr: 29.8, rate: 76.5, amount: 673.20, synced: true, operator: 'Admin' }
  ];
  for (const e of entries) {
    await createFirestoreDoc('amrit_entries', e.entry_id, e);
  }

  // 4. amrit_products (Store Inventory & Cattle Feed)
  console.log(`\n📦 [4/10] Creating Store Products (amrit_products)...`);
  const products = [
    { id: 'PROD_001', item_name: 'Pure Desi Cow Ghee (1 Litre Jar)', category: 'Dairy Product', unit: 'LITRE', price: 650, cost_price: 520, stock_qty: 120, hsn_code: '04059020', gst_percent: 5, active: true },
    { id: 'PROD_002', item_name: 'Fresh Buffalo Paneer (1 Kg)', category: 'Dairy Product', unit: 'KG', price: 380, cost_price: 300, stock_qty: 45, hsn_code: '04061000', gst_percent: 5, active: true },
    { id: 'PROD_003', item_name: 'Kapasiya Khol Cattle Feed (50 Kg Bag)', category: 'Cattle Feed', unit: 'BAG', price: 1850, cost_price: 1650, stock_qty: 200, hsn_code: '23061000', gst_percent: 0, active: true },
    { id: 'PROD_004', item_name: 'Mineral Mixture Cattle Supplement (1 Kg)', category: 'Cattle Feed', unit: 'KG', price: 220, cost_price: 170, stock_qty: 80, hsn_code: '23099090', gst_percent: 0, active: true },
    { id: 'PROD_005', item_name: 'Fresh Cream Butter (500g)', category: 'Dairy Product', unit: 'PACK', price: 260, cost_price: 210, stock_qty: 60, hsn_code: '04051000', gst_percent: 5, active: true },
    { id: 'PROD_006', item_name: 'Calcium Tonic for Cattle (5 Litre)', category: 'Medicine', unit: 'CAN', price: 750, cost_price: 600, stock_qty: 35, hsn_code: '30049000', gst_percent: 12, active: true }
  ];
  for (const p of products) {
    await createFirestoreDoc('amrit_products', p.id, p);
  }

  // 5. amrit_orders (Store Orders & Feed Sales)
  console.log(`\n📦 [5/10] Creating Store Sales Orders (amrit_orders)...`);
  const orders = [
    {
      order_id: 'ORD_2026_001',
      order_date: '2026-09-25',
      customer_type: 'MEMBER',
      member_code: '101',
      customer_name: 'Rameshbhai Patel',
      phone: '9825101001',
      items_count: 2,
      subtotal: 2500,
      discount: 0,
      tax_amount: 32.5,
      total_amount: 2532.5,
      payment_status: 'PAID',
      payment_mode: 'DEDUCT_FROM_MILK_BILL',
      status: 'DELIVERED',
      items: [
        { product_id: 'PROD_003', item_name: 'Kapasiya Khol Cattle Feed (50 Kg Bag)', qty: 1, rate: 1850, amount: 1850 },
        { product_id: 'PROD_001', item_name: 'Pure Desi Cow Ghee (1 Litre Jar)', qty: 1, rate: 650, amount: 650 }
      ]
    },
    {
      order_id: 'ORD_2026_002',
      order_date: '2026-09-24',
      customer_type: 'CUSTOMER',
      member_code: '',
      customer_name: 'Pooja Ben Shah',
      phone: '9898012345',
      items_count: 1,
      subtotal: 1300,
      discount: 50,
      tax_amount: 62.5,
      total_amount: 1312.5,
      payment_status: 'PAID',
      payment_mode: 'CASH',
      status: 'DELIVERED',
      items: [
        { product_id: 'PROD_001', item_name: 'Pure Desi Cow Ghee (1 Litre Jar)', qty: 2, rate: 650, amount: 1300 }
      ]
    }
  ];
  for (const o of orders) {
    await createFirestoreDoc('amrit_orders', o.order_id, o);
  }

  // 6. amrit_invoices (Tax Invoices & Billing Statements)
  console.log(`\n📦 [6/10] Creating Invoices & Bills (amrit_invoices)...`);
  const invoices = [
    {
      invoice_no: 'INV-2026-0001',
      invoice_date: '2026-09-25',
      invoice_type: 'TAX_INVOICE',
      bill_to_name: 'Rameshbhai Patel',
      bill_to_code: '101',
      bill_to_address: 'Navagam, Anand',
      bill_to_phone: '9825101001',
      gstin: '24AAAAA0000A1Z5',
      subtotal: 2500,
      cgst: 16.25,
      sgst: 16.25,
      igst: 0,
      total_tax: 32.5,
      grand_total: 2532.5,
      amount_in_words: 'Two Thousand Five Hundred Thirty Two Rupees and Fifty Paise Only',
      payment_status: 'PAID',
      order_ref: 'ORD_2026_001'
    },
    {
      invoice_no: 'INV-2026-0002',
      invoice_date: '2026-09-24',
      invoice_type: 'RETAIL_BILL',
      bill_to_name: 'Pooja Ben Shah',
      bill_to_code: 'CUST-002',
      bill_to_address: 'Anand City',
      bill_to_phone: '9898012345',
      subtotal: 1300,
      cgst: 31.25,
      sgst: 31.25,
      igst: 0,
      total_tax: 62.5,
      grand_total: 1312.5,
      amount_in_words: 'One Thousand Three Hundred Twelve Rupees and Fifty Paise Only',
      payment_status: 'PAID',
      order_ref: 'ORD_2026_002'
    }
  ];
  for (const inv of invoices) {
    await createFirestoreDoc('amrit_invoices', inv.invoice_no, inv);
  }

  // 7. amrit_bills (Farmer 10-Day Cycle Milk Bills / Statements)
  console.log(`\n📦 [7/10] Creating Farmer Cycle Bills (amrit_bills)...`);
  const bills = [
    {
      bill_id: 'BILL-CYCLE-2026-09-A-101',
      bill_period: '11-Sep-2026 to 20-Sep-2026',
      member_code: '101',
      member_name: 'Rameshbhai Patel',
      village: 'Navagam',
      bank_account: '38192019281',
      total_sessions: 20,
      total_liters: 245.5,
      avg_fat: 4.25,
      avg_snf: 8.62,
      gross_amount: 11250.0,
      feed_deductions: 1850.0,
      advance_deductions: 500.0,
      bonus_amount: 250.0,
      net_payable: 9150.0,
      payment_status: 'PAID',
      payment_date: '2026-09-21',
      payment_ref: 'TXN-918273'
    },
    {
      bill_id: 'BILL-CYCLE-2026-09-A-102',
      bill_period: '11-Sep-2026 to 20-Sep-2026',
      member_code: '102',
      member_name: 'Devrajbhai Gadhvi',
      village: 'Gadhada',
      bank_account: '04918291029',
      total_sessions: 20,
      total_liters: 182.0,
      avg_fat: 7.15,
      avg_snf: 9.10,
      gross_amount: 13650.0,
      feed_deductions: 0,
      advance_deductions: 1000.0,
      bonus_amount: 300.0,
      net_payable: 12950.0,
      payment_status: 'PAID',
      payment_date: '2026-09-21',
      payment_ref: 'TXN-918274'
    }
  ];
  for (const b of bills) {
    await createFirestoreDoc('amrit_bills', b.bill_id, b);
  }

  // 8. amrit_rate_charts (Rate Matrix)
  console.log(`\n📦 [8/10] Creating Rate Charts (amrit_rate_charts)...`);
  const rateCharts = [
    {
      id: 'COW_RATE_CHART',
      chart_name: 'Standard Cow Milk Rate 2026',
      cattle_type: 'COW',
      base_fat: 4.0,
      base_snf: 8.5,
      base_rate: 42.0,
      fat_step: 0.40,
      snf_step: 0.30,
      min_fat: 3.0,
      max_fat: 6.0,
      min_snf: 7.5,
      max_snf: 10.0,
      active: true
    },
    {
      id: 'BUFFALO_RATE_CHART',
      chart_name: 'Premium Buffalo Milk Rate 2026',
      cattle_type: 'BUFFALO',
      base_fat: 6.5,
      base_snf: 9.0,
      base_rate: 68.0,
      fat_step: 0.85,
      snf_step: 0.40,
      min_fat: 5.0,
      max_fat: 12.0,
      min_snf: 8.0,
      max_snf: 11.0,
      active: true
    }
  ];
  for (const r of rateCharts) {
    await createFirestoreDoc('amrit_rate_charts', r.id, r);
  }

  // 9. amrit_daily_summaries (Shift Summaries)
  console.log(`\n📦 [9/10] Creating Shift Reports (amrit_daily_summaries)...`);
  const shiftReports = [
    {
      report_id: 'SHIFT_20260925_MORNING',
      date: '2026-09-25',
      shift: 'MORNING',
      total_farmers: 5,
      total_cow_liters: 38.7,
      total_buffalo_liters: 17.5,
      total_liters: 56.2,
      avg_fat: 5.32,
      avg_snf: 8.78,
      total_amount: 3005.39,
      status: 'CLOSED',
      closed_by: 'Admin',
      closed_at: '2026-09-25T10:30:00Z'
    }
  ];
  for (const s of shiftReports) {
    await createFirestoreDoc('amrit_daily_summaries', s.report_id, s);
  }

  // 10. amrit_settings (System & Dairy Settings)
  console.log(`\n📦 [10/10] Creating Dairy Settings (amrit_settings)...`);
  const settings = {
    dairy_name: 'Amrit Milk Collection Center',
    tagline: 'Pure Milk, Transparent Payments & Automated Billing',
    owner_name: 'Amritbhai Patel',
    phone: '+91 98765 43210',
    email: 'contact@amritdairy.com',
    address: 'Main Dairy Road, Anand, Gujarat - 388001',
    gst_number: '24AAAAA0000A1Z5',
    fssai_license: '10020021000123',
    default_language: 'gu',
    currency_symbol: '₹',
    auto_print_slip: true,
    enable_bluetooth: true,
    enable_offline_sync: true,
    updated_at: new Date().toISOString()
  };
  await createFirestoreDoc('amrit_settings', 'general_config', settings);

  console.log(`\n=================================================================`);
  console.log(` 🎉 ALL 10 TABLES CREATED IN FIRESTORE FOR PROJECT ${PROJECT_ID}!`);
  console.log(`=================================================================`);
}

runFullSeed();
