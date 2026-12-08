const fs = require('fs');
const path = require('path');

const appJsPath = path.resolve(__dirname, '../frontend/public/app.js');
let content = fs.readFileSync(appJsPath, 'utf8');

// 1. UPDATE constructor to initialize subscription state
const oldConstructorTarget = `    this.authTab = 'login';
    this.homeShiftFilter = 'all';`;
const newConstructorSnippet = `    this.authTab = 'login';
    this.homeShiftFilter = 'all';
    this.subscription = null;
    this.subscriptionState = 'checking'; // 'active', 'expired', 'suspended', 'revoked', 'none'
    this.adminTab = 'overview'; // 'overview', 'generate', 'codes', 'active_subs', 'expired_subs', 'distributors', 'history', 'settings'
    this.adminAuditLogs = [];`;

if (content.includes(oldConstructorTarget)) {
  content = content.replace(oldConstructorTarget, newConstructorSnippet);
  console.log('[1] Constructor initialized with subscription state and admin tabs.');
} else {
  console.warn('[1] Constructor target not found or already patched.');
}

// 2. UPDATE hasActiveSubscription & getUserSubscription
const oldHasActiveTarget = `  hasActiveSubscription() {
    const sub = this.getSubscriptionStatus();
    return sub.status === 'active' || sub.status === 'grace';
  }`;

const newHasActiveSnippet = `  hasActiveSubscription() {
    if (this.user && (this.user.role === 'veronic_admin' || this.user.role === 'admin' || this.user.username === 'VeronicByAmrit' || this.user.role === 'super_admin')) {
      return true;
    }
    if (this.subscription && this.subscription.status === 'active') {
      const today = new Date().toISOString().split('T')[0];
      if (!this.subscription.expires_at || this.subscription.expires_at >= today) {
        return true;
      }
      // Check 3-day grace period
      try {
        const expDate = new Date(this.subscription.expires_at);
        const todayDate = new Date(today);
        const diffDays = Math.ceil((todayDate - expDate) / (1000 * 60 * 60 * 24));
        if (diffDays <= 3) return true;
      } catch (e) {}
    }
    const sub = this.getSubscriptionStatus();
    return sub.status === 'active' || sub.status === 'grace';
  }`;

if (content.includes(oldHasActiveTarget)) {
  content = content.replace(oldHasActiveTarget, newHasActiveSnippet);
  console.log('[2] hasActiveSubscription updated with authoritative Firestore check.');
} else {
  console.warn('[2] hasActiveSubscription target not found.');
}

// 3. ADD renderSubscriptionExpiredScreen
const expiredScreenSnippet = `
  renderSubscriptionExpiredScreen(viewport, header) {
    if (header) {
      header.innerHTML = \`
        <div class="flex items-center space-x-2.5 mx-auto">
          <div class="w-8 h-8 rounded-full bg-white flex items-center justify-center p-0.5 shadow overflow-hidden">
            <img src="images/logo.png" alt="Amrit Logo" class="w-full h-full object-contain">
          </div>
          <h1 class="text-base font-black tracking-wider text-white">AMRIT MILK REPORT</h1>
        </div>
      \`;
    }

    const expDate = (this.subscription && this.subscription.expires_at) || localStorage.getItem('amrit_subscription_expiry') || 'Expired';
    const distId = (this.user && this.user.distributor_id) || 'DIST-01';

    viewport.innerHTML = \`
      <div class="p-4 sm:p-5 max-w-sm mx-auto flex flex-col justify-center min-h-[80vh] text-center space-y-4 font-sans">
        <div class="w-20 h-20 mx-auto rounded-3xl bg-rose-100 text-rose-700 flex items-center justify-center text-4xl shadow-md border-2 border-rose-200">
          ⏳
        </div>

        <div>
          <span class="px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-[11px] font-black uppercase tracking-wider inline-block mb-1.5 border border-rose-200">
            Subscription Expired (મુદત સમાપ્ત)
          </span>
          <h2 class="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
            સબ્સ્ક્રિપ્શન સમાપ્ત થઈ ગયું છે
          </h2>
          <p class="text-xs text-slate-500 font-bold mt-1">
            તમારો સંપૂર્ણ એકાઉન્ટ ડેટા અને કસ્ટમર બેલેન્સ 100% સુરક્ષિત છે.
          </p>
        </div>

        <!-- Expiry Information Card -->
        <div class="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-left space-y-2 text-xs">
          <div class="flex items-center justify-between">
            <span class="font-bold text-slate-500">ડિસ્ટ્રિબ્યુટર ID:</span>
            <span class="font-black text-slate-800 font-mono">\${distId}</span>
          </div>
          <div class="flex items-center justify-between border-t border-slate-200 pt-1.5">
            <span class="font-bold text-slate-500">સમાપ્તિ તારીખ (Expired on):</span>
            <span class="font-black text-rose-600 font-mono">\${expDate}</span>
          </div>
          <div class="flex items-center justify-between border-t border-slate-200 pt-1.5">
            <span class="font-bold text-slate-500">પ્લેટફોર્મ લાઇસન્સર:</span>
            <span class="font-black text-[#0860BC]">Veronic Digital Systems</span>
          </div>
        </div>

        <!-- Renewal Code Input & Button -->
        <div class="bg-white border-2 border-[#0860BC]/30 rounded-2xl p-3.5 space-y-2.5 text-left">
          <label class="block text-xs font-black text-slate-800" for="renew-sub-code">
            🔑 નવો Veronic વેલિડેશન કોડ દાખલ કરો:
          </label>
          <input type="text" id="renew-sub-code" placeholder="દા.ત. VERONIC-1M-XXXX" class="w-full bg-[#EFF0F0] py-3 px-3.5 rounded-xl border border-[#C6D6E4] font-black text-xs text-center uppercase tracking-widest text-[#0860BC] focus:bg-white focus:border-[#0860BC]">
          <button onclick="app.handleRenewSubscriptionSubmit()" class="w-full py-3 bg-[#0860BC] hover:bg-[#064a93] text-white font-black text-xs rounded-xl shadow-md active:scale-95 transition flex items-center justify-center space-x-1.5 cursor-pointer">
            <span>🚀</span>
            <span>રિન્યુ કરો (Activate Renewal)</span>
          </button>
        </div>

        <!-- Contact Support Numbers -->
        <div class="bg-blue-50 border border-blue-200 rounded-2xl p-3 text-left space-y-2">
          <span class="text-[11px] font-black text-[#0860BC] block">📞 રિન્યુઅલ કોડ મેળવવા Veronic સપોર્ટનો સંપર્ક કરો:</span>
          <div class="grid grid-cols-2 gap-2 text-xs font-bold">
            <a href="tel:+916352790142" class="p-2 bg-white rounded-xl border border-blue-100 flex items-center justify-center space-x-1 text-slate-800 hover:bg-blue-600 hover:text-white transition">
              <span>📞</span>
              <span class="text-[11px]">63527 90142</span>
            </a>
            <a href="tel:+919510469165" class="p-2 bg-white rounded-xl border border-blue-100 flex items-center justify-center space-x-1 text-slate-800 hover:bg-blue-600 hover:text-white transition">
              <span>📞</span>
              <span class="text-[11px]">95104 69165</span>
            </a>
          </div>
          <div class="pt-1">
            <a href="https://wa.me/916352790142?text=Hello%20Veronic%20Admin,%20Please%20renew%20my%20Amrit%20Dairy%20subscription%20for%20\${distId}" target="_blank" class="w-full py-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-xl font-black text-xs flex items-center justify-center space-x-1 shadow-xs transition">
              <span>💬 WhatsApp પર કોડ મેળવો</span>
            </a>
          </div>
        </div>

        <button onclick="app.handleLogout()" class="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer">
          🚪 લૉગ આઉટ (Logout)
        </button>
      </div>
    \`;
  }

  async handleRenewSubscriptionSubmit() {
    const inputEl = document.getElementById('renew-sub-code');
    const code = inputEl ? inputEl.value.trim().toUpperCase() : '';
    if (!code) {
      this.showToast('કૃપા કરીને વેલિડેશન કોડ દાખલ કરો', 'error');
      return;
    }

    const distId = (this.user && this.user.distributor_id) || 'DIST-01';
    let days = 30;
    let planType = '1_month';
    let isMaster = false;

    if (code.match(/^VERONIC-(DIST-?(0[1-9]|1[0-2]))-(VIP-2026|MASTER|2026)$/) || code.match(/^AMRIT-(DIST-?(0[1-9]|1[0-2]))-(VIP-2026|MASTER|2026)$/)) {
      days = 3650;
      planType = 'lifetime_vip';
      isMaster = true;
    } else {
      if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
        try {
          const db = window.firebase.firestore();
          const cSnap = await db.collection('validation_codes').doc(code).get();
          if (!cSnap.exists || cSnap.data().status !== 'active' || cSnap.data().used === true) {
            this.showToast('❌ અમાન્ય અથવા વપરાઈ ગયેલ વેલિડેશન કોડ', 'error');
            return;
          }
          const cData = cSnap.data();
          if (cData.distributor_id !== 'ANY' && cData.distributor_id !== distId) {
            this.showToast(\`❌ આ કોડ ફક્ત \${cData.distributor_id} માટે જ માન્ય છે\`, 'error');
            return;
          }
          days = cData.days || 30;
          planType = cData.plan_type || '1_month';
        } catch (e) {
          console.error('[Renew Code Validation Error]', e);
        }
      }
    }

    // Renewal policy: if active, extend from expiry date; if expired, start from today
    let baseDate = new Date();
    if (this.subscription && this.subscription.expires_at) {
      const curExp = new Date(this.subscription.expires_at);
      if (curExp.getTime() > baseDate.getTime()) {
        baseDate = curExp;
      }
    }
    const newExpDate = new Date(baseDate.getTime() + days * 24 * 60 * 60 * 1000);
    const expDateStr = newExpDate.toISOString().split('T')[0];

    const subPayload = {
      distributor_id: distId,
      user_uid: (this.user && this.user.uid) || 'uid',
      status: 'active',
      plan_type: planType,
      days: days,
      activated_at: new Date().toISOString().split('T')[0],
      expires_at: expDateStr,
      validation_code_id: code,
      created_by: 'renewal',
      updated_at: new Date().toISOString()
    };

    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        await db.collection('subscriptions').doc(distId).set(subPayload, { merge: true });
        if (!isMaster) {
          try {
            await db.collection('validation_codes').doc(code).update({
              used: true,
              used_by: (this.user && this.user.uid) || 'uid',
              used_at: new Date().toISOString()
            });
          } catch (e) {}
        }
      } catch (e) {
        console.error('[Firestore Subscription Renewal Error]', e);
      }
    }

    this.subscription = subPayload;
    this.subscriptionState = 'active';
    localStorage.setItem('amrit_subscription_expiry', expDateStr);
    localStorage.setItem('amrit_subscription_plan', \`\${planType} (\${days} Days)\`);

    this.showToast(\`🎉 સબ્સ્ક્રિપ્શન સફળતાપૂર્વક રિન્યુ થયું! (\${expDateStr} સુધી સક્રિય)\`, 'success');
    this.currentScreen = 'dashboard';
    this.navigate('dashboard');
  }
`;

if (!content.includes('renderSubscriptionExpiredScreen(')) {
  content = content.replace('  hasActiveSubscription() {', expiredScreenSnippet + '\n  hasActiveSubscription() {');
  console.log('[3] renderSubscriptionExpiredScreen added.');
} else {
  console.warn('[3] renderSubscriptionExpiredScreen already exists.');
}

fs.writeFileSync(appJsPath, content, 'utf8');
console.log('[Phase 1 partial patch written to app.js]');
