const fs = require('fs');

const pApp = 'E:/Amrit/Amrit/frontend/public/app.js';
let content = fs.readFileSync(pApp, 'utf8');

const newSignup = fs.readFileSync('E:/Amrit/Amrit/security-correction/new_handle_signup.txt', 'utf8');
const newLoginCheck = fs.readFileSync('E:/Amrit/Amrit/security-correction/new_handle_login_check.txt', 'utf8');

// 1. Replace handleSignup
const signupStart = content.indexOf('  async handleSignup() {');
const signupEnd = content.indexOf('  openForgotPasswordModal() {');
if (signupStart === -1 || signupEnd === -1) {
  throw new Error('Could not find handleSignup boundaries!');
}
content = content.substring(0, signupStart) + newSignup + '\n\n' + content.substring(signupEnd);

// 2. Replace login check
const oldCheck = `          if (!uDoc || !uDoc.exists) {
            await window.firebase.auth().signOut();
            this.showToast(
              this.lang === 'en'
                ? 'Unauthorized User: Profile not found. Please contact admin.'
                : '❌ અનધિકૃત વપરાશકર્તા: વપરાશકર્તા પ્રોફાઇલ મળી નથી (Unauthorized User: Profile not found)',
              'error'
            );
            return;
          }`;

if (!content.includes(oldCheck)) {
  throw new Error('Could not find oldCheck in handleLogin!');
}
content = content.replace(oldCheck, newLoginCheck);

// Write to frontend and android assets
fs.writeFileSync(pApp, content, 'utf8');
fs.writeFileSync('E:/Amrit/Amrit/android-app/app/src/main/assets/app.js', content, 'utf8');
console.log('Successfully patched frontend/public/app.js and android-app/app/src/main/assets/app.js!');

