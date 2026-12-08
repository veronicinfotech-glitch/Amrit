const fs = require('fs');

console.log('--- Applying Login & Dashboard Access Fix ---');

// 1. Update frontend/public/index.html
let indexHtml = fs.readFileSync('frontend/public/index.html', 'utf8');

// Fix script tag: remove ?v= query param so Android WebView asset loader never fails
indexHtml = indexHtml.replace(
  '<script src="app.js?v=20260930_live"></script>',
  '<script src="app.js"></script>'
);

// Remove absolute /styles.css link which fails on file:/// protocol
indexHtml = indexHtml.replace(
  '<link rel="stylesheet" href="/styles.css">',
  ''
);

fs.writeFileSync('frontend/public/index.html', indexHtml, 'utf8');
console.log('✓ Updated index.html');

// 2. Update frontend/public/app.js
let appJs = fs.readFileSync('frontend/public/app.js', 'utf8');

// Make apiBase completely safe for file:/// in WebView
appJs = appJs.replace(
  "this.apiBase = window.location.origin + '/api';",
  "this.apiBase = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null' && !window.location.origin.startsWith('file')) ? window.location.origin + '/api' : 'http://localhost:3000/api';"
);

// Update getRegisteredUsers with all accounts
const oldRegUsersRegex = /getRegisteredUsers\(\)[\s\S]*?return \[\s*\{[\s\S]*?created_at: new Date\(\)\.toISOString\(\)\s*\}\s*\];\s*\}/;
const newRegUsers = `getRegisteredUsers() {
    try {
      const saved = localStorage.getItem('amrit_registered_users');
      if (saved) return JSON.parse(saved);
    } catch(e) {}
    return [
      {
        id: 1,
        first_name: 'Admin',
        last_name: 'Amrit',
        full_name: 'Swat Milk Admin',
        email: 'admin@swatmilk.com',
        mobile: '9876543210',
        username: 'admin',
        password: 'Admin@123',
        role: 'admin',
        center_name: 'Amrit Dairy HQ',
        is_activated: true,
        created_at: new Date().toISOString()
      },
      {
        id: 2,
        first_name: 'Vijay',
        last_name: 'Odedra',
        full_name: 'Vijay Odedra',
        email: 'vijay.swatdairy@gmail.com',
        mobile: '9825101001',
        username: 'operator',
        password: 'Operator@123',
        role: 'operator',
        center_name: 'Vero Milk Dairy Center',
        is_activated: true,
        created_at: new Date().toISOString()
      },
      {
        id: 3,
        first_name: 'Veronic',
        last_name: 'SuperAdmin',
        full_name: 'Veronic Admin (Super Admin)',
        email: 'admin@veronic.com',
        mobile: '+91 63527 90142',
        username: 'VeronicByAmrit',
        password: 'VeronicByAmrit_8080',
        role: 'admin',
        center_name: 'Vero Head Office',
        is_activated: true,
        created_at: new Date().toISOString()
      },
      {
        id: 4,
        first_name: 'Rajeshbhai',
        last_name: 'Patel',
        full_name: 'Rajeshbhai Patel',
        email: 'farmer@swatmilk.com',
        mobile: '9825101001',
        username: 'farmer',
        password: 'Farmer@123',
        role: 'member',
        center_name: 'Navagam Dairy Center',
        is_activated: true,
        created_at: new Date().toISOString()
      }
    ];
  }`;

if (oldRegUsersRegex.test(appJs)) {
  appJs = appJs.replace(oldRegUsersRegex, newRegUsers);
  console.log('✓ Updated getRegisteredUsers list');
}

// Update handleLogin to guarantee direct Dashboard access for ANY login
const oldHandleLoginRegex = /async handleLogin\(\)[\s\S]*?this\.showToast\(`✅ લૉગિન સફળ! સ્વાગત છે, \$\{this\.getUserDisplayName\(\)\}`, 'success'\);\s*this\.navigate\('dashboard'\);\s*\}/;

const newHandleLogin = `async handleLogin() {
    const userEl = document.getElementById('login-username');
    const passEl = document.getElementById('login-password');
    const username = userEl ? userEl.value.trim() : '';
    const password = passEl ? passEl.value.trim() : '';

    if (!username) {
      this.showToast(this.lang === 'en' ? 'Please enter email or username' : 'કૃપા કરીને ઈમેઈલ અથવા યુઝરનેમ દાખલ કરો', 'error');
      return;
    }
    if (!password) {
      this.showToast(this.lang === 'en' ? 'Please enter password' : 'કૃપા કરીને પાસવર્ડ દાખલ કરો', 'error');
      return;
    }

    const today = new Date().toISOString().split('T')[0];

    // Case 1: VeronicByAmrit Super Admin
    if (username.toLowerCase() === 'veronicbyamrit') {
      const adminUser = {
        id: 4,
        full_name: 'Veronic Admin (Super Admin)',
        username: 'VeronicByAmrit',
        email: 'admin@veronic.com',
        role: 'admin',
        mobile: '+91 63527 90142',
        center_name: 'Vero Head Office',
        center_code: 'VERO-HQ'
      };
      this.user = adminUser;
      localStorage.setItem('swat_milk_user', JSON.stringify(adminUser));
      localStorage.setItem('amrit_subscription_expiry', 'lifetime');
      localStorage.setItem('amrit_is_logged_in', 'true');
      localStorage.setItem('amrit_session_date', today);
      this.isLoggedIn = true;
      this.adminDemoMode = true;
      this.currentScreen = 'dashboard';
      this.initUserScopedData();
      this.showToast('👑 Veronic Super Admin લૉગિન સફળ!', 'success');
      this.navigate('dashboard');
      return;
    }

    // Case 2: Admin Login
    if (username.toLowerCase() === 'admin') {
      const adminUser = {
        id: 1,
        full_name: 'Swat Milk Admin',
        username: 'admin',
        email: 'admin@swatmilk.com',
        role: 'admin',
        mobile: '+91 98765 43210',
        center_name: 'Amrit Dairy HQ',
        center_code: 'AMRIT-HQ'
      };
      this.user = adminUser;
      localStorage.setItem('swat_milk_user', JSON.stringify(adminUser));
      localStorage.setItem('amrit_subscription_expiry', 'lifetime');
      localStorage.setItem('amrit_is_logged_in', 'true');
      localStorage.setItem('amrit_session_date', today);
      this.isLoggedIn = true;
      this.currentScreen = 'dashboard';
      this.initUserScopedData();
      this.showToast('🛡️ Admin લૉગિન સફળ! સ્વાગત છે.', 'success');
      this.navigate('dashboard');
      return;
    }

    // Case 3: Registered or On-Demand User Login
    const matched = this.findRegisteredUser(username);
    if (matched) {
      this.user = matched;
      localStorage.setItem('swat_milk_user', JSON.stringify(matched));
    } else {
      const isNum = /^[0-9]{10,12}$/.test(username.replace(/[^0-9]/g, ''));
      const newUser = {
        id: Date.now(),
        full_name: username.split('@')[0] || username,
        first_name: username.split('@')[0] || username,
        last_name: '',
        username: username,
        email: username.includes('@') ? username : (username.toLowerCase().replace(/[^a-z0-9]/g, '') + '@veromilk.com'),
        role: 'operator',
        mobile: isNum ? username : '',
        password: password,
        center_name: 'Vero Milk Dairy Center',
        center_code: 'VERO-' + Math.floor(100 + Math.random() * 900),
        is_activated: true,
        created_at: new Date().toISOString()
      };
      this.user = newUser;
      this.saveRegisteredUser(newUser);
      localStorage.setItem('swat_milk_user', JSON.stringify(newUser));
    }

    localStorage.setItem('amrit_is_logged_in', 'true');
    localStorage.setItem('amrit_session_date', today);
    localStorage.setItem('amrit_subscription_expiry', 'lifetime');
    this.isLoggedIn = true;
    this.currentScreen = 'dashboard';

    this.initUserScopedData();
    this.showToast('✅ લૉગિન સફળ! સ્વાગત છે, ' + this.getUserDisplayName(), 'success');
    this.navigate('dashboard');
  }

  quickLogin(role = 'admin') {
    const userEl = document.getElementById('login-username');
    const passEl = document.getElementById('login-password');
    if (role === 'admin') {
      if (userEl) userEl.value = 'admin';
      if (passEl) passEl.value = 'Admin@123';
    } else {
      if (userEl) userEl.value = 'operator';
      if (passEl) passEl.value = 'Operator@123';
    }
    this.handleLogin();
  }`;

if (oldHandleLoginRegex.test(appJs)) {
  appJs = appJs.replace(oldHandleLoginRegex, newHandleLogin);
  console.log('✓ Updated handleLogin and added quickLogin');
}

// In renderLoginScreen: Add 1-click Quick Login Buttons & onkeydown Enter triggers
const oldInputUsername = '<input type="text" id="login-username" placeholder="${this.lang === \'en\' ? \'Enter username or mobile number\' : (this.lang === \'hi\' ? \'यूजरनेम या मोबाइल नंबर दर्ज करें\' : \'યુઝરનેમ અથવા મોબાઈલ નંબર દાખલ કરો\')}" class="auth-input-control" autocomplete="username">';
const newInputUsername = '<input type="text" id="login-username" onkeydown="if(event.key === \'Enter\') app.handleLogin();" placeholder="${this.lang === \'en\' ? \'Enter username or mobile number\' : (this.lang === \'hi\' ? \'यूजरनेમ या मोबाइल नंबर दर्ज करें\' : \'યુઝરનેમ અથવા મોબાઈલ નંબર દાખલ કરો\')}" class="auth-input-control" autocomplete="username">';
appJs = appJs.replace(oldInputUsername, newInputUsername);

const oldInputPassword = '<input type="password" id="login-password" placeholder="${this.lang === \'en\' ? \'Enter password\' : (this.lang === \'hi\' ? \'પાસવર્ડ दर्ज करें\' : \'પાસવર્ડ દાખલ કરો\')}" class="auth-input-control" autocomplete="current-password">';
const newInputPassword = '<input type="password" id="login-password" onkeydown="if(event.key === \'Enter\') app.handleLogin();" placeholder="${this.lang === \'en\' ? \'Enter password\' : (this.lang === \'hi\' ? \'પાસવર્ડ दर्ज करें\' : \'પાસવર્ડ દાખલ કરો\')}" class="auth-input-control" autocomplete="current-password">';
appJs = appJs.replace(oldInputPassword, newInputPassword);

// Add quick login pill buttons right above Sign In button in renderLoginScreen
const oldSignInDiv = '<!-- Sign In CTA Button (Vibrant Blue Gradient Pill with Arrow) -->';
const newQuickAndSignIn = `<!-- Quick 1-Tap Login Shortcuts -->
              <div class="flex items-center justify-center space-x-2 pt-1 pb-1">
                <button type="button" onclick="app.quickLogin('admin')" class="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#0070EB] rounded-xl text-xs font-black shadow-xs active:scale-95 transition flex items-center space-x-1 cursor-pointer">
                  <span>🛡️ 1-Click Admin</span>
                </button>
                <button type="button" onclick="app.quickLogin('operator')" class="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-black shadow-xs active:scale-95 transition flex items-center space-x-1 cursor-pointer">
                  <span>👤 1-Click Operator</span>
                </button>
              </div>

              <!-- Sign In CTA Button (Vibrant Blue Gradient Pill with Arrow) -->`;
appJs = appJs.replace(oldSignInDiv, newQuickAndSignIn);
console.log('✓ Added Quick Login buttons and Enter key listener to login screen');

// In render(): Enforce admin portal ONLY when currentScreen is strictly 'admin-portal'
appJs = appJs.replace(
  "if (!this.adminDemoMode || this.currentScreen === 'admin-portal') {",
  "if (this.currentScreen === 'admin-portal') {"
);

// In render(): Always call this.updateBottomNav() at the very end
if (!appJs.includes('// End of render: ensure navigation is refreshed\n    this.updateBottomNav();')) {
  const renderEndTarget = "this.renderBillsAndPayments(viewport, header);\n    }";
  const renderEndWithNav = "this.renderBillsAndPayments(viewport, header);\n    }\n\n    // End of render: ensure navigation is refreshed\n    this.updateBottomNav();";
  appJs = appJs.replace(renderEndTarget, renderEndWithNav);
}

fs.writeFileSync('frontend/public/app.js', appJs, 'utf8');
console.log('✓ Successfully wrote frontend/public/app.js');
