const fs = require('fs');
const path = require('path');

const targetFile = path.resolve('E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js');
let rawContent = fs.readFileSync(targetFile, 'utf8');
const isCRLF = rawContent.includes('\r\n');
console.log('File has CRLF:', isCRLF);

// Helper for exact or normalized replace
function smartReplace(source, searchPattern, replacement) {
  // Try direct
  if (source.includes(searchPattern)) {
    return source.replace(searchPattern, replacement);
  }
  // Try CRLF to LF or LF to CRLF
  const searchPatternCRLF = searchPattern.replace(/\r?\n/g, '\r\n');
  const replacementCRLF = replacement.replace(/\r?\n/g, '\r\n');
  if (source.includes(searchPatternCRLF)) {
    return source.replace(searchPatternCRLF, replacementCRLF);
  }
  const searchPatternLF = searchPattern.replace(/\r?\n/g, '\n');
  const replacementLF = replacement.replace(/\r?\n/g, '\n');
  if (source.includes(searchPatternLF)) {
    return source.replace(searchPatternLF, replacementLF);
  }
  return null;
}

let content = rawContent;

// 1. Stage C Test 8
const s8 = `    // Attempt transition without completed provisioning status -> DENIED
    await assertFails(updateDoc(doc(userDb, 'users', provUid), {
      status: 'active'
    }));

    // Transition WITH provisioning_status completed -> SUCCEEDS
    await assertSucceeds(updateDoc(doc(userDb, 'users', provUid), {
      status: 'active',
      provisioning_status: 'completed'
    }));`;

const r8 = `    // Attempt transition without completed provisioning status -> DENIED
    await assertFails(updateDoc(doc(userDb, 'users', provUid), {
      status: 'active'
    }));

    // Attempt transition WITH completed provisioning status but WITHOUT checkpoints -> DENIED
    await assertFails(updateDoc(doc(userDb, 'users', provUid), {
      status: 'active',
      provisioning_status: 'completed'
    }));

    // Seed canonical checkpoints
    await seedProvisioningCheckpoints(userDb, distId);

    // Transition WITH provisioning_status completed and checkpoints present -> SUCCEEDS
    await assertSucceeds(updateDoc(doc(userDb, 'users', provUid), {
      status: 'active',
      provisioning_status: 'completed'
    }));`;

let res = smartReplace(content, s8, r8);
if (res) { content = res; console.log('Updated Stage C Test 8'); } else { console.log('Stage C Test 8 NOT found'); }

// 2. Stage C Test 9
const s9 = `    await setDoc(doc(dbA, 'users', uidA), {
      uid: uidA, email: 'a@test.com', full_name: 'A', mobile: '9825100011',
      role: 'distributor', distributor_id: distA, status: 'provisioning', created_at: new Date().toISOString()
    });
    await updateDoc(doc(dbA, 'users', uidA), { status: 'active', provisioning_status: 'completed' });
    await setDoc(doc(dbB, 'users', uidB), {
      uid: uidB, email: 'b@test.com', full_name: 'B', mobile: '9825100022',
      role: 'distributor', distributor_id: distB, status: 'provisioning', created_at: new Date().toISOString()
    });
    await updateDoc(doc(dbB, 'users', uidB), { status: 'active', provisioning_status: 'completed' });`;

const r9 = `    await setDoc(doc(dbA, 'users', uidA), {
      uid: uidA, email: 'a@test.com', full_name: 'A', mobile: '9825100011',
      role: 'distributor', distributor_id: distA, status: 'provisioning', created_at: new Date().toISOString()
    });
    await seedProvisioningCheckpoints(dbA, distA);
    await updateDoc(doc(dbA, 'users', uidA), { status: 'active', provisioning_status: 'completed' });
    await setDoc(doc(dbB, 'users', uidB), {
      uid: uidB, email: 'b@test.com', full_name: 'B', mobile: '9825100022',
      role: 'distributor', distributor_id: distB, status: 'provisioning', created_at: new Date().toISOString()
    });
    await seedProvisioningCheckpoints(dbB, distB);
    await updateDoc(doc(dbB, 'users', uidB), { status: 'active', provisioning_status: 'completed' });`;

res = smartReplace(content, s9, r9);
if (res) { content = res; console.log('Updated Stage C Test 9'); } else { console.log('Stage C Test 9 NOT found'); }

// 3. Test 3 in REGISTRATION_RECOVERY
const s3 = `    for (let i = 1; i <= 29; i++) {
      const code = \`CUST-\${String(i).padStart(4, '0')}\`;
      const docRef = doc(userDb, 'distributor_customers', \`\${distId}_\${code}\`);
      batch.set(docRef, {
        distributor_id: distId,
        customer_id: code,
        name: \`Customer \${i}\`,
        shift: i % 2 === 0 ? 'evening' : 'morning',
        opening_balance: 0,
        current_balance: 0,
        total_baki: 0,
        total_jama: 0,
        status: 'active'
      });
    }`;

const r3 = `    for (let i = 1; i <= 29; i++) {
      const code = \`CUST-\${String(i).padStart(4, '0')}\`;
      const docRef = doc(userDb, 'distributor_customers', \`\${distId}_\${i}\`);
      batch.set(docRef, {
        distributor_id: distId,
        customer_id: String(i),
        customer_code: code,
        name: \`Customer \${i}\`,
        shift: i % 2 === 0 ? 'evening' : 'morning',
        opening_balance: 0,
        current_balance: 0,
        total_baki: 0,
        total_jama: 0,
        status: 'active'
      });
    }`;

res = smartReplace(content, s3, r3);
if (res) { content = res; console.log('Updated REGISTRATION_RECOVERY Test 3'); } else { console.log('REGISTRATION_RECOVERY Test 3 NOT found'); }

// 4. Test 13 in REGISTRATION_RECOVERY
const s13 = `    // Step E: Write product document
    await assertSucceeds(setDoc(doc(userDb, 'distributor_products', \`\${distId}_1\`), {
      distributor_id: distId,
      product_id: '1',
      name: 'Product 1',
      packet_size: 24,
      purchase_price: 25,
      selling_price: 30,
      status: 'active'
    }));

    // Step F: Activate profile`;

const r13 = `    // Step E: Write product document
    await assertSucceeds(setDoc(doc(userDb, 'distributor_products', \`\${distId}_1\`), {
      distributor_id: distId,
      product_id: '1',
      name: 'Product 1',
      packet_size: 24,
      purchase_price: 25,
      selling_price: 30,
      status: 'active'
    }));

    // Seed remaining distributed checkpoints
    await seedProvisioningCheckpoints(userDb, distId);

    // Step F: Activate profile`;

res = smartReplace(content, s13, r13);
if (res) { content = res; console.log('Updated REGISTRATION_RECOVERY Test 13'); } else { console.log('REGISTRATION_RECOVERY Test 13 NOT found'); }

// 5. Final Review Corrections 9
const sFR9 = `    // Step 3: Write product document under tenant doc ID
    await assertSucceeds(setDoc(doc(userDb, 'distributor_products', \`\${distId}_1\`), {
      distributor_id: distId,
      product_id: '1',
      name: 'Prov Milk 500ml',
      packet_size: 24,
      purchase_price: 26,
      selling_price: 30,
      status: 'active'
    }));

    // Step 4: Complete provisioning and activate profile`;

const rFR9 = `    // Step 3: Write product document under tenant doc ID
    await assertSucceeds(setDoc(doc(userDb, 'distributor_products', \`\${distId}_1\`), {
      distributor_id: distId,
      product_id: '1',
      name: 'Prov Milk 500ml',
      packet_size: 24,
      purchase_price: 26,
      selling_price: 30,
      status: 'active'
    }));

    // Seed remaining distributed checkpoints
    await seedProvisioningCheckpoints(userDb, distId);

    // Step 4: Complete provisioning and activate profile`;

res = smartReplace(content, sFR9, rFR9);
if (res) { content = res; console.log('Updated Final Review Corrections 9'); } else { console.log('Final Review Corrections 9 NOT found'); }

// 6. Fast Bill Saving 13
const sFBS13 = `    await assertSucceeds(db.collection('users').doc(testUid).set({
      uid: testUid,
      email: \`\${testUid}@test.com\`,
      full_name: 'Test Tenant 3',
      role: 'distributor',
      distributor_id: distId,
      status: 'provisioning',
      created_at: new Date().toISOString()
    }));

    await assertSucceeds(db.collection('users').doc(testUid).update({
      status: 'active',
      provisioning_status: 'completed',
      provisioned_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));`;

const rFBS13 = `    await assertSucceeds(db.collection('users').doc(testUid).set({
      uid: testUid,
      email: \`\${testUid}@test.com\`,
      full_name: 'Test Tenant 3',
      role: 'distributor',
      distributor_id: distId,
      status: 'provisioning',
      created_at: new Date().toISOString()
    }));

    await seedProvisioningCheckpoints(db, distId);

    await assertSucceeds(db.collection('users').doc(testUid).update({
      status: 'active',
      provisioning_status: 'completed',
      provisioned_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }));`;

res = smartReplace(content, sFBS13, rFBS13);
if (res) { content = res; console.log('Updated Fast Bill Saving 13'); } else { console.log('Fast Bill Saving 13 NOT found'); }

fs.writeFileSync(targetFile, content, 'utf8');
console.log('genuine_emulator_tests.js successfully updated.');
