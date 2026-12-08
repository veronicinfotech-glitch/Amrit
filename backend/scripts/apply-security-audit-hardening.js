/**
 * Security Audit Hardening Engine for Amrit Milk App
 * Implements strict credential security, offline auth lockdown,
 * Harsiddhi conflict lockouts, and admin read-only preview mode.
 */

const fs = require('fs');
const path = require('path');

const appJsPath = path.resolve(__dirname, '../../frontend/public/app.js');
let content = fs.readFileSync(appJsPath, 'utf8');

console.log('Original app.js length:', content.length);

// 1. UPDATE getRegisteredUsers: Strip all passwords and legacy bypass accounts
const oldRegUsersRegex = /getRegisteredUsers\(\)\s*\{[\s\S]*?return baseList;\s*\}/;
const newRegUsers = `getRegisteredUsers() {
    try {
      const saved = localStorage.getItem('amrit_registered_users');
      if (saved) return JSON.parse(saved);
    } catch(e) {}
    
    // Master Public Directory: Administrator + 12 Multi-Tenant Distributors (ZERO PASSWORDS STORED)
    const baseList = [
      {
        id: 1,
        username: 'admin',
        email: 'admin@amritmilk.com',
        full_name: 'Swat Milk Admin (મુખ્ય એડમિન)',
        role: 'admin',
        distributor_id: null,
        mobile: '9876543210',
        is_activated: true
      }
    ];

    // Add all 12 Distributors
    const distConfigs = [
      { id: 'DIST-01', num: '01', name: 'ડિસ્ટ્રિબ્યુટર ૧ (Navagam Route)', mobile: '9825110001', route: 'Navagam City' },
      { id: 'DIST-02', num: '02', name: 'ડિસ્ટ્રિબ્યુટર ૨ (Gadhada Route)', mobile: '9825110002', route: 'Gadhada North' },
      { id: 'DIST-03', num: '03', name: 'ડિસ્ટ્રિબ્યુટર ૩ (Pipardi Route)', mobile: '9825110003', route: 'Pipardi Circle' },
      { id: 'DIST-04', num: '04', name: 'ડિસ્ટ્રિબ્યુટર ૪ (Mota Vadala Route)', mobile: '9825110004', route: 'Mota Vadala Highway' },
      { id: 'DIST-05', num: '05', name: 'ડિસ્ટ્રિબ્યુટર ૫ (Samana Route)', mobile: '9825110005', route: 'Samana Market' },
      { id: 'DIST-06', num: '06', name: 'ડિસ્ટ્રિબ્યુટર ૬ (Station Road Route)', mobile: '9825110006', route: 'Station Road' },
      { id: 'DIST-07', num: '07', name: 'ડિસ્ટ્રિબ્યુટર ૭ (APMC Market Route)', mobile: '9825110007', route: 'APMC Market' },
      { id: 'DIST-08', num: '08', name: 'ડિસ્ટ્રિબ્યુટર ૮ (Ring Road Route)', mobile: '9825110008', route: 'Ring Road' },
      { id: 'DIST-09', num: '09', name: 'ડિસ્ટ્રિબ્યુટર ૯ (Kalawad Road Route)', mobile: '9825110009', route: 'Kalawad Road' },
      { id: 'DIST-10', num: '10', name: 'ડિસ્ટ્રિબ્યુટર ૧૦ (150ft Ring Road Route)', mobile: '9825110010', route: '150ft Ring Road' },
      { id: 'DIST-11', num: '11', name: 'ડિસ્ટ્રિબ્યુટર ૧૧ (University Road Route)', mobile: '9825110011', route: 'University Road' },
      { id: 'DIST-12', num: '12', name: 'ડિસ્ટ્રિબ્યુટર ૧૨ (Kuvadva Road Route)', mobile: '9825110012', route: 'Kuvadva Road' }
    ];

    distConfigs.forEach((d, idx) => {
      baseList.push({
        id: 10 + idx + 1,
        username: \`distributor\${d.num}\`,
        email: \`distributor\${d.num}@amritmilk.com\`,
        full_name: d.name,
        role: 'distributor',
        distributor_id: d.id,
        mobile: d.mobile,
        route: d.route,
        is_activated: true,
        created_at: new Date().toISOString()
      });
    });

    return baseList;
  }`;

if (!oldRegUsersRegex.test(content)) {
  console.error('ERROR: oldRegUsersRegex not matched!');
  process.exit(1);
}
content = content.replace(oldRegUsersRegex, newRegUsers);
console.log('✓ Replaced getRegisteredUsers() - all passwords purged.');

// 2. UPDATE handleLogin: Remove backdoors, enforce authoritative authentication
const oldHandleLoginRegex = /async handleLogin\(\)\s*\{[\s\S]*?this\.showToast\(\`✅ Login Successful! Welcome \$\{userObj\.full_name \|\| userObj\.username\}\`, 'success'\);\s*this\.navigate\('dashboard'\);\s*\}/;
const newHandleLogin = `async handleLogin() {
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

    // Map username/mobile to standard email format for Firebase Auth
    let authEmail = cleanUser;
    if (!cleanUser.includes('@')) {
      const distMatch = cleanUser.match(/^distributor0?([1-9]|1[0-2])$/);
      if (distMatch) {
        authEmail = \`distributor\${String(distMatch[1]).padStart(2, '0')}@amritmilk.com\`;
      } else if (cleanUser === 'admin') {
        authEmail = 'admin@amritmilk.com';
      } else {
        const registered = this.getRegisteredUsers();
        const found = registered.find(u => (u.mobile && u.mobile.replace(/[^0-9]/g, '') === cleanUser.replace(/[^0-9]/g, '')) || (u.username && u.username.toLowerCase() === cleanUser));
        if (found && found.email) {
          authEmail = found.email;
        }
      }
    }

    // 1. PRIMARY AUTHENTICATION VIA FIREBASE AUTH
    if (typeof window !== 'undefined' && window.firebase && window.firebase.auth) {
      try {
        const userCred = await window.firebase.auth().signInWithEmailAndPassword(authEmail, password);
        if (userCred && userCred.user) {
          const authUser = userCred.user;
          let profile = {
            uid: authUser.uid,
            email: authUser.email,
            username: cleanUser,
            full_name: authUser.displayName || cleanUser,
            role: 'distributor',
            distributor_id: 'DIST-01',
            status: 'active'
          };

          // Fetch profile document from Firestore users collection
          try {
            const db = window.firebase.firestore();
            const uDoc = await db.collection('users').doc(authUser.uid).get();
            if (uDoc.exists) {
              profile = { ...profile, ...uDoc.data() };
            }
          } catch(e) {}

          this.user = profile;
          localStorage.setItem('swat_milk_user', JSON.stringify(profile));
          localStorage.setItem('amrit_active_user', (profile.username || cleanUser).toLowerCase());
          localStorage.setItem('amrit_is_logged_in', 'true');
          localStorage.setItem('amrit_session_date', today);
          this.isLoggedIn = true;
          this.initUserScopedData();
          this.setupFirestoreListeners();

          this.showToast(\`✅ લૉગિન સફળ! જી આવો, \${profile.full_name || profile.username}\`, 'success');
          if (profile.role === 'admin') {
            this.currentScreen = 'admin-portal';
            this.navigate('admin-portal');
          } else {
            this.currentScreen = 'dashboard';
            this.navigate('dashboard');
          }
          return;
        }
      } catch(fbAuthErr) {
        if (fbAuthErr.code === 'auth/wrong-password' || fbAuthErr.code === 'auth/user-not-found' || fbAuthErr.code === 'auth/invalid-credential' || fbAuthErr.code === 'auth/invalid-email') {
          this.showToast(this.lang === 'en' ? 'Invalid username or password.' : 'અમાન્ય યુઝરનેમ અથવા પાસવર્ડ.', 'error');
          if (passEl) passEl.focus();
          return;
        }
        console.warn('[Firebase Auth offline / error]', fbAuthErr.code || fbAuthErr.message);
      }
    }

    // 2. SECONDARY BACKEND API AUTHENTICATION (Bcrypt verification on server)
    let serverResp = null;
    try {
      const resp = await fetch((this.apiBase || '/api') + '/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      serverResp = await resp.json();
    } catch(err) {
      console.warn('Backend server unavailable:', err);
    }

    if (serverResp) {
      if (!serverResp.success && !serverResp.requires_activation && !serverResp.is_expired) {
        this.showToast(serverResp.message || 'Invalid username or password.', 'error');
        if (passEl) passEl.focus();
        return;
      }

      if (serverResp.requires_activation) {
        this.showToast('Account activation required. Please enter your Admin Activation Code.', 'warning');
        this.openLoginActivationModal(serverResp.user?.username || username, false);
        return;
      }

      if (serverResp.is_expired) {
        this.showToast('Your package has expired. Please contact the Main Admin to renew your account.', 'warning');
        this.openLoginActivationModal(serverResp.user?.username || username, true);
        return;
      }

      if (serverResp.success && serverResp.user) {
        const userObj = serverResp.user;
        if (serverResp.token) {
          localStorage.setItem('swat_milk_jwt', serverResp.token);
          this.token = serverResp.token;
        }
        this.user = userObj;
        localStorage.setItem('swat_milk_user', JSON.stringify(userObj));
        localStorage.setItem('amrit_active_user', userObj.username.toLowerCase());
        localStorage.setItem('amrit_is_logged_in', 'true');
        localStorage.setItem('amrit_session_date', today);
        this.isLoggedIn = true;
        this.initUserScopedData();
        this.showToast(\`✅ Login Successful! Welcome \${userObj.full_name || userObj.username}\`, 'success');
        if (userObj.role === 'admin') {
          this.currentScreen = 'admin-portal';
          this.navigate('admin-portal');
        } else {
          this.currentScreen = 'dashboard';
          this.navigate('dashboard');
        }
        return;
      }
    }

    // 3. NO OFFLINE CLIENT BYPASS - STRICT REJECTION
    this.showToast(
      this.lang === 'en' 
        ? 'Authentication failed. Please verify credentials or connect to internet.' 
        : 'લૉગિન નિષ્ફળ. કૃપા કરીને વિગતો તપાસો અથવા ઇન્ટરનેટ કનેક્શન ચકાસો.',
      'error'
    );
    if (passEl) passEl.focus();
  }`;

if (!oldHandleLoginRegex.test(content)) {
  console.error('ERROR: oldHandleLoginRegex not matched!');
  process.exit(1);
}
content = content.replace(oldHandleLoginRegex, newHandleLogin);
console.log('✓ Replaced handleLogin() - backdoors removed, strict auth enforced.');

// 3. UPDATE checkDailySession: Require valid user object
const oldCheckDailySession = `  checkDailySession() {
    const isLogged = localStorage.getItem('amrit_is_logged_in') === 'true';
    if (!isLogged) {
      this.isLoggedIn = false;
      return false;
    }
    this.isLoggedIn = true;
    return true;
  }`;

const newCheckDailySession = `  checkDailySession() {
    const isLogged = localStorage.getItem('amrit_is_logged_in') === 'true';
    if (!isLogged) {
      this.isLoggedIn = false;
      this.user = null;
      return false;
    }
    if (!this.user) {
      try {
        const saved = localStorage.getItem('swat_milk_user');
        if (saved) {
          this.user = JSON.parse(saved);
        }
      } catch(e) {}
    }
    if (!this.user) {
      this.isLoggedIn = false;
      localStorage.removeItem('amrit_is_logged_in');
      return false;
    }
    this.isLoggedIn = true;
    return true;
  }`;

if (content.includes(oldCheckDailySession)) {
  content = content.replace(oldCheckDailySession, newCheckDailySession);
  console.log('✓ Replaced checkDailySession() - user integrity validated.');
} else {
  console.warn('WARNING: checkDailySession not found exactly.');
}

// 4. UPDATE handleLogout: Comprehensive Cache and State Purge
const oldLogoutRegex = /async handleLogout\(\)\s*\{[\s\S]*?this\.showToast\('🚪 લૉગ આઉટ સફળ \(Logged Out Successfully\)', 'info'\);\s*this\.render\(\);\s*\}/;
const newLogout = `async handleLogout() {
    if (typeof window !== 'undefined' && window.firebase && window.firebase.auth) {
      try {
        await window.firebase.auth().signOut();
      } catch(e) {}
    }
    if (this._firestoreUnsubs && Array.isArray(this._firestoreUnsubs)) {
      this._firestoreUnsubs.forEach(unsub => { try { unsub(); } catch(e) {} });
    }
    this._firestoreUnsubs = [];
    
    // Comprehensive Cache Purge
    localStorage.removeItem('amrit_is_logged_in');
    localStorage.removeItem('amrit_session_date');
    localStorage.removeItem('swat_milk_user');
    localStorage.removeItem('amrit_active_user');
    localStorage.removeItem('swat_milk_jwt');
    localStorage.removeItem('amrit_subscription_expiry');
    
    // Purge user-scoped and tenant-scoped caches
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('amrit_orders_cache_') || k.startsWith('amrit_members_cache_') || k.startsWith('amrit_ledger_') || k.startsWith('amrit_sub_'))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach(k => localStorage.removeItem(k));
    } catch(e) {}

    this.user = null;
    this.isLoggedIn = false;
    this.adminPreviewMode = false;
    this.adminPreviewDistributorId = null;
    this.adminOriginalUser = null;
    this.membersCache = [];
    this.ordersCache = [];
    this.customers = [];
    this.orders = [];
    this.currentScreen = 'login';
    this.closeModal();
    this.showToast('🚪 લૉગ આઉટ સફળ (Logged Out Successfully)', 'info');
    this.render();
  }`;

if (oldLogoutRegex.test(content)) {
  content = content.replace(oldLogoutRegex, newLogout);
  console.log('✓ Replaced handleLogout() - comprehensive cache purge installed.');
} else {
  console.warn('WARNING: handleLogout not matched regex.');
}

// 5. UPDATE getDistributorId & ADMIN PREVIEW MODE
const oldGetDistId = `  getDistributorId() {
    if (this.user && this.user.distributor_id) return this.user.distributor_id;
    if (this.user && this.user.username) {
      const match = this.user.username.match(/distributor0?([1-9]|1[0-2])/i);
      if (match) {
        return \`DIST-\${String(match[1]).padStart(2, '0')}\`;
      }
    }
    return 'DIST-01';
  }`;

const newGetDistId = `  getDistributorId() {
    if (this.adminPreviewMode && this.adminPreviewDistributorId) {
      return this.adminPreviewDistributorId;
    }
    if (this.user && this.user.distributor_id) return this.user.distributor_id;
    if (this.user && this.user.username) {
      const match = this.user.username.match(/distributor0?([1-9]|1[0-2])/i);
      if (match) {
        return \`DIST-\${String(match[1]).padStart(2, '0')}\`;
      }
    }
    return 'DIST-01';
  }

  startAdminDistributorPreview(distId) {
    const distList = this.getDistributorsList();
    const target = distList.find(d => d.id === distId);
    if (!target) return;
    if (!this.adminOriginalUser) {
      this.adminOriginalUser = { ...this.user };
    }
    this.adminPreviewMode = true;
    this.adminPreviewDistributorId = distId;
    this.initUserScopedData();
    this.setupFirestoreListeners();
    this.currentScreen = 'dashboard';
    this.navigate('dashboard');
    this.showToast(\`👀 એડમિન નિરીક્ષણ મોડ (રીડ-ઓન્લી): \${target.name} (\${distId})\`, 'info');
  }

  exitAdminPreviewMode() {
    if (this.adminOriginalUser) {
      this.user = { ...this.adminOriginalUser };
    }
    this.adminPreviewMode = false;
    this.adminPreviewDistributorId = null;
    this.initUserScopedData();
    this.setupFirestoreListeners();
    this.currentScreen = 'admin-portal';
    this.navigate('admin-portal');
    this.showToast('🚪 નિરીક્ષણ મોડ સમાપ્ત (Back to Admin Portal)', 'info');
  }`;

if (content.includes(oldGetDistId)) {
  content = content.replace(oldGetDistId, newGetDistId);
  console.log('✓ Updated getDistributorId() and added startAdminDistributorPreview & exitAdminPreviewMode.');
} else {
  console.warn('WARNING: getDistributorId not matched.');
}

// 6. Replace switchDistributorView in admin portal with startAdminDistributorPreview
content = content.replace(/app\.switchDistributorView\('/g, "app.startAdminDistributorPreview('");
content = content.replace(/switchDistributorView\(distId\)\s*\{[\s\S]*?this\.showToast\(\`સ્વિચ કરેલ: \$\{target\.name\} \(\$\{distId\}\)\`, 'info'\);\s*\}/, '');
console.log('✓ Replaced switchDistributorView with startAdminDistributorPreview in admin portal.');

// 7. Inject Admin Preview Mode banner in render()
const renderCheck = `    if (!this.checkDailySession()) {
      this.renderLoginScreen(viewport, header);
      this.updateBottomNav();
      return;
    }`;

const renderCheckWithBanner = `    if (!this.checkDailySession()) {
      this.renderLoginScreen(viewport, header);
      this.updateBottomNav();
      return;
    }

    // Explicit Persistent Admin Read-Only Preview Mode Banner
    if (this.adminPreviewMode && viewport) {
      const existingBanner = document.getElementById('admin-preview-top-banner');
      if (!existingBanner) {
        const pBanner = document.createElement('div');
        pBanner.id = 'admin-preview-top-banner';
        pBanner.className = 'bg-amber-400 text-slate-950 font-black px-4 py-2 rounded-2xl mb-3 flex items-center justify-between text-xs sm:text-sm shadow-md border-2 border-amber-300';
        pBanner.innerHTML = \`
          <div class="flex items-center space-x-2">
            <span class="text-base">👀</span>
            <span>એડમિન નિરીક્ષણ મોડ (રીડ-ઓન્લી): \${this.adminPreviewDistributorId}</span>
          </div>
          <button type="button" onclick="app.exitAdminPreviewMode()" class="px-2.5 py-1 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition active:scale-95 cursor-pointer">
            ❌ બંધ કરો
          </button>
        \`;
        viewport.prepend(pBanner);
      }
    }`;

if (content.includes(renderCheck)) {
  content = content.replace(renderCheck, renderCheckWithBanner);
  console.log('✓ Added admin preview banner in render().');
}

// 8. BLOCK MUTATIONS in admin preview mode & for conflict customer (Harsiddhi)
// In saveCurrentOrderLocally:
const saveOrderStart = `  saveCurrentOrderLocally(member) {`;
const saveOrderStartProtected = `  saveCurrentOrderLocally(member) {
    if (this.adminPreviewMode) {
      this.showToast('⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે. કોઈ ઓર્ડર સેવ કરી શકાશે નહીં.', 'warning');
      return [];
    }`;

if (content.includes(saveOrderStart)) {
  content = content.replace(saveOrderStart, saveOrderStartProtected);
  console.log('✓ Protected saveCurrentOrderLocally against admin preview mutations.');
}

// In saveCurrentOrderLocally: Block Baki additions for unresolved conflict
const bakiBlockTarget = `    const bakiToAdd = bakiVal;`;
const bakiBlockReplacement = `    const bakiToAdd = bakiVal;
    if (member && member.has_unresolved_financial_conflict && bakiToAdd > 0) {
      this.showToast('⚠️ આ ગ્રાહકનો હિસાબ ચકાસણી હેઠળ હોવાથી બાકી ઓર્ડર બ્લોક કરેલ છે. (Balance operations blocked under audit)', 'error');
      return [];
    }`;

if (content.includes(bakiBlockTarget)) {
  content = content.replace(bakiBlockTarget, bakiBlockReplacement);
  console.log('✓ Protected saveCurrentOrderLocally against financial conflict baki additions.');
}

// In handlePaymentSubmit:
const paySubmitStart = `  handlePaymentSubmit(memberId, transType = 'jama') {
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;`;

const paySubmitProtected = `  handlePaymentSubmit(memberId, transType = 'jama') {
    if (this.adminPreviewMode) {
      this.showToast('⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે. કોઈ ચુકવણી નોંધી શકાશે નહીં.', 'warning');
      return;
    }
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;
    if (m.has_unresolved_financial_conflict) {
      this.showToast('⚠️ આ ગ્રાહકનો હિસાબ ચકાસણી હેઠળ હોવાથી વ્યવહાર બ્લોક કરેલ છે. (Under Audit)', 'error');
      return;
    }`;

if (content.includes(paySubmitStart)) {
  content = content.replace(paySubmitStart, paySubmitProtected);
  console.log('✓ Protected handlePaymentSubmit against admin preview & financial conflict.');
}

// In openPaymentModal:
const openPayStart = `  openPaymentModal(memberId, transType = 'jama') {
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;`;

const openPayProtected = `  openPaymentModal(memberId, transType = 'jama') {
    if (this.adminPreviewMode) {
      this.showToast('⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે.', 'warning');
      return;
    }
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;
    if (m.has_unresolved_financial_conflict) {
      this.showToast('⚠️ આ ગ્રાહકનો હિસાબ ચકાસણી હેઠળ (Under Audit) હોવાથી વ્યવહાર બ્લોક કરેલ છે.', 'error');
      return;
    }`;

if (content.includes(openPayStart)) {
  content = content.replace(openPayStart, openPayProtected);
  console.log('✓ Protected openPaymentModal against admin preview & financial conflict.');
}

// In deactivateCustomer:
const deactStart = `  async deactivateCustomer(memberId) {`;
const deactProtected = `  async deactivateCustomer(memberId) {
    if (this.adminPreviewMode) {
      this.showToast('⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે.', 'warning');
      return;
    }`;

if (content.includes(deactStart)) {
  content = content.replace(deactStart, deactProtected);
  console.log('✓ Protected deactivateCustomer against admin preview mutations.');
}

// In saveCustomerModalChanges:
const saveCustModalStart = `  async saveCustomerModalChanges() {`;
const saveCustModalProtected = `  async saveCustomerModalChanges() {
    if (this.adminPreviewMode) {
      this.showToast('⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે.', 'warning');
      return;
    }`;

if (content.includes(saveCustModalStart)) {
  content = content.replace(saveCustModalStart, saveCustModalProtected);
  console.log('✓ Protected saveCustomerModalChanges against admin preview mutations.');
}

// 9. UPDATE Balance displays to show conflict badge
const homeBalanceDisplay = `    const balanceDisplay = hasBaki
      ? \`<div class="flex items-center space-x-1.5 mt-0.5">
           <span class="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0"></span>
           <span class="text-[12px] font-black text-rose-600">બાકી: ₹\${balance.toFixed(0)}</span>
         </div>\`
      : '';`;

const homeBalanceDisplayWithConflict = `    const hasConflict = !!m.has_unresolved_financial_conflict;
    const balanceDisplay = hasConflict
      ? \`<div class="inline-flex items-center space-x-1 px-2 py-0.5 mt-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded-md">
           <span class="text-[11px] font-black">⚠️ વિવાદિત હિસાબ / Under Audit</span>
         </div>\`
      : (hasBaki
          ? \`<div class="flex items-center space-x-1.5 mt-0.5">
               <span class="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0"></span>
               <span class="text-[12px] font-black text-rose-600">બાકી: ₹\${balance.toFixed(0)}</span>
             </div>\`
          : '');`;

if (content.includes(homeBalanceDisplay)) {
  content = content.replace(homeBalanceDisplay, homeBalanceDisplayWithConflict);
  console.log('✓ Updated home customer card balance display with conflict notice.');
}

const custBalanceDisplay = `      const balanceDisplay = hasJama
        ? \`<div class="flex items-center space-x-1.5 mt-0.5 flex-wrap">
             <span class="text-[12.5px] font-black text-emerald-800">જમા: ₹\${Math.abs(custBalance).toFixed(2)}</span>
           </div>\`
        : (hasBaki
            ? \`<div class="flex items-center space-x-1.5 mt-0.5">
                 <span class="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0"></span>
                 <span class="text-[12.5px] font-black text-rose-600">બાકી: ₹\${custBalance.toFixed(0)}</span>
               </div>\`
            : '');`;

const custBalanceDisplayWithConflict = `      const hasConflict = !!m.has_unresolved_financial_conflict;
      const balanceDisplay = hasConflict
        ? \`<div class="inline-flex items-center space-x-1 px-2 py-0.5 mt-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded-md">
             <span class="text-[11px] font-black">⚠️ વિવાદિત હિસાબ / Under Audit</span>
           </div>\`
        : (hasJama
            ? \`<div class="flex items-center space-x-1.5 mt-0.5 flex-wrap">
                 <span class="text-[12.5px] font-black text-emerald-800">જમા: ₹\${Math.abs(custBalance).toFixed(2)}</span>
               </div>\`
            : (hasBaki
                ? \`<div class="flex items-center space-x-1.5 mt-0.5">
                     <span class="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0"></span>
                     <span class="text-[12.5px] font-black text-rose-600">બાકી: ₹\${custBalance.toFixed(0)}</span>
                   </div>\`
                : ''));`;

if (content.includes(custBalanceDisplay)) {
  content = content.replace(custBalanceDisplay, custBalanceDisplayWithConflict);
  console.log('✓ Updated customers page balance display with conflict notice.');
}

// 10. Update navigate() to enforce session on protected screens
const navStart = `  navigate(screenId, pushHistory = true) {
    if (screenId === 'tempo-sheet') {
      this.openTempoDeliveryModal();
      return;
    }
    if (!screenId) screenId = 'dashboard';`;

const navStartProtected = `  navigate(screenId, pushHistory = true) {
    if (screenId === 'tempo-sheet') {
      this.openTempoDeliveryModal();
      return;
    }
    if (!screenId) screenId = 'dashboard';

    // REQUIREMENT: Strict Session Guard for all protected screens
    if (screenId !== 'login' && screenId !== 'activation') {
      if (!this.checkDailySession()) {
        this.currentScreen = 'login';
        this.render();
        return;
      }
    }`;

if (content.includes(navStart)) {
  content = content.replace(navStart, navStartProtected);
  console.log('✓ Added strict session guard in navigate().');
}

// Write back updated app.js
fs.writeFileSync(appJsPath, content, 'utf8');
console.log('✅ frontend/public/app.js updated successfully! New length:', content.length);

// Synchronize to Android assets
const androidAppJsPath = path.resolve(__dirname, '../../android-app/app/src/main/assets/app.js');
fs.writeFileSync(androidAppJsPath, content, 'utf8');
console.log('✅ android-app/app/src/main/assets/app.js synchronized successfully!');

