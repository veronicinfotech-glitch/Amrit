const fs = require('fs');

const appPath = 'E:/Amrit/Amrit/frontend/public/app.js';
let code = fs.readFileSync(appPath, 'utf8');

console.log('[Clean Licensing Remnants] Starting thorough cleanup...');

// 1. Remove openPackagesModal
const pkgStart = code.indexOf('openPackagesModal(preselectedKey) {');
if (pkgStart !== -1) {
  const pkgEnd = code.indexOf('getUserInitials() {', pkgStart);
  if (pkgEnd !== -1) {
    code = code.slice(0, pkgStart) + code.slice(pkgEnd);
    console.log('✓ Removed openPackagesModal');
  }
}

// 2. Replace openAuthModal with clean, modern Profile modal
const authModalStart = code.indexOf('openAuthModal() {');
if (authModalStart !== -1) {
  const authModalEnd = code.indexOf('openActivationCodeModal() {', authModalStart);
  if (authModalEnd !== -1) {
    const cleanAuthModal = `openAuthModal() {
    const isAdminUid = ['veronic_admin_uid', 'admin_uid', 'VERONIC_MASTER_ADMIN_UID_1'].includes(this.user && this.user.uid);
    const isSuperAdmin = this.user && (this.user.role === 'veronic_admin' || isAdminUid || this.user.email === 'admin@veronic.com' || this.user.username === 'VeronicByAmrit' || this.user.role === 'super_admin');
    const initial = this.getUserInitials();
    const name = this.getUserDisplayName();
    const distId = (this.user && this.user.distributor_id) || (this.distributorId) || 'DIST-01';
    
    let mobile = (this.user && this.user.mobile) || '';
    if (this.user && this.user.username && mobile === this.user.username && !/^\\+?[0-9]{10,12}$/.test(mobile)) {
      mobile = '';
    }
    const email = (this.user && this.user.email && !this.user.email.endsWith('@amritdairy.com')) ? this.user.email : '';

    this.openModal(\`
      <div class="relative p-5 sm:p-6 max-w-xs mx-auto text-center space-y-3.5 font-sans">
        <!-- Top Right Cross Close Button -->
        <button onclick="app.closeModal()" class="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs transition active:scale-95 shadow-2xs">✕</button>

        <!-- Professional Avatar with First Letter Initial -->
        <div style="width: 72px; height: 72px; min-width: 72px; min-height: 72px; max-width: 72px; max-height: 72px;" class="rounded-full bg-gradient-to-tr from-[#0860BC] to-[#5D9FE3] text-white flex items-center justify-center text-3xl font-black mx-auto shadow-xl border-3 border-white ring-4 ring-blue-100 flex-shrink-0">
          \${initial}
        </div>

        <!-- User Details -->
        <div>
          <h3 class="font-black text-lg text-slate-900 tracking-tight">\${name}</h3>
          \${mobile ? \`<p class="text-xs text-slate-600 font-bold mt-0.5 tracking-wider">\${mobile}</p>\` : ''}
          \${email ? \`<p class="text-[11px] text-slate-400 font-medium">\${email}</p>\` : ''}
          <div class="mt-1.5 inline-flex items-center space-x-1.5 px-3 py-0.8 rounded-full \${isSuperAdmin ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-sky-100 text-[#0860BC] border border-sky-200'} text-[10.5px] font-black">
            <span>\${isSuperAdmin ? '🛡️ Veronic Master Admin' : ('👤 Distributor: ' + distId)}</span>
          </div>
        </div>

        <!-- Account Status Card -->
        <div class="bg-slate-50 border border-slate-200/90 rounded-2xl p-3.5 text-left space-y-2 text-xs shadow-2xs">
          <div class="flex items-center justify-between">
            <span class="font-bold text-slate-500">\${this.lang === 'en' ? 'Account Status:' : (this.lang === 'hi' ? 'अकाउंट स्टेटस:' : 'એકાઉન્ટ સ્ટેટસ:')}</span>
            <span class="font-black text-emerald-600">● \${this.lang === 'en' ? 'Active Account' : (this.lang === 'hi' ? 'सक्रिय खाता' : 'સક્રિય એકાઉન્ટ')}</span>
          </div>
          <div class="flex items-center justify-between border-t border-slate-200/60 pt-1.5">
            <span class="font-bold text-slate-500">\${this.lang === 'en' ? 'Distributor ID:' : (this.lang === 'hi' ? 'वितरक आईडी:' : 'ડિસ્ટ્રિબ્યુટર ID:')}</span>
            <span class="font-black text-[#0860BC] font-mono">\${isSuperAdmin ? 'VERONIC-ADMIN' : distId}</span>
          </div>
          <div class="flex items-center justify-between border-t border-slate-200/60 pt-1.5">
            <span class="font-bold text-slate-500">\${this.lang === 'en' ? 'Management:' : (this.lang === 'hi' ? 'प्रबंधन:' : 'સંચાલન:')}</span>
            <span class="font-bold text-slate-700">Veronic Enterprise</span>
          </div>
        </div>

        <!-- Actions -->
        <div class="pt-0.5 space-y-2">
          \${isSuperAdmin ? \`
            <button onclick="app.closeModal(); app.navigate('admin-portal');" class="w-full py-2.5 bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-500 hover:to-yellow-500 text-slate-900 border border-amber-300 rounded-2xl font-black text-xs flex items-center justify-center space-x-1.5 transition active:scale-95 shadow-xs">
              <span>👑</span>
              <span>Open Veronic Admin Portal</span>
            </button>
          \` : ''}
          <button onclick="app.handleLogout()" class="w-full py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-2xl font-black text-xs flex items-center justify-center space-x-1.5 transition active:scale-95 shadow-2xs">
            <span>🚪</span>
            <span>\${this.lang === 'en' ? 'Logout' : (this.lang === 'hi' ? 'लॉगआउट (Logout)' : 'લૉગ આઉટ (Logout)')}</span>
          </button>
        </div>
      </div>
    \`);
  }

  hasActiveSubscription() {
    return !(this.user && (this.user.status === 'suspended' || this.user.status === 'inactive'));
  }

  `;
    code = code.slice(0, authModalStart) + cleanAuthModal + code.slice(authModalEnd);
    console.log('✓ Replaced openAuthModal with clean Profile modal');
  }
}

// 3. Remove obsolete activation code block (lines 4050 to 4535 approx)
const actStart = code.indexOf('openActivationCodeModal() {');
if (actStart !== -1) {
  const actEnd = code.indexOf('setAuthTab(tab) {', actStart);
  if (actEnd !== -1) {
    code = code.slice(0, actStart) + code.slice(actEnd);
    console.log('✓ Removed openActivationCodeModal and legacy activation code handlers');
  }
}

// 4. In navigate(): Remove the expired subscription check
const oldNavSubCheck = `    if (this.isLoggedIn && screenId !== 'login' && screenId !== 'admin-portal') {
      const canonicalKey = this.user ? (this.user.username || '').toLowerCase() : '';
      if (canonicalKey !== 'veronicbyamrit' && canonicalKey !== 'admin') {
        const sub = this.getUserSubscription(canonicalKey, this.user);
        if (sub.status === 'expired') {
          this.showToast('Your package has expired. Please contact the Main Admin to renew your account.', 'warning');
          this.openLoginActivationModal(canonicalKey, true);
          return;
        }
      }
    }`;

if (code.includes(oldNavSubCheck)) {
  code = code.replace(oldNavSubCheck, '');
  console.log('✓ Removed expired subscription check from navigate()');
} else {
  // Try regex if spacing differs
  code = code.replace(/if\s*\(this\.isLoggedIn[\s\S]*?this\.openLoginActivationModal[\s\S]*?return;\s*\}\s*\}\s*\}/, '');
  console.log('✓ Replaced expired subscription check from navigate() via regex');
}

// 5. In render(): Update admin-portal check and remove grace/trial banners
const oldAdminViewCheck = `    // Admin View Enforced
    if (this.user && this.user.username === 'VeronicByAmrit') {
      if (this.currentScreen === 'admin-portal') {
        this.renderAdminPortal(viewport, header);
        this.updateBottomNav();
        return;
      }
    }`;

const newAdminViewCheck = `    // Admin View Enforced
    const isAdminUid = ['veronic_admin_uid', 'admin_uid', 'VERONIC_MASTER_ADMIN_UID_1'].includes(this.user && this.user.uid);
    const isSuperAdmin = this.user && (this.user.role === 'veronic_admin' || isAdminUid || this.user.email === 'admin@veronic.com' || this.user.username === 'VeronicByAmrit' || this.user.role === 'super_admin');
    if (this.user && isSuperAdmin) {
      if (this.currentScreen === 'admin-portal') {
        this.renderAdminPortal(viewport, header);
        this.updateBottomNav();
        return;
      }
    }`;

if (code.includes(oldAdminViewCheck)) {
  code = code.replace(oldAdminViewCheck, newAdminViewCheck);
  console.log('✓ Updated admin-portal check in render()');
}

// In dashboard render, remove sub and grace/trial banner checks
const oldSubStatusLine = "const sub = this.getSubscriptionStatus();";
if (code.includes(oldSubStatusLine)) {
  code = code.replace(oldSubStatusLine, "");
  console.log('✓ Removed const sub = this.getSubscriptionStatus()');
}

// Remove the grace period or trial banner insertion:
const bannerStart = code.indexOf('// Render Grace Period or Trial Banner if applicable');
if (bannerStart !== -1) {
  const bannerEnd = code.indexOf('} else if (this.currentScreen === \'bills-payments\') {', bannerStart);
  if (bannerEnd !== -1) {
    code = code.slice(0, bannerStart) + code.slice(bannerEnd);
    console.log('✓ Removed Grace Period and Trial Banner insertion from render()');
  }
}

// 6. In updateBottomNav(): Clean up isLoginOrLocked
const oldBottomNavCheck = `const isLoginOrLocked = !this.checkDailySession() || (!this.hasActiveSubscription() && !(this.user && (this.user.role === 'veronic_admin' || this.user.role === 'admin' || this.user.username === 'VeronicByAmrit')));
    if (isLoginOrLocked || this.currentScreen === 'login' || this.currentScreen === 'activation' || this.currentScreen === 'subscription-expired' || this.currentScreen === 'admin-portal') {`;

const newBottomNavCheck = `const isLoginOrLocked = !this.checkDailySession() || (this.user && (this.user.status === 'suspended' || this.user.status === 'inactive'));
    if (isLoginOrLocked || this.currentScreen === 'login' || this.currentScreen === 'admin-portal') {`;

if (code.includes(oldBottomNavCheck)) {
  code = code.replace(oldBottomNavCheck, newBottomNavCheck);
  console.log('✓ Updated isLoginOrLocked in updateBottomNav()');
} else {
  // Regex replacement
  code = code.replace(/const isLoginOrLocked = !this\.checkDailySession\(\)[\s\S]*?if\s*\(isLoginOrLocked[\s\S]*?admin-portal'\)\s*\{/, newBottomNavCheck);
  console.log('✓ Updated isLoginOrLocked in updateBottomNav() via fallback pattern');
}

// 7. Remove openLoginActivationModal and verifyLoginActivationCode around 11880-12020
const openModalIdx = code.indexOf('openLoginActivationModal(username, isRenewal = false) {');
if (openModalIdx !== -1) {
  const startSplashIdx = code.indexOf('startSplashScreen() {', openModalIdx);
  if (startSplashIdx !== -1) {
    code = code.slice(0, openModalIdx) + code.slice(startSplashIdx);
    console.log('✓ Removed openLoginActivationModal and verifyLoginActivationCode');
  }
}

fs.writeFileSync(appPath, code, 'utf8');
console.log('Saved clean app.js successfully!');
