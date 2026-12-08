const fs = require('fs');

const appPath = 'E:/Amrit/Amrit/frontend/public/app.js';
let content = fs.readFileSync(appPath, 'utf8');

// 1. Update Registration Form HTML to have separate Full Name and Business Name
const formTarget = `          <!-- 1. Distributor / Business Name -->
          <div>
            <label class="block text-xs font-black text-slate-700 mb-1" for="register-name">
              \${this.lang === 'en' ? 'Distributor / Business Name *' : 'ડિસ્ટ્રીબ્યુટર / ડેરી નામ *'}
            </label>
            <input type="text" id="register-name" required placeholder="\${this.lang === 'en' ? 'e.g. Swat Milk Distributor' : 'દા.ત. શિવાંગી મિલ્ક એજન્સી'}" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-900 focus:bg-white focus:border-[#0860BC] outline-none">
          </div>`;

const formRepl = `          <!-- 1. Full Name -->
          <div>
            <label class="block text-xs font-black text-slate-700 mb-1" for="register-fullname">
              \${this.lang === 'en' ? 'Full Name *' : 'પૂરું નામ (Full Name) *'}
            </label>
            <input type="text" id="register-fullname" required placeholder="\${this.lang === 'en' ? 'e.g. Ramesh Patel' : 'દા.ત. રમેશભાઈ પટેલ'}" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-900 focus:bg-white focus:border-[#0860BC] outline-none">
          </div>

          <!-- 2. Business Name -->
          <div>
            <label class="block text-xs font-black text-slate-700 mb-1" for="register-businessname">
              \${this.lang === 'en' ? 'Business / Agency Name *' : 'ડેરી / એજન્સીનું નામ (Business Name) *'}
            </label>
            <input type="text" id="register-businessname" required placeholder="\${this.lang === 'en' ? 'e.g. Shivangi Milk Agency' : 'દા.ત. શિવાંગી મિલ્ક એજન્સી'}" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-900 focus:bg-white focus:border-[#0860BC] outline-none">
          </div>`;

if (content.includes(formTarget)) {
  content = content.replace(formTarget, formRepl);
  console.log('1. Registration form fields updated with separate Full Name & Business Name');
} else {
  console.error('Target formTarget not found');
}

// 2. Update handlePublicRegistration to parse fullName & businessName
const handleTarget = `  async handlePublicRegistration() {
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
    }`;

const handleRepl = `  async handlePublicRegistration() {
    const fullNameEl = document.getElementById('register-fullname') || document.getElementById('register-name');
    const businessNameEl = document.getElementById('register-businessname');
    const mobileEl = document.getElementById('register-mobile');
    const emailEl = document.getElementById('register-email');
    const routeEl = document.getElementById('register-route');
    const passEl = document.getElementById('register-password');
    const confPassEl = document.getElementById('register-confirm-password');
    const submitBtn = document.getElementById('btn-register-submit');

    const fullName = fullNameEl ? fullNameEl.value.trim() : '';
    const businessName = businessNameEl ? businessNameEl.value.trim() : fullName;
    const name = businessName || fullName;
    const mobile = mobileEl ? mobileEl.value.trim() : '';
    const email = emailEl ? emailEl.value.trim().toLowerCase() : '';
    const route = routeEl ? routeEl.value.trim() : 'મુખ્ય રૂટ - ૧';
    const password = passEl ? passEl.value : '';
    const confirmPassword = confPassEl ? confPassEl.value : '';

    if (!fullName || fullName.length < 2) {
      this.showToast(this.lang === 'en' ? 'Please enter a valid full name.' : 'કૃપા કરીને પૂરું નામ દાખલ કરો.', 'error');
      if (fullNameEl) fullNameEl.focus();
      return;
    }
    if (!businessName || businessName.length < 2) {
      this.showToast(this.lang === 'en' ? 'Please enter a valid business or dairy name.' : 'કૃપા કરીને ડેરી અથવા એજન્સીનું નામ દાખલ કરો.', 'error');
      if (businessNameEl) businessNameEl.focus();
      return;
    }`;

if (content.includes(handleTarget)) {
  content = content.replace(handleTarget, handleRepl);
  console.log('2. handlePublicRegistration input extraction updated');
} else {
  console.error('Target handleTarget not found');
}

// 3. Update profile creation in handlePublicRegistration to use fullName & businessName
const profTarget = `      const userProfile = {
        uid: uid,
        email: email,
        username: email.split('@')[0],
        full_name: name,
        business_name: name,`;

const profRepl = `      const userProfile = {
        uid: uid,
        email: email,
        username: email.split('@')[0],
        full_name: fullName,
        business_name: businessName,`;

if (content.includes(profTarget)) {
  content = content.replace(profTarget, profRepl);
  console.log('3. userProfile updated with distinct full_name & business_name');
} else {
  console.error('Target profTarget not found');
}

const distTarget = `      const distProfile = {
        uid: uid,
        email: email,
        username: email.split('@')[0],
        full_name: name,
        business_name: name,`;

const distRepl = `      const distProfile = {
        uid: uid,
        email: email,
        username: email.split('@')[0],
        full_name: fullName,
        business_name: businessName,`;

if (content.includes(distTarget)) {
  content = content.replace(distTarget, distRepl);
  console.log('4. distProfile updated with distinct full_name & business_name');
} else {
  console.error('Target distTarget not found');
}

// 5. Update handleLogin Case C: always recover missing profile for authenticated users
const loginTarget = `      // Case C: Authenticated account exists in Firebase Auth but profile is missing in Firestore
      if (!uDoc || !uDoc.exists) {
        if (this.isSetupRecoveryMode) {
          console.log('[Login Case C] Recovery mode: Authenticated user without Firestore profile. Recovering for UID:', authUser.uid);
          this.showToast(this.lang === 'en' ? 'Setting up distributor profile...' : 'નવી પ્રોફાઇલ સેટ થઈ રહી છે...', 'info', 2500);
          try {
            const recRes = await this.resumeDistributorProvisioning(authUser, null, db);
            uDoc = { exists: true, data: () => recRes.profile };
            this.isSetupRecoveryMode = false;
          } catch (recErr) {
            console.error('[Login Case C Recovery Error]', recErr);
            await window.firebase.auth().signOut();
            this.showToast('❌ એકાઉન્ટ સેટઅપ પુનઃપ્રાપ્તિ નિષ્ફળ થઈ. કૃપા કરીને સપોર્ટનો સંપર્ક કરો.', 'error');
            return;
          }
        } else {
          await window.firebase.auth().signOut();
          this.showToast('❌ અનધિકૃત ખાતું: વપરાશકર્તા પ્રોફાઇલ મળી નથી (Unauthorized User: Profile not found). Veronic એડમિનનો સંપર્ક કરો.', 'error');
          return;
        }
      }`;

const loginRepl = `      // Case C: Authenticated account exists in Firebase Auth but profile is missing in Firestore
      if (!uDoc || !uDoc.exists) {
        console.log('[Login Case C] Authenticated user without Firestore profile. Automatically bootstrapping tenant for UID:', authUser.uid);
        this.showToast(this.lang === 'en' ? 'Setting up distributor profile...' : 'નવી પ્રોફાઇલ સેટ થઈ રહી છે...', 'info', 2500);
        try {
          const recRes = await this.resumeDistributorProvisioning(authUser, null, db);
          uDoc = { exists: true, data: () => recRes.profile };
          this.isSetupRecoveryMode = false;
        } catch (recErr) {
          console.error('[Login Case C Recovery Error]', recErr);
          await window.firebase.auth().signOut();
          this.showToast('❌ એકાઉન્ટ સેટઅપ પુનઃપ્રાપ્તિ નિષ્ફળ થઈ. કૃપા કરીને સપોર્ટનો સંપર્ક કરો.', 'error');
          return;
        }
      }`;

if (content.includes(loginTarget)) {
  content = content.replace(loginTarget, loginRepl);
  console.log('5. handleLogin Case C updated for automatic universal recovery of orphaned accounts');
} else {
  console.error('Target loginTarget not found');
}

fs.writeFileSync(appPath, content, 'utf8');
fs.copyFileSync(appPath, 'E:/Amrit/Amrit/android-app/app/src/main/assets/app.js');
console.log('Successfully written and synchronized frontend/public/app.js and android-app/app/src/main/assets/app.js');
