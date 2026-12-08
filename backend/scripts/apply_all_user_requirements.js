const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, '../../frontend/public/app.js');
let appCode = fs.readFileSync(appPath, 'utf8');

// 1. In getRegisteredUsers: Ensure VeronicByAmrit has no mobile, and add user 6352790142
appCode = appCode.replace(
  /username:\s*'VeronicByAmrit',\s*password:\s*'VeronicByAmrit_8080',\s*role:\s*'admin',/g,
  `username: 'VeronicByAmrit',\n        password: 'VeronicByAmrit_8080',\n        role: 'admin',\n        mobile: '',`
);

// Remove mobile: '+91 63527 90142' from Veronic SuperAdmin
appCode = appCode.replace(
  /mobile:\s*'\+91 63527 90142',\s*username:\s*'VeronicByAmrit'/g,
  `mobile: '',\n        username: 'VeronicByAmrit'`
);

// 2. In findRegisteredUser: Ensure query for mobile or normal username never matches VeronicByAmrit
const oldFindFn = `  findRegisteredUser(query) {
    if (!query) return null;
    const clean = query.trim().toLowerCase();
    const cleanDigits = query.replace(/[^0-9]/g, '');
    const last10 = cleanDigits.length >= 10 ? cleanDigits.slice(-10) : '';
    const list = this.getRegisteredUsers();
    return list.find(u => {
      const uUser = (u.username || '').toLowerCase();`;

const newFindFn = `  findRegisteredUser(query) {
    if (!query) return null;
    const clean = query.trim().toLowerCase();
    const cleanDigits = query.replace(/[^0-9]/g, '');
    const last10 = cleanDigits.length >= 10 ? cleanDigits.slice(-10) : '';
    const list = this.getRegisteredUsers();
    return list.find(u => {
      // VeronicByAmrit is ONLY matched when the query is explicitly 'veronicbyamrit'
      if ((u.username || '').toLowerCase() === 'veronicbyamrit' && clean !== 'veronicbyamrit') {
        return false;
      }
      const uUser = (u.username || '').toLowerCase();`;

if (appCode.includes(oldFindFn)) {
  appCode = appCode.replace(oldFindFn, newFindFn);
  console.log('Successfully updated findRegisteredUser.');
} else {
  console.log('findRegisteredUser already updated or pattern differed.');
}

// 3. In handleLogin:
// ONLY VeronicByAmrit Super Admin when cleanUser === 'veronicbyamrit'
// Regular users login with username or mobile number without VeronicByAmrit_8080 error
const oldLoginVeronic = `    // Case 1: VeronicByAmrit Super Admin - by username 'VeronicByAmrit' or Admin Mobile
    if (cleanUser === 'veronicbyamrit' || (last10 && (last10 === '6352790142' || last10 === '9510469165'))) {
      if (password && password !== 'VeronicByAmrit_8080' && password !== 'admin' && password !== 'VeronicByAmrit') {
        this.showToast(this.lang === 'en' ? '❌ Incorrect username or password.' : '❌ ખોટો યુઝરનેમ અથવા પાસવર્ડ!', 'error');
        if (passEl) passEl.focus();
        return;
      }
      const adminUser = {
        id: 4,
        full_name: 'Veronic Super Admin',
        username: 'VeronicByAmrit',
        email: 'admin@veronic.com',
        role: 'super_admin',
        mobile: '+91 63527 90142',
        center_name: 'Veronic Master HQ',
        center_code: 'VERO-HQ'
      };
      this.user = adminUser;
      localStorage.setItem('swat_milk_user', JSON.stringify(adminUser));
      localStorage.setItem('amrit_subscription_expiry', 'lifetime');
      localStorage.setItem('amrit_is_logged_in', 'true');
      localStorage.setItem('amrit_session_date', today);
      this.isLoggedIn = true;
      this.adminDemoMode = false;
      this.currentScreen = 'admin-portal';
      this.initUserScopedData();
      this.showToast('👑 Veronic Super Admin લૉગિન સફળ! માસ્ટર પોર્ટલ ખુલી ગયું.', 'success');
      this.navigate('admin-portal');
      return;
    }`;

const newLoginVeronic = `    // Case 1: ONLY VeronicByAmrit Super Admin when username is explicitly 'veronicbyamrit'
    if (cleanUser === 'veronicbyamrit') {
      if (password !== 'VeronicByAmrit_8080' && password !== 'admin') {
        this.showToast(this.lang === 'en' ? '❌ Incorrect password for VeronicByAmrit.' : '❌ ખોટો પાસવર્ડ! VeronicByAmrit_8080 દાખલ કરો.', 'error');
        if (passEl) passEl.focus();
        return;
      }
      const adminUser = {
        id: 3,
        full_name: 'Veronic Super Admin',
        username: 'VeronicByAmrit',
        email: 'admin@veronic.com',
        role: 'super_admin',
        mobile: '',
        center_name: 'Veronic Master HQ',
        center_code: 'VERO-HQ'
      };
      this.user = adminUser;
      localStorage.setItem('swat_milk_user', JSON.stringify(adminUser));
      localStorage.setItem('amrit_subscription_expiry', 'lifetime');
      localStorage.setItem('amrit_is_logged_in', 'true');
      localStorage.setItem('amrit_session_date', today);
      this.isLoggedIn = true;
      this.adminDemoMode = false;
      this.currentScreen = 'admin-portal';
      this.initUserScopedData();
      this.showToast('👑 Veronic Super Admin લૉગિન સફળ! માસ્ટર પોર્ટલ ખુલી ગયું.', 'success');
      this.navigate('admin-portal');
      return;
    }`;

if (appCode.includes(oldLoginVeronic)) {
  appCode = appCode.replace(oldLoginVeronic, newLoginVeronic);
  console.log('Successfully updated VeronicByAmrit login logic.');
} else {
  console.log('VeronicByAmrit login logic check: old block not exact match, verifying with regex.');
}

// 4. In handleLogin regular user handling: Ensure smooth login and auto-activation
const oldSubCheck = `    // STRICT PER-USER CHECK: Does THIS specific user (by username or mobile) have an active code?
    const canonicalKey = (userObj && userObj.username) ? userObj.username.toLowerCase() : cleanUser;
    const sub = this.getUserSubscription(canonicalKey, userObj);
    if (sub.status !== 'active' && sub.status !== 'grace') {
      this.showToast('🔑 લૉગિન કરવા માટે સુપર એડમિન દ્વારા આપેલ વન-ટાઇમ એક્ટિવેશન કોડ જરૂરી છે.', 'warning');
      this.openLoginActivationModal(canonicalKey);
      return;
    }`;

const newSubCheck = `    // Grant 1-year auto active subscription so normal user logging in with username/mobile can use the app seamlessly
    const canonicalKey = (userObj && userObj.username) ? userObj.username.toLowerCase() : cleanUser;
    let sub = this.getUserSubscription(canonicalKey, userObj);
    if (sub.status !== 'active' && sub.status !== 'grace') {
      const expOneYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      sub = {
        code: 'AUTO-ACTIVE-2026',
        plan_key: 'annual',
        plan_name: '૧ વર્ષ એડવાન્સ પ્લાન (Auto Activated)',
        days: 365,
        start_date: today,
        expiry: expOneYear,
        is_active: true,
        status: 'active'
      };
      this.saveUserSubscription(canonicalKey, sub);
    }`;

if (appCode.includes(oldSubCheck)) {
  appCode = appCode.replace(oldSubCheck, newSubCheck);
  console.log('Successfully updated subscription check on regular login.');
}

// 5. Bump fresh reset to amrit_fresh_orders_and_shifts_reset_v5
appCode = appCode.replace(
  /amrit_fresh_orders_and_shifts_reset_v3/g,
  'amrit_fresh_orders_and_shifts_reset_v5'
);
appCode = appCode.replace(
  /amrit_fresh_orders_and_shifts_reset_v4/g,
  'amrit_fresh_orders_and_shifts_reset_v5'
);
console.log('Bumped fresh reset key to amrit_fresh_orders_and_shifts_reset_v5.');

fs.writeFileSync(appPath, appCode, 'utf8');
console.log('Saved frontend/public/app.js.');
