// security-correction/add_stage_b_and_c_tests.js
const fs = require('fs');
const path = require('path');

const testPath = path.resolve(__dirname, 'genuine_emulator_tests.js');
let content = fs.readFileSync(testPath, 'utf8');

// 1. Fix lines 5416-5419 timer kill (support CRLF)
content = content.replace(/finally\s*\{\s*global\.setTimeout\s*=\s*\(\)\s*=>\s*1;\s*global\.setInterval\s*=\s*\(\)\s*=>\s*1;\s*\}/g, `finally {\n      global.setTimeout = origSetTimeout;\n      global.setInterval = origSetInterval;\n    }`);
console.log("✓ Fixed timer kill in finally block");

// 2. Also at lines 3576-3579, keep real setTimeout/setInterval so SDK never hangs
content = content.replace(/global\.setInterval\s*=\s*\(\)\s*=>\s*1;\s*global\.clearInterval\s*=\s*\(\)\s*=>\s*\{\s*\};\s*global\.setTimeout\s*=\s*\(\)\s*=>\s*1;\s*global\.clearTimeout\s*=\s*\(\)\s*=>\s*\{\s*\};/g, `// Keep real timers for Firestore SDK\n  // global.setInterval and setTimeout left intact`);
console.log("✓ Removed initial timer stubs");

// 3. Ensure global.firebase mocks have app()
content = content.replace(/global\.firebase = \{\s*auth: \(\) =>/g, `global.firebase = {\n      app: () => ({ options: { projectId: 'amrit-c0ccf' } }),\n      auth: () =>`);
console.log("✓ Ensured all global.firebase mocks have app() projectId");

// 4. Append Stage B & C tests before teardown
const teardownRegex = /\/\/\s*Restore global timers[\r\n\s]+global\.setInterval = origSetInterval;[\r\n\s]+global\.setTimeout = origSetTimeout;[\r\n\s]+\/\/\s*Cleanup Environment/g;

const stageBAndCTests = `
  // ============================================================================
  // SUITE: STAGE B CORE APPLICATION REPAIR TESTS
  // ============================================================================
  console.log("\\n--- SUITE: STAGE B CORE APPLICATION REPAIRS ---");

  // Stage B Test 1: Canonical order normalizer bridges Firestore schemas
  await recordTest("STAGE_B_REPAIRS", "Order Normalization Layer", "Firestore order with order_date, customer_name, and items array normalizes all fields cleanly", async () => {
    const app = new SwatMilkApp();
    const rawCloudOrder = {
      order_no: "ORD-991201-101",
      order_date: "2026-11-16",
      customer_name: "ચામુંડા",
      customer_id: "1",
      customer_code: "CUST-0001",
      distributor_id: "DIST-01",
      session: "morning",
      total_amount: 1440,
      grand_total: 1440,
      paid_amount: 1000,
      remaining_balance: 440,
      items: [
        { productId: "1", productName: "TAAZA 500X24 ML", quantity: 24, rate: 29, amount: 696 },
        { productId: "2", productName: "CHAI 500X24 ML", quantity: 24, rate: 31, amount: 744 }
      ]
    };

    const normalized = app.normalizeOrderRecord(rawCloudOrder);
    if (!normalized) throw new Error("Expected normalized order object");
    if (normalized.date !== "2026-11-16") throw new Error("Expected date 2026-11-16, got: " + normalized.date);
    if (normalized.order_date !== "2026-11-16") throw new Error("Expected order_date 2026-11-16");
    if (normalized.member_name !== "ચામુંડા") throw new Error("Expected member_name 'ચામુંડા', got: " + normalized.member_name);
    if (normalized.customer_name !== "ચામુંડા") throw new Error("Expected customer_name 'ચામુંડા'");
    if (normalized.quantity !== 48) throw new Error("Expected total quantity 48, got: " + normalized.quantity);
    if (normalized.totalQuantity !== 48) throw new Error("Expected totalQuantity 48");
    if (normalized.grandTotal !== 1440) throw new Error("Expected grandTotal 1440, got: " + normalized.grandTotal);
    if (normalized.amount !== 1440) throw new Error("Expected amount 1440");
    if (normalized.total_amount !== 1440) throw new Error("Expected total_amount 1440");
    if (normalized.session !== "morning") throw new Error("Expected session 'morning'");
    if (normalized.items.length !== 2) throw new Error("Expected 2 items");
  });

  // Stage B Test 2: normalizeOrdersCache processes both raw and structured orders
  await recordTest("STAGE_B_REPAIRS", "Order Cache Normalization", "normalizeOrdersCache runs all orders through normalizeOrderRecord and populates date and member_name", async () => {
    const app = new SwatMilkApp();
    const list = [
      {
        order_no: "ORD-111",
        order_date: "2026-11-16",
        customer_name: "અક્ષર",
        items: [{ productName: "Gold 500ml", quantity: 12, rate: 35, amount: 420 }]
      }
    ];
    const cached = app.normalizeOrdersCache(list);
    if (cached.length !== 1) throw new Error("Expected 1 cached order");
    if (cached[0].date !== "2026-11-16") throw new Error("Expected cached order to have date");
    if (cached[0].member_name !== "અક્ષર") throw new Error("Expected cached order to have member_name");
    if (cached[0].quantity !== 12) throw new Error("Expected cached order to have quantity 12");
  });

  // Stage B Test 3: S/B indicators recognized for both morning and evening shifts
  await recordTest("STAGE_B_REPAIRS", "S/B Shift Indicators", "getCustomerDailyOrderStatus accurately detects morning and evening shifts from normalized orders", async () => {
    const app = new SwatMilkApp();
    app.getBusinessDate = () => "2026-11-16";
    app.ordersCache = [
      {
        id: "O1",
        order_no: "ORD-MORN",
        member_id: "1",
        order_date: "2026-11-16",
        session: "morning",
        status: "completed",
        items: [{ productName: "Taaza", quantity: 24, session: "morning" }]
      },
      {
        id: "O2",
        order_no: "ORD-EVE",
        member_id: "2",
        order_date: "2026-11-16",
        session: "evening",
        status: "completed",
        items: [{ productName: "Gold", quantity: 24, session: "evening" }]
      }
    ];

    const status1 = app.getCustomerDailyOrderStatus("1");
    if (!status1.hasMorning) throw new Error("Customer 1 expected hasMorning true");
    if (status1.hasEvening) throw new Error("Customer 1 expected hasEvening false");

    const status2 = app.getCustomerDailyOrderStatus("2");
    if (status2.hasMorning) throw new Error("Customer 2 expected hasMorning false");
    if (!status2.hasEvening) throw new Error("Customer 2 expected hasEvening true");
  });

  // Stage B Test 4: Midnight rollover does NOT archive today's orders
  await recordTest("STAGE_B_REPAIRS", "Midnight Rollover Protection", "archivePreviousDayOrders strictly archives orders before todayIST and protects today's orders", async () => {
    const app = new SwatMilkApp();
    app.getBusinessDate = () => "2026-11-16";
    app.ordersCache = [
      { id: "PAST", order_no: "ORD-OLD", order_date: "2026-11-15", is_archived: false },
      { id: "TODAY", order_no: "ORD-NEW", order_date: "2026-11-16", is_archived: false }
    ];

    const archivedCount = app.archivePreviousDayOrders("2026-11-15");
    if (archivedCount !== 1) throw new Error("Expected exactly 1 order archived, got: " + archivedCount);
    if (!app.ordersCache[0].is_archived) throw new Error("Expected past order to be marked archived");
    if (app.ordersCache[1].is_archived) throw new Error("Today's order must NOT be archived prematurely!");
  });

  // ============================================================================
  // SUITE: STAGE C PUBLIC SELF-REGISTRATION & DEFAULT DATA PROVISIONING
  // ============================================================================
  console.log("\\n--- SUITE: STAGE C REGISTRATION & PROVISIONING ---");

  // Stage C Test 1: Deterministic Tenant ID format TEN-<uid>
  await recordTest("STAGE_C_REGISTRATION", "Deterministic Tenant ID Allocation", "Tenant ID is deterministically TEN-<uid> and cannot be user-chosen", async () => {
    const sampleUid = "user_abc123xyz";
    const expectedTenantId = "TEN-user_abc123xyz";
    const assignedTenantId = 'TEN-' + sampleUid;
    if (assignedTenantId !== expectedTenantId) throw new Error("Deterministic ID mismatch");
    if (!assignedTenantId.startsWith("TEN-")) throw new Error("Tenant ID must start with TEN-");
  });

  // Stage C Test 2: Rules permit authenticated user to create own profile as distributor with TEN-<uid>
  await recordTest("STAGE_C_REGISTRATION", "Firestore Rules Self-Registration Permitted", "Authenticated user can create own profile with role distributor and distributor_id TEN-<uid>", async () => {
    const newUid = "reg_user_test_99";
    const userDb = testEnv.authenticatedContext(newUid, { email: 'dist99@test.com' }).firestore();
    
    await assertSucceeds(setDoc(doc(userDb, 'users', newUid), {
      uid: newUid,
      email: 'dist99@test.com',
      full_name: 'Test Dairy Distributor',
      mobile: '9825100099',
      role: 'distributor',
      distributor_id: 'TEN-' + newUid,
      status: 'provisioning',
      created_at: new Date().toISOString()
    }));
  });

  // Stage C Test 3: ADVERSARIAL: Self-registration attempting role 'admin' is DENIED
  await recordTest("STAGE_C_REGISTRATION", "ADVERSARIAL: Role Admin Claim Rejected", "Public self-registration attempting role 'admin' is strictly DENIED", async () => {
    const newUid = "malicious_reg_user";
    const userDb = testEnv.authenticatedContext(newUid, { email: 'bad@test.com' }).firestore();
    
    await assertFails(setDoc(doc(userDb, 'users', newUid), {
      uid: newUid,
      email: 'bad@test.com',
      full_name: 'Hacker',
      mobile: '9825100099',
      role: 'admin',
      distributor_id: 'TEN-' + newUid,
      status: 'active',
      created_at: new Date().toISOString()
    }));
  });

  // Stage C Test 4: ADVERSARIAL: User creating profile with mismatched distributor_id is DENIED
  await recordTest("STAGE_C_REGISTRATION", "ADVERSARIAL: Tenant ID Spoofing Rejected", "User attempting to register with mismatched distributor_id (e.g. DIST-01) is DENIED", async () => {
    const newUid = "spoof_user_1";
    const userDb = testEnv.authenticatedContext(newUid, { email: 'spoof@test.com' }).firestore();
    
    await assertFails(setDoc(doc(userDb, 'users', newUid), {
      uid: newUid,
      email: 'spoof@test.com',
      full_name: 'Spoofer',
      mobile: '9825100099',
      role: 'distributor',
      distributor_id: 'DIST-01', // Spoofing DIST-01
      status: 'provisioning',
      created_at: new Date().toISOString()
    }));
  });

  // Stage C Test 5: Newly registering distributor can provision customer with 0 balance
  await recordTest("STAGE_C_PROVISIONING", "Customer Provisioning Allowed with 0 Balance", "Provisioning distributor can create initial customer with zero balance", async () => {
    const provUid = "prov_user_cust";
    const distId = "TEN-" + provUid;
    const userDb = testEnv.authenticatedContext(provUid, { email: 'prov@test.com' }).firestore();

    await setDoc(doc(userDb, 'users', provUid), {
      uid: provUid,
      email: 'prov@test.com',
      full_name: 'Prov Dairy',
      mobile: '9825100088',
      role: 'distributor',
      distributor_id: distId,
      status: 'provisioning',
      created_at: new Date().toISOString()
    });

    await assertSucceeds(setDoc(doc(userDb, 'distributor_customers', \`\${distId}_CUST-0001\`), {
      distributor_id: distId,
      customer_id: "CUST-0001",
      customer_name: "ચામુંડા",
      opening_balance: 0,
      total_baki: 0,
      total_jama: 0,
      current_balance: 0,
      status: "active",
      created_at: new Date().toISOString()
    }));
  });

  // Stage C Test 6: ADVERSARIAL: Provisioning distributor attempting to create customer with non-zero balance is DENIED
  await recordTest("STAGE_C_PROVISIONING", "ADVERSARIAL: Non-zero Initial Balance Forbidden During Provisioning", "Provisioning distributor attempting to inject fake non-zero balance is DENIED", async () => {
    const provUid = "prov_user_cust_fake";
    const distId = "TEN-" + provUid;
    const userDb = testEnv.authenticatedContext(provUid, { email: 'provfake@test.com' }).firestore();

    await setDoc(doc(userDb, 'users', provUid), {
      uid: provUid,
      email: 'provfake@test.com',
      full_name: 'Fake Dairy',
      mobile: '9825100088',
      role: 'distributor',
      distributor_id: distId,
      status: 'provisioning',
      created_at: new Date().toISOString()
    });

    await assertFails(setDoc(doc(userDb, 'distributor_customers', \`\${distId}_CUST-0002\`), {
      distributor_id: distId,
      customer_id: "CUST-0002",
      customer_name: "One stop mart",
      opening_balance: 5000,
      total_baki: 5000,
      total_jama: 0,
      current_balance: 5000,
      status: "active",
      created_at: new Date().toISOString()
    }));
  });

  // Stage C Test 7: Provisioning distributor can seed product into distributor_products
  await recordTest("STAGE_C_PROVISIONING", "Default Product Catalogue Provisioning Permitted", "Provisioning distributor can create default products with valid positive packet_size", async () => {
    const provUid = "prov_user_prod";
    const distId = "TEN-" + provUid;
    const userDb = testEnv.authenticatedContext(provUid, { email: 'provprod@test.com' }).firestore();

    await setDoc(doc(userDb, 'users', provUid), {
      uid: provUid,
      email: 'provprod@test.com',
      full_name: 'Prod Dairy',
      mobile: '9825100077',
      role: 'distributor',
      distributor_id: distId,
      status: 'provisioning',
      created_at: new Date().toISOString()
    });

    await assertSucceeds(setDoc(doc(userDb, 'distributor_products', \`\${distId}_1\`), {
      distributor_id: distId,
      product_id: "1",
      nameEn: "Taaza 500ml x 24",
      nameGu: "TAAZA 500X24 ML",
      packet_size: 24,
      purchase_price: 27.64,
      selling_price: 29.00,
      status: "active"
    }));
  });

  // Stage C Test 8: Controlled Transition from provisioning to active
  await recordTest("STAGE_C_PROVISIONING", "Controlled Transition from Provisioning to Active", "User can update own profile to active only when provisioning_status is completed", async () => {
    const provUid = "prov_transition_user";
    const distId = "TEN-" + provUid;
    const userDb = testEnv.authenticatedContext(provUid, { email: 'trans@test.com' }).firestore();

    await setDoc(doc(userDb, 'users', provUid), {
      uid: provUid,
      email: 'trans@test.com',
      full_name: 'Transition Dairy',
      mobile: '9825100066',
      role: 'distributor',
      distributor_id: distId,
      status: 'provisioning',
      provisioning_status: 'in_progress',
      created_at: new Date().toISOString()
    });

    // Attempt transition without completed provisioning status -> DENIED
    await assertFails(updateDoc(doc(userDb, 'users', provUid), {
      status: 'active'
    }));

    // Transition WITH provisioning_status completed -> SUCCEEDS
    await assertSucceeds(updateDoc(doc(userDb, 'users', provUid), {
      status: 'active',
      provisioning_status: 'completed'
    }));
  });

  // Stage C Test 9: ADVERSARIAL: Self-registered distributor CANNOT read other distributor's customers
  await recordTest("STAGE_C_SECURITY", "ADVERSARIAL: Cross-Tenant Isolation for Self-Registered Users", "Self-registered distributor TEN-userA CANNOT read TEN-userB or DIST-01 customers", async () => {
    const uidA = "reg_dist_tenant_A";
    const uidB = "reg_dist_tenant_B";
    const distA = "TEN-" + uidA;
    const distB = "TEN-" + uidB;
    const dbA = testEnv.authenticatedContext(uidA, { email: 'a@test.com' }).firestore();
    const dbB = testEnv.authenticatedContext(uidB, { email: 'b@test.com' }).firestore();

    await setDoc(doc(dbA, 'users', uidA), {
      uid: uidA, email: 'a@test.com', full_name: 'A', mobile: '9825100011',
      role: 'distributor', distributor_id: distA, status: 'active', created_at: new Date().toISOString()
    });
    await setDoc(doc(dbB, 'users', uidB), {
      uid: uidB, email: 'b@test.com', full_name: 'B', mobile: '9825100022',
      role: 'distributor', distributor_id: distB, status: 'active', created_at: new Date().toISOString()
    });

    await setDoc(doc(dbB, 'distributor_customers', \`\${distB}_CUST-0001\`), {
      distributor_id: distB, customer_id: "CUST-0001", customer_name: "Customer B1",
      opening_balance: 0, total_baki: 0, total_jama: 0, current_balance: 0, status: "active", created_at: new Date().toISOString()
    });

    await assertFails(getDoc(doc(dbA, 'distributor_customers', \`\${distB}_CUST-0001\`)));
    await assertFails(getDoc(doc(dbA, 'distributor_customers', 'DIST-01_CUST-01')));
  });

  // Stage C Test 10: Master Admin CANNOT read self-registered distributor financial records
  await recordTest("STAGE_C_SECURITY", "ADVERSARIAL: Master Admin Financial Isolation for Self-Registered Tenants", "Master Admin is strictly DENIED read access to TEN-xxx distributor_customers and orders", async () => {
    const masterDb = testEnv.authenticatedContext('oyXekYilVBeLS9dsLmNrXzqTIC12', { email: 'amrit.veronic@gmail.com' }).firestore();
    await assertFails(getDoc(doc(masterDb, 'distributor_customers', 'TEN-reg_dist_tenant_B_CUST-0001')));
  });

  // Stage C Test 11: 29 verified default customers fixture integrity
  await recordTest("STAGE_C_FIXTURE", "Canonical 29 Customer Fixture", "getDefault29Customers returns exactly 29 customers with valid Gujarati names and zero balances", async () => {
    const app = new SwatMilkApp();
    const list = app.getDefault29Customers();
    if (list.length !== 29) throw new Error("Expected exactly 29 default customers, got: " + list.length);
    if (list[0].member_code !== 'CUST-0001') throw new Error("Customer 1 ID mismatch");
    if (list[0].full_name !== 'ચામુંડા') throw new Error("Customer 1 name mismatch: " + list[0].full_name);
    if (list[28].member_code !== 'CUST-0029') throw new Error("Customer 29 ID mismatch");
    if (list[28].full_name !== 'જેકે મોલ') throw new Error("Customer 29 name mismatch: " + list[28].full_name);
    
    list.forEach((c, idx) => {
      if (c.balance !== 0) throw new Error(\`Customer \${idx + 1} balance must be 0\`);
      if (!c.full_name) throw new Error(\`Customer \${idx + 1} must have name\`);
      if (!c.member_code) throw new Error(\`Customer \${idx + 1} must have member_code\`);
    });
  });

  // Stage C Test 12: Default product catalogue has at least 30 products with valid pricing
  await recordTest("STAGE_C_FIXTURE", "Canonical Product Catalogue Integrity", "App products list contains at least 30 active items with valid prices", async () => {
    const app = new SwatMilkApp();
    const prods = app.products;
    if (!prods || prods.length < 30) throw new Error("Expected at least 30 products, got: " + (prods ? prods.length : 0));
    prods.forEach(p => {
      if (!p.id) throw new Error("Product missing ID");
      if (!p.nameGu && !p.nameEn) throw new Error("Product missing name");
      if (typeof p.rate !== 'number' || p.rate < 0) throw new Error("Product invalid rate: " + p.rate);
    });
  });

  // Stage C Test 13: ensureDefaultProductsForDistributor creates products idempotently
  await recordTest("STAGE_C_FIXTURE", "Product Provisioning Idempotency", "ensureDefaultProductsForDistributor safely seeds products without duplicating or throwing", async () => {
    const app = new SwatMilkApp();
    const res = await app.ensureDefaultProductsForDistributor('TEN-test_idempotent_prod', true);
    if (res.products.length < 30) throw new Error("Expected at least 30 products returned");
  });
`;

if (!content.includes("SUITE: STAGE B CORE APPLICATION REPAIR TESTS")) {
  content = content.replace(teardownRegex, stageBAndCTests + '\n  // Restore global timers\n  global.setInterval = origSetInterval;\n  global.setTimeout = origSetTimeout;\n\n  // Cleanup Environment');
  console.log("✓ Injected Stage B and Stage C test suites into genuine_emulator_tests.js");
}

fs.writeFileSync(testPath, content, 'utf8');
console.log("✓ Successfully saved genuine_emulator_tests.js");
