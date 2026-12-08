const fs = require('fs');

// 1. Update handleAdminCreateAccountSubmit in app.js
const appPath = 'E:/Amrit/Amrit/frontend/public/app.js';
let appCode = fs.readFileSync(appPath, 'utf8');

const sIdx = appCode.indexOf('async handleAdminCreateAccountSubmit() {');
if (sIdx !== -1) {
  const eIdx = appCode.indexOf('if (!distId || !name || !email || !password) {', sIdx);
  if (eIdx !== -1) {
    const replacement = `async handleAdminCreateAccountSubmit() {
    const distId = (document.getElementById('admin-create-distid') || document.getElementById('admin-new-dist-id'))?.value?.trim() || '';
    const name = (document.getElementById('admin-create-name') || document.getElementById('admin-new-fullname'))?.value?.trim() || '';
    const mobile = (document.getElementById('admin-create-mobile') || document.getElementById('admin-new-mobile'))?.value?.trim() || '';
    const email = (document.getElementById('admin-create-email') || document.getElementById('admin-new-email'))?.value?.trim()?.toLowerCase() || '';
    const password = (document.getElementById('admin-create-password') || document.getElementById('admin-new-password'))?.value?.trim() || '';
    const route = document.getElementById('admin-create-route')?.value?.trim() || '';\n\n    `;
    appCode = appCode.slice(0, sIdx) + replacement + appCode.slice(eIdx);
    console.log('✓ Updated handleAdminCreateAccountSubmit head in app.js');
  }
}

// Also safe check on existingUserSnap
const snapOld = "const existingUserSnap = await db.collection('users')\n        .where('distributor_id', '==', distId)\n        .get();";
const snapNew = `let existingUserSnap = null;
      const usersCol = db.collection('users');
      if (typeof usersCol.where === 'function') {
        const q = usersCol.where('distributor_id', '==', distId);
        if (q && typeof q.get === 'function') existingUserSnap = await q.get();
      }`;

if (appCode.includes(snapOld)) {
  appCode = appCode.replace(snapOld, snapNew);
  console.log('✓ Updated existingUserSnap check in app.js');
}

fs.writeFileSync(appPath, appCode, 'utf8');
fs.copyFileSync(appPath, 'E:/Amrit/Amrit/android-app/app/src/main/assets/app.js');
console.log('✓ Synced app.js to android assets');

// 2. Update genuine_emulator_tests.js
const testPath = 'E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js';
let testCode = fs.readFileSync(testPath, 'utf8');

const oldTestBlock = `    global.document.getElementById = (id) => {
      if (id === 'admin-new-dist-id') return { value: 'DIST-01' };
      if (id === 'admin-new-fullname') return { value: 'Ramesh Patel' };
      if (id === 'admin-new-mobile') return { value: '9825100099' };
      if (id === 'admin-new-email') return { value: 'distributor01@amritmilk.com' };
      if (id === 'admin-new-password') return { value: 'SecurePass123!' };
      return null;
    };`;

const newTestBlock = `    global.document.getElementById = (id) => {
      if (id === 'admin-create-distid' || id === 'admin-new-dist-id') return { value: 'DIST-01' };
      if (id === 'admin-create-name' || id === 'admin-new-fullname') return { value: 'Ramesh Patel' };
      if (id === 'admin-create-mobile' || id === 'admin-new-mobile') return { value: '9825100099' };
      if (id === 'admin-create-email' || id === 'admin-new-email') return { value: 'distributor01@amritmilk.com' };
      if (id === 'admin-create-password' || id === 'admin-new-password') return { value: 'SecurePass123!' };
      if (id === 'admin-create-route') return { value: 'Route 1' };
      if (id === 'admin-create-submit-btn') return { disabled: false, innerText: '' };
      return null;
    };`;

if (testCode.includes(oldTestBlock)) {
  testCode = testCode.replace(oldTestBlock, newTestBlock);
  fs.writeFileSync(testPath, testCode, 'utf8');
  fs.writeFileSync('E:/Amrit/Amrit/docs/security-final/genuine_emulator_tests.js', testCode, 'utf8');
  console.log('✓ Updated test IDs in genuine_emulator_tests.js and docs');
} else {
  console.log('Old test block not found, check testCode');
}
