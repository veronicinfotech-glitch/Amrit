const fs = require('fs');
const path = require('path');

const appPath = 'E:/Amrit/Amrit/frontend/public/app.js';
let code = fs.readFileSync(appPath, 'utf8');

console.log('[Step 1] Constructing Clean handleLogin and Removing handleSignup...');

const hIdx = code.indexOf('handleLogin() {');
const fpIdx = code.indexOf('openForgotPasswordModal()', hIdx);

const cleanHandleLoginCode = `handleLogin() {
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

    this.membersCache = [];
    this.ordersCache = [];
    this.ledgerCache = [];
    this.isLoggedIn = false;
    this.user = null;

    const cleanUser = username.toLowerCase().trim();

    // Map username/mobile to standard email format
    let authEmail = cleanUser;
    if (!cleanUser.includes('@')) {
      const distMatch = cleanUser.match(/^distributor0?([1-9]|1[0-2])$/);
      if (distMatch) {
        authEmail = \`distributor\${String(distMatch[1]).padStart(2, '0')}@amritmilk.com\`;
      } else if (cleanUser === 'admin') {
        authEmail = 'admin@amritmilk.com';
      } else if (cleanUser === 'veronic' || cleanUser === 'veronicadmin' || cleanUser === 'veronicbyamrit') {
        authEmail = 'admin@veronic.com';
      } else {
        const digits = cleanUser.replace(/[^0-9]/g, '');
        if (digits.length >= 10) {
          authEmail = \`\${digits.slice(-10)}@amritmilk.com\`;
        } else {
          authEmail = \`\${cleanUser}@amritmilk.com\`;
        }
      }
    }

    if (typeof window === 'undefined' || !window.firebase || !window.firebase.auth) {
      this.showToast('પ્રમાણીકરણ સેવા ઉપલબ્ધ નથી. કૃપા કરીને ઇન્ટરનેટ કનેક્શન ચકાસો.', 'error');
      return;
    }

    const submitBtn = document.getElementById('login-submit-btn');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.add('opacity-70');
    }

    window.firebase.auth().signInWithEmailAndPassword(authEmail, password)
      .then(async (userCred) => {
        if (!userCred || !userCred.user) throw new Error('No user returned');
        const authUser = userCred.user;
        const db = window.firebase.firestore();

        // 1. Fetch trusted Firestore user profile
        let uDoc = null;
        try {
          uDoc = await db.collection('users').doc(authUser.uid).get();
        } catch(fetchErr) {
          console.error('[Auth Profile Fetch Error]', fetchErr);
        }

        if (!uDoc || !uDoc.exists) {
          await window.firebase.auth().signOut();
          this.showToast('❌ અનધિકૃત ખાતું: વપરાશકર્તા પ્રોફાઇલ મળી નથી. Veronic એડમિનનો સંપર્ક કરો.', 'error');
          if (submitBtn) { submitBtn.disabled = false; submitBtn.classList.remove('opacity-70'); }
          return;
        }

        const uData = uDoc.data() || {};

        // 2. Account Status Check (Suspension Enforcement)
        if (uData.status === 'suspended' || uData.status === 'inactive') {
          await window.firebase.auth().signOut();
          this.showToast('❌ તમારું એકાઉન્ટ સ્થગિત (Suspended) કરવામાં આવ્યું છે. Veronic એડમિનનો સંપર્ક કરો (+91 63527 90142).', 'error');
          if (submitBtn) { submitBtn.disabled = false; submitBtn.classList.remove('opacity-70'); }
          return;
        }

        // 3. Veronic Platform Admin
        const isAdminUid = ['veronic_admin_uid', 'admin_uid', 'VERONIC_MASTER_ADMIN_UID_1'].includes(authUser.uid);
        if (uData.role === 'veronic_admin' || isAdminUid || authEmail === 'admin@veronic.com' || cleanUser === 'veronicbyamrit') {
          const adminProfile = {
            uid: authUser.uid,
            email: authUser.email || authEmail,
            username: uData.username || 'veronic_admin',
            full_name: uData.full_name || 'Veronic Platform Admin',
            role: 'veronic_admin',
            distributor_id: null,
            status: 'active'
          };
          this.user = adminProfile;
          this.isLoggedIn = true;
          localStorage.setItem('swat_milk_user', JSON.stringify(adminProfile));
          localStorage.setItem('amrit_is_logged_in', 'true');
          this.showToast('👑 Veronic Platform Admin લૉગિન સફળ!', 'success');
          this.currentScreen = 'admin-portal';
          this.navigate('admin-portal');
          return;
        }

        // 4. Distributor Direct Login
        if (uData.role === 'distributor') {
          const distId = uData.distributor_id;
          if (!distId || !/^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$/.test(distId)) {
            await window.firebase.auth().signOut();
            this.showToast('❌ અમાન્ય ડિસ્ટ્રિબ્યુટર પ્રોફાઇલ (Invalid Distributor ID)', 'error');
            if (submitBtn) { submitBtn.disabled = false; submitBtn.classList.remove('opacity-70'); }
            return;
          }

          const distProfile = {
            uid: authUser.uid,
            email: authUser.email || authEmail,
            username: uData.username || cleanUser,
            full_name: uData.full_name || \`ડિસ્ટ્રિબ્યુટર (\${distId})\`,
            role: 'distributor',
            distributor_id: distId,
            status: 'active'
          };

          this.user = distProfile;
          this.isLoggedIn = true;
          localStorage.setItem('swat_milk_user', JSON.stringify(distProfile));
          localStorage.setItem('amrit_active_user', distProfile.username);
          localStorage.setItem('amrit_is_logged_in', 'true');

          this.initUserScopedData();
          this.setupFirestoreListeners();
          this.initOfflineStore();

          // Sync cloud customers and auto-ensure default 29 customers
          setTimeout(async () => {
            try {
              await this.syncCloudData('pull');
            } catch(e) {}
          }, 200);

          this.showToast(\`🎉 લૉગિન સફળ! જી આવો, \${distProfile.full_name}\`, 'success');
          this.currentScreen = 'dashboard';
          this.navigate('dashboard');
          return;
        }
      })
      .catch((err) => {
        console.error('[Login Error]', err);
        let errMsg = 'લૉગિન નિષ્ફળ: ';
        if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
          errMsg += 'અમાન્ય પાસવર્ડ અથવા વપરાશકર્તા નામ.';
        } else if (err.code === 'auth/user-not-found') {
          errMsg += 'આ વપરાશકર્તા નોંધાયેલ નથી. Veronic એડમિનનો સંપર્ક કરો.';
        } else {
          errMsg += (err.message || err.code);
        }
        this.showToast(errMsg, 'error');
      })
      .finally(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.classList.remove('opacity-70');
        }
      });
  }

  `;

code = code.substring(0, hIdx) + cleanHandleLoginCode + code.substring(fpIdx);
console.log('✓ Replaced handleLogin and removed handleSignup.');

fs.writeFileSync(appPath, code, 'utf8');
console.log('Saved step 1.');
