const fs = require('fs');
const path = require('path');

const appFile = path.resolve('E:/Amrit/Amrit/frontend/public/app.js');
let content = fs.readFileSync(appFile, 'utf8');

// 1. Add recordRegistrationDiagnostic helper if not present
if (!content.includes('recordRegistrationDiagnostic(')) {
  const marker = 'class SwatMilkApp {';
  const helper = `class SwatMilkApp {
  recordRegistrationDiagnostic(stage, error, path, uid, distId, opType) {
    const diag = {
      stage: stage,
      code: (error && error.code) || 'unknown',
      message: (error && error.message) || String(error),
      path: path,
      uid: uid || (this.user ? this.user.uid : (distId && distId.startsWith('TEN-') ? distId.substring(4) : null)),
      distId: distId || (this.user ? this.user.distributor_id : null),
      opType: opType
    };
    console.error(\`[Registration Diagnostic - \${stage}]\`, diag);
    const err = new Error(\`[\${stage}] \${diag.code}: \${diag.message}\`);
    err.diagnostic = diag;
    err.code = diag.code;
    return err;
  }
`;
  content = content.replace(marker, helper);
  console.log('Added recordRegistrationDiagnostic helper');
}

// 2. Instrument handlePublicRegistration
const startReg = content.indexOf('async handlePublicRegistration()');
const endReg = content.indexOf('renderLoginScreen(viewport, header)', startReg);
if (startReg !== -1 && endReg !== -1) {
  const oldReg = content.substring(startReg, endReg);
  const newReg = `async handlePublicRegistration() {
    const nameEl = document.getElementById('register-name');
    const mobileEl = document.getElementById('register-mobile');
    const emailEl = document.getElementById('register-email');
    const routeEl = document.getElementById('register-route');
    const passEl = document.getElementById('register-password');
    const confPassEl = document.getElementById('register-confirm-password');
    const submitBtn = document.getElementById('btn-register-submit');

    const name = nameEl ? nameEl.value.trim() : '';
    const mobile = mobileEl ? mobileEl.value.trim() : '';
    const email = emailEl ? emailEl.value.trim().toLowerCase() : '';
    const route = routeEl ? routeEl.value.trim() : 'મુખ્ય રૂટ - ૧';
    const password = passEl ? passEl.value : '';
    const confirmPassword = confPassEl ? confPassEl.value : '';

    if (!name || name.length < 2) {
      this.showToast(this.lang === 'en' ? 'Please enter a valid distributor or business name.' : 'કૃપા કરીને માન્ય ડિસ્ટ્રીબ્યુટર અથવા ડેરીનું નામ દાખલ કરો.', 'error');
      if (nameEl) nameEl.focus();
      return;
    }
    if (!/^[6-9]\\d{9}$/.test(mobile)) {
      this.showToast(this.lang === 'en' ? 'Please enter a valid 10-digit Indian mobile number.' : 'કૃપા કરીને માન્ય ૧૦ અંકનો મોબાઈલ નંબર દાખલ કરો.', 'error');
      if (mobileEl) mobileEl.focus();
      return;
    }
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
      this.showToast(this.lang === 'en' ? 'Please enter a valid email address.' : 'કૃપા કરીને સાચું ઈમેલ એડ્રેસ દાખલ કરો.', 'error');
      if (emailEl) emailEl.focus();
      return;
    }
    if (!password || password.length < 6) {
      this.showToast(this.lang === 'en' ? 'Password must be at least 6 characters long.' : 'પાસવર્ડ ઓછામાં ઓછા ૬ અક્ષરનો હોવો જોઈએ.', 'error');
      if (passEl) passEl.focus();
      return;
    }
    if (password !== confirmPassword) {
      this.showToast(this.lang === 'en' ? 'Passwords do not match. Please re-enter.' : 'પાસવર્ડ મેળ ખાતા નથી. કૃપા કરીને સરખો પાસવર્ડ દાખલ કરો.', 'error');
      if (confPassEl) confPassEl.focus();
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = \`<span>⏳ \${this.lang === 'en' ? 'Setting up account...' : 'એકાઉન્ટ બની રહ્યું છે...'}</span>\`;
    }

    let uid = null;
    let distId = null;

    try {
      if (typeof window === 'undefined' || !window.firebase || !window.firebase.auth || !window.firebase.firestore) {
        throw new Error('Firebase services are not available.');
      }

      // STAGE 1: REG_AUTH_CREATE
      let userCred;
      try {
        userCred = await window.firebase.auth().createUserWithEmailAndPassword(email, password);
      } catch (authErr) {
        if (authErr.code === 'auth/email-already-in-use') {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = \`<span>\${this.lang === 'en' ? 'Create Account' : 'ખાતું બનાવો'}</span>\`;
          }
          const recoveryMsg = this.lang === 'en'
            ? 'An account with this email already exists. Please log in to continue. If your account setup was interrupted, we will resume the remaining setup steps after login.'
            : 'આ ઈમેલ સાથેનું એકાઉન્ટ પહેલેથી અસ્તિત્વમાં છે. ચાલુ રાખવા માટે કૃપા કરીને લોગિન કરો. જો તમારું એકાઉન્ટ સેટઅપ અધૂરું રહી ગયું હોય, તો અમે લોગિન પછી બાકીનું સેટઅપ આપમેળે પૂર્ણ કરીશું.';
          this.showRegistrationRecoveryUI(email, recoveryMsg);
          return;
        }
        throw this.recordRegistrationDiagnostic('REG_AUTH_CREATE', authErr, 'firebase.auth/createUserWithEmailAndPassword', null, null, 'auth');
      }

      if (!userCred || !userCred.user) {
        throw this.recordRegistrationDiagnostic('REG_AUTH_CREATE', new Error('User credential was null'), 'firebase.auth/createUserWithEmailAndPassword', null, null, 'auth');
      }
      const authUser = userCred.user;
      uid = authUser.uid;

      // STAGE 2: Deterministic ID & REG_PROFILE_CREATE
      distId = 'TEN-' + uid;
      this.distributorId = distId;
      this.currentDistributorId = distId;

      const db = window.firebase.firestore();
      const userProfile = {
        uid: uid,
        email: email,
        username: email.split('@')[0],
        full_name: name,
        business_name: name,
        mobile: mobile,
        role: 'distributor',
        distributor_id: distId,
        status: 'provisioning',
        provisioning_status: 'profile_created',
        provisioning_version: 1,
        delivery_route: route,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      try {
        await db.collection('users').doc(uid).set(userProfile);
      } catch (profErr) {
        throw this.recordRegistrationDiagnostic('REG_PROFILE_CREATE', profErr, \`users/\${uid}\`, uid, distId, 'set');
      }

      // STAGE 3 & 4: REG_CUSTOMER_QUERY & REG_CUSTOMER_PROVISION
      this.showToast(this.lang === 'en' ? 'Provisioning default customers...' : 'ગ્રાહકો સેટ થઈ રહ્યા છે...', 'info', 1500);
      await this.ensureDefaultCustomersForDistributor(distId);

      // STAGE 5: REG_PROFILE_CUSTOMER_STATUS
      try {
        await db.collection('users').doc(uid).update({
          provisioning_status: 'customers_provisioned',
          updated_at: new Date().toISOString()
        });
      } catch (statErr) {
        throw this.recordRegistrationDiagnostic('REG_PROFILE_CUSTOMER_STATUS', statErr, \`users/\${uid}\`, uid, distId, 'update');
      }

      // STAGE 6 & 7: REG_PRODUCT_QUERY & REG_PRODUCT_PROVISION
      this.showToast(this.lang === 'en' ? 'Provisioning product catalogue...' : 'પ્રોડક્ટ્સ સેટ થઈ રહી છે...', 'info', 1500);
      await this.ensureDefaultProductsForDistributor(distId);

      // STAGE 8: REG_PROFILE_PRODUCT_STATUS
      try {
        await db.collection('users').doc(uid).update({
          provisioning_status: 'products_provisioned',
          updated_at: new Date().toISOString()
        });
      } catch (pStatErr) {
        throw this.recordRegistrationDiagnostic('REG_PROFILE_PRODUCT_STATUS', pStatErr, \`users/\${uid}\`, uid, distId, 'update');
      }

      // STAGE 9: REG_PROVISIONING_VERIFY
      const verifyRes = await this.verifyDistributorProvisioning(distId, db);
      if (!verifyRes.success) {
        throw this.recordRegistrationDiagnostic(
          'REG_PROVISIONING_VERIFY',
          new Error(\`Account setup incomplete: \${verifyRes.reason}\`),
          'distributor_customers/distributor_products',
          uid,
          distId,
          'query'
        );
      }

      // STAGE 10: REG_PROFILE_ACTIVATE
      try {
        await db.collection('users').doc(uid).update({
          status: 'active',
          provisioning_status: 'completed',
          provisioned_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      } catch (actErr) {
        throw this.recordRegistrationDiagnostic('REG_PROFILE_ACTIVATE', actErr, \`users/\${uid}\`, uid, distId, 'update');
      }

      // Activate Session
      const distProfile = {
        uid: uid,
        email: email,
        username: email.split('@')[0],
        full_name: name,
        business_name: name,
        mobile: mobile,
        role: 'distributor',
        distributor_id: distId,
        status: 'active'
      };

      this.user = distProfile;
      this.isLoggedIn = true;
      this.distributorId = distId;
      this.currentDistributorId = distId;

      localStorage.setItem('swat_milk_user', JSON.stringify(distProfile));
      localStorage.setItem('amrit_active_user', distProfile.username);
      localStorage.setItem('amrit_is_logged_in', 'true');
      localStorage.setItem('amrit_distributor_id', distId);

      this.initUserScopedData();
      this.setupFirestoreListeners();
      this.initOfflineStore();

      await this.syncCloudData('pull');

      this.showToast(this.lang === 'en' ? '🎉 Account created and initialized successfully!' : '🎉 એકાઉન્ટ સફળતાપૂર્વક બની ગયું છે!', 'success', 3000);
      this.navigate('dashboard');
    } catch (err) {
      console.error('[Public Registration Error]', err);
      const displayMsg = (err.diagnostic)
        ? \`Registration failed at [\${err.diagnostic.stage}]: \${err.diagnostic.code} (\${err.diagnostic.message})\`
        : (err.message || 'Registration failed. Please try again.');
      this.showToast(displayMsg, 'error', 5000);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = \`<span>✨ \${this.lang === 'en' ? 'Create Account & Setup' : 'એકાઉન્ટ બનાવો & શરૂ કરો'}</span>\`;
      }
    }
  }

  `;
  content = content.replace(oldReg, newReg);
  console.log('Replaced handlePublicRegistration with instrumented version');
}

fs.writeFileSync(appFile, content, 'utf8');
console.log('Updated app.js successfully');
