const fs = require('fs');
const path = require('path');

const appPath = 'E:/Amrit/Amrit/frontend/public/app.js';
let code = fs.readFileSync(appPath, 'utf8');

console.log('[1] Patching app.js with Veronic Master Admin Panel & Private Account Architecture...');

// 1. Replace deleteMember with soft-delete tombstone tracking
const oldDeleteMember = `    deleteMember(id) {
    if (confirm('શું તમે ખરેખર આ કસ્ટમરને ડિલીટ કરવા માંગો છો?')) {
      this.membersCache = this.membersCache.filter(x => x.id !== id);
      this.showToast('કસ્ટમર ડિલીટ થઈ ગયો', 'info');
      this.filterCustomers();
    }
  }`;

const newDeleteMember = `  async deleteMember(id) {
    const distId = this.getDistributorId();
    const m = (this.membersCache || []).find(x => String(x.id) === String(id));
    if (!m) return;
    if (!confirm(\`શું તમે ખરેખર "\${m.full_name}" ને તમારા ખાતામાંથી ડિલીટ કરવા માંગો છો?\\n(નોંધ: આ ફક્ત તમારા લિસ્ટમાંથી દૂર થશે. ગ્રાહકનો તમામ જૂનો હિસાબ અને ઇતિહાસ 100% સુરક્ષિત રહેશે)\`)) return;

    m.status = 'inactive';
    this.membersCache = this.membersCache.filter(x => String(x.id) !== String(id));
    this.saveMembersToStorage(false);

    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && distId) {
      try {
        const db = window.firebase.firestore();
        await db.collection('distributor_customers').doc(\`\${distId}_\${id}\`).update({
          status: 'inactive',
          updated_at: firebase.firestore.FieldValue.serverTimestamp()
        });
      } catch(e) {
        console.warn('[Customer Soft-Delete Tombstone Warning]', e);
      }
    }
    this.showToast(\`ગ્રાહક "\${m.full_name}" સફળતાપૂર્વક દૂર કરવામાં આવ્યા\`, 'info');
    this.filterCustomers();
  }`;

if (code.includes(oldDeleteMember)) {
  code = code.replace(oldDeleteMember, newDeleteMember);
  console.log('✓ Updated deleteMember with soft-delete tombstone.');
}

// 2. Remove "Create an account" and "2 Days Free Trial" from renderLoginScreen
const oldAuthRow = `              <!-- Remember Me & Create Account Row -->
              <div class="flex items-center justify-between pt-1">
                <label class="flex items-center gap-2 cursor-pointer select-none">
                  <input type="checkbox" id="remember-me" checked class="w-4 h-4 text-[#0070EB] rounded border-slate-300 focus:ring-[#0070EB] cursor-pointer accent-[#0070EB]">
                  <span class="text-xs font-bold text-slate-800">\${this.lang === 'en' ? 'Remember me' : (this.lang === 'hi' ? 'मुझे याद रखें' : 'મને યાદ રાખો')}</span>
                </label>
                <button type="button" onclick="app.setAuthTab('signup')" class="text-[#0070EB] hover:text-[#0055D4] text-xs font-black flex items-center gap-1 transition cursor-pointer">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z"/></svg>
                  <span>Create an account</span>
                </button>
              </div>`;

const newAuthRow = `              <!-- Remember Me & Password Recovery Row -->
              <div class="flex items-center justify-between pt-1">
                <label class="flex items-center gap-2 cursor-pointer select-none">
                  <input type="checkbox" id="remember-me" checked class="w-4 h-4 text-[#0070EB] rounded border-slate-300 focus:ring-[#0070EB] cursor-pointer accent-[#0070EB]">
                  <span class="text-xs font-bold text-slate-800">\${this.lang === 'en' ? 'Remember me' : (this.lang === 'hi' ? 'मुझे याद रखें' : 'મને યાદ રાખો')}</span>
                </label>
                <button type="button" onclick="app.openForgotPasswordModal()" class="text-[#0070EB] hover:text-[#0055D4] text-xs font-black flex items-center gap-1 transition cursor-pointer">
                  <span>\${this.lang === 'en' ? 'Forgot Password?' : (this.lang === 'hi' ? 'पासवर्ड भूल गए?' : 'પાસવર્ડ ભૂલી ગયા?')}</span>
                </button>
              </div>`;

if (code.includes(oldAuthRow)) {
  code = code.replace(oldAuthRow, newAuthRow);
  console.log('✓ Replaced signup link with forgot password link.');
}

const oldTrialCard = `            <!-- Support & Helpline Card with 2 Numbers (Image 2 Style - No Scrolling) -->
            <div class="auth-trial-card mt-2 mb-2 flex-shrink-0 text-left">
              <div class="flex items-center justify-between pb-1.5 border-b border-white/20">
                <h3 class="text-xs sm:text-sm font-black text-white tracking-wide flex items-center space-x-1">
                  <span>⚡</span>
                  <span>\${this.lang === 'en' ? '2 Days Free Trial' : (this.lang === 'hi' ? '2 दिन फ्री ट्रायल' : '2 દિવસ ફ્રી ટ્રાયલ સુવિધા')}</span>
                </h3>
                <button type="button" onclick="app.openPackagesModal()" class="px-2 py-0.5 bg-white/20 hover:bg-white/30 active:scale-95 border border-white/35 rounded-xl text-[10px] font-black text-white flex items-center space-x-1 transition shadow-xs cursor-pointer" title="View Plans">
                  <span>👑</span>
                  <span>\${this.lang === 'en' ? 'View Plans' : (this.lang === 'hi' ? 'પ્લાન જુઓ' : 'પ્લાન જુઓ')}</span>
                </button>
              </div>`;

const newSupportCard = `            <!-- Support & Helpline Card (Private Enterprise Support) -->
            <div class="auth-trial-card mt-2 mb-2 flex-shrink-0 text-left">
              <div class="flex items-center justify-between pb-1.5 border-b border-white/20">
                <h3 class="text-xs sm:text-sm font-black text-white tracking-wide flex items-center space-x-1">
                  <span>👑</span>
                  <span>\${this.lang === 'en' ? 'Veronic Enterprise Support' : (this.lang === 'hi' ? 'वेरोनिक सपोर्ट हेल्पलाइन' : 'વેરોનિક હેલ્પલાઇન સપોર્ટ')}</span>
                </h3>
                <span class="px-2 py-0.5 bg-white/20 border border-white/35 rounded-xl text-[10px] font-black text-white">Private Enterprise</span>
              </div>`;

if (code.includes(oldTrialCard)) {
  code = code.replace(oldTrialCard, newSupportCard);
  console.log('✓ Replaced 2 Days Free Trial card with Veronic Enterprise Support card.');
}

// 3. Remove the public signup tab from renderLoginScreen
const isSignupStart = `    const isSignup = this.authTab === 'signup';\n\n    if (!isSignup) {`;
const signupBlockTarget = `    } else {\n      // ==========================================\n      // SIGN UP SCREEN`;

const signupIdx = code.indexOf(signupBlockTarget);
if (signupIdx !== -1) {
  const handleAdminPlanIdx = code.indexOf('handleAdminPlanSelection(', signupIdx);
  // Find preceding method boundary before handleAdminPlanSelection
  const methodBoundary = code.lastIndexOf('  handleAdminPlanSelection(', handleAdminPlanIdx);
  if (methodBoundary !== -1) {
    // Cut out the else branch and close renderLoginScreen cleanly
    const beforeSignup = code.substring(0, signupIdx);
    const afterSignup = code.substring(methodBoundary);
    code = beforeSignup + '    }\n  }\n\n  ' + afterSignup;
    code = code.replace(`    const isSignup = this.authTab === 'signup';\n\n    if (!isSignup) {`, `    {\n      // LOGIN SCREEN (DIRECT PRIVATE AUTHENTICATION)`);
    console.log('✓ Completely removed public signup screen from app.js.');
  }
}

fs.writeFileSync(appPath, code, 'utf8');
console.log('Completed step 2 of patch.');
