const fs = require('fs');

const pTest = 'E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js';
let content = fs.readFileSync(pTest, 'utf8');

const targetLine = '  await recordTest("Admin Lockdown", "ADVERSARIAL: Admin attempting to modify own role to distributor is DENIED", async () => {';
const insertMarker = '  // ============================================================================\r\n  // SUITE 3: OPENING BALANCE CREATION & ATOMICITY';
const insertMarkerLF = '  // ============================================================================\n  // SUITE 3: OPENING BALANCE CREATION & ATOMICITY';

const newSuite = `  // ============================================================================
  // SUITE 2.5: USER PROFILE PROVISIONING & ACTIVATION SECURITY RULES
  // ============================================================================
  console.log("\\n--- SUITE 2.5: USER PROFILE PROVISIONING & ACTIVATION SECURITY RULES ---");

  // Seed activation code by admin
  await recordTest("Profile Provisioning", "Admin can create activation code in activation_codes collection", async () => {
    await assertSucceeds(setDoc(doc(adminDb, 'activation_codes', 'AMRIT-DIST01-TESTCODE'), {
      code: 'AMRIT-DIST01-TESTCODE',
      distributor_id: 'DIST-01',
      status: 'active',
      used: false,
      created_at: '2026-11-15T00:00:00Z'
    }));

    await assertSucceeds(setDoc(doc(adminDb, 'activation_codes', 'AMRIT-DIST02-TESTCODE'), {
      code: 'AMRIT-DIST02-TESTCODE',
      distributor_id: 'DIST-02',
      status: 'active',
      used: false,
      created_at: '2026-11-15T00:00:00Z'
    }));
  });

  const newDistUserContext = testEnv.authenticatedContext('new_dist_user_uid').firestore();

  await recordTest("Profile Provisioning", "New user self-registration with valid Firestore activation code SUCCEEDS", async () => {
    await assertSucceeds(setDoc(doc(newDistUserContext, 'users', 'new_dist_user_uid'), {
      role: 'distributor',
      distributor_id: 'DIST-01',
      status: 'active',
      created_at: '2026-11-15T00:00:00Z',
      full_name: 'New Distributor User',
      email: 'newdist@amritmilk.com',
      mobile: '9825100099',
      username: 'newdist',
      activation_code: 'AMRIT-DIST01-TESTCODE'
    }));
  });

  const masterDistUserContext = testEnv.authenticatedContext('master_dist_user_uid').firestore();

  await recordTest("Profile Provisioning", "New user self-registration with Master VIP code (AMRIT-DIST-01-VIP-2026) SUCCEEDS", async () => {
    await assertSucceeds(setDoc(doc(masterDistUserContext, 'users', 'master_dist_user_uid'), {
      role: 'distributor',
      distributor_id: 'DIST-01',
      status: 'active',
      created_at: '2026-11-15T00:00:00Z',
      full_name: 'Master VIP User',
      email: 'vipuser@amritmilk.com',
      mobile: '9825100098',
      username: 'vipuser',
      activation_code: 'AMRIT-DIST-01-VIP-2026'
    }));
  });

  const badCodeUserContext = testEnv.authenticatedContext('bad_code_user_uid').firestore();

  await recordTest("Profile Provisioning", "User self-registration with NON-EXISTENT activation code is DENIED", async () => {
    await assertFails(setDoc(doc(badCodeUserContext, 'users', 'bad_code_user_uid'), {
      role: 'distributor',
      distributor_id: 'DIST-01',
      status: 'active',
      created_at: '2026-11-15T00:00:00Z',
      activation_code: 'AMRIT-INVALID-CODE-9999'
    }));
  });

  await recordTest("Profile Provisioning", "User self-registration attempting role 'admin' is DENIED", async () => {
    await assertFails(setDoc(doc(badCodeUserContext, 'users', 'bad_code_user_uid'), {
      role: 'admin',
      distributor_id: 'DIST-01',
      status: 'active',
      created_at: '2026-11-15T00:00:00Z',
      activation_code: 'AMRIT-DIST-01-VIP-2026'
    }));
  });

  await recordTest("Profile Provisioning", "User claiming DIST-01 with a code assigned to DIST-02 is DENIED", async () => {
    await assertFails(setDoc(doc(badCodeUserContext, 'users', 'bad_code_user_uid'), {
      role: 'distributor',
      distributor_id: 'DIST-01',
      status: 'active',
      created_at: '2026-11-15T00:00:00Z',
      activation_code: 'AMRIT-DIST02-TESTCODE'
    }));
  });

  await recordTest("Profile Provisioning", "User attempting to write to another user's profile UID is DENIED", async () => {
    await assertFails(setDoc(doc(badCodeUserContext, 'users', 'other_user_uid'), {
      role: 'distributor',
      distributor_id: 'DIST-01',
      status: 'active',
      created_at: '2026-11-15T00:00:00Z',
      activation_code: 'AMRIT-DIST-01-VIP-2026'
    }));
  });

  await recordTest("Profile Provisioning", "Distributor attempting to modify own distributor_id or role is DENIED", async () => {
    await assertFails(updateDoc(doc(newDistUserContext, 'users', 'new_dist_user_uid'), {
      distributor_id: 'DIST-02'
    }));
    await assertFails(updateDoc(doc(newDistUserContext, 'users', 'new_dist_user_uid'), {
      role: 'admin'
    }));
  });

  await recordTest("Profile Provisioning", "Distributor updating own permitted profile fields (full_name, mobile) SUCCEEDS", async () => {
    await assertSucceeds(updateDoc(doc(newDistUserContext, 'users', 'new_dist_user_uid'), {
      full_name: 'Updated Name Distributor',
      mobile: '9825100088'
    }));
  });\n\n`;

let marker = content.includes(insertMarker) ? insertMarker : insertMarkerLF;
if (!content.includes(marker)) {
  throw new Error('Insert marker not found in genuine_emulator_tests.js');
}

content = content.replace(marker, newSuite + marker);
fs.writeFileSync(pTest, content, 'utf8');
fs.writeFileSync('E:/Amrit/Amrit/docs/security-final/genuine_emulator_tests.js', content, 'utf8');
console.log('Successfully injected Suite 2.5 into genuine_emulator_tests.js!');
