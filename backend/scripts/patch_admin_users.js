const fs = require('fs');

let code = fs.readFileSync('frontend/public/app.js', 'utf8');

// Update check at start of renderAdminPortal
const oldAdminCheck = `    renderAdminPortal(viewport, header) {
    if (!this.user || this.user.username !== 'VeronicByAmrit') {
      this.currentScreen = 'dashboard';
      this.navigate('dashboard');
      return;
    }`;

const newAdminCheck = `    renderAdminPortal(viewport, header) {
    const isMainAdmin = (this.user && (this.user.username === 'VeronicByAmrit' || this.user.username === 'admin' || this.user.role === 'admin'));
    if (!isMainAdmin) {
      this.showToast('⚠️ ફક્ત Main Admin જ આ કંટ્રોલ પેનલ જોઈ અને વાપરી શકે છે.', 'error');
      this.currentScreen = 'dashboard';
      this.navigate('dashboard');
      return;
    }`;

if (code.includes(oldAdminCheck)) {
  code = code.replace(oldAdminCheck, newAdminCheck);
  console.log('✓ Updated admin access check');
} else {
  console.warn('✗ oldAdminCheck not found');
}

// Update the Auto Code Generator Card description & generated banner to highlight 10-minute validity
const oldCardHeader = `<h3 class="font-black text-sm text-slate-800">ઓટો એક્ટિવેશન કોડ જનરેટર</h3>
              <p class="text-[10px] text-slate-500 font-bold">કસ્ટમર નામ દાખલ કરો અને દિવસો/મહિના/વર્ષ મુજબ કોડ બનાવો</p>`;

const newCardHeader = `<h3 class="font-black text-sm text-slate-800">ઓટો એક્ટિવેશન કોડ જનરેટર</h3>
              <p class="text-[10px] text-slate-500 font-bold">કસ્ટમર નામ દાખલ કરો અને દિવસો/મહિના/વર્ષ મુજબ કોડ બનાવો <span class="text-amber-700 font-black bg-amber-100 px-1.5 py-0.5 rounded ml-1">⏱️ ૧૦ મિનિટ વેલિડિટી</span></p>`;

if (code.includes(oldCardHeader)) {
  code = code.replace(oldCardHeader, newCardHeader);
  console.log('✓ Added 10-minute validity badge to generator header');
}

// Add Main Admin User Management Section into Admin Portal
const oldPortalEnd = `        <!-- GENERATED CODES DIRECTORY & FILTER -->`;

const newPortalNavAndUsers = `        <!-- MAIN ADMIN SECTION NAVIGATION: CODES VS REGISTERED USERS -->
        <div class="flex items-center gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200">
          <button onclick="app.adminActiveSection = 'codes'; app.render();" class="flex-1 py-2 rounded-xl font-black text-xs transition flex items-center justify-center space-x-1.5 cursor-pointer \${(!app.adminActiveSection || app.adminActiveSection === 'codes') ? 'bg-[#0860BC] text-white shadow-sm' : 'text-slate-700 hover:text-slate-900'}">
            <span>✨</span>
            <span>ઓટો કોડ જનરેટર (10 Min Expiry)</span>
          </button>
          <button onclick="app.adminActiveSection = 'users'; app.render();" class="flex-1 py-2 rounded-xl font-black text-xs transition flex items-center justify-center space-x-1.5 cursor-pointer \${app.adminActiveSection === 'users' ? 'bg-[#0860BC] text-white shadow-sm' : 'text-slate-700 hover:text-slate-900'}">
            <span>👥</span>
            <span>રજિસ્ટર્ડ યુઝર્સ મેનેજમેન્ટ (Passwords)</span>
          </button>
        </div>

        \${app.adminActiveSection === 'users' ? \`
          <!-- MAIN ADMIN EXCLUSIVE: ALL REGISTERED USERS & PASSWORDS -->
          <div class="bg-white border-2 border-blue-200 rounded-3xl p-4 sm:p-5 shadow-lg space-y-3.5">
            <div class="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div class="flex items-center space-x-2">
                <div class="w-8 h-8 rounded-xl bg-blue-100 text-[#0860BC] font-black text-sm flex items-center justify-center shadow-inner">👥</div>
                <div>
                  <h3 class="font-black text-sm text-slate-900">બધા રજિસ્ટર્ડ એકાઉન્ટ્સ (User Credentials & Passwords)</h3>
                  <p class="text-[10px] text-slate-500 font-bold">ફક્ત Main Admin જ આ વિગતો જોઈ અને બદલી શકે છે</p>
                </div>
              </div>
              <span class="px-2.5 py-1 bg-amber-100 text-amber-900 rounded-full font-black text-[10px]">👑 Main Admin Only</span>
            </div>

            <div class="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              \${(() => {
                const users = app.getRegisteredUsers();
                return users.map((u, idx) => {
                  const subKey = 'amrit_sub_' + (u.username || '').toLowerCase();
                  let sub = {};
                  try { sub = JSON.parse(localStorage.getItem(subKey) || '{}'); } catch(e) {}
                  const expDate = sub.expiry || '30 Days Trial';
                  const planTitle = sub.plan || 'Standard Operator';

                  return \`
                    <div class="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 hover:border-[#0860BC] transition shadow-2xs">
                      <div class="flex items-start justify-between gap-2">
                        <div>
                          <div class="flex items-center space-x-2">
                            <span class="font-black text-sm text-slate-900">\${u.full_name || u.first_name}</span>
                            <span class="px-2 py-0.5 rounded-full text-[9px] font-black \${u.role === 'admin' ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-blue-100 text-[#0860BC]'}">
                              \${u.role === 'admin' ? '👑 Main Admin' : '👤 Operator'}
                            </span>
                          </div>
                          <div class="text-[10.5px] text-slate-600 font-bold mt-0.5">
                            📱 મોબાઈલ: <strong class="text-slate-800">\${u.mobile || u.username}</strong> \${u.email ? '• ' + u.email : ''}
                          </div>
                        </div>

                        <div class="text-right">
                          <span class="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg block">
                            ⏳ \${expDate}
                          </span>
                          <span class="text-[9px] text-slate-400 font-bold">\${planTitle}</span>
                        </div>
                      </div>

                      <!-- USERNAME & PASSWORD REVEAL (MAIN ADMIN ONLY) -->
                      <div class="grid grid-cols-2 gap-2 bg-white p-2.5 rounded-xl border border-slate-200 font-mono text-xs">
                        <div>
                          <span class="text-[9.5px] font-bold text-slate-400 block uppercase">Username</span>
                          <span class="font-black text-slate-800 select-all">\${u.username}</span>
                        </div>
                        <div>
                          <span class="text-[9.5px] font-bold text-slate-400 block uppercase">Password</span>
                          <div class="flex items-center justify-between">
                            <span class="font-black text-rose-700 select-all">\${u.password || 'Admin@123'}</span>
                            <button onclick="app.copyCodeToClipboard('\${u.password || 'Admin@123'}')" class="text-[10px] text-slate-500 hover:text-slate-800 px-1 py-0.5 bg-slate-100 rounded" title="Copy Password">📋</button>
                          </div>
                        </div>
                      </div>

                      <!-- ADMIN ACTIONS: CHANGE PLAN / EXTEND DURATION -->
                      <div class="flex items-center justify-between pt-1 text-[11px] font-bold">
                        <span class="text-slate-500 text-[10px]">કેન્દ્ર: \${u.center_name || 'Amrit Dairy Center'}</span>
                        <div class="flex items-center space-x-1.5">
                          <button onclick="app.adminChangeUserPlan('\${u.username}', 30)" class="px-2 py-1 bg-sky-100 hover:bg-sky-200 text-[#0860BC] rounded-lg text-[10px] font-black active:scale-95 transition" title="+30 દિવસ લંબાવો">
                            +1 મહિનો
                          </button>
                          <button onclick="app.adminChangeUserPlan('\${u.username}', 365)" class="px-2 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-lg text-[10px] font-black active:scale-95 transition" title="+365 દિવસ લંબાવો">
                            +1 વર્ષ
                          </button>
                          <button onclick="app.adminChangeUserPlan('\${u.username}', 3650)" class="px-2 py-1 bg-purple-100 hover:bg-purple-200 text-purple-800 rounded-lg text-[10px] font-black active:scale-95 transition" title="Lifetime VIP આપો">
                            👑 VIP
                          </button>
                        </div>
                      </div>
                    </div>
                  \`;
                }).join('');
              })()}
            </div>
          </div>
        \` : \`\`}

        <!-- GENERATED CODES DIRECTORY & FILTER -->`;

if (code.includes(oldPortalEnd)) {
  code = code.replace(oldPortalEnd, newPortalNavAndUsers);
  console.log('✓ Added Main Admin User Management with usernames & passwords to Admin Portal');
} else {
  console.warn('✗ oldPortalEnd not found');
}

// Add adminChangeUserPlan helper method to app
const helperMarker = `  toggleAdminDemoMode() {`;
const newAdminHelper = `  adminChangeUserPlan(username, days) {
    if (!this.user || (this.user.username !== 'VeronicByAmrit' && this.user.role !== 'admin' && this.user.username !== 'admin')) {
      this.showToast('⚠️ ફક્ત Main Admin જ પ્લાન બદલી શકે છે.', 'error');
      return;
    }
    const cleanUser = (username || '').toLowerCase().trim();
    const d = new Date();
    d.setDate(d.getDate() + parseInt(days, 10));
    const expStr = d.toISOString().split('T')[0];
    const planName = days >= 3650 ? 'Lifetime VIP (આજીવન)' : (days >= 365 ? '1 Year Pack (૧ વર્ષ) - ₹7777' : '1 Month Pack (૧ મહિનો) - ₹699');

    const subData = {
      code: 'ADMIN-DIRECT-GRANT',
      activatedAt: new Date().toISOString().split('T')[0],
      expiry: expStr,
      plan: planName,
      days: days,
      status: 'active'
    };
    this.saveUserSubscription(cleanUser, subData);
    this.showToast(\`✅ \${username} માટે \${planName} (\${expStr} સુધી) સફળતાપૂર્વક સક્રિય થયો!\`, 'success');
    this.render();
  }

  toggleAdminDemoMode() {`;

if (code.includes(helperMarker)) {
  code = code.replace(helperMarker, newAdminHelper);
  console.log('✓ Added adminChangeUserPlan method');
}

fs.writeFileSync('frontend/public/app.js', code, 'utf8');
console.log('Successfully updated app.js with Admin user credentials panel');
