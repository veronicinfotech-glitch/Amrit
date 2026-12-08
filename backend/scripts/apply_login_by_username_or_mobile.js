const fs = require('fs');

let appJs = fs.readFileSync('frontend/public/app.js', 'utf8');

// 1. Update findRegisteredUser and saveRegisteredUser
const oldFindUser = `  findRegisteredUser(query) {
    if (!query) return null;
    const clean = query.trim().toLowerCase();
    const list = this.getRegisteredUsers();
    return list.find(u => 
      (u.username && u.username.toLowerCase() === clean) ||
      (u.email && u.email.toLowerCase() === clean) ||
      (u.mobile && u.mobile.replace(/[^0-9]/g, '') === clean.replace(/[^0-9]/g, '')) ||
      (u.first_name && u.first_name.toLowerCase() === clean)
    );
  }`;

const newFindUser = `  saveUserSubscription(userObjOrName, subData) {
    if (!subData) return;
    const cleanName = typeof userObjOrName === 'string' ? userObjOrName.trim().toLowerCase() : '';
    const userObj = (typeof userObjOrName === 'object' && userObjOrName) ? userObjOrName : (cleanName ? this.findRegisteredUser(cleanName) : this.user);

    if (cleanName) {
      localStorage.setItem('amrit_sub_' + cleanName, JSON.stringify(subData));
      localStorage.setItem('amrit_user_sub_' + cleanName, JSON.stringify(subData));
      const digits = cleanName.replace(/[^0-9]/g, '');
      if (digits) {
        localStorage.setItem('amrit_sub_' + digits, JSON.stringify(subData));
        if (digits.length >= 10) {
          localStorage.setItem('amrit_sub_' + digits.slice(-10), JSON.stringify(subData));
        }
      }
    }

    if (userObj) {
      if (userObj.username) {
        const u = userObj.username.trim().toLowerCase();
        localStorage.setItem('amrit_sub_' + u, JSON.stringify(subData));
        localStorage.setItem('amrit_user_sub_' + u, JSON.stringify(subData));
      }
      if (userObj.mobile) {
        const mDigits = userObj.mobile.replace(/[^0-9]/g, '');
        if (mDigits) {
          localStorage.setItem('amrit_sub_' + mDigits, JSON.stringify(subData));
          if (mDigits.length >= 10) {
            localStorage.setItem('amrit_sub_' + mDigits.slice(-10), JSON.stringify(subData));
          }
        }
      }
      if (userObj.email) {
        localStorage.setItem('amrit_sub_' + userObj.email.trim().toLowerCase(), JSON.stringify(subData));
      }
      userObj.is_activated = true;
      userObj.subscription = subData;
      this.saveRegisteredUser(userObj);
    }
  }

  findRegisteredUser(query) {
    if (!query) return null;
    const clean = query.trim().toLowerCase();
    const cleanDigits = query.replace(/[^0-9]/g, '');
    const last10 = cleanDigits.length >= 10 ? cleanDigits.slice(-10) : '';
    const list = this.getRegisteredUsers();
    return list.find(u => {
      const uUser = (u.username || '').toLowerCase();
      const uEmail = (u.email || '').toLowerCase();
      const uFirst = (u.first_name || '').toLowerCase();
      const uFull = (u.full_name || '').toLowerCase();
      const uMobileDigits = (u.mobile || '').replace(/[^0-9]/g, '');
      const uUserDigits = (u.username || '').replace(/[^0-9]/g, '');

      if (uUser === clean || uEmail === clean || uFirst === clean || uFull === clean) return true;
      if (cleanDigits && uMobileDigits && uMobileDigits === cleanDigits) return true;
      if (last10 && uMobileDigits && uMobileDigits.endsWith(last10)) return true;
      if (last10 && uUserDigits && uUserDigits.endsWith(last10)) return true;
      return false;
    });
  }`;

// 2. Update handleLogin
const oldHandleLogin = `  async handleLogin() {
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

const newHandleLogin = `  async handleLogin() {
    const userEl = document.getElementById('login-username');
    const passEl = document.getElementById('login-password');
    const username = userEl ? userEl.value.trim() : '';
    const password = passEl ? passEl.value.trim() : '';

    if (!username) {
      this.showToast(this.lang === 'en' ? 'Please enter username or mobile number' : 'કૃપા કરીને યુઝરનેમ અથવા મોબાઇલ નંબર દાખલ કરો', 'error');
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
    const cleanDigits = username.replace(/[^0-9]/g, '');
    const last10 = cleanDigits.length >= 10 ? cleanDigits.slice(-10) : '';

    // Case 1: VeronicByAmrit Super Admin - by username 'VeronicByAmrit' or Admin Mobile
    if (cleanUser === 'veronicbyamrit' || (last10 && (last10 === '6352790142' || last10 === '9510469165'))) {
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

    // Lookup user in registered list (matches username, mobile, or email)
    let userObj = this.findRegisteredUser(username);

    // If not found locally, attempt server lookup to sync user
    if (!userObj) {
      try {
        const resp = await fetch((this.apiBase || '/api') + '/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        const serverData = await resp.json();
        if (serverData && serverData.success && serverData.user) {
          userObj = {
            id: serverData.user.id || Date.now(),
            full_name: serverData.user.full_name || username,
            first_name: serverData.user.first_name || (serverData.user.full_name || '').split(' ')[0] || username,
            last_name: serverData.user.last_name || '',
            username: serverData.user.username || cleanUser,
            email: serverData.user.email || '',
            mobile: serverData.user.mobile || (last10 || ''),
            role: serverData.user.role || 'operator',
            password: password,
            center_name: serverData.user.center_name || 'Amrit Dairy Center',
            center_code: serverData.user.center_code || 'AMRIT-101',
            is_activated: true,
            created_at: new Date().toISOString()
          };
          this.saveRegisteredUser(userObj);
          if (serverData.token) {
            localStorage.setItem('swat_milk_jwt', serverData.token);
            this.token = serverData.token;
          }
        }
      } catch(e) {}
    }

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
      const isMobileInput = cleanDigits.length >= 10;
      userObj = {
        id: Date.now(),
        full_name: isMobileInput ? ('User ' + last10) : (username.split('@')[0] || username),
        first_name: isMobileInput ? last10 : (username.split('@')[0] || username),
        last_name: '',
        username: isMobileInput ? last10 : cleanUser,
        email: username.includes('@') ? username : (cleanUser.replace(/[^a-z0-9]/g, '') + '@amritdairy.com'),
        role: 'operator',
        mobile: isMobileInput ? (last10.length === 10 ? ('+91 ' + last10) : username) : '',
        password: password,
        center_name: 'Amrit Dairy Center',
        center_code: 'AMRIT-' + Math.floor(100 + Math.random() * 900),
        is_activated: false,
        created_at: new Date().toISOString()
      };
      this.saveRegisteredUser(userObj);
    }

    // STRICT PER-USER CHECK: Does THIS specific user (by username or mobile) have an active code?
    const canonicalKey = (userObj && userObj.username) ? userObj.username.toLowerCase() : cleanUser;
    const sub = this.getUserSubscription(canonicalKey, userObj);
    if (sub.status !== 'active' && sub.status !== 'grace') {
      this.showToast('🔑 લૉગિન કરવા માટે સુપર એડમિન દ્વારા આપેલ વન-ટાઇમ એક્ટિવેશન કોડ જરૂરી છે.', 'warning');
      this.openLoginActivationModal(canonicalKey);
      return;
    }

    // User is activated and valid: proceed to login
    this.user = userObj;
    localStorage.setItem('swat_milk_user', JSON.stringify(userObj));
    localStorage.setItem('amrit_active_user', canonicalKey);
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
        body: JSON.stringify({ username: canonicalKey, password })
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

// 3. Update getUserSubscription
const oldGetSub = `  getUserSubscription(username) {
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
    }`;

const newGetSub = `  getUserSubscription(username, userObjHint) {
    const cleanUser = (username || (this.user ? this.user.username : '') || '').trim().toLowerCase();
    const userObj = userObjHint || (cleanUser ? this.findRegisteredUser(cleanUser) : this.user);

    if (!cleanUser && !userObj) {
      return { status: 'not_activated', isSuperAdmin: false, daysLeft: 0, plan: 'None' };
    }

    if (cleanUser === 'veronicbyamrit' || 
        (userObj && (userObj.role === 'super_admin' || (userObj.username && userObj.username.toLowerCase() === 'veronicbyamrit')))) {
      return { status: 'active', isSuperAdmin: true, daysLeft: 9999, plan: '👑 Super Admin Lifetime', expiry: 'lifetime' };
    }

    // Collect all candidate lookup keys for this user (so both username and mobile resolve to same subscription)
    const candidateKeys = new Set();
    if (cleanUser) {
      candidateKeys.add('amrit_sub_' + cleanUser);
      candidateKeys.add('amrit_user_sub_' + cleanUser);
      const digits = cleanUser.replace(/[^0-9]/g, '');
      if (digits) {
        candidateKeys.add('amrit_sub_' + digits);
        if (digits.length >= 10) {
          candidateKeys.add('amrit_sub_' + digits.slice(-10));
        }
      }
    }

    if (userObj) {
      if (userObj.username) {
        const u = userObj.username.trim().toLowerCase();
        candidateKeys.add('amrit_sub_' + u);
        candidateKeys.add('amrit_user_sub_' + u);
      }
      if (userObj.mobile) {
        const mDigits = userObj.mobile.replace(/[^0-9]/g, '');
        if (mDigits) {
          candidateKeys.add('amrit_sub_' + mDigits);
          if (mDigits.length >= 10) {
            candidateKeys.add('amrit_sub_' + mDigits.slice(-10));
          }
        }
      }
      if (userObj.email) {
        candidateKeys.add('amrit_sub_' + userObj.email.trim().toLowerCase());
      }
    }

    let userSub = null;
    for (const key of candidateKeys) {
      try {
        const item = localStorage.getItem(key);
        if (item) {
          const parsed = JSON.parse(item);
          if (parsed && parsed.expiry) {
            userSub = parsed;
            break;
          }
        }
      } catch(e) {}
    }

    if (!userSub && userObj && userObj.subscription && userObj.subscription.expiry) {
      userSub = userObj.subscription;
    }

    if (!userSub || !userSub.expiry) {
      return { status: 'not_activated', isSuperAdmin: false, daysLeft: 0, plan: 'None' };
    }`;

// 4. Update verifyLoginActivationCode
const oldVerifyCode = `  async verifyLoginActivationCode(username) {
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

const newVerifyCode = `  async verifyLoginActivationCode(username) {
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

    const cleanUser = (username || (this.user ? this.user.username : '') || 'user').trim().toLowerCase();
    const userSubData = {
      code: code,
      activatedAt: today,
      expiry: expStr,
      plan: '1 Month Pack (૧ મહિનો)',
      days: 30,
      status: 'active'
    };

    const userObj = this.findRegisteredUser(cleanUser) || this.user;
    this.saveUserSubscription(userObj || cleanUser, userSubData);

    localStorage.setItem('amrit_subscription_expiry', expStr);
    localStorage.setItem('amrit_subscription_plan', '1 Month Pack (૧ મહિનો)');
    localStorage.setItem('amrit_is_logged_in', 'true');
    localStorage.setItem('amrit_session_date', today);
    if (userObj) {
      this.user = userObj;
      localStorage.setItem('swat_milk_user', JSON.stringify(userObj));
      localStorage.setItem('amrit_active_user', userObj.username || cleanUser);
    }
    this.isLoggedIn = true;
    this.closeModal();

    // Preserve all existing customer/order data without wiping
    this.initUserScopedData();
    this.showToast(\`🎉 લૉગિન & ૧-મહિનો એક્ટિવેશન સફળ! ચાલુ તારીખ: \${today} • એક્સપાયરી: \${expStr}\`, 'success');
    this.navigate('dashboard');
  }`;

// Apply replacements
function replaceBlock(source, target, replacement, label) {
  const normSource = source.replace(/\\r\\n/g, '\\n');
  const normTarget = target.replace(/\\r\\n/g, '\\n');
  const normReplacement = replacement.replace(/\\r\\n/g, '\\n');
  if (normSource.includes(normTarget)) {
    console.log('SUCCESS: Replaced ' + label);
    return normSource.replace(normTarget, normReplacement);
  } else {
    console.error('ERROR: Could not find target for ' + label);
    return source;
  }
}

let updated = replaceBlock(appJs, oldFindUser, newFindUser, 'findRegisteredUser');
updated = replaceBlock(updated, oldHandleLogin, newHandleLogin, 'handleLogin');
updated = replaceBlock(updated, oldGetSub, newGetSub, 'getUserSubscription');
updated = replaceBlock(updated, oldVerifyCode, newVerifyCode, 'verifyLoginActivationCode');

fs.writeFileSync('frontend/public/app.js', updated, 'utf8');
console.log('Finished writing frontend/public/app.js');
