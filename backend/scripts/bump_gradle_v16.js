const fs = require('fs');
const file = 'android-app/app/build.gradle.kts';
let content = fs.readFileSync(file, 'utf8');
content = content.replace(/versionCode\s*=\s*\d+/, 'versionCode = 16');
content = content.replace(/versionName\s*=\s*"[^"]+"/, 'versionName = "2.4.0"');
fs.writeFileSync(file, content, 'utf8');
console.log('Bumped versionCode to 16, versionName to 2.4.0');
