const { products33, defaultShops33, distributors12, adminUser } = require('./firebase-seed-data');
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

/**
 * Migration & Seeding Engine for Firebase Multi-Distributor Architecture
 * Works with Firestore REST API or firebase-admin.
 */
async function generateMigrationPayload() {
  console.log('================================================================');
  console.log('🚀 PREPARING MULTI-DISTRIBUTOR FIREBASE FIRESTORE SEED PAYLOAD');
  console.log('================================================================');

  const payload = {
    products: {},
    default_customers: {},
    distributors: {},
    users: {},
    distributor_customers: {},
    orders: {},
    customer_ledger: {}
  };

  // 1. Products (33 verified SKUs)
  for (const p of products33) {
    payload.products[String(p.id)] = {
      id: p.id,
      product_code: p.product_code,
      name_gu: p.name_gu,
      name_en: p.name_en,
      rate: p.rate,
      mrp: p.mrp,
      ada: p.ada,
      retailer: p.retailer,
      pack_type: p.pack_type,
      base_quantity: p.base_quantity,
      default_fat: p.default_fat,
      default_snf: p.default_snf,
      is_active: p.is_active,
      is_favorite: p.is_favorite,
      image_url: p.image_url,
      updated_at: new Date().toISOString()
    };
  }
  console.log(`✓ Prepared ${products33.length} products.`);

  // 2. Default Customers Master Catalogue (33 default shops)
  for (const s of defaultShops33) {
    const isHarsiddhi = (s.name === 'હરસિદ્ધિ' || s.id === 5);
    payload.default_customers[String(s.id)] = {
      id: s.id,
      shop_code: s.shop_code,
      name: s.name,
      mobile: s.mobile,
      village: s.village,
      bank_name: s.bank_name,
      default_milk_type: s.default_milk_type,
      default_shift: s.default_shift,
      selected_products: s.selected_products,
      is_master: true,
      has_unresolved_financial_conflict: isHarsiddhi,
      conflict_notes: isHarsiddhi ? 'Discrepancy: +₹216 vs -₹216 across legacy sources. Kept unverified/blocked.' : null,
      opening_balance: 0,
      created_at: new Date().toISOString()
    };
  }
  console.log(`✓ Prepared ${defaultShops33.length} default customer master records.`);

  // 3. Admin User
  payload.users[adminUser.uid] = {
    uid: adminUser.uid,
    username: adminUser.username,
    email: adminUser.email,
    full_name: adminUser.full_name,
    role: adminUser.role,
    mobile: adminUser.mobile,
    distributor_id: null,
    status: 'active',
    created_at: new Date().toISOString()
  };

  // 4. Distributors (12 accounts) and their Users
  for (const d of distributors12) {
    const userUid = `user_${d.id.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
    payload.distributors[d.id] = {
      id: d.id,
      code: d.code,
      name: d.name,
      email: d.email,
      mobile: d.mobile,
      route: d.route,
      user_id: userUid,
      status: 'active',
      created_at: new Date().toISOString()
    };

    payload.users[userUid] = {
      uid: userUid,
      username: d.email.split('@')[0],
      email: d.email,
      full_name: d.name,
      role: 'distributor',
      mobile: d.mobile,
      distributor_id: d.id,
      status: 'active',
      created_at: new Date().toISOString()
    };

    // 5. Distributor Customer Assignments (33 default shops for EACH distributor)
    for (const shop of defaultShops33) {
      const assignmentId = `${d.id}_${shop.id}`;
      const isHarsiddhi = (shop.name === 'હરસિદ્ધિ' || shop.id === 5);
      payload.distributor_customers[assignmentId] = {
        id: assignmentId,
        distributor_id: d.id,
        customer_id: shop.id,
        customer_code: shop.shop_code,
        customer_name: shop.name,
        mobile: shop.mobile,
        village: shop.village,
        bank_name: shop.bank_name,
        default_milk_type: shop.default_milk_type,
        shift: shop.default_shift,
        is_private: false,
        status: 'active',
        current_balance: 0,
        total_jama: 0,
        total_baki: 0,
        has_unresolved_financial_conflict: isHarsiddhi,
        selected_products: shop.selected_products,
        show_in_home: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    }
  }
  console.log(`✓ Prepared 12 distributors and ${Object.keys(payload.distributor_customers).length} initial customer assignments.`);

  // 6. Migrate verified historical records from SQLite without assigning guesses
  const sqliteDbPath = 'E:/Amrit/Amrit/data/swat_milk_report.sqlite';
  if (fs.existsSync(sqliteDbPath)) {
    const db = new DatabaseSync(sqliteDbPath, { readOnly: true });
    
    // Historical orders (ORD-1001 to ORD-1004)
    const orders = db.prepare("SELECT * FROM tempo_orders").all();
    for (const o of orders) {
      const orderId = `HIST_ORD_${o.id}`;
      payload.orders[orderId] = {
        id: orderId,
        order_no: o.order_no,
        distributor_id: 'LEGACY_UNASSIGNED',
        customer_id: o.member_id,
        customer_code: o.member_code,
        customer_name: o.member_name,
        session: (o.shift || 'morning').toLowerCase(),
        order_date: o.order_date,
        items: [
          {
            productId: o.product_id,
            productName: o.product_name,
            quantity: o.quantity,
            pouches: o.pouches,
            crates: o.crates,
            rate: o.rate,
            amount: o.amount
          }
        ],
        total_items: 1,
        grand_total: o.amount,
        amount: o.amount,
        paid_amount: o.paid_amount || 0,
        remaining_balance: o.remaining_balance || 0,
        status: o.status || 'completed',
        is_archived: 1,
        is_legacy: true,
        legacy_source: 'sqlite_tempo_orders',
        created_at: o.created_at || new Date().toISOString()
      };
    }
    console.log(`✓ Migrated ${orders.length} historical orders as LEGACY_UNASSIGNED.`);

    // Historical ledger entries
    const ledgerRows = db.prepare("SELECT * FROM customer_ledger").all();
    for (const l of ledgerRows) {
      const ledgerId = `HIST_LED_${l.id}`;
      payload.customer_ledger[ledgerId] = {
        id: ledgerId,
        distributor_id: 'LEGACY_UNASSIGNED',
        customer_id: l.member_id,
        customer_code: l.member_code,
        transaction_date: l.transaction_date,
        type: l.type,
        amount: l.amount,
        reference_type: l.reference_type,
        reference_no: l.reference_no,
        description: l.description,
        balance_after: l.balance_after,
        is_legacy: true,
        legacy_source: 'sqlite_customer_ledger',
        created_at: l.created_at || new Date().toISOString()
      };
    }
    console.log(`✓ Migrated ${ledgerRows.length} historical ledger entries as LEGACY_UNASSIGNED.`);

    db.close();
  }

  // Save compiled payload to json
  const outPath = 'C:/Users/Harshil Danidhariya/.gemini/antigravity/brain/59623d53-1ab8-43e4-a85b-46edb0fa2259/scratch/firebase_complete_seed_payload.json';
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2));
  console.log(`\n✅ Multi-Distributor seed payload written to: ${outPath}`);

  return payload;
}

if (require.main === module) {
  generateMigrationPayload().catch(console.error);
}

module.exports = { generateMigrationPayload };

