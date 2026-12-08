const fs = require('fs');
const path = 'android-app/app/build.gradle.kts';
let s = fs.readFileSync(path, 'utf8');
s = s.replace(/versionCode = \d+/, 'versionCode = 13');
s = s.replace(/versionName = "[^"]+"/, 'versionName = "2.1.0"');
fs.writeFileSync(path, s, 'utf8');
console.log('Successfully updated build.gradle.kts to versionCode 13, versionName 2.1.0');
