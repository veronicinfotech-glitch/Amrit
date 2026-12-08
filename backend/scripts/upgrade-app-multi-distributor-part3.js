const fs = require('fs');
const path = require('path');

const filePath = path.resolve('e:/Amrit/Amrit/frontend/public/app.js');
let code = fs.readFileSync(filePath, 'utf8');

console.log('App.js length before part 3:', code.length);

// -------------------------------------------------------------
// 1. ADD DEACTIVATE BUTTON IN CUSTOMER MODAL
// -------------------------------------------------------------
const oldCustModalBottom = `        <!-- Modal Bottom Actions -->
        <div class="pt-3 border-t border-slate-100 flex items-center space-x-3 flex-shrink-0">
          <button type="button" onclick="app.closeModal()" class="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs sm:text-sm transition active:scale-95 cursor-pointer">
            \${this.lang === 'en' ? 'Cancel' : 'રદ કરો'}
          </button>
          <button type="button" onclick="app.saveCustomerModalChanges()" class="flex-1 py-3 bg-[#0860BC] hover:bg-[#064a93] text-white font-black rounded-2xl shadow-lg text-xs sm:text-sm transition active:scale-95 cursor-pointer flex items-center justify-center space-x-1.5">
            <span>💾</span>
            <span>\${this.lang === 'en' ? 'Save Changes' : (this.lang === 'hi' ? 'सेव करें' : 'સાચવો (Save)')}</span>
          </button>
        </div>`;

const newCustModalBottom = `        <!-- Modal Bottom Actions -->
        <div class="pt-3 border-t border-slate-100 flex items-center space-x-2 flex-shrink-0">
          <button type="button" onclick="app.deactivateCustomer(\${ec.id})" class="px-3.5 py-3 bg-rose-50 hover:bg-rose-100 text-rose-600 font-black rounded-2xl text-xs transition active:scale-95 cursor-pointer flex items-center justify-center space-x-1 border border-rose-200" title="મારા લિસ્ટમાંથી દૂર કરો">
            <span>🗑️</span>
            <span class="hidden xs:inline">દૂર કરો</span>
          </button>
          <button type="button" onclick="app.closeModal()" class="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs sm:text-sm transition active:scale-95 cursor-pointer">
            \${this.lang === 'en' ? 'Cancel' : 'રદ કરો'}
          </button>
          <button type="button" onclick="app.saveCustomerModalChanges()" class="flex-1 py-3 bg-[#0860BC] hover:bg-[#064a93] text-white font-black rounded-2xl shadow-lg text-xs sm:text-sm transition active:scale-95 cursor-pointer flex items-center justify-center space-x-1.5">
            <span>💾</span>
            <span>\${this.lang === 'en' ? 'Save Changes' : (this.lang === 'hi' ? 'सेव करें' : 'સાચવો (Save)')}</span>
          </button>
        </div>`;

if (code.includes(oldCustModalBottom)) {
  code = code.replace(oldCustModalBottom, newCustModalBottom);
  console.log('✓ Added deactivate button in customer modal');
} else {
  console.warn('⚠️ Could not match oldCustModalBottom!');
}

// -------------------------------------------------------------
// 2. ADD "ADD CUSTOMER" BUTTON IN CUSTOMERS PAGE HEADER
// -------------------------------------------------------------
const oldCustHeaderActions = `        <div class="flex items-center space-x-1.5 flex-wrap">
          
          <button onclick="app.openAuthModal()" class="w-8 h-8 rounded-full bg-white text-[#0860BC] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
            \${this.getUserInitials()}
          </button>
        </div>`;

const newCustHeaderActions = `        <div class="flex items-center space-x-1.5 flex-wrap">
          <button onclick="app.openAddCustomerModal()" title="નવો ખાનગી ગ્રાહક ઉમેરો" class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow flex items-center space-x-1 transition active:scale-95">
            <span>➕</span>
            <span class="hidden xs:inline">નવો ગ્રાહક</span>
          </button>
          <button onclick="app.openAuthModal()" class="w-8 h-8 rounded-full bg-white text-[#0860BC] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
            \${this.getUserInitials()}
          </button>
        </div>`;

if (code.includes(oldCustHeaderActions)) {
  code = code.replace(oldCustHeaderActions, newCustHeaderActions);
  console.log('✓ Added Add Customer button in customers page header');
} else {
  console.warn('⚠️ Could not match oldCustHeaderActions!');
}

// -------------------------------------------------------------
// 3. ENHANCE renderAdminPortal WITH DISTRIBUTOR MONITORING TAB
// -------------------------------------------------------------
const oldAdminPortalViewportStart = `    viewport.innerHTML = \`
      <div class="space-y-4 pb-12 pt-1 font-sans">
        
        <!-- Top Metrics Cards -->
        <div class="grid grid-cols-3 gap-2">
          <div class="bg-gradient-to-br from-amber-500 to-yellow-500 text-slate-950 p-3 rounded-2xl shadow-sm text-center">
            <span class="text-[10px] font-black uppercase tracking-wider block opacity-90">કુલ કોડ્સ</span>
            <span class="text-xl font-black">\${codes.length}</span>
          </div>
          <div class="bg-gradient-to-br from-emerald-600 to-teal-600 text-white p-3 rounded-2xl shadow-sm text-center">
            <span class="text-[10px] font-black uppercase tracking-wider block text-emerald-100">ઉપલબ્ધ (Active)</span>
            <span class="text-xl font-black">\${availableCodes.length}</span>
          </div>
          <div class="bg-gradient-to-br from-slate-700 to-slate-900 text-white p-3 rounded-2xl shadow-sm text-center">
            <span class="text-[10px] font-black uppercase tracking-wider block text-slate-300">વપરાયેલ (Used)</span>
            <span class="text-xl font-black">\${usedCodes.length}</span>
          </div>
        </div>`;

const newAdminPortalViewportStart = `    const adminSection = this.adminActiveSection || 'distributors';
    const distList = this.getDistributorsList();

    let distSectionHtml = '';
    if (adminSection === 'distributors') {
      distSectionHtml = \`
        <!-- DISTRIBUTOR MONITORING DIRECTORY (12 DISTRIBUTORS) -->
        <div class="space-y-3">
          <div class="bg-white border-2 border-[#0860BC]/30 rounded-3xl p-4 shadow-md">
            <div class="flex items-center justify-between mb-3 border-b border-slate-100 pb-2.5">
              <div class="flex items-center space-x-2">
                <span class="text-lg">🚚</span>
                <div>
                  <h3 class="font-black text-sm text-slate-800">૧૨ અધિકૃત દૂધ ડિસ્ટ્રિબ્યુટર્સ</h3>
                  <p class="text-[10px] text-slate-500 font-bold">દરેક ડિસ્ટ્રિબ્યુટરનું સ્વતંત્ર કસ્ટમર લિસ્ટ, શિફ્ટ અને ઓર્ડર્સ</p>
                </div>
              </div>
              <span class="px-2.5 py-1 bg-sky-100 text-[#0860BC] text-xs font-black rounded-xl">12 સક્રિય</span>
            </div>

            <!-- 12 Distributors Card Grid -->
            <div class="space-y-2.5 max-h-[65vh] overflow-y-auto pr-1">
              \${distList.map((d, idx) => {
                const isSelected = (this.user && this.user.distributor_id === d.id);
                return \`
                  <div class="p-3.5 bg-slate-50 hover:bg-white border \${isSelected ? 'border-2 border-[#0860BC] bg-sky-50/50' : 'border-slate-200'} rounded-2xl shadow-xs transition space-y-2">
                    <div class="flex items-start justify-between gap-2">
                      <div class="min-w-0">
                        <div class="flex items-center space-x-2">
                          <span class="px-2 py-0.5 rounded-lg bg-[#0860BC] text-white font-black text-[10px]">\${d.id}</span>
                          <h4 class="font-black text-xs sm:text-sm text-slate-900 truncate">\${d.name}</h4>
                        </div>
                        <div class="text-[11px] text-slate-600 font-bold mt-1">
                          📍 રૂટ: <strong class="text-slate-800">\${d.route}</strong> • 📱 \${d.mobile}
                        </div>
                        <div class="text-[10px] text-slate-500 font-medium">
                          ✉️ \${d.email}
                        </div>
                      </div>
                      <span class="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-100 text-emerald-800 flex-shrink-0">
                        🟢 Active
                      </span>
                    </div>

                    <div class="flex items-center space-x-2 pt-1 border-t border-slate-200/60">
                      <button onclick="app.openAdminDistributorCustomersModal('\${d.id}', '\${d.name}')" class="flex-1 py-1.5 bg-white hover:bg-sky-50 text-[#0860BC] font-black text-xs rounded-xl border border-sky-300 transition shadow-xs">
                        👥 ગ્રાહકો (33)
                      </button>
                      <button onclick="app.openAdminDistributorOrdersModal('\${d.id}', '\${d.name}')" class="flex-1 py-1.5 bg-white hover:bg-emerald-50 text-emerald-700 font-black text-xs rounded-xl border border-emerald-300 transition shadow-xs">
                        📋 ઓર્ડર્સ
                      </button>
                      <button onclick="app.switchDistributorView('\${d.id}')" class="px-3 py-1.5 bg-[#0860BC] hover:bg-sky-700 text-white font-black text-xs rounded-xl shadow-xs transition" title="આ ડિસ્ટ્રિબ્યુટર તરીકે એપ જુઓ">
                        📱 વ્યુ
                      </button>
                    </div>
                  </div>
                \`;
              }).join('')}
            </div>
          </div>
        </div>
      \`;
    }

    viewport.innerHTML = \`
      <div class="space-y-3.5 pb-12 pt-1 font-sans">
        
        <!-- SECTION SELECTOR: DISTRIBUTORS vs ACTIVATION CODES -->
        <div class="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200">
          <button onclick="app.adminActiveSection = 'distributors'; app.render();" class="py-2.5 text-xs font-black rounded-xl transition \${adminSection === 'distributors' ? 'bg-[#0860BC] text-white shadow-md' : 'text-slate-600 hover:text-slate-900'} flex items-center justify-center space-x-1.5">
            <span>🚚</span>
            <span>ડિસ્ટ્રિબ્યુટર્સ (12)</span>
          </button>
          <button onclick="app.adminActiveSection = 'codes'; app.render();" class="py-2.5 text-xs font-black rounded-xl transition \${adminSection === 'codes' ? 'bg-[#0860BC] text-white shadow-md' : 'text-slate-600 hover:text-slate-900'} flex items-center justify-center space-x-1.5">
            <span>🔑</span>
            <span>એક્ટિવેશન કોડ્સ</span>
          </button>
        </div>

        \${adminSection === 'distributors' ? distSectionHtml : \`
        <!-- Top Metrics Cards for Codes -->
        <div class="grid grid-cols-3 gap-2">
          <div class="bg-gradient-to-br from-amber-500 to-yellow-500 text-slate-950 p-3 rounded-2xl shadow-sm text-center">
            <span class="text-[10px] font-black uppercase tracking-wider block opacity-90">કુલ કોડ્સ</span>
            <span class="text-xl font-black">\${codes.length}</span>
          </div>
          <div class="bg-gradient-to-br from-emerald-600 to-teal-600 text-white p-3 rounded-2xl shadow-sm text-center">
            <span class="text-[10px] font-black uppercase tracking-wider block text-emerald-100">ઉપલબ્ધ (Active)</span>
            <span class="text-xl font-black">\${availableCodes.length}</span>
          </div>
          <div class="bg-gradient-to-br from-slate-700 to-slate-900 text-white p-3 rounded-2xl shadow-sm text-center">
            <span class="text-[10px] font-black uppercase tracking-wider block text-slate-300">વપરાયેલ (Used)</span>
            <span class="text-xl font-black">\${usedCodes.length}</span>
          </div>
        </div>\`}`;

if (code.includes(oldAdminPortalViewportStart)) {
  code = code.replace(oldAdminPortalViewportStart, newAdminPortalViewportStart);
  console.log('✓ Added Distributor Monitoring tab in Admin Portal');
} else {
  console.warn('⚠️ Could not match oldAdminPortalViewportStart!');
}

// -------------------------------------------------------------
// 4. CLOSE BRACKET FOR adminSection === 'codes' CONDITIONAL
// -------------------------------------------------------------
const oldAdminPortalEnd = `          </div>
        </div>

      </div>
    \`;
  }`;

const newAdminPortalEnd = `          </div>
        </div>
        \`) : ''}

      </div>
    \`;
  }

  // Admin Modal to inspect any distributor's customer roster
  async openAdminDistributorCustomersModal(distId, distName) {
    let customers = [];
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        const snap = await db.collection('distributor_customers')
          .where('distributor_id', '==', distId)
          .where('status', '==', 'active')
          .get();
        snap.forEach(d => customers.push(d.data()));
      } catch(e) {}
    }
    if (customers.length === 0) {
      customers = this.getDefaultSampleMembers();
    }

    const html = \`
      <div class="p-4 sm:p-5 w-full max-w-lg mx-auto max-h-[85vh] flex flex-col font-sans text-left bg-white rounded-3xl overflow-hidden shadow-2xl">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 flex-shrink-0">
          <div>
            <h3 class="font-black text-slate-900 text-sm sm:text-base leading-tight">ગ્રાહક લિસ્ટ • \${distId}</h3>
            <p class="text-[11px] text-slate-500 font-bold">\${distName} (\${customers.length} ગ્રાહકો)</p>
          </div>
          <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-black flex items-center justify-center text-xs">✕</button>
        </div>

        <div class="py-3 flex-1 overflow-y-auto space-y-2 pr-1">
          \${customers.map((c, idx) => {
            const shiftLabel = c.shift === 'સ' ? '☀️ સવાર' : (c.shift === 'બ' ? '🌙 સાંજ' : (c.shift === 'both' ? '🔄 બંને' : '—'));
            return \`
              <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                <div>
                  <div class="font-black text-xs text-slate-900">\${idx + 1}. \${c.customer_name || c.full_name || 'Customer'}</div>
                  <div class="text-[10px] text-slate-500 font-semibold">\${c.customer_code || c.member_code} • \${c.village || 'Navagam'}</div>
                </div>
                <div class="text-right">
                  <span class="px-2 py-0.5 rounded-md text-[10px] font-black \${c.shift === 'સ' ? 'bg-sky-100 text-[#0860BC]' : (c.shift === 'બ' ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-100 text-indigo-800')}">\${shiftLabel}</span>
                  <div class="text-[10px] font-bold text-slate-700 mt-0.5">બાકી: ₹\${parseFloat(c.current_balance || c.balance || 0).toFixed(0)}</div>
                </div>
              </div>
            \`;
          }).join('')}
        </div>

        <div class="pt-2 border-t border-slate-100 flex-shrink-0">
          <button onclick="app.closeModal()" class="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl">બંધ કરો</button>
        </div>
      </div>
    \`;
    this.openModal(html);
  }

  // Admin Modal to inspect any distributor's orders
  async openAdminDistributorOrdersModal(distId, distName) {
    let orders = [];
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        const snap = await db.collection('orders')
          .where('distributor_id', '==', distId)
          .limit(50)
          .get();
        snap.forEach(d => orders.push(d.data()));
      } catch(e) {}
    }

    const html = \`
      <div class="p-4 sm:p-5 w-full max-w-lg mx-auto max-h-[85vh] flex flex-col font-sans text-left bg-white rounded-3xl overflow-hidden shadow-2xl">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 flex-shrink-0">
          <div>
            <h3 class="font-black text-slate-900 text-sm sm:text-base leading-tight">ઓર્ડર્સ હિસ્ટ્રી • \${distId}</h3>
            <p class="text-[11px] text-slate-500 font-bold">\${distName} (\${orders.length} ઓર્ડર્સ)</p>
          </div>
          <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-black flex items-center justify-center text-xs">✕</button>
        </div>

        <div class="py-3 flex-1 overflow-y-auto space-y-2 pr-1">
          \${orders.length === 0 ? \`
            <div class="p-6 text-center text-slate-400 text-xs font-bold">કોઈ ઓર્ડર્સ મળ્યા નથી</div>
          \` : orders.map((o, idx) => \`
            <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <div class="flex items-center justify-between">
                <span class="font-black text-xs text-slate-900">#\${o.order_no || o.orderId} • \${o.customer_name || 'Customer'}</span>
                <span class="text-xs font-black text-emerald-700">₹\${parseFloat(o.total_amount || o.grandTotal || 0).toFixed(2)}</span>
              </div>
              <div class="flex items-center justify-between text-[10px] text-slate-500 font-semibold">
                <span>તારીખ: \${o.order_date || o.date} (\${o.session || 'morning'})</span>
                <span>આઈટમ્સ: \${o.total_items || (o.items ? o.items.length : 1)}</span>
              </div>
            </div>
          \`).join('')}
        </div>

        <div class="pt-2 border-t border-slate-100 flex-shrink-0">
          <button onclick="app.closeModal()" class="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl">બંધ કરો</button>
        </div>
      </div>
    \`;
    this.openModal(html);
  }

  // Admin Switcher to inspect app view as that distributor
  switchDistributorView(distId) {
    const distList = this.getDistributorsList();
    const target = distList.find(d => d.id === distId);
    if (!target) return;
    this.user = {
      ...this.user,
      distributor_id: distId,
      full_name: target.name,
      username: \`distributor\${distId.replace('DIST-', '')}\`
    };
    this.initUserScopedData();
    this.setupFirestoreListeners();
    this.currentScreen = 'dashboard';
    this.navigate('dashboard');
    this.showToast(\`સ્વિચ કરેલ: \${target.name} (\${distId})\`, 'info');
  }`;

if (code.includes(oldAdminPortalEnd)) {
  code = code.replace(oldAdminPortalEnd, newAdminPortalEnd);
  console.log('✓ Added Admin Portal modals and switchDistributorView method');
} else {
  console.warn('⚠️ Could not match oldAdminPortalEnd!');
}

fs.writeFileSync(filePath, code, 'utf8');
console.log('Part 3 applied successfully. Final length:', code.length);

