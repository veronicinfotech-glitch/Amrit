const fs = require('fs');
const file = 'android-app/app/build.gradle.kts';
let content = fs.readFileSync(file, 'utf8');
content = content.replace(/versionCode\s*=\s*\d+/, 'versionCode = 15');
content = content.replace(/versionName\s*=\s*"[^"]+"/, 'versionName = "2.3.0"');
fs.writeFileSync(file, content, 'utf8');
console.log('Bumped versionCode to 15, versionName to 2.3.0 in build.gradle.kts');
