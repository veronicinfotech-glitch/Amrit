const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
let content = fs.readFileSync(appJsPath, 'utf8');

console.log('--- Applying Bulletproof Authentication & PDF fixes ---');

// 1. Add getUserSubscription and update getSubscriptionStatus
const subHelperCode = `
  getUserSubscription(username) {
    const cleanUser = (username || (this.user ? this.user.username : '') || '').trim().toLowerCase();
    if (cleanUser === 'veronicbyamrit' || (this.user && this.user.role === 'super_admin')) {
      return { status: 'active', isSuperAdmin: true, daysLeft: 9999, plan: '👑 Super Admin Lifetime', expiry: 'lifetime' };
    }

    const subKey = 'amrit_sub_' + cleanUser;
    let userSub = null;
    try {
      userSub = JSON.parse(localStorage.getItem(subKey) || 'null');
    } catch(e) {}

    // Fall back to general subscription if user matches currently logged-in user
    if (!userSub) {
      const globalExp = localStorage.getItem('amrit_subscription_expiry');
      const globalUser = localStorage.getItem('swat_milk_user');
      if (globalExp && globalExp !== 'expired' && globalExp !== 'Not Subscribed') {
        try {
          const uObj = JSON.parse(globalUser || '{}');
          if (uObj.username && uObj.username.toLowerCase() === cleanUser) {
            userSub = {
              expiry: globalExp,
              plan: localStorage.getItem('amrit_subscription_plan') || '1 Month Pack',
              activatedAt: localStorage.getItem('amrit_session_date') || new Date().toISOString().split('T')[0]
            };
          }
        } catch(e) {}
      }
    }

    if (!userSub || !userSub.expiry) {
      return { status: 'not_activated', isSuperAdmin: false, daysLeft: 0, plan: 'None' };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expDate = new Date(userSub.expiry);
    expDate.setHours(0, 0, 0, 0);

    const diffTime = expDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays >= 0) {
      return {
        status: 'active',
        isSuperAdmin: false,
        daysLeft: diffDays,
        plan: userSub.plan || '1 Month Pack (૧ મહિનો)',
        expiry: userSub.expiry,
        activatedAt: userSub.activatedAt
      };
    } else {
      // 3 Days Grace Period after 1 Month
      const graceDaysPassed = Math.abs(diffDays);
      if (graceDaysPassed <= 3) {
        return {
          status: 'grace',
          isSuperAdmin: false,
          daysLeft: 0,
          graceDaysLeft: Math.max(0, 3 - graceDaysPassed),
          plan: (userSub.plan || '1 Month Pack') + ' (Grace Period: ' + (3 - graceDaysPassed) + ' days left)',
          expiry: userSub.expiry,
          activatedAt: userSub.activatedAt
        };
      }
      return {
        status: 'expired',
        isSuperAdmin: false,
        daysLeft: 0,
        plan: 'Expired',
        expiry: userSub.expiry,
        activatedAt: userSub.activatedAt
      };
    }
  }

  getSubscriptionStatus() {
    const username = this.user ? (this.user.username || this.user.full_name || '') : '';
    return this.getUserSubscription(username);
  }
`;

// Insert getUserSubscription helper right before getSubscriptionStatus
const getSubRegex = /getSubscriptionStatus\(\)\s*\{[\s\S]*?return\s*\{\s*status:\s*'expired'[\s\S]*?\};\s*\}\s*\}/;
if (getSubRegex.test(content)) {
  content = content.replace(getSubRegex, subHelperCode.trim());
  console.log(' -> getSubscriptionStatus and getUserSubscription successfully installed.');
} else {
  console.warn(' -> getSubscriptionStatus regex did not match.');
}

// 2. Strict handleLogin: ONLY VeronicByAmrit bypasses without code! Every other user requires activation code!
const newHandleLoginCode = `handleLogin() {
    const userEl = document.getElementById('login-username');
    const passEl = document.getElementById('login-password');
    const username = userEl ? userEl.value.trim() : '';
    const password = passEl ? passEl.value.trim() : '';

    if (!username) {
      this.showToast(this.lang === 'en' ? 'Please enter email or username' : 'કૃપા કરીને ઈમેઈલ અથવા યુઝરનેમ દાખલ કરો', 'error');
      if (userEl) userEl.focus();
      return;
    }
    if (!password) {
      this.showToast(this.lang === 'en' ? 'Please enter password' : 'કૃપા કરીને પાસવર્ડ દાખલ કરો', 'error');
      if (passEl) passEl.focus();
      return;
    }

    const today = new Date().toISOString().split('T')[0];

    // Case 1: VeronicByAmrit Super Admin - ONLY Super Admin logs in directly!
    if (username.toLowerCase() === 'veronicbyamrit') {
      if (password && password !== 'VeronicByAmrit_8080' && password !== 'admin' && password !== 'VeronicByAmrit') {
        this.showToast('❌ ખોટો પાસવર્ડ! VeronicByAmrit_8080 દાખલ કરો.', 'error');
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
    }

    // Prepare User Object for any other account (admin, operator, custom users)
    let userObj = this.findRegisteredUser(username);
    if (!userObj) {
      if (username.toLowerCase() === 'admin') {
        userObj = {
          id: 1,
          full_name: 'Swat Milk Admin',
          username: 'admin',
          email: 'admin@swatmilk.com',
          role: 'admin',
          mobile: '+91 98765 43210',
          center_name: 'Amrit Dairy HQ',
          center_code: 'AMRIT-HQ'
        };
      } else if (username.toLowerCase() === 'operator') {
        userObj = {
          id: 2,
          full_name: 'Vijay Odedra (Operator)',
          first_name: 'Vijay',
          last_name: 'Odedra',
          username: 'operator',
          email: 'operator@swatmilk.com',
          role: 'operator',
          mobile: '+91 98251 01001',
          center_name: 'Amrit Dairy Center',
          center_code: 'AMRIT-HQ'
        };
      } else {
        const isNum = /^[0-9]{10,12}$/.test(username.replace(/[^0-9]/g, ''));
        userObj = {
          id: Date.now(),
          full_name: username.split('@')[0] || username,
          first_name: username.split('@')[0] || username,
          last_name: '',
          username: username,
          email: username.includes('@') ? username : (username.toLowerCase().replace(/[^a-z0-9]/g, '') + '@amritdairy.com'),
          role: 'operator',
          mobile: isNum ? username : '',
          password: password,
          center_name: 'Amrit Dairy Center',
          center_code: 'AMRIT-' + Math.floor(100 + Math.random() * 900),
          is_activated: false,
          created_at: new Date().toISOString()
        };
        this.saveRegisteredUser(userObj);
      }
    } else {
      if (password && userObj.password && userObj.password !== password) {
        this.showToast('❌ ખોટો પાસવર્ડ! સાચો પાસવર્ડ દાખલ કરો.', 'error');
        if (passEl) passEl.focus();
        return;
      }
    }

    this.user = userObj;
    localStorage.setItem('swat_milk_user', JSON.stringify(userObj));

    // STRICT CHECK: Users CANNOT login without entering one-time code given by Super Admin!
    const sub = this.getUserSubscription(username);
    if (sub.status !== 'active' && sub.status !== 'grace') {
      this.showToast('🔑 લૉગિન કરવા માટે સુપર એડમિન દ્વારા આપેલ વન-ટાઇમ એક્ટિવેશન કોડ જરૂરી છે.', 'warning');
      this.openLoginActivationModal(username);
      return;
    }

    localStorage.setItem('amrit_is_logged_in', 'true');
    localStorage.setItem('amrit_session_date', today);
    localStorage.setItem('amrit_subscription_expiry', sub.expiry || today);
    this.isLoggedIn = true;
    this.currentScreen = 'dashboard';

    // Background server login to acquire token
    try {
      fetch((this.apiBase || '/api') + '/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      }).then(r => r.json()).then(res => {
        if (res && res.token) {
          localStorage.setItem('swat_milk_jwt', res.token);
          this.token = res.token;
        }
      }).catch(() => {});
    } catch(e) {}

    this.initUserScopedData();
    const expDate = sub.expiry || today;
    this.showToast(\`✅ લૉગિન સફળ! ચાલુ તારીખ: \${today} • એક્સપાયરી: \${expDate}\`, 'success');
    this.navigate('dashboard');
  }`;

const handleLoginRegex = /handleLogin\(\)\s*\{[\s\S]*?this\.navigate\('dashboard'\);\s*\}/;
if (handleLoginRegex.test(content)) {
  content = content.replace(handleLoginRegex, newHandleLoginCode);
  console.log(' -> handleLogin updated with strict mandatory one-time activation code check.');
} else {
  console.warn(' -> handleLogin regex did not match.');
}

// 3. Update verifyLoginActivationCode to scope subscription to user and preserve all old data
const newVerifyCode = `async verifyLoginActivationCode(username) {
    const inputEl = document.getElementById('login-modal-code');
    const code = inputEl ? inputEl.value.trim().toUpperCase() : '';
    if (!code) {
      this.showToast('કૃપા કરીને એક્ટિવેશન કોડ દાખલ કરો', 'error');
      if (inputEl) inputEl.focus();
      return;
    }

    const verified = this.verifyLocalCode(code);
    if (!verified) {
      this.showToast('❌ અમાન્ય અથવા વપરાઈ ગયેલ એક્ટિવેશન કોડ!', 'error');
      if (inputEl) inputEl.focus();
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const expDateObj = new Date();
    expDateObj.setDate(expDateObj.getDate() + 30);
    const expStr = expDateObj.toISOString().split('T')[0];

    const cleanUser = (username || (this.user ? this.user.username : '') || 'User').trim().toLowerCase();
    const userSubData = {
      code: code,
      activatedAt: today,
      expiry: expStr,
      plan: '1 Month Pack (૧ મહિનો)',
      days: 30,
      status: 'active'
    };

    localStorage.setItem('amrit_sub_' + cleanUser, JSON.stringify(userSubData));
    localStorage.setItem('amrit_subscription_expiry', expStr);
    localStorage.setItem('amrit_subscription_plan', '1 Month Pack (૧ મહિનો)');
    localStorage.setItem('amrit_is_logged_in', 'true');
    localStorage.setItem('amrit_session_date', today);
    this.isLoggedIn = true;
    this.closeModal();

    // Preserve all existing customer/order data without wiping
    this.initUserScopedData();
    this.showToast(\`🎉 લૉગિન & ૧-મહિનો એક્ટિવેશન સફળ! ચાલુ તારીખ: \${today} • એક્સપાયરી: \${expStr}\`, 'success');
    this.navigate('dashboard');
  }`;

const verifyLoginCodeRegex = /async verifyLoginActivationCode\(username\)\s*\{[\s\S]*?this\.navigate\('dashboard'\);\s*\}/;
if (verifyLoginCodeRegex.test(content)) {
  content = content.replace(verifyLoginCodeRegex, newVerifyCode);
  console.log(' -> verifyLoginActivationCode updated to scope 1-month activation per user and preserve data.');
} else {
  console.warn(' -> verifyLoginActivationCode regex did not match.');
}

// 4. Neutralize quickLogin so no bypass is possible
const quickLoginRegex = /quickLogin\(role = 'admin'\)\s*\{[\s\S]*?this\.handleLogin\(\);\s*\}/;
if (quickLoginRegex.test(content)) {
  content = content.replace(quickLoginRegex, `quickLogin(role = 'admin') {
    this.showToast('⚠️ ડાયરેક્ટ લૉગિન ઉપલબ્ધ નથી. કૃપા કરીને યુઝરનેમ, પાસવર્ડ અને એક્ટિવેશન કોડ દાખલ કરો.', 'warning');
  }`);
  console.log(' -> quickLogin neutralized (no direct login bypass).');
} else {
  console.warn(' -> quickLogin regex did not match.');
}

// 5. Write changes back to frontend and android app
fs.writeFileSync(appJsPath, content, 'utf8');

const androidAssetPath = path.join(__dirname, '../../android-app/app/src/main/assets/app.js');
fs.writeFileSync(androidAssetPath, content, 'utf8');

console.log('All updates written and synchronized to frontend and android assets!');
