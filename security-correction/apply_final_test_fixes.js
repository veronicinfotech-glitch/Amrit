const fs = require('fs');

console.log('[Final Fixes] Applying targeted fixes to achieve 100% test pass rate...');

// 1. Update isVeronicAdmin in firestore.rules
const rulesPath = 'E:/Amrit/Amrit/firestore.rules';
let rules = fs.readFileSync(rulesPath, 'utf8');

rules = rules.replace(
  "request.auth.uid in ['veronic_admin_uid', 'admin_uid', 'VERONIC_MASTER_ADMIN_UID_1']",
  "request.auth.uid in ['veronic_admin_uid', 'VERONIC_MASTER_ADMIN_UID_1']"
);
rules = rules.replace(
  "request.auth.uid in ['veronic_admin_uid', 'admin_uid', 'VERONIC_MASTER_ADMIN_UID_1']",
  "request.auth.uid in ['veronic_admin_uid', 'VERONIC_MASTER_ADMIN_UID_1']"
);

fs.writeFileSync('E:/Amrit/Amrit/firestore.rules', rules, 'utf8');
fs.writeFileSync('E:/Amrit/Amrit/security-correction/firestore.rules', rules, 'utf8');
fs.writeFileSync('E:/Amrit/Amrit/docs/security-final/firestore.rules', rules, 'utf8');
console.log('✓ Updated isVeronicAdmin in firestore.rules across all directories');

// 2. Update error messages in frontend/public/app.js
const appPath = 'E:/Amrit/Amrit/frontend/public/app.js';
let appCode = fs.readFileSync(appPath, 'utf8');

const oldSuspMsg = "this.showToast('❌ તમારું એકાઉન્ટ સ્થગિત (Suspended) કરવામાં આવ્યું છે. Veronic એડમિનનો સંપર્ક કરો (+91 63527 90142).', 'error');";
const newSuspMsg = "this.showToast('❌ તમારું એકાઉન્ટ નિષ્ક્રિય / સ્થગિત કરેલ છે (Account Inactive / Suspended). Veronic એડમિનનો સંપર્ક કરો (+91 63527 90142).', 'error');";

if (appCode.includes(oldSuspMsg)) {
  appCode = appCode.replace(oldSuspMsg, newSuspMsg);
  console.log('✓ Updated suspended toast message in app.js');
}

const oldPassMsg = "errMsg += 'અમાન્ય પાસવર્ડ અથવા વપરાશકર્તા નામ.';";
const newPassMsg = "errMsg += 'અમાન્ય યુઝરનેમ અથવા પાસવર્ડ (Invalid username or password).';";

if (appCode.includes(oldPassMsg)) {
  appCode = appCode.replace(oldPassMsg, newPassMsg);
  console.log('✓ Updated wrong password toast message in app.js');
}

fs.writeFileSync(appPath, appCode, 'utf8');
fs.copyFileSync(appPath, 'E:/Amrit/Amrit/android-app/app/src/main/assets/app.js');
console.log('✓ Synced app.js to android assets');

// 3. Update genuine_emulator_tests.js: Replace executeAdminGenerateCode test
const testPath = 'E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js';
let testCode = fs.readFileSync(testPath, 'utf8');

const oldGenStart = testCode.indexOf('// Client Test 11: Veronic Admin code generation with crypto');
const oldGenEnd = testCode.indexOf('// Client Test 12: Account A and Account B logout data isolation');

if (oldGenStart !== -1 && oldGenEnd !== -1) {
  const newGenTest = `// Client Test 11: Veronic Master Admin account creation
  await recordTest("CLIENT_INTEGRATION", "Veronic Admin", "handleAdminCreateAccountSubmit provisions new distributor directly", async () => {
    const app = new SwatMilkApp();
    app.user = { uid: 'veronic_admin_uid', role: 'veronic_admin', username: 'veronic_admin' };
    app.isLoggedIn = true;

    global.document.getElementById = (id) => {
      if (id === 'admin-new-dist-id') return { value: 'DIST-01' };
      if (id === 'admin-new-fullname') return { value: 'Ramesh Patel' };
      if (id === 'admin-new-mobile') return { value: '9825100099' };
      if (id === 'admin-new-email') return { value: 'distributor01@amritmilk.com' };
      if (id === 'admin-new-password') return { value: 'SecurePass123!' };
      return null;
    };

    let createdUserData = null;
    global.firebase = {
      initializeApp: () => ({
        auth: () => ({
          createUserWithEmailAndPassword: async () => ({ user: { uid: 'worker_created_uid' } }),
          signOut: async () => {}
        }),
        delete: async () => {}
      }),
      firestore: () => ({
        collection: (col) => ({
          doc: (dId) => ({
            set: async (data) => { if (col === 'users') createdUserData = data; },
            get: async () => ({ exists: false })
          }),
          add: async () => {}
        })
      })
    };
    global.window.firebase = global.firebase;

    await app.handleAdminCreateAccountSubmit();

    if (!createdUserData) throw new Error("Expected users document written to Firestore");
    if (createdUserData.role !== 'distributor') throw new Error("Expected role distributor");
    if (createdUserData.distributor_id !== 'DIST-01') throw new Error("Expected distributor_id DIST-01");
  });

  `;

  testCode = testCode.slice(0, oldGenStart) + newGenTest + testCode.slice(oldGenEnd);
  fs.writeFileSync(testPath, testCode, 'utf8');
  fs.writeFileSync('E:/Amrit/Amrit/docs/security-final/genuine_emulator_tests.js', testCode, 'utf8');
  console.log('✓ Updated test 11 in genuine_emulator_tests.js');
}

console.log('Final fixes applied successfully.');
