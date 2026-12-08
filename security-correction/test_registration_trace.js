const { initializeTestEnvironment } = require('@firebase/rules-unit-testing');
const fs = require('fs');

async function testTrace() {
  const rules = fs.readFileSync('E:/Amrit/Amrit/firestore.rules', 'utf8');
  const testEnv = await initializeTestEnvironment({
    projectId: 'demo-test-reg',
    firestore: {
      rules,
      host: '127.0.0.1',
      port: 8080
    }
  });

  const uid = 'brand_new_dist_user_777';
  const email = 'newdist777@gmail.com';
  const distId = 'TEN-' + uid;
  const userContext = testEnv.authenticatedContext(uid, { email });
  const db = userContext.firestore();

  const logStep = (step, name) => console.log(`\n>>> [STEP ${step}] ${name}`);

  try {
    // Step 1: Users profile create
    logStep(1, `Create user profile in /users/${uid}`);
    const userProfile = {
      uid: uid,
      email: email,
      username: email.split('@')[0],
      full_name: 'Harshil Distributor',
      business_name: 'Harshil Dairy',
      mobile: '9825100777',
      role: 'distributor',
      distributor_id: distId,
      status: 'provisioning',
      provisioning_status: 'profile_created',
      provisioning_version: 1,
      delivery_route: 'Route 1',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    await userContext.firestore().collection('users').doc(uid).set(userProfile);
    console.log('✓ Step 1 succeeded');

    // Step 2a: Query /distributor_customers
    logStep('2a', `Query /distributor_customers where distributor_id == ${distId}`);
    const custQuery = db.collection('distributor_customers').where('distributor_id', '==', distId);
    const snap2a = await custQuery.get();
    console.log('✓ Step 2a succeeded, docs count:', snap2a.docs.length);

    // Step 2b: Transaction reads and writes for 29 default customers
    logStep('2b', `Transaction create 29 default customers in /distributor_customers`);
    await db.runTransaction(async (transaction) => {
      const reads = [];
      for (let i = 1; i <= 29; i++) {
        const cIdStr = String(i);
        const docRef = db.collection('distributor_customers').doc(`${distId}_${cIdStr}`);
        reads.push(transaction.get(docRef).then(snap => ({ snap, cIdStr, docRef })));
      }
      const results = await Promise.all(reads);
      for (const { snap, cIdStr, docRef } of results) {
        if (!snap.exists) {
          transaction.set(docRef, {
            distributor_id: distId,
            customer_id: cIdStr,
            customer_code: `CUST-${cIdStr.padStart(4, '0')}`,
            customer_name: `Customer ${cIdStr}`,
            name: `Customer ${cIdStr}`,
            mobile: `98251000${cIdStr.padStart(2, '0')}`,
            village: 'Village',
            shift: 'morning',
            bank_name: 'State Bank of India',
            default_milk_type: 'cow',
            selected_products: [1, 2, 3],
            show_in_home: true,
            opening_balance: 0,
            current_balance: 0,
            total_baki: 0,
            total_jama: 0,
            last_ledger_id: '',
            status: 'active',
            is_default_seed: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          });
        }
      }
    });
    console.log('✓ Step 2b succeeded');

    // Step 3: Update users profile to customers_provisioned
    logStep(3, `Update /users/${uid} to customers_provisioned`);
    await db.collection('users').doc(uid).update({
      provisioning_status: 'customers_provisioned',
      updated_at: new Date().toISOString()
    });
    console.log('✓ Step 3 succeeded');

    // Step 4a: Query /distributor_products
    logStep('4a', `Query /distributor_products where distributor_id == ${distId}`);
    const prodQuery = db.collection('distributor_products').where('distributor_id', '==', distId);
    const snap4a = await prodQuery.get();
    console.log('✓ Step 4a succeeded, docs count:', snap4a.docs.length);

    // Step 4b: Batch create 30 default products
    logStep('4b', `Batch create 30 default products in /distributor_products`);
    const batch = db.batch();
    for (let i = 1; i <= 30; i++) {
      const pIdStr = String(i);
      const docRef = db.collection('distributor_products').doc(`${distId}_${pIdStr}`);
      batch.set(docRef, {
        distributor_id: distId,
        product_id: pIdStr,
        nameEn: `Product ${pIdStr}`,
        nameGu: `પ્રોડક્ટ ${pIdStr}`,
        code: `PROD_${pIdStr}`,
        packet_size: 24,
        purchase_price: 25,
        selling_price: 27,
        rate: 27,
        mrp: 28,
        ada: 25,
        retailer: 25,
        packType: '24 Pouch',
        defaultFat: 4.5,
        defaultSnf: 8.5,
        icon: '🥛',
        image: 'images/pro1.jpeg',
        isFavorite: false,
        status: 'active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }, { merge: true });
    }
    await batch.commit();
    console.log('✓ Step 4b succeeded');

    // Step 5: Update users profile to products_provisioned
    logStep(5, `Update /users/${uid} to products_provisioned`);
    await db.collection('users').doc(uid).update({
      provisioning_status: 'products_provisioned',
      updated_at: new Date().toISOString()
    });
    console.log('✓ Step 5 succeeded');

    // Step 6: Verify all records
    logStep(6, `Verify records in /distributor_customers and /distributor_products`);
    const vCustSnap = await db.collection('distributor_customers').where('distributor_id', '==', distId).get();
    const vProdSnap = await db.collection('distributor_products').where('distributor_id', '==', distId).get();
    console.log(`✓ Step 6 verification: ${vCustSnap.docs.length} customers, ${vProdSnap.docs.length} products`);

    // Step 7: Update users profile to active
    logStep(7, `Update /users/${uid} status: 'active', provisioning_status: 'completed'`);
    await db.collection('users').doc(uid).update({
      status: 'active',
      provisioning_status: 'completed',
      provisioned_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
    console.log('✓ Step 7 succeeded');

    // Step 8: Sync cloud data
    logStep(8, `syncCloudData pull`);
    const syncCustSnap = await db.collection('distributor_customers')
      .where('distributor_id', '==', distId)
      .where('status', '==', 'active')
      .get();
    console.log(`✓ Step 8a customers sync succeeded: ${syncCustSnap.docs.length}`);

    const syncOrdSnap = await db.collection('orders')
      .where('distributor_id', '==', distId)
      .limit(100)
      .get();
    console.log(`✓ Step 8b orders sync succeeded: ${syncOrdSnap.docs.length}`);

    console.log('\n========================================');
    console.log('ALL REGISTRATION OPERATIONS SUCCEEDED!');
    console.log('========================================');

  } catch (err) {
    console.error('\n❌ FAILURE CAUGHT IN REGISTRATION TRACE:');
    console.error('Error Code:', err.code);
    console.error('Error Message:', err.message);
    console.error('Full Stack:', err.stack);
  } finally {
    await testEnv.cleanup();
  }
}

testTrace();
