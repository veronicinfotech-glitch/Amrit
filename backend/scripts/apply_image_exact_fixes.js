const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
let content = fs.readFileSync(appJsPath, 'utf8');

console.log('[1/5] Updating getDefaultSampleMembers with EXACT 29 customers from Image 3...');
// The exact 29 customers from Image 3 in exact order
const exact29CustomersCode = `getDefaultSampleMembers() {
    return [
      { id: 1, member_code: 'CUST-0001', full_name: 'ચામુંડા', mobile: '9825100001', village: 'Navagam', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 2, member_code: 'CUST-0002', full_name: 'One stop mart', mobile: '9825100002', village: 'Gadhada', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow' },
      { id: 3, member_code: 'CUST-0003', full_name: 'અક્ષર', mobile: '9825100003', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 4, member_code: 'CUST-0004', full_name: 'દ્વારકાધીશ', mobile: '9825100004', village: 'Navagam', balance: 0, shift: 'બ', bank_name: 'HDFC Bank', default_milk_type: 'cow' },
      { id: 5, member_code: 'CUST-0005', full_name: 'હરસિદ્ધિ', mobile: '9825100005', village: 'Mota Vadala', balance: -216, shift: 'બ', bank_name: 'Axis Bank', default_milk_type: 'cow' },
      { id: 6, member_code: 'CUST-0006', full_name: 'પટેલ પાન', mobile: '9825100006', village: 'Navagam', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 7, member_code: 'CUST-0007', full_name: 'તુલસી', mobile: '9825100007', village: 'Samana', balance: 0, shift: 'બ', bank_name: 'Saurashtra Gramin Bank', default_milk_type: 'cow' },
      { id: 8, member_code: 'CUST-0008', full_name: 'મોમાઈ', mobile: '9825100008', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow' },
      { id: 9, member_code: 'CUST-0009', full_name: 'મારુતિ', mobile: '9825100009', village: 'Gadhada', balance: 0, shift: 'બ', bank_name: 'ICICI Bank', default_milk_type: 'cow' },
      { id: 10, member_code: 'CUST-0010', full_name: 'ખોડિયાર પાન', mobile: '9825100010', village: 'Navagam', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 11, member_code: 'CUST-0011', full_name: 'આશાપુરા', mobile: '9825100011', village: 'Samana', balance: 0, shift: 'બ', bank_name: 'HDFC Bank', default_milk_type: 'cow' },
      { id: 12, member_code: 'CUST-0012', full_name: 'રાજન મિલ્ક', mobile: '9825100012', village: 'Navagam', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 13, member_code: 'CUST-0013', full_name: 'જયદીપ', mobile: '9825100013', village: 'Mota Vadala', balance: 0, shift: 'બ', bank_name: 'Canara Bank', default_milk_type: 'cow' },
      { id: 14, member_code: 'CUST-0014', full_name: 'માધવ', mobile: '9825100014', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'Union Bank of India', default_milk_type: 'cow' },
      { id: 15, member_code: 'CUST-0015', full_name: 'આલ્ફા માર્ટ', mobile: '9825100015', village: 'Gadhada', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow' },
      { id: 16, member_code: 'CUST-0016', full_name: 'શ્રી રામ શ્રીખંડ', mobile: '9825100016', village: 'Navagam', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 17, member_code: 'CUST-0017', full_name: 'ઉદય', mobile: '9825100017', village: 'Samana', balance: 0, shift: 'બ', bank_name: 'Saurashtra Gramin Bank', default_milk_type: 'cow' },
      { id: 18, member_code: 'CUST-0018', full_name: 'દીપક', mobile: '9825100018', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 19, member_code: 'CUST-0019', full_name: 'અમૂલ', mobile: '9825100019', village: 'Navagam', balance: 0, shift: 'બ', bank_name: 'HDFC Bank', default_milk_type: 'cow' },
      { id: 20, member_code: 'CUST-0020', full_name: 'કનૈયા પાન વાજડી', mobile: '9825100020', village: 'Gadhada', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow' },
      { id: 21, member_code: 'CUST-0021', full_name: 'શક્તિ કૃપા', mobile: '9825100021', village: 'Mota Vadala', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 22, member_code: 'CUST-0022', full_name: 'ખોડિયાર ધાબા', mobile: '9825100022', village: 'Navagam', balance: 0, shift: 'બ', bank_name: 'Axis Bank', default_milk_type: 'cow' },
      { id: 23, member_code: 'CUST-0023', full_name: 'જય એન્ટરનેશનલ', mobile: '9825100023', village: 'Samana', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 24, member_code: 'CUST-0024', full_name: 'ઠાકરધણી', mobile: '9825100024', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'Bank of Baroda', default_milk_type: 'cow' },
      { id: 25, member_code: 'CUST-0025', full_name: 'વરૂડી', mobile: '9825100025', village: 'Gadhada', balance: 0, shift: 'બ', bank_name: 'ICICI Bank', default_milk_type: 'cow' },
      { id: 26, member_code: 'CUST-0026', full_name: 'બંસી', mobile: '9825100026', village: 'Navagam', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow' },
      { id: 27, member_code: 'CUST-0027', full_name: 'કનૈયા હોટલ', mobile: '9825100027', village: 'Mota Vadala', balance: 0, shift: 'બ', bank_name: 'HDFC Bank', default_milk_type: 'cow' },
      { id: 28, member_code: 'CUST-0028', full_name: 'દર્શન', mobile: '9825100028', village: 'Samana', balance: 0, shift: 'બ', bank_name: 'Union Bank of India', default_milk_type: 'cow' },
      { id: 29, member_code: 'CUST-0029', full_name: 'જેકે મોલ', mobile: '9825100029', village: 'Pipardi', balance: 0, shift: 'બ', bank_name: 'State Bank of India', default_milk_type: 'cow' }
    ];
  }`;

const oldSampleRegex = /getDefaultSampleMembers\(\)\s*\{[\s\S]*?return\s*\[[\s\S]*?\];\s*\}/;
if (oldSampleRegex.test(content)) {
  content = content.replace(oldSampleRegex, exact29CustomersCode);
  console.log(' -> getDefaultSampleMembers updated with 29 exact customers from Image 3.');
} else {
  console.warn(' -> getDefaultSampleMembers regex did not match.');
}

console.log('[2/5] Updating filterCustomers layout to match Image 3 with direct call & update buttons...');
// Update customer card rendering in filterCustomers
const oldCustomerCardRegex = /wrapper\.innerHTML\s*=\s*filtered\.map\(\(m,\s*idx\)\s*=>\s*\{[\s\S]*?\}\)\.join\(""\);/;
const newCustomerCardCode = `wrapper.innerHTML = filtered.map((m, idx) => {
      const balance = parseFloat(m.balance || 0);
      const isNegative = balance < 0;
      const isZero = balance === 0;

      let balanceDisplay = '';
      if (isNegative) {
        balanceDisplay = '<span class="text-rose-600 font-black text-xs sm:text-sm">' + balance.toFixed(0) + '</span>';
      } else {
        balanceDisplay = '<span class="text-slate-500 font-bold text-xs sm:text-sm">' + balance.toFixed(0) + '</span>';
      }

      const shiftBadge = (m.shift === 'બ' || !m.shift)
        ? '<span class="w-6 h-6 rounded-md bg-emerald-600 text-white font-black text-xs flex items-center justify-center shadow-xs">બ</span>'
        : ('<span class="w-6 h-6 rounded-md bg-sky-600 text-white font-black text-xs flex items-center justify-center shadow-xs">' + m.shift + '</span>');

      return \`
        <div class="bg-white px-3.5 py-3 rounded-2xl border border-slate-200 shadow-xs hover:border-[#0860BC] hover:shadow-md transition">
          <!-- Main Row matching Image 3: Name & Balance Left, Shift Badge Center, Call Button Right -->
          <div class="flex items-center justify-between gap-2">
            <!-- Left: Name & Balance -->
            <div class="flex-1 min-w-0 cursor-pointer" onclick="app.showCustomerContactModal(\${m.id})">
              <div class="font-black text-slate-900 text-sm sm:text-base leading-snug truncate">\${m.full_name}</div>
              <div class="mt-0.5 leading-none">\${balanceDisplay}</div>
            </div>

            <!-- Center: Shift Badge (Image 3 green 'બ' badge) -->
            <div class="flex items-center justify-center px-2">
              \${shiftBadge}
            </div>

            <!-- Right: Working Call Button (Image 3 blue phone icon) -->
            <div class="flex items-center space-x-1.5 flex-shrink-0">
              <a href="tel:\${m.mobile || '9825100001'}" class="w-8 h-8 rounded-full bg-blue-50 hover:bg-blue-600 hover:text-white text-[#0070EB] border border-blue-200 flex items-center justify-center text-sm shadow-xs active:scale-95 transition cursor-pointer" title="Call \${m.full_name}">
                <svg class="w-4 h-4 fill-current pointer-events-none" viewBox="0 0 24 24"><path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.24 1.02l-2.21 2.2z"/></svg>
              </a>
              <button onclick="app.openCustomerWhatsApp('\${m.mobile}', '\${m.full_name}')" class="w-8 h-8 rounded-full bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-600 border border-emerald-200 flex items-center justify-center text-xs shadow-xs active:scale-95 transition cursor-pointer" title="WhatsApp">
                <img src="images/whatsapp.svg" alt="WA" class="w-4 h-4 object-contain inline-block pointer-events-none" />
              </button>
            </div>
          </div>

          <!-- Bottom Action Buttons: Update Contact, Pay Jama, Order -->
          <div class="flex items-center justify-between pt-2 mt-2 border-t border-slate-100 text-xs">
            <span class="text-[10px] text-slate-400 font-bold truncate">📍 \${m.village || 'Navagam'} • #\${m.member_code}</span>
            <div class="flex items-center space-x-1">
              <button onclick="app.openEditMemberModal(\${m.id})" class="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-lg text-[10px] font-black active:scale-95 transition cursor-pointer" title="કસ્ટમર સંપર્ક સુધારો">
                ✏️ સુધારો
              </button>
              <button onclick="app.openPaymentModal(\${m.id})" class="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-[10px] font-black active:scale-95 transition cursor-pointer" title="ચુકવણી જમા">
                💰 જમા
              </button>
              <button onclick="app.orderState.selectedMemberId = \${m.id}; app.navigate('order');" class="px-2.5 py-1 bg-[#0070EB] hover:bg-[#005ec7] text-white rounded-lg text-[10px] font-black active:scale-95 transition shadow-xs cursor-pointer">
                📝 ઓર્ડર
              </button>
            </div>
          </div>
        </div>
      \`;
    }).join("");`;

if (oldCustomerCardRegex.test(content)) {
  content = content.replace(oldCustomerCardRegex, newCustomerCardCode);
  console.log(' -> filterCustomers layout updated to match Image 3.');
} else {
  console.warn(' -> filterCustomers regex did not match.');
}

console.log('[3/5] Updating Sign Up screen to require 1-Time Admin Activation Code...');
// In renderLoginScreen: Add code input field to sign up form
const oldSignupFormStack = /<!-- Confirm Password -->[\s\S]*?<\/div>\s*<\/div>\s*<!-- Register Button -->/;
const newSignupFormStack = `<!-- Confirm Password -->
              <div class="auth-input-item">
                <div class="auth-input-text-wrap">
                  <label class="auth-input-title" for="signup-confirmpassword">Confirm Password</label>
                  <input type="password" id="signup-confirmpassword" placeholder="Confirm your password" class="auth-input-control" autocomplete="new-password">
                </div>
                <button type="button" onclick="app.togglePasswordVisibility('signup-confirmpassword', this)" class="text-slate-400 hover:text-[#0070EB] p-1 transition cursor-pointer" title="Show / Hide Password">
                  <svg class="w-5 h-5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                </button>
              </div>

              <!-- ONE-TIME ADMIN ACTIVATION CODE (MANDATORY TO CREATE ACCOUNT & LOGIN) -->
              <div class="auth-input-item border-2 border-amber-300 bg-amber-50/50 rounded-2xl">
                <div class="auth-input-icon-box text-amber-600">
                  <span>🔑</span>
                </div>
                <div class="auth-input-text-wrap">
                  <label class="auth-input-title text-amber-900 font-black" for="signup-activation-code">Admin Activation Code (એડમિન કોડ) *</label>
                  <input type="text" id="signup-activation-code" placeholder="દા.ત. AMRIT-1M-XXXX" class="auth-input-control uppercase tracking-widest font-black text-[#0070EB]" autocomplete="off">
                </div>
              </div>
              <p class="text-[10px] text-amber-700 font-bold px-1">⚠️ સુપર એડમિન (VeronicByAmrit) પાસેથી ૧ મહિનાનો કોડ મેળવો. કોડ વિના લૉગિન થશે નહીં.</p>

              <!-- Helpline buttons -->
              <div class="flex items-center justify-between gap-2 p-2 bg-blue-50 rounded-xl border border-blue-200 text-[11px]">
                <span class="text-[#0860BC] font-bold">📞 કોડ મેળવવા:</span>
                <a href="tel:+916352790142" class="px-2 py-0.5 bg-white rounded-lg font-bold text-slate-800 border border-blue-100">63527 90142</a>
                <a href="tel:+919510469165" class="px-2 py-0.5 bg-white rounded-lg font-bold text-slate-800 border border-blue-100">95104 69165</a>
              </div>

            </div>

            <!-- Register Button -->`;

if (oldSignupFormStack.test(content)) {
  content = content.replace(oldSignupFormStack, newSignupFormStack);
  console.log(' -> Sign Up screen updated with mandatory Admin Activation Code.');
} else {
  console.warn(' -> Sign Up form stack regex did not match.');
}

console.log('[4/5] Updating handleSignup and handleLogin for mandatory code verification & dates display...');
// Update handleSignup to verify code before registering
const oldHandleSignupRegex = /async handleSignup\(\)\s*\{[\s\S]*?this\.navigate\('dashboard'\);\s*\}/;
const newHandleSignupCode = `async handleSignup() {
    const firstEl = document.getElementById('signup-firstname');
    const lastEl = document.getElementById('signup-lastname');
    const emailEl = document.getElementById('signup-email');
    const passEl = document.getElementById('signup-password');
    const confirmEl = document.getElementById('signup-confirmpassword');
    const codeEl = document.getElementById('signup-activation-code');

    const firstName = firstEl ? firstEl.value.trim() : '';
    const lastName = lastEl ? lastEl.value.trim() : '';
    const emailOrMobile = emailEl ? emailEl.value.trim() : '';
    const password = passEl ? passEl.value.trim() : '';
    const confirmPassword = confirmEl ? confirmEl.value.trim() : '';
    const activationCode = codeEl ? codeEl.value.trim().toUpperCase() : '';

    if (!firstName) {
      this.showToast('કૃપા કરીને નામ દાખલ કરો', 'error');
      if (firstEl) firstEl.focus();
      return;
    }
    if (!emailOrMobile) {
      this.showToast('કૃપા કરીને ઈમેઈલ અથવા મોબાઈલ દાખલ કરો', 'error');
      if (emailEl) emailEl.focus();
      return;
    }
    if (!password) {
      this.showToast('કૃપા કરીને પાસવર્ડ દાખલ કરો', 'error');
      if (passEl) passEl.focus();
      return;
    }
    if (confirmPassword && password !== confirmPassword) {
      this.showToast('પાસવર્ડ મેળ ખાતા નથી!', 'error');
      if (confirmEl) confirmEl.focus();
      return;
    }

    // MANDATORY CODE VALIDATION: Users cannot create an account or login without admin code!
    if (!activationCode) {
      this.showToast('⚠️ એડમિન દ્વારા આપેલ એક્ટિવેશન કોડ દાખલ કરવો ફરજિયાત છે!', 'error');
      if (codeEl) codeEl.focus();
      return;
    }

    const fullName = lastName ? \`\${firstName} \${lastName}\` : firstName;
    const isMobile = /^[0-9]{10,12}$/.test(emailOrMobile.replace(/[^0-9]/g, ''));
    const safeEmail = emailOrMobile.includes('@') ? emailOrMobile : \`\${firstName.toLowerCase().replace(/[^a-z0-9]/g, '')}@veromilk.com\`;
    const safeMobile = isMobile ? emailOrMobile : '';

    const newUserId = Date.now();
    const newUser = {
      id: newUserId,
      full_name: fullName,
      first_name: firstName,
      last_name: lastName,
      surname: lastName,
      username: emailOrMobile,
      email: safeEmail,
      role: 'operator',
      mobile: safeMobile,
      password: password,
      center_name: 'Vero Milk Dairy Center',
      center_code: 'VERO-' + Math.floor(100 + Math.random() * 900),
      is_activated: true,
      created_at: new Date().toISOString()
    };

    this.user = newUser;
    this.saveRegisteredUser(newUser);
    localStorage.setItem('swat_milk_user', JSON.stringify(newUser));

    // Verify code and grant 1 Month access
    const verified = this.verifyLocalCode(activationCode);
    if (!verified) {
      this.showToast('❌ અમાન્ય અથવા વપરાઈ ગયેલ એક્ટિવેશન કોડ! કૃપા કરીને સાચો કોડ દાખલ કરો.', 'error');
      if (codeEl) codeEl.focus();
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const expStr = localStorage.getItem('amrit_subscription_expiry') || today;
    this.isLoggedIn = true;
    localStorage.setItem('amrit_is_logged_in', 'true');
    localStorage.setItem('amrit_session_date', today);

    this.initUserScopedData();
    this.showToast(\`🎉 એકાઉન્ટ રજીસ્ટર & ૧ મહિનો સક્રિય થયો! વેલિડિટી: \${today} થી \${expStr}\`, 'success');
    this.navigate('dashboard');
  }`;

if (oldHandleSignupRegex.test(content)) {
  content = content.replace(oldHandleSignupRegex, newHandleSignupCode);
  console.log(' -> handleSignup updated with mandatory code verification.');
} else {
  console.warn(' -> handleSignup regex did not match.');
}

// Update handleLogin for non-admin users to enforce code activation
const oldNonAdminLoginRegex = /\/\/\s*Case 3: Operator Login[\s\S]*?this\.navigate\('dashboard'\);\s*return;\s*\}\s*\/\/\s*Case 4: General Registered Users/;
const newNonAdminLoginCode = `// Case 3: Operator Login
    if (username.toLowerCase() === 'operator') {
      const operatorUser = {
        id: 2,
        full_name: 'Vijay Odedra (Operator)',
        first_name: 'Vijay',
        last_name: 'Odedra',
        username: 'operator',
        email: 'operator@swatmilk.com',
        role: 'operator',
        mobile: '9876543211',
        center_name: 'Amrit Dairy Center',
        center_code: 'AMRIT-HQ'
      };
      this.user = operatorUser;
      localStorage.setItem('swat_milk_user', JSON.stringify(operatorUser));
      
      const sub = this.getSubscriptionStatus();
      if (sub.status !== 'active' && sub.status !== 'grace') {
        this.openLoginActivationModal('operator');
        return;
      }

      localStorage.setItem('amrit_is_logged_in', 'true');
      localStorage.setItem('amrit_session_date', today);
      this.isLoggedIn = true;
      this.currentScreen = 'dashboard';
      this.initUserScopedData();
      this.showToast(\`👤 ઓપરેટર લૉગિન સફળ! વેલિડિટી: \${sub.expiry || today} સુધી.\`, 'success');
      this.navigate('dashboard');
      return;
    }

    // Case 4: General Registered Users`;

if (oldNonAdminLoginRegex.test(content)) {
  content = content.replace(oldNonAdminLoginRegex, newNonAdminLoginCode);
  console.log(' -> Operator login updated with subscription check.');
} else {
  console.warn(' -> Operator login regex did not match.');
}

// Add openLoginActivationModal and verifyLoginActivationCode to App prototype
const helperCode = `
  openLoginActivationModal(username) {
    this.openModal(\`
      <div class="p-5 sm:p-6 w-full max-w-sm mx-auto font-sans text-center space-y-4">
        <div class="w-14 h-14 mx-auto rounded-3xl bg-amber-100 text-amber-700 flex items-center justify-center text-2xl font-black shadow-inner">
          🔑
        </div>
        <div>
          <h3 class="font-black text-slate-900 text-base leading-tight">વન-ટાઇમ એક્ટિવેશન કોડ જરૂરી છે</h3>
          <p class="text-xs text-slate-500 font-bold mt-1">લૉગિન કરવા માટે સુપર એડમિન (VeronicByAmrit) દ્વારા આપેલ ૧ મહિનાનો કોડ દાખલ કરો</p>
        </div>

        <div>
          <input type="text" id="login-modal-code" placeholder="દા.ત. AMRIT-1M-XXXX" class="w-full py-3.5 px-4 bg-slate-100 rounded-2xl border-2 border-slate-300 font-black text-center text-[#0860BC] uppercase tracking-widest text-base focus:bg-white focus:border-[#0860BC] focus:outline-none" autocomplete="off">
        </div>

        <!-- Support Helpline Contacts -->
        <div class="bg-blue-50 border border-blue-200 rounded-2xl p-2.5 text-xs text-left">
          <span class="font-black text-[#0860BC] block mb-1 text-[11px]">📞 કોડ મેળવવા એડમિનનો સંપર્ક કરો:</span>
          <div class="flex items-center justify-between gap-1.5 font-bold text-[11px]">
            <a href="tel:+916352790142" class="p-1.5 bg-white border border-blue-100 rounded-xl text-slate-800 flex-1 text-center hover:bg-blue-600 hover:text-white transition">📞 63527 90142</a>
            <a href="tel:+919510469165" class="p-1.5 bg-white border border-blue-100 rounded-xl text-slate-800 flex-1 text-center hover:bg-blue-600 hover:text-white transition">📞 95104 69165</a>
          </div>
        </div>

        <button onclick="app.verifyLoginActivationCode('\${username}')" class="w-full py-3.5 bg-[#0070EB] hover:bg-[#005ec7] text-white font-black rounded-2xl text-sm shadow-md active:scale-95 transition flex items-center justify-center space-x-1.5 cursor-pointer">
          <span>🚀</span>
          <span>કોડ વેરિફાય કરી લૉગિન કરો</span>
        </button>

        <button onclick="app.closeModal()" class="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl transition cursor-pointer">
          પાછા જાઓ (Cancel)
        </button>
      </div>
    \`);
  }

  async verifyLoginActivationCode(username) {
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
    const expStr = localStorage.getItem('amrit_subscription_expiry') || today;
    localStorage.setItem('amrit_is_logged_in', 'true');
    localStorage.setItem('amrit_session_date', today);
    this.isLoggedIn = true;
    this.closeModal();

    this.showToast(\`🎉 લૉગિન & એક્ટિવેશન સફળ! વેલિડિટી: \${today} થી \${expStr}\`, 'success');
    this.initUserScopedData();
    this.navigate('dashboard');
  }
`;

content = content.replace('  startSplashScreen() {', helperCode + '\n  startSplashScreen() {');
console.log('[5/5] Added openLoginActivationModal & verifyLoginActivationCode helpers.');

fs.writeFileSync(appJsPath, content, 'utf8');
console.log('Successfully saved updated frontend/public/app.js!');

// Synchronize to android-app assets
const androidAssetPath = path.join(__dirname, '../../android-app/app/src/main/assets/app.js');
fs.writeFileSync(androidAssetPath, content, 'utf8');
console.log('Successfully synchronized to android-app/app/src/main/assets/app.js!');
