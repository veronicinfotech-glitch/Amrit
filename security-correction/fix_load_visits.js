const fs = require('fs');
const path = require('path');

const appFile = path.resolve('E:/Amrit/Amrit/frontend/public/app.js');
let content = fs.readFileSync(appFile, 'utf8');

content = content.replace(
  '    // Step 2B: Load persisted visit records\n    this.loadVisitsFromStorage();\n',
  ''
);

// Also add a no-op method just in case
if (!content.includes('loadVisitsFromStorage()')) {
  const marker = 'class SwatMilkApp {';
  content = content.replace(marker, 'class SwatMilkApp {\n  loadVisitsFromStorage() { /* Decommissioned */ }\n');
}

fs.writeFileSync(appFile, content, 'utf8');
fs.copyFileSync(appFile, path.resolve('E:/Amrit/Amrit/android-app/app/src/main/assets/app.js'));
console.log('Removed loadVisitsFromStorage call and added safe no-op');
