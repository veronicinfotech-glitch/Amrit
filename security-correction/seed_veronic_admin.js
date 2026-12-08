const fs = require('fs');
const filePath = 'E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js';
let c = fs.readFileSync(filePath, 'utf8');

const targetIdx = c.indexOf("uid: 'admin_uid'");
console.log('targetIdx:', targetIdx);
if (targetIdx !== -1) {
  const commentIdx = c.lastIndexOf('// Admin user', targetIdx);
  console.log('commentIdx:', commentIdx);
  const alreadySeeded = c.includes("users', 'veronic_admin_uid'");
  console.log('alreadySeeded in users collection:', alreadySeeded);
  if (commentIdx !== -1 && !alreadySeeded) {
    const seedBlock = `    // Veronic Platform Admin\r\n    await setDoc(doc(adminDb, 'users', 'veronic_admin_uid'), {\r\n      uid: 'veronic_admin_uid',\r\n      username: 'veronic_admin',\r\n      email: 'admin@veronic.com',\r\n      role: 'veronic_admin',\r\n      distributor_id: '',\r\n      status: 'active'\r\n    });\r\n\r\n`;
    c = c.slice(0, commentIdx) + seedBlock + c.slice(commentIdx);
    fs.writeFileSync(filePath, c, 'utf8');
    console.log('Successfully seeded veronic_admin_uid in setup block.');
  }
}
