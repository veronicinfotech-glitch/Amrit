const fs = require('fs');
const path = require('path');

const files = [
  path.join(__dirname, '../../frontend/public/app.js'),
  path.join(__dirname, '../../android-app/app/src/main/assets/app.js')
];

files.forEach(filePath => {
  let content = fs.readFileSync(filePath, 'utf8');

  // 1. Update constructor to NOT set default user if not logged in
  const oldConstructorUser = `    this.user = JSON.parse(localStorage.getItem('swat_milk_user') || 'null') || {
      id: 1,
      full_name: 'Vijay Odedra',
      username: 'operator',
      email: 'vijay.swatdairy@gmail.com',
      role: 'operator',
      mobile: '+91 98251 01001',
      center_id: '1',
      center_name: 'Amrit Dairy & Milk Center',
      center_code: 'AMRIT-HQ'
    };`;

  const newConstructorUser = `    const isLoggedOnStart = (localStorage.getItem('amrit_is_logged_in') === 'true');
    this.user = isLoggedOnStart ? JSON.parse(localStorage.getItem('swat_milk_user') || 'null') : null;`;

  if (content.includes(oldConstructorUser)) {
    content = content.replace(oldConstructorUser, newConstructorUser);
    console.log('Updated constructor user handling in:', filePath);
  }

  // 2. Strict getUserSubscription: NO trial fallback, ONLY per-user subscription
  const oldGetUserSubRegex = /getUserSubscription\(username\)\s*\{[\s\S]*?return\s*\{\s*status:\s*'expired'[\s\S]*?\};\s*\}\s*\}/;
  const newGetUserSub = `getUserSubscription(username) {
    const cleanUser = (username || (this.user ? this.user.username : '') || '').trim().toLowerCase();
    if (!cleanUser) {
      return { status: 'not_activated', isSuperAdmin: false, daysLeft: 0, plan: 'None' };
    }

    if (cleanUser === 'veronicbyamrit' || (this.user && this.user.role === 'super_admin')) {
      return { status: 'active', isSuperAdmin: true, daysLeft: 9999, plan: '👑 Super Admin Lifetime', expiry: 'lifetime' };
    }

    // STRICT PER-USER ISOLATION: Check only this user's specific subscription record
    const subKey = 'amrit_sub_' + cleanUser;
    let userSub = null;
    try {
      userSub = JSON.parse(localStorage.getItem(subKey) || 'null');
    } catch(e) {}

    // Check secondary key if primary not found
    if (!userSub) {
      try {
        userSub = JSON.parse(localStorage.getItem('amrit_user_sub_' + cleanUser) || 'null');
      } catch(e) {}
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
        activatedAt: userSub.activatedAt,
        code: userSub.code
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
          activatedAt: userSub.activatedAt,
          code: userSub.code
        };
      }
      return {
        status: 'expired',
        isSuperAdmin: false,
        daysLeft: 0,
        plan: 'Expired',
        expiry: userSub.expiry,
        activatedAt: userSub.activatedAt,
        code: userSub.code
      };
    }
  }`;

  if (oldGetUserSubRegex.test(content)) {
    content = content.replace(oldGetUserSubRegex, newGetUserSub);
    console.log('Updated getUserSubscription in:', filePath);
  }

  // 3. Strict hasActiveSubscription: ONLY active and grace (NO trial)
  const oldHasActiveRegex = /hasActiveSubscription\(\)\s*\{[\s\S]*?return\s*sub\.status\s*===[\s\S]*?;\s*\}/;
  const newHasActive = `hasActiveSubscription() {
    const sub = this.getSubscriptionStatus();
    return sub.status === 'active' || sub.status === 'grace';
  }`;

  if (oldHasActiveRegex.test(content)) {
    content = content.replace(oldHasActiveRegex, newHasActive);
    console.log('Updated hasActiveSubscription in:', filePath);
  }

  // 4. Strict handleLogin: Password matching & Per-User Code requirement
  const oldHandleLoginRegex = /handleLogin\(\)\s*\{[\s\S]*?this\.navigate\('dashboard'\);\s*\}/;
  const newHandleLogin = `handleLogin() {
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
    const cleanUser = username.toLowerCase();

    // Case 1: VeronicByAmrit Super Admin - ONLY Super Admin logs in directly!
    if (cleanUser === 'veronicbyamrit') {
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

    // Lookup user in registered list
    let userObj = this.findRegisteredUser(cleanUser);

    if (userObj) {
      // Existing user: Strict Password Verification!
      if (userObj.password && userObj.password !== password) {
        this.showToast('❌ ખોટો પાસવર્ડ! કૃપા કરીને સાચો પાસવર્ડ દાખલ કરો.', 'error');
        if (passEl) passEl.focus();
        return;
      }
      if (!userObj.password) {
        userObj.password = password;
        this.saveRegisteredUser(userObj);
      }
    } else {
      // New account logging in for the first time
      const isNum = /^[0-9]{10,12}$/.test(username.replace(/[^0-9]/g, ''));
      userObj = {
        id: Date.now(),
        full_name: username.split('@')[0] || username,
        first_name: username.split('@')[0] || username,
        last_name: '',
        username: cleanUser,
        email: username.includes('@') ? username : (cleanUser.replace(/[^a-z0-9]/g, '') + '@amritdairy.com'),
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

    // STRICT PER-USER CHECK: Does THIS specific user have an active code?
    const sub = this.getUserSubscription(cleanUser);
    if (sub.status !== 'active' && sub.status !== 'grace') {
      this.showToast('🔑 લૉગિન કરવા માટે સુપર એડમિન દ્વારા આપેલ વન-ટાઇમ એક્ટિવેશન કોડ જરૂરી છે.', 'warning');
      this.openLoginActivationModal(cleanUser);
      return;
    }

    // User is activated and valid: proceed to login
    this.user = userObj;
    localStorage.setItem('swat_milk_user', JSON.stringify(userObj));
    localStorage.setItem('amrit_active_user', cleanUser);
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
        body: JSON.stringify({ username: cleanUser, password })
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

  if (oldHandleLoginRegex.test(content)) {
    content = content.replace(oldHandleLoginRegex, newHandleLogin);
    console.log('Updated handleLogin in:', filePath);
  }

  // 5. Strict handleLogout: Wipe active session so another user CANNOT ride on this session
  const oldLogoutRegex = /handleLogout\(\)\s*\{[\s\S]*?this\.render\(\);\s*\}/;
  const newLogout = `handleLogout() {
    localStorage.removeItem('amrit_is_logged_in');
    localStorage.removeItem('amrit_session_date');
    localStorage.removeItem('swat_milk_user');
    localStorage.removeItem('amrit_active_user');
    this.user = null;
    this.isLoggedIn = false;
    this.currentScreen = 'login';
    this.closeModal();
    this.showToast('🚪 લૉગ આઉટ સફળ (Logged Out Successfully)', 'info');
    this.render();
  }`;

  if (oldLogoutRegex.test(content)) {
    content = content.replace(oldLogoutRegex, newLogout);
    console.log('Updated handleLogout in:', filePath);
  }

  // 6. Update handleSignup to also save per-user subscription key
  const oldSignupVerify = `    // Verify code and grant 1 Month access
    const verified = this.verifyLocalCode(activationCode);
    if (!verified) {
      this.showToast('❌ અમાન્ય અથવા વપરાઈ ગયેલ એક્ટિવેશન કોડ! કૃપા કરીને સાચો કોડ દાખલ કરો.', 'error');
      if (codeEl) codeEl.focus();
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const expStr = localStorage.getItem('amrit_subscription_expiry') || today;
    this.isLoggedIn = true;
    localStorage.setItem('amrit_is_logged_in', 'true');
    localStorage.setItem('amrit_session_date', today);`;

  const newSignupVerify = `    // Verify code and grant 1 Month access
    const verified = this.verifyLocalCode(activationCode);
    if (!verified) {
      this.showToast('❌ અમાન્ય અથવા વપરાઈ ગયેલ એક્ટિવેશન કોડ! કૃપા કરીને સાચો કોડ દાખલ કરો.', 'error');
      if (codeEl) codeEl.focus();
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const expDateObj = new Date();
    expDateObj.setDate(expDateObj.getDate() + 30);
    const expStr = expDateObj.toISOString().split('T')[0];

    const cleanUser = emailOrMobile.toLowerCase().trim();
    const userSubData = {
      code: activationCode,
      activatedAt: today,
      expiry: expStr,
      plan: '1 Month Pack (૧ મહિનો)',
      days: 30,
      status: 'active'
    };

    localStorage.setItem('amrit_sub_' + cleanUser, JSON.stringify(userSubData));
    localStorage.setItem('amrit_user_sub_' + cleanUser, JSON.stringify(userSubData));
    localStorage.setItem('amrit_subscription_expiry', expStr);
    localStorage.setItem('amrit_subscription_plan', '1 Month Pack (૧ મહિનો)');
    localStorage.setItem('amrit_active_user', cleanUser);
    this.isLoggedIn = true;
    localStorage.setItem('amrit_is_logged_in', 'true');
    localStorage.setItem('amrit_session_date', today);`;

  if (content.includes(oldSignupVerify)) {
    content = content.replace(oldSignupVerify, newSignupVerify);
    console.log('Updated handleSignup per-user activation in:', filePath);
  }

  fs.writeFileSync(filePath, content, 'utf8');
});

console.log('--- Strict Per-User Authentication Applied ---');
