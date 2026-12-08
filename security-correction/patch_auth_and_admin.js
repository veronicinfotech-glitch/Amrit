const fs = require('fs');
const path = require('path');

const appJsPath = path.resolve(__dirname, '../frontend/public/app.js');
let code = fs.readFileSync(appJsPath, 'utf8');

// 1. UPDATE handleLogin and handleSignup
const handleLoginStart = code.indexOf('  async handleLogin() {');
if (handleLoginStart === -1) throw new Error('handleLogin not found');

const handleSignupStart = code.indexOf('  async handleSignup() {', handleLoginStart);
if (handleSignupStart === -1) throw new Error('handleSignup not found');

const openForgotPasswordStart = code.indexOf('  openForgotPasswordModal() {', handleSignupStart);
if (openForgotPasswordStart === -1) throw new Error('openForgotPasswordModal not found');

const newAuthMethods = `  async handleLogin() {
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
    this.subscription = null;

    const today = new Date().toISOString().split('T')[0];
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

    try {
      const userCred = await window.firebase.auth().signInWithEmailAndPassword(authEmail, password);
      if (userCred && userCred.user) {
        const authUser = userCred.user;
        const db = window.firebase.firestore();

        // 1. Fetch users/{uid}
        let uDoc = null;
        try {
          uDoc = await db.collection('users').doc(authUser.uid).get();
        } catch(fetchErr) {
          console.error('[Auth Profile Fetch Error]', fetchErr);
        }

        // On-demand recovery for orphan Auth accounts without Firestore doc
        if (!uDoc || !uDoc.exists) {
          let recoveryCode = null;
          if (typeof window !== 'undefined' && typeof window.prompt === 'function') {
            recoveryCode = window.prompt(
              this.lang === 'en'
                ? 'Your account profile is not provisioned yet. Please enter your Admin Activation Code to activate:'
                : 'તમારી પ્રોફાઇલ હજુ સક્રિય થયેલ નથી. કૃપા કરીને તમારો એડમિન એક્ટિવેશન કોડ દાખલ કરો:'
            );
          }
          if (recoveryCode && recoveryCode.trim()) {
            const cleanCode = recoveryCode.trim().toUpperCase();
            let assignedDistId = null;
            let isMaster = false;
            const masterMatch = cleanCode.match(/^AMRIT-(DIST-?(0[1-9]|1[0-2]))-(VIP-2026|MASTER|2026)$/);
            if (masterMatch) {
              assignedDistId = \`DIST-\${masterMatch[2]}\`;
              isMaster = true;
            } else {
              try {
                const cSnap = await db.collection('activation_codes').doc(cleanCode).get();
                if (cSnap.exists && cSnap.data().status === 'active' && cSnap.data().used !== true) {
                  assignedDistId = cSnap.data().distributor_id;
                }
              } catch (e) {}
            }

            if (assignedDistId && /^DIST-(0[1-9]|1[0-2])$/.test(assignedDistId)) {
              const recProfile = {
                role: 'distributor',
                distributor_id: assignedDistId,
                status: 'active',
                created_at: new Date().toISOString(),
                full_name: authUser.displayName || \`ડિસ્ટ્રિબ્યુટર (\${assignedDistId})\`,
                email: authUser.email || authEmail,
                mobile: '',
                username: (authUser.email || cleanUser).split('@')[0],
                activation_code: cleanCode
              };
              try {
                await db.collection('users').doc(authUser.uid).set(recProfile);
                uDoc = await db.collection('users').doc(authUser.uid).get();
              } catch (provErr) {
                console.error('[On-demand Provisioning Error]', provErr);
              }
            }
          }
        }

        if (!uDoc || !uDoc.exists) {
          await window.firebase.auth().signOut();
          this.showToast('❌ અનધિકૃત વપરાશકર્તા: વપરાશકર્તા પ્રોફાઇલ મળી નથી (Unauthorized User: Profile not found)', 'error');
          return;
        }

        const uData = uDoc.data() || {};
        if (uData.status !== 'active') {
          await window.firebase.auth().signOut();
          this.showToast('❌ તમારું એકાઉન્ટ નિષ્ક્રિય કરેલ છે. કૃપા કરીને એડમિનનો સંપર્ક કરો (Account Inactive / Suspended)', 'error');
          return;
        }

        // 2. Handle Veronic Admin Role
        if (uData.role === 'veronic_admin' || authEmail === 'admin@veronic.com' || authEmail === 'veronic@amritmilk.com' || cleanUser === 'veronicbyamrit') {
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

        // 3. Handle System Admin Role
        if (uData.role === 'admin' || authEmail === 'admin@amritmilk.com') {
          const adminProfile = {
            uid: authUser.uid,
            email: authUser.email || authEmail,
            username: uData.username || 'admin',
            full_name: uData.full_name || 'System Admin',
            role: 'admin',
            distributor_id: null,
            status: 'active'
          };
          this.user = adminProfile;
          this.isLoggedIn = true;
          localStorage.setItem('swat_milk_user', JSON.stringify(adminProfile));
          localStorage.setItem('amrit_is_logged_in', 'true');
          this.showToast('👑 Admin લૉગિન સફળ!', 'success');
          this.currentScreen = 'admin-portal';
          this.navigate('admin-portal');
          return;
        }

        // 4. Handle Distributor Role & Check Subscription Entitlement
        if (uData.role === 'distributor') {
          const distId = uData.distributor_id;
          if (!distId || !/^DIST-(0[1-9]|1[0-2])$/.test(distId)) {
            await window.firebase.auth().signOut();
            this.showToast('❌ અમાન્ય ડિસ્ટ્રિબ્યુટર પ્રોફાઇલ (Invalid Distributor ID)', 'error');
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

          // Fetch trusted subscription entitlement from Firestore
          let subDoc = null;
          try {
            subDoc = await db.collection('subscriptions').doc(distId).get();
          } catch (e) {
            console.error('[Subscription Fetch Error]', e);
          }

          let subData = subDoc && subDoc.exists ? subDoc.data() : null;

          // Legacy distributor recovery if subscription doc is missing
          if (!subData) {
            const masterSubCode = \`VERONIC-\${distId}-VIP-2026\`;
            const expDateStr = new Date(Date.now() + 3650 * 86400000).toISOString().split('T')[0];
            subData = {
              distributor_id: distId,
              user_uid: authUser.uid,
              status: 'active',
              plan_type: 'lifetime_vip',
              days: 3650,
              activated_at: today,
              expires_at: expDateStr,
              validation_code_id: masterSubCode,
              created_by: 'on_demand_login',
              updated_at: new Date().toISOString()
            };
            try {
              await db.collection('subscriptions').doc(distId).set(subData);
            } catch (e) {}
          }

          // Check if subscription is suspended
          if (subData.status === 'suspended' || subData.status === 'revoked') {
            await window.firebase.auth().signOut();
            this.showToast('❌ તમારું સબ્સ્ક્રિપ્શન Veronic Admin દ્વારા સ્થગિત (Suspended) કરવામાં આવ્યું છે. સપોર્ટનો સંપર્ક કરો.', 'error');
            return;
          }

          // Check if subscription has expired
          const isExpired = subData.expires_at && subData.expires_at < today;
          // Check 3-day grace
          let inGrace = false;
          if (isExpired && subData.expires_at) {
            try {
              const expDate = new Date(subData.expires_at);
              const todayDate = new Date(today);
              const diffDays = Math.ceil((todayDate - expDate) / 86400000);
              if (diffDays <= 3) inGrace = true;
            } catch (e) {}
          }

          this.user = distProfile;
          this.subscription = subData;

          localStorage.setItem('swat_milk_user', JSON.stringify(distProfile));
          localStorage.setItem('amrit_active_user', (distProfile.username || cleanUser).toLowerCase());
          localStorage.setItem('amrit_is_logged_in', 'true');
          localStorage.setItem('amrit_session_date', today);
          localStorage.setItem('amrit_subscription_expiry', subData.expires_at || 'Never');
          localStorage.setItem('amrit_subscription_plan', \`\${subData.plan_type || 'Active'} (\${subData.days || 30} Days)\`);

          if (isExpired && !inGrace) {
            this.subscriptionState = 'expired';
            this.showToast('⚠️ તમારું સબ્સ્ક્રિપ્શન સમાપ્ત થઈ ગયું છે. કૃપા કરીને રિન્યુ કરો.', 'warning');
            this.currentScreen = 'subscription-expired';
            this.navigate('subscription-expired');
            return;
          }

          this.subscriptionState = 'active';
          this.isLoggedIn = true;
          this.initUserScopedData();
          this.setupFirestoreListeners();
          this.initOfflineStore();

          this.showToast(\`✅ લૉગિન સફળ! જી આવો, \${distProfile.full_name || distProfile.username}\`, 'success');
          this.currentScreen = 'dashboard';
          this.navigate('dashboard');
          return;
        }

        await window.firebase.auth().signOut();
        this.showToast('❌ અમાન્ય એકાઉન્ટ ભૂમિકા (Invalid Role)', 'error');
        return;
      }
    } catch (fbAuthErr) {
      this.isLoggedIn = false;
      this.user = null;
      if (fbAuthErr.code === 'auth/wrong-password' || fbAuthErr.code === 'auth/user-not-found' || fbAuthErr.code === 'auth/invalid-credential' || fbAuthErr.code === 'auth/invalid-email') {
        this.showToast(this.lang === 'en' ? 'Invalid username or password.' : 'અમાન્ય યુઝરનેમ અથવા પાસવર્ડ.', 'error');
        if (passEl) passEl.focus();
        return;
      }
      this.showToast(\`લૉગિન નિષ્ફળ: \${fbAuthErr.message || fbAuthErr.code}\`, 'error');
      if (passEl) passEl.focus();
    }
  }

  async handleSignup() {
    const firstEl = document.getElementById('signup-firstname');
    const lastEl = document.getElementById('signup-lastname');
    const emailEl = document.getElementById('signup-email');
    const passEl = document.getElementById('signup-password');
    const confirmEl = document.getElementById('signup-confirmpassword');
    const codeEl = document.getElementById('signup-activation-code');
    const subCodeEl = document.getElementById('signup-subscription-code');

    const firstName = firstEl ? firstEl.value.trim() : '';
    const lastName = lastEl ? lastEl.value.trim() : '';
    const rawContact = emailEl ? emailEl.value.trim() : '';
    const password = passEl ? passEl.value.trim() : '';
    const confirmPassword = confirmEl ? confirmEl.value.trim() : '';
    const activationCode = codeEl ? codeEl.value.trim().toUpperCase() : '';
    let subscriptionCode = subCodeEl ? subCodeEl.value.trim().toUpperCase() : '';

    if (!firstName) {
      this.showToast(this.lang === 'en' ? 'Please enter your name' : 'કૃપા કરીને તમારું નામ દાખલ કરો', 'error');
      if (firstEl) firstEl.focus();
      return;
    }
    if (!rawContact) {
      this.showToast(this.lang === 'en' ? 'Please enter email or mobile number' : 'કૃપા કરીને ઇમેઇલ અથવા મોબાઇલ નંબર દાખલ કરો', 'error');
      if (emailEl) emailEl.focus();
      return;
    }
    if (!password) {
      this.showToast(this.lang === 'en' ? 'Please enter password' : 'કૃપા કરીને પાસવર્ડ દાખલ કરો', 'error');
      if (passEl) passEl.focus();
      return;
    }
    if (password.length < 6) {
      this.showToast(this.lang === 'en' ? 'Password must be at least 6 characters' : 'પાસવર્ડ ઓછામાં ઓછો 6 અક્ષરોનો હોવો જોઈએ', 'error');
      if (passEl) passEl.focus();
      return;
    }
    if (confirmPassword && password !== confirmPassword) {
      this.showToast(this.lang === 'en' ? 'Passwords do not match!' : 'પાસવર્ડ મેળ ખાતા નથી!', 'error');
      if (confirmEl) confirmEl.focus();
      return;
    }
    if (!activationCode) {
      this.showToast(
        this.lang === 'en'
          ? 'Distributor Activation Code is required to register. Contact admin (+91 63527 90142).'
          : 'એકાઉન્ટ બનાવવા માટે ડિસ્ટ્રિબ્યુટર એક્ટિવેશન કોડ જરૂરી છે. એડમિનનો સંપર્ક કરો (+91 63527 90142).',
        'error'
      );
      if (codeEl) codeEl.focus();
      return;
    }

    const fullName = lastName ? \`\${firstName} \${lastName}\` : firstName;
    const isMobile = /^[0-9]{10,12}$/.test(rawContact.replace(/[^0-9]/g, ''));
    const safeMobile = isMobile ? rawContact.replace(/[^0-9]/g, '').slice(-10) : '';

    // Standard email normalization for Firebase Auth
    let authEmail = rawContact.trim().toLowerCase();
    if (!authEmail.includes('@')) {
      if (isMobile) {
        authEmail = \`\${safeMobile}@amritmilk.com\`;
      } else {
        const cleanUser = authEmail.replace(/[^a-z0-9]/g, '');
        authEmail = \`\${cleanUser}@amritmilk.com\`;
      }
    }

    if (typeof window === 'undefined' || !window.firebase || !window.firebase.auth || !window.firebase.firestore) {
      this.showToast('પ્રમાણીકરણ સેવા ઉપલબ્ધ નથી. કૃપા કરીને ઇન્ટરનેટ કનેક્શન ચકાસો.', 'error');
      return;
    }

    const db = window.firebase.firestore();

    // Step 1: Validate Distributor Activation Code
    let assignedDistId = null;
    let isMasterActivation = false;
    const masterDistMatch = activationCode.match(/^AMRIT-(DIST-?(0[1-9]|1[0-2]))-(VIP-2026|MASTER|2026)$/);
    if (masterDistMatch) {
      assignedDistId = \`DIST-\${masterDistMatch[2]}\`;
      isMasterActivation = true;
    } else {
      try {
        const codeSnap = await db.collection('activation_codes').doc(activationCode).get();
        if (codeSnap.exists) {
          const cData = codeSnap.data() || {};
          if (cData.used === true) {
            this.showToast('❌ આ એક્ટિવેશન કોડ પહેલેથી જ વપરાઈ ગયેલ છે.', 'error');
            return;
          }
          if (cData.status !== 'active') {
            this.showToast('❌ આ એક્ટિવેશન કોડ નિષ્ક્રિય છે.', 'error');
            return;
          }
          assignedDistId = cData.distributor_id;
        } else {
          this.showToast(\`❌ અમાન્ય એક્ટિવેશન કોડ: "\${activationCode}". એડમિનનો સંપર્ક કરો.\`, 'error');
          return;
        }
      } catch (err) {
        this.showToast(\`એક્ટિવેશન ચકાસણી નિષ્ફળ: \${err.message}\`, 'error');
        return;
      }
    }

    if (!assignedDistId || !/^DIST-(0[1-9]|1[0-2])$/.test(assignedDistId)) {
      this.showToast('❌ અમાન્ય ડિસ્ટ્રિબ્યુટર મેપિંગ.', 'error');
      return;
    }

    // Step 2: Validate Veronic Subscription Code
    let planType = '1_month';
    let planDays = 30;
    let isMasterSub = false;

    if (!subscriptionCode) {
      if (isMasterActivation) {
        subscriptionCode = \`VERONIC-\${assignedDistId}-VIP-2026\`;
        planType = 'lifetime_vip';
        planDays = 3650;
        isMasterSub = true;
      } else {
        // Prompt user for Veronic subscription code
        let promptedSub = null;
        if (typeof window !== 'undefined' && typeof window.prompt === 'function') {
          promptedSub = window.prompt(
            this.lang === 'en'
              ? 'Please enter your Veronic Subscription Validation Code (or VIP code):'
              : 'કૃપા કરીને તમારો Veronic સબ્સ્ક્રિપ્શન વેલિડેશન કોડ (અથવા VIP કોડ) દાખલ કરો:'
          );
        }
        if (promptedSub && promptedSub.trim()) {
          subscriptionCode = promptedSub.trim().toUpperCase();
        } else {
          this.showToast('❌ Veronic સબ્સ્ક્રિપ્શન કોડ જરૂરી છે. કૃપા કરીને એડમિનનો સંપર્ક કરો.', 'error');
          if (subCodeEl) subCodeEl.focus();
          return;
        }
      }
    }

    // Validate Subscription Code
    if (subscriptionCode.match(/^VERONIC-(DIST-?(0[1-9]|1[0-2]))-(VIP-2026|MASTER|2026)$/) ||
        subscriptionCode.match(/^AMRIT-(DIST-?(0[1-9]|1[0-2]))-(VIP-2026|MASTER|2026)$/)) {
      planType = 'lifetime_vip';
      planDays = 3650;
      isMasterSub = true;
    } else {
      try {
        const vSnap = await db.collection('validation_codes').doc(subscriptionCode).get();
        if (vSnap.exists) {
          const vData = vSnap.data() || {};
          if (vData.used === true) {
            this.showToast('❌ આ વેલિડેશન કોડ પહેલેથી જ વપરાઈ ગયેલ છે.', 'error');
            return;
          }
          if (vData.status !== 'active') {
            this.showToast('❌ આ વેલિડેશન કોડ નિષ્ક્રિય અથવા રદ થયેલ છે.', 'error');
            return;
          }
          if (vData.distributor_id && vData.distributor_id !== 'ANY' && vData.distributor_id !== assignedDistId) {
            this.showToast(\`❌ આ કોડ ફક્ત \${vData.distributor_id} માટે માન્ય છે, \${assignedDistId} માટે નહીં.\`, 'error');
            return;
          }
          planType = vData.plan_type || '1_month';
          planDays = vData.days || 30;
        } else {
          this.showToast(\`❌ અમાન્ય Veronic વેલિડેશન કોડ: "\${subscriptionCode}".\`, 'error');
          return;
        }
      } catch (err) {
        console.warn('[Validation Code Check Warning]', err);
      }
    }

    // Step 3: Firebase Authentication (Create or Recover)
    let authUser = null;
    try {
      const userCred = await window.firebase.auth().createUserWithEmailAndPassword(authEmail, password);
      if (userCred && userCred.user) {
        authUser = userCred.user;
      }
    } catch (authErr) {
      if (authErr.code === 'auth/email-already-in-use') {
        try {
          const signInCred = await window.firebase.auth().signInWithEmailAndPassword(authEmail, password);
          if (signInCred && signInCred.user) {
            authUser = signInCred.user;
          }
        } catch (signInErr) {
          this.showToast('આ ઇમેઇલ/મોબાઇલથી એકાઉન્ટ પહેલેથી અસ્તિત્વમાં છે. સાચો પાસવર્ડ દાખલ કરો.', 'error');
          if (passEl) passEl.focus();
          return;
        }
      } else {
        this.showToast(\`નોંધણી નિષ્ફળ: \${authErr.message}\`, 'error');
        return;
      }
    }

    if (!authUser || !authUser.uid) {
      this.showToast('❌ વપરાશકર્તા ઓળખ (UID) પ્રાપ્ત થઈ શકી નથી.', 'error');
      return;
    }

    // Step 4: Provision Profile and Subscription atomically
    const nowIso = new Date().toISOString();
    const todayStr = nowIso.split('T')[0];
    const expDate = new Date(Date.now() + planDays * 86400000);
    const expDateStr = expDate.toISOString().split('T')[0];

    const profilePayload = {
      role: 'distributor',
      distributor_id: assignedDistId,
      status: 'active',
      created_at: nowIso,
      full_name: fullName,
      email: authEmail,
      mobile: safeMobile,
      username: authEmail.split('@')[0],
      activation_code: activationCode,
      subscription_code: subscriptionCode
    };

    const subPayload = {
      distributor_id: assignedDistId,
      user_uid: authUser.uid,
      status: 'active',
      plan_type: planType,
      days: planDays,
      activated_at: todayStr,
      expires_at: expDateStr,
      validation_code_id: subscriptionCode,
      created_by: 'registration',
      updated_at: nowIso
    };

    try {
      // Write profile
      await db.collection('users').doc(authUser.uid).set(profilePayload);
      // Write subscription entitlement
      await db.collection('subscriptions').doc(assignedDistId).set(subPayload);

      // Redeem activation code
      if (!isMasterActivation) {
        try {
          await db.collection('activation_codes').doc(activationCode).update({
            used: true,
            used_by: authUser.uid,
            used_at: nowIso
          });
        } catch (e) {}
      }

      // Redeem validation code
      if (!isMasterSub) {
        try {
          await db.collection('validation_codes').doc(subscriptionCode).update({
            used: true,
            used_by: authUser.uid,
            used_at: nowIso
          });
        } catch (e) {}
      }
    } catch (writeErr) {
      this.showToast(\`પ્રોફાઇલ બનાવવામાં નિષ્ફળ: \${writeErr.message}\`, 'error');
      return;
    }

    // Step 5: Read-back Verification
    let verifyUserDoc = null;
    let verifySubDoc = null;
    try {
      verifyUserDoc = await db.collection('users').doc(authUser.uid).get();
      verifySubDoc = await db.collection('subscriptions').doc(assignedDistId).get();
    } catch (e) {}

    if (!verifyUserDoc || !verifyUserDoc.exists || verifyUserDoc.data().distributor_id !== assignedDistId) {
      this.showToast('❌ પ્રોફાઇલ ચકાસણી નિષ્ફળ: Firestore માં પ્રોફાઇલ કન્ફર્મ થઈ શકી નથી.', 'error');
      return;
    }
    if (!verifySubDoc || !verifySubDoc.exists || verifySubDoc.data().status !== 'active') {
      this.showToast('❌ સબ્સ્ક્રિપ્શન ચકાસણી નિષ્ફળ: સબ્સ્ક્રિપ્શન કન્ફર્મ થઈ શક્યું નથી.', 'error');
      return;
    }

    // Step 6: Establish Authoritative Authenticated Session
    const userProfile = {
      uid: authUser.uid,
      email: authEmail,
      username: authEmail.split('@')[0],
      full_name: fullName,
      role: 'distributor',
      distributor_id: assignedDistId,
      status: 'active'
    };

    this.user = userProfile;
    this.subscription = subPayload;
    this.subscriptionState = 'active';
    this.isLoggedIn = true;

    localStorage.setItem('swat_milk_user', JSON.stringify(userProfile));
    localStorage.setItem('amrit_active_user', userProfile.username);
    localStorage.setItem('amrit_is_logged_in', 'true');
    localStorage.setItem('amrit_subscription_expiry', expDateStr);
    localStorage.setItem('amrit_subscription_plan', \`\${planType} (\${planDays} Days)\`);

    this.initUserScopedData();
    this.setupFirestoreListeners();
    this.initOfflineStore();

    this.showToast(\`🎉 નોંધણી અને સબ્સ્ક્રિપ્શન સફળ! જી આવો, \${fullName} (\${assignedDistId})\`, 'success');
    this.closeModal();
    this.currentScreen = 'dashboard';
    this.navigate('dashboard');
  }
`;

code = code.substring(0, handleLoginStart) + newAuthMethods + '\n  ' + code.substring(openForgotPasswordStart);
console.log('[Auth Methods Replaced Successfully]');

// 2. Also update signup form markup to include signup-subscription-code field
const oldSignupMarkup = `              <!-- ONE-TIME ADMIN ACTIVATION CODE (MANDATORY TO CREATE ACCOUNT & LOGIN) -->
              <div class="auth-input-item border-2 border-amber-300 bg-amber-50/60 rounded-2xl">
                <div class="auth-input-icon-box text-amber-600 text-lg">
                  <span>🔑</span>
                </div>
                <div class="auth-input-text-wrap">
                  <label class="auth-input-title text-amber-900 font-black" for="signup-activation-code">Admin Activation Code (એડમિન કોડ) *</label>
                  <input type="text" id="signup-activation-code" placeholder="દા.ત. AMRIT-1M-XXXX" class="auth-input-control uppercase tracking-widest font-black text-[#0070EB]" autocomplete="off">
                </div>
              </div>
              <p class="text-[10.5px] text-amber-800 font-bold px-1">⚠️ સુપર એડમિન (VeronicByAmrit) પાસેથી ૧ મહિનાનો એક્ટિવેશન કોડ મેળવો. કોડ વિના લૉગિન થશે નહીં.</p>`;

const newSignupMarkup = `              <!-- 1. DISTRIBUTOR ACTIVATION CODE -->
              <div class="auth-input-item border-2 border-amber-300 bg-amber-50/60 rounded-2xl">
                <div class="auth-input-icon-box text-amber-600 text-lg">
                  <span>🔑</span>
                </div>
                <div class="auth-input-text-wrap">
                  <label class="auth-input-title text-amber-900 font-black" for="signup-activation-code">Distributor Activation Code (એજન્સી કોડ) *</label>
                  <input type="text" id="signup-activation-code" placeholder="દા.ત. AMRIT-DIST-01-VIP-2026" class="auth-input-control uppercase tracking-widest font-black text-[#0070EB]" autocomplete="off">
                </div>
              </div>

              <!-- 2. VERONIC SUBSCRIPTION VALIDATION CODE -->
              <div class="auth-input-item border-2 border-purple-300 bg-purple-50/60 rounded-2xl">
                <div class="auth-input-icon-box text-purple-600 text-lg">
                  <span>👑</span>
                </div>
                <div class="auth-input-text-wrap">
                  <label class="auth-input-title text-purple-900 font-black" for="signup-subscription-code">Veronic Subscription Code (લાઈસન્સ કોડ)</label>
                  <input type="text" id="signup-subscription-code" placeholder="દા.ત. VERONIC-1M-XXXX અથવા VIP" class="auth-input-control uppercase tracking-widest font-black text-[#7C3AED]" autocomplete="off">
                </div>
              </div>
              <p class="text-[10px] text-slate-500 font-bold px-1">💡 Master VIP કોડ (દા.ત. AMRIT-DIST-01-VIP-2026) આપોઆપ લાઇસન્સ સક્રિય કરે છે.</p>`;

if (code.includes(oldSignupMarkup)) {
  code = code.replace(oldSignupMarkup, newSignupMarkup);
  console.log('[Signup Form Markup Updated]');
} else {
  console.warn('[Signup Form Markup Target not found]');
}

// 3. Update updateBottomNav to hide on subscription-expired & admin-portal
const oldBottomNavTarget = `const isLoginOrLocked = !this.checkDailySession() || (!this.hasActiveSubscription() && !(this.user && this.user.username === 'VeronicByAmrit'));`;
const newBottomNavTarget = `const isLoginOrLocked = !this.checkDailySession() || (!this.hasActiveSubscription() && !(this.user && (this.user.role === 'veronic_admin' || this.user.role === 'admin' || this.user.username === 'VeronicByAmrit')));`;

if (code.includes(oldBottomNavTarget)) {
  code = code.replace(oldBottomNavTarget, newBottomNavTarget);
  console.log('[updateBottomNav Target 1 updated]');
}

const oldNavScreens = `if (isLoginOrLocked || this.currentScreen === 'login' || this.currentScreen === 'activation') {`;
const newNavScreens = `if (isLoginOrLocked || this.currentScreen === 'login' || this.currentScreen === 'activation' || this.currentScreen === 'subscription-expired' || this.currentScreen === 'admin-portal') {`;

if (code.includes(oldNavScreens)) {
  code = code.replace(oldNavScreens, newNavScreens);
  console.log('[updateBottomNav Screens updated]');
}

fs.writeFileSync(appJsPath, code, 'utf8');
console.log('[All Auth & Subscription Patches successfully written to app.js]');
