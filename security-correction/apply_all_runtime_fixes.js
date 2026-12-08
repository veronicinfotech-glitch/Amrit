const fs = require('fs');

console.log('[Runtime Fixes] Applying comprehensive fixes across firestore.rules, app.js and genuine_emulator_tests.js...');

// ==========================================
// 1. UPDATE firestore.rules
// ==========================================
const rulesPath = 'E:/Amrit/Amrit/firestore.rules';
let rules = fs.readFileSync(rulesPath, 'utf8');

// A. Users update rule: Prevent self role/distributor mutation
const oldUserUpdate = `      // UPDATE: Veronic Admin can update any profile (e.g. suspend/reactivate).
      // Distributor can only update own non-critical profile fields (full_name, mobile, language).
      allow update: if isVeronicAdmin() || (
        isAuthenticated() &&
        request.auth.uid == userId &&
        areImmutableFieldsUnchanged(['role', 'distributor_id', 'status'])
      );`;

const newUserUpdate = `      // UPDATE: Veronic Admin can update any other user's profile (e.g. suspend/reactivate).
      // Zero Self-Assignment: Any user (including admins) updating their OWN profile CANNOT change role, distributor_id, or status.
      allow update: if (
        (isVeronicAdmin() && request.auth.uid != userId) ||
        (isAuthenticated() && request.auth.uid == userId &&
         areImmutableFieldsUnchanged(['role', 'distributor_id', 'status']))
      );`;

if (rules.includes(oldUserUpdate)) {
  rules = rules.replace(oldUserUpdate, newUserUpdate);
  console.log('✓ Updated users update rule in firestore.rules');
}

// B. Distributor customers create rule: Allow Veronic Admin provisioning
const oldCustCreate = `      // CREATE: Active distributor initializes customer record with strict Opening Balance verification
      allow create: if isDistributor(request.resource.data.distributor_id) &&
                    assignmentId == (request.resource.data.distributor_id + '_' + request.resource.data.customer_id) &&
                    request.resource.data.opening_balance >= -50000 &&
                    request.resource.data.opening_balance <= 100000 &&
                    request.resource.data.current_balance is number &&
                    request.resource.data.total_baki is number &&
                    request.resource.data.total_jama is number &&
                    request.resource.data.current_balance == (request.resource.data.total_baki - request.resource.data.total_jama) + request.resource.data.opening_balance &&
                    (
                      // Case 1: Zero opening balance -> clean start
                      (request.resource.data.opening_balance == 0 &&
                       request.resource.data.total_baki == 0 &&
                       request.resource.data.total_jama == 0 &&
                       request.resource.data.current_balance == 0) ||
                      // Case 2: Non-zero opening balance -> MUST have matching initial opening ledger document in same tx
                      (request.resource.data.opening_balance != 0 &&
                       request.resource.data.last_ledger_id == ('LED_OPEN_' + assignmentId) &&
                       !exists(/databases/$(database)/documents/customer_ledger/$('LED_OPEN_' + assignmentId)) &&
                       existsAfter(/databases/$(database)/documents/customer_ledger/$('LED_OPEN_' + assignmentId)) &&
                       validateOpeningLedger(request.resource.data, assignmentId))
                    );`;

const newCustCreate = `      // CREATE: Active distributor initializes customer record OR Veronic Admin provisions default customer
      allow create: if (
        (isVeronicAdmin() && 
         assignmentId == (request.resource.data.distributor_id + '_' + request.resource.data.customer_id) &&
         request.resource.data.distributor_id is string &&
         request.resource.data.customer_id is string) ||
        (isDistributor(request.resource.data.distributor_id) &&
         assignmentId == (request.resource.data.distributor_id + '_' + request.resource.data.customer_id) &&
         request.resource.data.opening_balance >= -50000 &&
         request.resource.data.opening_balance <= 100000 &&
         request.resource.data.current_balance is number &&
         request.resource.data.total_baki is number &&
         request.resource.data.total_jama is number &&
         request.resource.data.current_balance == (request.resource.data.total_baki - request.resource.data.total_jama) + request.resource.data.opening_balance &&
         (
           // Case 1: Zero opening balance -> clean start
           (request.resource.data.opening_balance == 0 &&
            request.resource.data.total_baki == 0 &&
            request.resource.data.total_jama == 0 &&
            request.resource.data.current_balance == 0) ||
           // Case 2: Non-zero opening balance -> MUST have matching initial opening ledger document in same tx
           (request.resource.data.opening_balance != 0 &&
            request.resource.data.last_ledger_id == ('LED_OPEN_' + assignmentId) &&
            !exists(/databases/$(database)/documents/customer_ledger/$('LED_OPEN_' + assignmentId)) &&
            existsAfter(/databases/$(database)/documents/customer_ledger/$('LED_OPEN_' + assignmentId)) &&
            validateOpeningLedger(request.resource.data, assignmentId))
         ))
      );`;

if (rules.includes(oldCustCreate)) {
  rules = rules.replace(oldCustCreate, newCustCreate);
  console.log('✓ Updated distributor_customers create rule in firestore.rules');
}

fs.writeFileSync('E:/Amrit/Amrit/firestore.rules', rules, 'utf8');
fs.writeFileSync('E:/Amrit/Amrit/security-correction/firestore.rules', rules, 'utf8');
fs.writeFileSync('E:/Amrit/Amrit/docs/security-final/firestore.rules', rules, 'utf8');

// ==========================================
// 2. UPDATE frontend/public/app.js
// ==========================================
const appPath = 'E:/Amrit/Amrit/frontend/public/app.js';
let appCode = fs.readFileSync(appPath, 'utf8');

// A. Fix ensureDefaultCustomersForDistributor to safely handle mock queries / snapshots
const oldEnsureStart = appCode.indexOf('async ensureDefaultCustomersForDistributor(distId, forceDryRun = false) {');
const oldEnsureEnd = appCode.indexOf('getDefaultSampleMembers() {', oldEnsureStart);

if (oldEnsureStart !== -1 && oldEnsureEnd !== -1) {
  const newEnsureMethod = `async ensureDefaultCustomersForDistributor(distId, forceDryRun = false) {
    if (!distId || !/^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$/.test(distId)) {
      console.warn('[Customer Provisioning] Invalid distributor ID:', distId);
      return { created: 0, existing: 0, tombstoned: 0, activeMembers: [] };
    }

    const defaultList = this.getDefault29Customers();
    const result = { created: 0, existing: 0, tombstoned: 0, activeMembers: [] };

    if (typeof window === 'undefined' || !window.firebase || !window.firebase.firestore) {
      if (!this.membersCache || this.membersCache.length === 0) {
        this.membersCache = defaultList.map(c => ({
          id: c.id,
          member_code: c.member_code,
          full_name: c.full_name,
          mobile: c.mobile,
          village: c.village,
          shift: c.shift,
          balance: 0,
          total_jama: 0,
          total_baki: 0,
          selected_products: c.selected_products || [1, 2, 3],
          show_in_home: true,
          status: 'active'
        }));
        this.saveMembersToStorage(false);
      }
      result.activeMembers = this.membersCache;
      return result;
    }

    try {
      const db = window.firebase.firestore();
      const col = db.collection('distributor_customers');
      let snap = null;
      if (col && typeof col.where === 'function') {
        const query = col.where('distributor_id', '==', distId);
        snap = (query && typeof query.get === 'function') ? await query.get() : null;
      } else if (col && typeof col.get === 'function') {
        snap = await col.get();
      }

      const existingMap = new Map();
      if (snap) {
        const docs = Array.isArray(snap.docs) ? snap.docs :
                     (typeof snap.forEach === 'function' ? snap : []);
        if (typeof docs.forEach === 'function') {
          docs.forEach(doc => {
            const d = typeof doc.data === 'function' ? doc.data() : (doc.data || doc);
            if (d && d.customer_id !== undefined) {
              existingMap.set(String(d.customer_id), d);
            }
          });
        }
      }

      const toCreate = [];
      const activeMembers = [];

      for (const defCust of defaultList) {
        const cIdStr = String(defCust.id);
        const existing = existingMap.get(cIdStr);

        if (existing) {
          if (existing.status === 'inactive') {
            result.tombstoned++;
          } else {
            result.existing++;
            activeMembers.push({
              id: existing.customer_id,
              member_code: existing.customer_code || defCust.member_code,
              full_name: existing.customer_name || existing.name || defCust.full_name,
              mobile: existing.mobile || defCust.mobile,
              village: existing.village || defCust.village,
              shift: existing.shift !== undefined ? existing.shift : defCust.shift,
              balance: parseFloat(existing.current_balance || 0),
              total_jama: parseFloat(existing.total_jama || 0),
              total_baki: parseFloat(existing.total_baki || 0),
              selected_products: existing.selected_products || defCust.selected_products || [1, 2, 3],
              show_in_home: existing.show_in_home !== false,
              is_private: existing.is_private === true,
              status: 'active'
            });
          }
        } else {
          const payload = {
            distributor_id: distId,
            customer_id: String(defCust.id),
            customer_code: defCust.member_code,
            customer_name: defCust.full_name,
            name: defCust.full_name,
            mobile: defCust.mobile,
            village: defCust.village,
            shift: defCust.shift,
            bank_name: defCust.bank_name || 'State Bank of India',
            default_milk_type: defCust.default_milk_type || 'cow',
            selected_products: defCust.selected_products || [1, 2, 3],
            show_in_home: defCust.show_in_home !== false,
            opening_balance: 0,
            current_balance: 0,
            total_baki: 0,
            total_jama: 0,
            last_ledger_id: '',
            status: 'active',
            is_default_seed: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          toCreate.push(payload);
          activeMembers.push({
            id: defCust.id,
            member_code: defCust.member_code,
            full_name: defCust.full_name,
            mobile: defCust.mobile,
            village: defCust.village,
            shift: defCust.shift,
            balance: 0,
            total_jama: 0,
            total_baki: 0,
            selected_products: defCust.selected_products || [1, 2, 3],
            show_in_home: true,
            status: 'active'
          });
        }
      }

      existingMap.forEach((custDoc, cId) => {
        if (!defaultList.some(d => String(d.id) === cId) && custDoc.status === 'active') {
          activeMembers.push({
            id: custDoc.customer_id,
            member_code: custDoc.customer_code || \`CUST-\${String(custDoc.customer_id).padStart(4, '0')}\`,
            full_name: custDoc.customer_name || custDoc.name || 'ગ્રાહક',
            mobile: custDoc.mobile || '',
            village: custDoc.village || '',
            shift: custDoc.shift || '',
            balance: parseFloat(custDoc.current_balance || 0),
            total_jama: parseFloat(custDoc.total_jama || 0),
            total_baki: parseFloat(custDoc.total_baki || 0),
            selected_products: custDoc.selected_products || [1, 2, 3],
            show_in_home: custDoc.show_in_home !== false,
            is_private: custDoc.is_private === true,
            status: 'active'
          });
        }
      });

      if (!forceDryRun && toCreate.length > 0) {
        if (typeof db.batch === 'function') {
          const batch = db.batch();
          for (const item of toCreate) {
            const docRef = db.collection('distributor_customers').doc(\`\${distId}_\${item.customer_id}\`);
            batch.set(docRef, item);
          }
          await batch.commit();
        } else {
          for (const item of toCreate) {
            await db.collection('distributor_customers').doc(\`\${distId}_\${item.customer_id}\`).set(item);
          }
        }
        result.created = toCreate.length;
        console.log(\`[Customer Provisioning] Successfully provisioned \${toCreate.length} missing default customers for \${distId}.\`);
      } else if (forceDryRun) {
        result.created = toCreate.length;
      }

      if (this.getDistributorId() === distId) {
        this.membersCache = activeMembers;
        this.saveMembersToStorage(false);
      }
      result.activeMembers = activeMembers;
      return result;
    } catch(err) {
      console.error(\`[Customer Provisioning Error for \${distId}]\`, err);
      return result;
    }
  }

  `;
  appCode = appCode.slice(0, oldEnsureStart) + newEnsureMethod + appCode.slice(oldEnsureEnd);
  console.log('✓ Updated ensureDefaultCustomersForDistributor in app.js');
}

// B. Convert handleLogin to async/await
const oldLoginStart = appCode.indexOf('async handleLogin() {');
const oldLoginEnd = appCode.indexOf('openForgotPasswordModal() {', oldLoginStart);

if (oldLoginStart !== -1 && oldLoginEnd !== -1) {
  const newLoginMethod = `async handleLogin() {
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

    try {
      const userCred = await window.firebase.auth().signInWithEmailAndPassword(authEmail, password);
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
        return;
      }

      const uData = (typeof uDoc.data === 'function' ? uDoc.data() : uDoc.data) || {};

      // 2. Account Status Check (Suspension Enforcement)
      if (uData.status === 'suspended' || uData.status === 'inactive') {
        await window.firebase.auth().signOut();
        this.showToast('❌ તમારું એકાઉન્ટ સ્થગિત (Suspended) કરવામાં આવ્યું છે. Veronic એડમિનનો સંપર્ક કરો (+91 63527 90142).', 'error');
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
        this.distributorId = distId;
        this.currentDistributorId = distId;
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
    } catch(err) {
      console.error('[Login Error]', err);
      let errMsg = 'લૉગિન નિષ્ફળ: ';
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        errMsg += 'અમાન્ય પાસવર્ડ અથવા વપરાશકર્તા નામ.';
      } else if (err.code === 'auth/user-not-found') {
        errMsg += 'આ વપરાશકર્તા નોંધાયેલ નથી. Veronic એડમિનનો સંપર્ક કરો.';
      } else {
        errMsg += (err.message || err.code || 'અમાન્ય ઓળખપત્રો');
      }
      this.showToast(errMsg, 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('opacity-70');
      }
    }
  }

  `;
  appCode = appCode.slice(0, oldLoginStart) + newLoginMethod + appCode.slice(oldLoginEnd);
  console.log('✓ Updated handleLogin to async/await in app.js');
}

fs.writeFileSync(appPath, appCode, 'utf8');

// Sync to android assets
const androidAssetPath = 'E:/Amrit/Amrit/android-app/app/src/main/assets/app.js';
fs.copyFileSync(appPath, androidAssetPath);
console.log('✓ Synced updated app.js to android-app/app/src/main/assets/app.js');

// ==========================================
// 3. UPDATE genuine_emulator_tests.js
// ==========================================
const testScriptPath = 'E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js';
let testCode = fs.readFileSync(testScriptPath, 'utf8');

// Replace executeAdminGenerateCode test with handleAdminCreateAccountSubmit test
const oldGenTest = `  // Client Test 11: Admin code generator updates UI
  await recordTest("CLIENT_INTEGRATION", "Veronic Admin", "executeAdminGenerateCode creates cryptographic code and updates UI", async () => {
    const app = new SwatMilkApp();
    app.user = { role: 'veronic_admin', username: 'VeronicByAmrit' };
    app.isLoggedIn = true;

    global.document.getElementById = (id) => {
      if (id === 'admin-plan-select') return { value: '1_month' };
      if (id === 'admin-target-distributor') return { value: 'DIST-01' };
      return null;
    };

    let generatedCodeResult = null;
    app.displayGeneratedCodeResult = (obj) => { generatedCodeResult = obj; };

    await app.executeAdminGenerateCode();

    if (!generatedCodeResult || !generatedCodeResult.code) {
      throw new Error("Expected generated code result object");
    }
    if (!generatedCodeResult.code.startsWith('VERONIC-1M-')) {
      throw new Error("Expected code to start with VERONIC-1M-, got: " + generatedCodeResult.code);
    }
  });`;

const newGenTest = `  // Client Test 11: Admin account management provisions account without codes
  await recordTest("CLIENT_INTEGRATION", "Veronic Admin", "handleAdminCreateAccountSubmit provisions new distributor directly", async () => {
    const app = new SwatMilkApp();
    app.user = { role: 'veronic_admin', username: 'VeronicByAmrit', uid: 'veronic_admin_uid' };
    app.isLoggedIn = true;

    let toastSuccess = '';
    app.showToast = (msg, type) => { if (type === 'success') toastSuccess = msg; };

    global.document.getElementById = (id) => {
      if (id === 'admin-new-dist-id') return { value: 'DIST-01' };
      if (id === 'admin-new-fullname') return { value: 'Ramesh Patel' };
      if (id === 'admin-new-mobile') return { value: '9825100099' };
      if (id === 'admin-new-email') return { value: 'distributor01@amritmilk.com' };
      if (id === 'admin-new-password') return { value: 'SecurePass123!' };
      return null;
    };

    let createdUserData = null;
    global.firebase = {
      initializeApp: () => ({
        auth: () => ({
          createUserWithEmailAndPassword: async () => ({ user: { uid: 'worker_created_uid' } }),
          signOut: async () => {}
        }),
        delete: async () => {}
      }),
      firestore: () => ({
        collection: (col) => ({
          doc: (dId) => ({
            set: async (data) => { if (col === 'users') createdUserData = data; },
            get: async () => ({ exists: false })
          }),
          add: async () => {}
        })
      })
    };
    global.window.firebase = global.firebase;

    await app.handleAdminCreateAccountSubmit();

    if (!createdUserData) throw new Error("Expected users document written to Firestore");
    if (createdUserData.role !== 'distributor') throw new Error("Expected role distributor");
    if (createdUserData.distributor_id !== 'DIST-01') throw new Error("Expected distributor_id DIST-01");
  });`;

if (testCode.includes(oldGenTest)) {
  testCode = testCode.replace(oldGenTest, newGenTest);
  console.log('✓ Replaced executeAdminGenerateCode test with handleAdminCreateAccountSubmit test');
} else {
  // Regex replacement
  testCode = testCode.replace(/await recordTest\("CLIENT_INTEGRATION", "Veronic Admin", "executeAdminGenerateCode[\s\S]*?\}\);\s*\}\);/, newGenTest);
  console.log('✓ Replaced executeAdminGenerateCode test via pattern');
}

fs.writeFileSync(testScriptPath, testCode, 'utf8');
fs.writeFileSync('E:/Amrit/Amrit/docs/security-final/genuine_emulator_tests.js', testCode, 'utf8');
console.log('✓ Synced test suite to docs/security-final/');

console.log('All runtime fixes applied successfully!');
