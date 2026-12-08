const fs = require('fs');
const p = 'android-app/app/build.gradle.kts';
let c = fs.readFileSync(p, 'utf8');
c = c.replace(/versionCode\s*=\s*\d+/, 'versionCode = 10');
c = c.replace(/versionName\s*=\s*"[^"]+"/, 'versionName = "1.8.0"');
fs.writeFileSync(p, c, 'utf8');
console.log('Bumped versionCode to 10, versionName to 1.8.0');
