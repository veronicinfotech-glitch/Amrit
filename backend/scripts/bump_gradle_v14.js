const fs = require('fs');
const file = 'android-app/app/build.gradle.kts';
let content = fs.readFileSync(file, 'utf8');
content = content.replace('versionCode = 13', 'versionCode = 14');
content = content.replace('versionName = "2.1.0"', 'versionName = "2.2.0"');
if (!content.includes('signingConfigs')) {
  content = content.replace('buildTypes {', `signingConfigs {
        getByName("debug") {
            v1SigningEnabled = true
            v2SigningEnabled = true
        }
    }

    buildTypes {`);
}
fs.writeFileSync(file, content, 'utf8');
console.log('build.gradle.kts updated!');
