/**
 * AMRIT MILK — PREFERENCE & SEQUENCE FIRESTORE EMULATOR SECURITY RULES TESTS
 * 
 * Validates Firestore Security Rules for:
 * - /settings/{settingId}
 * - /distributor_preferences/{distributorId}
 * - Non-existent doc read behavior (zero permission error)
 * - Cross-tenant isolation (Distributor B cannot read/write Distributor A)
 * - Immutable shared product catalogue protection
 */

const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const fs = require('fs');
const path = require('path');

const rulesContent = fs.readFileSync(path.resolve('E:/Amrit/Amrit/firestore.rules'), 'utf8');

async function runSecurityRulesTests() {
  console.log("================================================================================");
  console.log("   AMRIT MILK — PREFERENCE & SEQUENCE FIRESTORE SECURITY RULES TESTS           ");
  console.log("================================================================================");

  const testEnv = await initializeTestEnvironment({
    projectId: 'demo-amrit-sequence-rules',
    firestore: {
      rules: rulesContent,
      host: '127.0.0.1',
      port: 8080
    }
  });

  const distA = 'DIST-01';
  const uidA = 'uid_dist_a';
  const distB = 'DIST-02';
  const uidB = 'uid_dist_b';

  // Setup user profiles in Firestore
  await testEnv.withSecurityRulesDisabled(async (adminContext) => {
    const db = adminContext.firestore();
    await db.collection('users').doc(uidA).set({
      uid: uidA,
      email: 'distributor01@amritmilk.com',
      role: 'distributor',
      status: 'active',
      distributor_id: distA
    });
    await db.collection('users').doc(uidB).set({
      uid: uidB,
      email: 'distributor02@amritmilk.com',
      role: 'distributor',
      status: 'active',
      distributor_id: distB
    });
    // Create base product 1
    await db.collection('products').doc('1').set({
      id: 1,
      nameGu: 'તાજા 500',
      packet_size: 24,
      is_custom: false
    });
  });

  const dbA = testEnv.authenticatedContext(uidA).firestore();
  const dbB = testEnv.authenticatedContext(uidB).firestore();
  const dbUnauth = testEnv.unauthenticatedContext().firestore();

  let passed = 0;
  let total = 0;

  async function test(title, fn) {
    total++;
    process.stdout.write(`  [${String(total).padStart(2, '0')}] ${title} ... `);
    try {
      await fn();
      console.log("PASSED");
      passed++;
    } catch (err) {
      console.log(`FAILED: ${err.message}`);
    }
  }

  // 1. Distributor A can read their own non-existent preferences document without error
  await test("Distributor A reads non-existent preferences doc safely", async () => {
    const snap1 = await assertSucceeds(dbA.collection('settings').doc(`${distA}_preferences`).get());
    const snap2 = await assertSucceeds(dbA.collection('distributor_preferences').doc(distA).get());
  });

  // 2. Distributor A can create their own preferences in /settings
  await test("Distributor A creates preference document in /settings", async () => {
    await assertSucceeds(dbA.collection('settings').doc(`${distA}_preferences`).set({
      distributor_id: distA,
      product_order: [5, 10, 1, 2],
      customer_order: ['4', '2', '1', '3']
    }));
  });

  // 3. Distributor A can create their own preferences in /distributor_preferences
  await test("Distributor A creates preference document in /distributor_preferences", async () => {
    await assertSucceeds(dbA.collection('distributor_preferences').doc(distA).set({
      distributor_id: distA,
      product_order: [5, 10, 1, 2],
      customer_order: ['4', '2', '1', '3']
    }));
  });

  // 4. Distributor A can read their existing preferences
  await test("Distributor A reads their own saved preferences", async () => {
    const snap1 = await assertSucceeds(dbA.collection('settings').doc(`${distA}_preferences`).get());
    const snap2 = await assertSucceeds(dbA.collection('distributor_preferences').doc(distA).get());
  });

  // 5. Distributor B CANNOT read Distributor A's preferences in /settings
  await test("Distributor B CANNOT read Distributor A's preferences in /settings", async () => {
    await assertFails(dbB.collection('settings').doc(`${distA}_preferences`).get());
  });

  // 6. Distributor B CANNOT read Distributor A's preferences in /distributor_preferences
  await test("Distributor B CANNOT read Distributor A's preferences in /distributor_preferences", async () => {
    await assertFails(dbB.collection('distributor_preferences').doc(distA).get());
  });

  // 7. Distributor B CANNOT update Distributor A's preferences in /settings
  await test("Distributor B CANNOT update Distributor A's preferences in /settings", async () => {
    await assertFails(dbB.collection('settings').doc(`${distA}_preferences`).update({
      product_order: [1, 2, 3]
    }));
  });

  // 8. Distributor B CANNOT update Distributor A's preferences in /distributor_preferences
  await test("Distributor B CANNOT update Distributor A's preferences in /distributor_preferences", async () => {
    await assertFails(dbB.collection('distributor_preferences').doc(distA).update({
      product_order: [1, 2, 3]
    }));
  });

  // 9. Unauthenticated users CANNOT read or write preferences
  await test("Unauthenticated user CANNOT read or write preferences", async () => {
    await assertFails(dbUnauth.collection('settings').doc(`${distA}_preferences`).get());
    await assertFails(dbUnauth.collection('distributor_preferences').doc(distA).get());
    await assertFails(dbUnauth.collection('settings').doc(`${distA}_preferences`).set({ distributor_id: distA }));
    await assertFails(dbUnauth.collection('distributor_preferences').doc(distA).set({ distributor_id: distA }));
  });

  // 10. Preferences cannot be deleted
  await test("Preferences CANNOT be deleted by any distributor", async () => {
    await assertFails(dbA.collection('settings').doc(`${distA}_preferences`).delete());
    await assertFails(dbA.collection('distributor_preferences').doc(distA).delete());
  });

  // 11. Distributors CANNOT modify base global products catalog
  await test("Distributor CANNOT modify shared /products catalog", async () => {
    await assertFails(dbA.collection('products').doc('1').update({ nameGu: 'Hacked Name' }));
    await assertFails(dbA.collection('products').doc('999').set({ nameGu: 'Injected Product' }));
  });

  console.log("================================================================================");
  console.log(`RESULTS: ${passed}/${total} SECURITY TESTS PASSED`);
  console.log("================================================================================");

  await testEnv.cleanup();
  if (passed === total) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runSecurityRulesTests().catch(err => {
  console.error("Test runner fatal error:", err);
  process.exit(1);
});
