const fs = require('fs');

const pApp = 'E:/Amrit/Amrit/frontend/public/app.js';
let content = fs.readFileSync(pApp, 'utf8');

// 1. New handleSignup implementation
const newHandleSignup = `  async handleSignup() {
    const firstEl = document.getElementById('signup-firstname');
    const lastEl = document.getElementById('signup-lastname');
    const emailEl = document.getElementById('signup-email');
    const passEl = document.getElementById('signup-password');
    const confirmEl = document.getElementById('signup-confirmpassword');
    const codeEl = document.getElementById('signup-activation-code');

    const firstName = firstEl ? firstEl.value.trim() : '';
    const lastName = lastEl ? lastEl.value.trim() : '';
    const rawContact = emailEl ? emailEl.value.trim() : '';
    const password = passEl ? passEl.value.trim() : '';
    const confirmPassword = confirmEl ? confirmEl.value.trim() : '';
    const activationCode = codeEl ? codeEl.value.trim().toUpperCase() : '';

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
          ? 'Admin Activation Code is required to register. Please contact admin (+91 63527 90142).'
          : 'એકાઉન્ટ બનાવવા માટે એડમિન એક્ટિવેશન કોડ જરૂરી છે. કૃપા કરીને એડમિનનો સંપર્ક કરો (+91 63527 90142).',
        'error'
      );
      if (codeEl) codeEl.focus();
      return;
    }

    const fullName = lastName ? `${firstName} ${lastName}` : firstName;
    const isMobile = /^[0-9]{10,12}$/.test(rawContact.replace(/[^0-9]/g, ''));
    const safeMobile = isMobile ? rawContact.replace(/[^0-9]/g, '') : '';

    // Resolve standard email format for Firebase Authentication
    let authEmail = rawContact.trim().toLowerCase();
    if (!authEmail.includes('@')) {
      if (isMobile) {
        authEmail = `${safeMobile.slice(-10)}@amritmilk.com`;
      } else {
        const cleanUser = authEmail.replace(/[^a-z0-9]/g, '');
        authEmail = `${cleanUser}@amritmilk.com`;
      }
    }

    if (typeof window === 'undefined' || !window.firebase || !window.firebase.auth || !window.firebase.firestore) {
      this.showToast(
        this.lang === 'en'
          ? 'Authentication service unavailable. Please check your internet connection.'
          : 'પ્રમાણીકરણ સેવા ઉપલબ્ધ નથી. કૃપા કરીને ઇન્ટરનેટ કનેક્શન ચકાસો.',
        'error'
      );
      return;
    }

    const db = window.firebase.firestore();

    // 1. Resolve & Validate Distributor Assignment via Trusted Activation Mapping
    let assignedDistId = null;
    let isMasterCode = false;

    // Check Master VIP / Algorithmic Codes (e.g. AMRIT-DIST-01-VIP-2026, AMRIT-DIST-01-MASTER)
    const masterMatch = activationCode.match(/^AMRIT-(DIST-?(0[1-9]|1[0-2]))-(VIP-2026|MASTER|2026)$/);
    if (masterMatch) {
      const rawNum = masterMatch[2];
      assignedDistId = `DIST-${rawNum}`;
      isMasterCode = true;
    } else {
      // Validate against Firestore activation_codes collection
      try {
        const codeSnap = await db.collection('activation_codes').doc(activationCode).get();
        if (codeSnap.exists) {
          const cData = codeSnap.data() || {};
          if (cData.used === true) {
            this.showToast(
              this.lang === 'en'
                ? 'This activation code has already been redeemed. Please contact admin.'
                : '❌ આ એક્ટિવેશન કોડ પહેલેથી જ વપરાઈ ગયેલ છે. કૃપા કરીને એડમિનનો સંપર્ક કરો.',
              'error'
            );
            if (codeEl) codeEl.focus();
            return;
          }
          if (cData.status !== 'active') {
            this.showToast(
              this.lang === 'en'
                ? 'This activation code is inactive. Please contact admin.'
                : '❌ આ એક્ટિવેશન કોડ નિષ્ક્રિય છે. કૃપા કરીને એડમિનનો સંપર્ક કરો.',
              'error'
            );
            if (codeEl) codeEl.focus();
            return;
          }
          if (!cData.distributor_id || !/^DIST-(0[1-9]|1[0-2])$/.test(cData.distributor_id)) {
            this.showToast(
              this.lang === 'en'
                ? 'Invalid distributor assigned to this code. Please contact admin.'
                : '❌ આ કોડ માટે કોઈ માન્ય ડિસ્ટ્રિબ્યુટર એજન્સી નિર્ધારિત નથી.',
              'error'
            );
            if (codeEl) codeEl.focus();
            return;
          }
          assignedDistId = cData.distributor_id;
        } else {
          this.showToast(
            this.lang === 'en'
              ? `Invalid Activation Code: "${activationCode}". Please verify code with admin (+91 63527 90142).`
              : `❌ અમાન્ય એક્ટિવેશન કોડ: "${activationCode}". કૃપા કરીને એડમિનનો સંપર્ક કરો (+91 63527 90142).`,
            'error'
          );
          if (codeEl) codeEl.focus();
          return;
        }
      } catch (codeErr) {
        console.error('[Activation Code Validation Error]', codeErr);
        this.showToast(
          this.lang === 'en'
            ? `Activation check failed: [${codeErr.code || 'error'}] ${codeErr.message}`
            : `એક્ટિવેશન કોડ ચકાસણી નિષ્ફળ: [${codeErr.code || 'error'}] ${codeErr.message}`,
          'error'
        );
        return;
      }
    }

    if (!assignedDistId || !/^DIST-(0[1-9]|1[0-2])$/.test(assignedDistId)) {
      this.showToast('❌ અમાન્ય ડિસ્ટ્રિબ્યુટર મેપિંગ. કૃપા કરીને એડમિનનો સંપર્ક કરો.', 'error');
      return;
    }

    // 2. Firebase Authentication Account Resolution (Create or Recover Existing)
    let authUser = null;
    try {
      const userCred = await window.firebase.auth().createUserWithEmailAndPassword(authEmail, password);
      if (userCred && userCred.user) {
        authUser = userCred.user;
      }
    } catch (authErr) {
      if (authErr.code === 'auth/email-already-in-use') {
        // Safe Recovery: The Auth account exists from a previous attempt. Sign in to recover UID.
        try {
          const signInCred = await window.firebase.auth().signInWithEmailAndPassword(authEmail, password);
          if (signInCred && signInCred.user) {
            authUser = signInCred.user;
          }
        } catch (signInErr) {
          console.error('[Auth Recovery Sign-In Error]', signInErr);
          this.showToast(
            this.lang === 'en'
              ? 'An account with this email/mobile already exists. Please enter your correct password to provision or login.'
              : 'આ ઇમેઇલ/મોબાઇલથી એકાઉન્ટ પહેલેથી અસ્તિત્વમાં છે. પ્રોફાઇલ સક્રિય કરવા માટે સાચો પાસવર્ડ દાખલ કરો.',
            'error'
          );
          if (passEl) passEl.focus();
          return;
        }
      } else {
        console.error('[Firebase Auth Create Error]', authErr);
        this.showToast(
          this.lang === 'en'
            ? `Registration failed: [${authErr.code || 'error'}] ${authErr.message}`
            : `નોંધણી નિષ્ફળ: [${authErr.code || 'error'}] ${authErr.message}`,
          'error'
        );
        return;
      }
    }

    if (!authUser || !authUser.uid) {
      this.showToast('❌ વપરાશકર્તા ઓળખ (UID) પ્રાપ્ત થઈ શકી નથી.', 'error');
      return;
    }

    // 3. Check if Firestore Profile already exists
    let existingProfileDoc = null;
    try {
      existingProfileDoc = await db.collection('users').doc(authUser.uid).get();
    } catch (e) {}

    if (existingProfileDoc && existingProfileDoc.exists && existingProfileDoc.data() && existingProfileDoc.data().distributor_id) {
      await window.firebase.auth().signOut();
      this.showToast(
        this.lang === 'en'
          ? '✅ Account profile is already active! Please log in.'
          : '✅ એકાઉન્ટ પ્રોફાઇલ પહેલેથી જ સક્રિય છે! કૃપા કરીને લૉગિન કરો.',
        'success'
      );
      this.setAuthTab('login');
      setTimeout(() => {
        const userInp = document.getElementById('login-username');
        if (userInp) userInp.value = rawContact;
      }, 150);
      return;
    }

    // 4. Provision Firestore Profile users/{authUser.uid}
    const profilePayload = {
      role: 'distributor',
      distributor_id: assignedDistId,
      status: 'active',
      created_at: new Date().toISOString(),
      full_name: fullName,
      email: authEmail,
      mobile: safeMobile,
      username: authEmail.split('@')[0],
      activation_code: activationCode
    };

    try {
      await db.collection('users').doc(authUser.uid).set(profilePayload);
    } catch (writeErr) {
      console.error('[Firestore Profile Provisioning Error]', writeErr);
      this.showToast(
        this.lang === 'en'
          ? `Profile creation failed: [${writeErr.code || 'error'}] ${writeErr.message}`
          : `પ્રોફાઇલ બનાવવામાં નિષ્ફળ: [${writeErr.code || 'error'}] ${writeErr.message}`,
        'error'
      );
      return;
    }

    // 5. Mark Activation Code as Redeemed (if not master code)
    if (!isMasterCode) {
      try {
        const codeRef = db.collection('activation_codes').doc(activationCode);
        const codeCheck = await codeRef.get();
        if (codeCheck.exists) {
          await codeRef.update({
            used: true,
            used_by: authUser.uid,
            used_at: new Date().toISOString()
          });
        }
      } catch (codeMarkErr) {
        console.warn('[Activation Code Mark Notice]', codeMarkErr && codeMarkErr.message);
      }
    }

    // 6. Strict Read-Back Verification
    let verifyDoc = null;
    try {
      verifyDoc = await db.collection('users').doc(authUser.uid).get();
    } catch (verifyErr) {
      console.error('[Profile Verification Read-back Error]', verifyErr);
    }

    if (!verifyDoc || !verifyDoc.exists || !verifyDoc.data() || verifyDoc.data().distributor_id !== assignedDistId) {
      this.showToast(
        this.lang === 'en'
          ? 'Profile verification failed: Profile was not confirmed in Firestore. Please contact admin.'
          : '❌ પ્રોફાઇલ ચકાસણી નિષ્ફળ: Firestore માં પ્રોફાઇલ કન્ફર્મ થઈ શકી નથી. કૃપા કરીને એડમિનનો સંપર્ક કરો.',
        'error'
      );
      return;
    }

    // 7. Record to local registered users cache (without plaintext password)
    const registered = this.getRegisteredUsers();
    const existingIdx = registered.findIndex(u => (u.email && u.email.toLowerCase() === authEmail) || (u.uid && u.uid === authUser.uid));
    const pubInfo = {
      uid: authUser.uid,
      full_name: fullName,
      first_name: firstName,
      last_name: lastName,
      email: authEmail,
      mobile: safeMobile,
      username: authEmail.split('@')[0],
      role: 'distributor',
      distributor_id: assignedDistId,
      status: 'active',
      created_at: new Date().toISOString()
    };
    if (existingIdx >= 0) {
      registered[existingIdx] = { ...registered[existingIdx], ...pubInfo };
    } else {
      registered.push(pubInfo);
    }
    localStorage.setItem('amrit_registered_users', JSON.stringify(registered));

    // 8. Sign out newly provisioned user so they sign in cleanly via handleLogin
    await window.firebase.auth().signOut();

    this.showToast(
      this.lang === 'en'
        ? `✅ Account & Distributor (${assignedDistId}) registered successfully! Please log in.`
        : `✅ એકાઉન્ટ અને એજન્સી (${assignedDistId}) સફળતાપૂર્વક નોંધાયા! કૃપા કરીને તમારા પાસવર્ડ વડે લૉગિન કરો.`,
      'success'
    );

    // Switch to login tab and prefill username
    this.setAuthTab('login');
    setTimeout(() => {
      const userInp = document.getElementById('login-username');
      const passInp = document.getElementById('login-password');
      if (userInp) userInp.value = rawContact;
      if (passInp) passInp.value = '';
      if (passInp) passInp.focus();
    }, 150);
  }`;

// Replace handleSignup in content
const signupStart = content.indexOf('  async handleSignup() {');
const signupEnd = content.indexOf('  openForgotPasswordModal() {');
if (signupStart === -1 || signupEnd === -1) {
  throw new Error('Could not find handleSignup boundaries!');
}

content = content.substring(0, signupStart) + newHandleSignup + '\n\n' + content.substring(signupEnd);

// 2. Add On-demand Provisioning in handleLogin
const targetCheck = `          if (!uDoc || !uDoc.exists) {
            await window.firebase.auth().signOut();
            this.showToast(
              this.lang === 'en'
                ? 'Unauthorized User: Profile not found. Please contact admin.'
                : '❌ અનધિકૃત વપરાશકર્તા: વપરાશકર્તા પ્રોફાઇલ મળી નથી (Unauthorized User: Profile not found)',
              'error'
            );
            return;
          }`;

const replacementLoginCheck = `          if (!uDoc || !uDoc.exists) {
            // Safe Recovery: Prompt for Admin Activation Code if profile is missing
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
                  if (!isMaster) {
                    try {
                      await db.collection('activation_codes').doc(cleanCode).update({
                        used: true,
                        used_by: authUser.uid,
                        used_at: new Date().toISOString()
                      });
                    } catch (e) {}
                  }
                  uDoc = await db.collection('users').doc(authUser.uid).get();
                  this.showToast(
                    this.lang === 'en' ? \`✅ Profile provisioned as \${assignedDistId}!\` : \`✅ પ્રોફાઇલ \${assignedDistId} સફળતાપૂર્વક સક્રિય થઈ!\`,
                    'success'
                  );
                } catch (provErr) {
                  console.error('[On-demand Provisioning Error]', provErr);
                }
              }
            }
          }

          if (!uDoc || !uDoc.exists) {
            await window.firebase.auth().signOut();
            this.showToast(
              this.lang === 'en'
                ? 'Unauthorized User: Profile not found. Please contact admin.'
                : '❌ અનધિકૃત વપરાશકર્તા: વપરાશકર્તા પ્રોફાઇલ મળી નથી (Unauthorized User: Profile not found)',
              'error'
            );
            return;
          }`;

if (!content.includes(targetCheck)) {
  throw new Error('Could not find targetCheck in handleLogin!');
}
content = content.replace(targetCheck, replacementLoginCheck);

fs.writeFileSync(pApp, content, 'utf8');
fs.writeFileSync('E:/Amrit/Amrit/android-app/app/src/main/assets/app.js', content, 'utf8');
console.log('Successfully patched frontend and android assets app.js!');

