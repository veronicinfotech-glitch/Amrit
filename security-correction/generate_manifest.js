const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const baseDir = 'E:/Amrit/Amrit';

const fileList = [
  'firestore.rules',
  'security-correction/firestore.rules',
  'docs/security-final/firestore.rules',
  'security-correction/OfflineDraftStore.js',
  'frontend/public/OfflineDraftStore.js',
  'android-app/app/src/main/assets/OfflineDraftStore.js',
  'docs/security-final/OfflineDraftStore.js',
  'frontend/public/app.js',
  'android-app/app/src/main/assets/app.js',
  'security-correction/genuine_emulator_tests.js',
  'docs/security-final/genuine_emulator_tests.js',
  'security-correction/run_genuine_emulator_tests.ps1',
  'security-correction/test_real_firebase_provisioning.js',
  'android-app/app/build.gradle.kts',
  'android-app/app/build/outputs/apk/debug/app-debug.apk',
  'android-app/app/build/outputs/apk/release/app-release-unsigned.apk',
  'frontend/public/AmritMilkReport.apk',
  'docs/FINAL_SECURITY_AUDIT.md',
  'docs/FINAL_ARCHITECTURE_DOCUMENTATION.md',
  'docs/FIREBASE_PROVISIONING_GUIDE.md',
  'docs/VERONIC_ADMIN_USER_GUIDE.md',
  'docs/DISTRIBUTOR_ONBOARDING_GUIDE.md',
  'docs/FIRESTORE_RULES_AUDIT.md',
  'docs/FINAL_TEST_RESULTS.md',
  'docs/PRODUCTION_VERIFICATION_REPORT.md',
  'docs/ANDROID_RELEASE_REPORT.md',
  'docs/KNOWN_LIMITATIONS_AND_RISKS.md',
  'docs/FINAL_RELEASE_CHECKLIST.md',
  'docs/FINAL_EMULATOR_EXECUTION.log',
  'docs/security-final/FINAL_SECURITY_AUDIT.md',
  'docs/security-final/FINAL_ARCHITECTURE_DOCUMENTATION.md',
  'docs/security-final/FIREBASE_PROVISIONING_GUIDE.md',
  'docs/security-final/VERONIC_ADMIN_USER_GUIDE.md',
  'docs/security-final/DISTRIBUTOR_ONBOARDING_GUIDE.md',
  'docs/security-final/FIRESTORE_RULES_AUDIT.md',
  'docs/security-final/FINAL_TEST_RESULTS.md',
  'docs/security-final/PRODUCTION_VERIFICATION_REPORT.md',
  'docs/security-final/ANDROID_RELEASE_REPORT.md',
  'docs/security-final/KNOWN_LIMITATIONS_AND_RISKS.md',
  'docs/security-final/FINAL_RELEASE_CHECKLIST.md',
  'docs/security-final/FINAL_EMULATOR_EXECUTION.log'
];

let manifestLines = [
  '================================================================================',
  '          AMRIT MILK — FINAL RELEASE ARTIFACT FILE HASH MANIFEST',
  '================================================================================',
  `Timestamp: ${new Date().toISOString()}`,
  'Algorithm: SHA-256',
  'Framework: Node.js Crypto / Genuine File System Read',
  '================================================================================',
  ''
];

for (const relPath of fileList) {
  const fullPath = path.join(baseDir, relPath);
  if (fs.existsSync(fullPath)) {
    const buf = fs.readFileSync(fullPath);
    const hash = crypto.createHash('sha256').update(buf).digest('hex').toUpperCase();
    const size = buf.length.toString().padStart(11, ' ');
    manifestLines.push(`${hash}  ${size} bytes  ${relPath}`);
  } else {
    manifestLines.push(`MISSING                                    ${relPath}`);
  }
}

manifestLines.push('');
manifestLines.push('================================================================================');
manifestLines.push('END OF MANIFEST');
manifestLines.push('================================================================================');
manifestLines.push('');

const manifestContent = manifestLines.join('\r\n');
const manifestPath1 = path.join(baseDir, 'docs/security-final/FINAL_FILE_HASH_MANIFEST.txt');
const manifestPath2 = path.join(baseDir, 'docs/FINAL_FILE_HASH_MANIFEST.txt');
fs.writeFileSync(manifestPath1, manifestContent, 'utf8');
fs.writeFileSync(manifestPath2, manifestContent, 'utf8');

console.log("Updated " + manifestPath1);
console.log("Updated " + manifestPath2);
console.log(manifestContent);
