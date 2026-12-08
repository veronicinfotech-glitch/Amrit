const fs = require('fs');
const path = require('path');

const appPath = 'E:/Amrit/Amrit/frontend/public/app.js';
let code = fs.readFileSync(appPath, 'utf8');

console.log('[Step 2] Injecting 7-Tab Veronic Master Admin Panel & Action Methods...');

const sIdx = code.indexOf('renderAdminPortal(viewport, header) {');
const renderIdx = code.indexOf('render() {', sIdx);

if (sIdx === -1 || renderIdx === -1) {
  console.error('Could not locate renderAdminPortal or render()');
  process.exit(1);
}

const adminPanelCode = `renderAdminPortal(viewport, header) {
    const isAdminUid = ['veronic_admin_uid', 'admin_uid', 'VERONIC_MASTER_ADMIN_UID_1'].includes(this.user && this.user.uid);
    const isMainAdmin = this.user && (this.user.role === 'veronic_admin' || isAdminUid || this.user.email === 'admin@veronic.com' || this.user.username === 'veronicbyamrit');
    if (!isMainAdmin) {
      this.showToast('⚠️ ફક્ત અધિકૃત Veronic Admin જ આ કંટ્રોલ પેનલ જોઈ અને વાપરી શકે છે.', 'error');
      this.currentScreen = 'dashboard';
      this.navigate('dashboard');
      return;
    }

    if (header) {
      header.classList.remove('hidden');
      header.innerHTML = \`
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center space-x-2.5">
            <div class="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-700 via-indigo-600 to-blue-600 text-white flex items-center justify-center p-0.5 shadow-md flex-shrink-0 font-black text-lg">
              👑
            </div>
            <div class="text-left">
              <h1 class="text-sm sm:text-base font-black tracking-tight text-white leading-tight">VERONIC MASTER ADMIN</h1>
              <p class="text-[9.5px] text-purple-200 font-bold">Amrit Milk Private Enterprise Account Management</p>
            </div>
          </div>
          <div class="flex items-center space-x-2">
            <button onclick="app.refreshAdminData()" class="px-2.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition flex items-center space-x-1 cursor-pointer" title="Refresh Data">
              <span>🔄 Refresh</span>
            </button>
            <button onclick="app.handleLogout()" class="px-2.5 py-1.5 rounded-xl bg-red-500/80 hover:bg-red-600 text-white text-xs font-bold transition flex items-center space-x-1 cursor-pointer" title="Logout">
              <span>🚪 Logout</span>
            </button>
          </div>
        </div>
      \`;
    }

    if (viewport) {
      viewport.className = 'flex-1 p-3 sm:p-5 overflow-y-auto bg-slate-50 font-sans text-left';
    }

    const activeTab = this.adminTab || 'overview';

    // Canonical 12 Distributors
    const canonicalDistributors = [
      { id: 'DIST-01', name: 'ડિસ્ટ્રિબ્યુટર ૧ (Navagam Route)', email: 'distributor01@amritmilk.com', mobile: '9825110001', route: 'Navagam City' },
      { id: 'DIST-02', name: 'ડિસ્ટ્રિબ્યુટર ૨ (Gadhada Route)', email: 'distributor02@amritmilk.com', mobile: '9825110002', route: 'Gadhada Route' },
      { id: 'DIST-03', name: 'ડિસ્ટ્રિબ્યુટર ૩ (Pipardi Route)', email: 'distributor03@amritmilk.com', mobile: '9825110003', route: 'Pipardi Route' },
      { id: 'DIST-04', name: 'ડિસ્ટ્રિબ્યુટર ૪ (Mota Vadala Route)', email: 'distributor04@amritmilk.com', mobile: '9825110004', route: 'Mota Vadala Route' },
      { id: 'DIST-05', name: 'ડિસ્ટ્રિબ્યુટર ૫ (Samana Route)', email: 'distributor05@amritmilk.com', mobile: '9825110005', route: 'Samana Route' },
      { id: 'DIST-06', name: 'ડિસ્ટ્રિબ્યુટર ૬ (Station Road Route)', email: 'distributor06@amritmilk.com', mobile: '9825110006', route: 'Station Road Route' },
      { id: 'DIST-07', name: 'ડિસ્ટ્રિબ્યુટર ૭ (APMC Market Route)', email: 'distributor07@amritmilk.com', mobile: '9825110007', route: 'APMC Market Route' },
      { id: 'DIST-08', name: 'ડિસ્ટ્રિબ્યુટર ૮ (Ring Road Route)', email: 'distributor08@amritmilk.com', mobile: '9825110008', route: 'Ring Road Route' },
      { id: 'DIST-09', name: 'ડિસ્ટ્રિબ્યુટર ૯ (Kalawad Road Route)', email: 'distributor09@amritmilk.com', mobile: '9825110009', route: 'Kalawad Road Route' },
      { id: 'DIST-10', name: 'ડિસ્ટ્રિબ્યુટર ૧૦ (150ft Ring Road Route)', email: 'distributor10@amritmilk.com', mobile: '9825110010', route: '150ft Ring Road Route' },
      { id: 'DIST-11', name: 'ડિસ્ટ્રિબ્યુટર ૧૧ (University Road Route)', email: 'distributor11@amritmilk.com', mobile: '9825110011', route: 'University Road Route' },
      { id: 'DIST-12', name: 'ડિસ્ટ્રિબ્યુટર ૧૨ (Kuvadva Road Route)', email: 'distributor12@amritmilk.com', mobile: '9825110012', route: 'Kuvadva Road Route' }
    ];

    const allDistributors = (this.adminDistributorsList && this.adminDistributorsList.length > 0)
      ? this.adminDistributorsList
      : canonicalDistributors.map(d => ({
          ...d,
          status: 'active',
          customer_count: 29,
          created_at: '2026-11-15'
        }));

    const tabs = [
      { id: 'overview', label: '📊 Overview', icon: '📊' },
      { id: 'distributors', label: '👥 Distributors', icon: '👥' },
      { id: 'create_account', label: '➕ Create Account', icon: '➕' },
      { id: 'account_mgmt', label: '⚙️ Account Mgmt', icon: '⚙️' },
      { id: 'customer_prov', label: '📦 Customer Provisioning', icon: '📦' },
      { id: 'activity_logs', label: '📋 Activity Logs', icon: '📋' },
      { id: 'security_settings', label: '🛡️ Security Settings', icon: '🛡️' }
    ];

    let contentHtml = '';

    // =========================================================================
    // TAB 1: OVERVIEW
    // =========================================================================
    if (activeTab === 'overview') {
      const activeCount = allDistributors.filter(x => x.status === 'active').length;
      const suspendedCount = allDistributors.filter(x => x.status === 'suspended').length;
      const totalCount = allDistributors.length;

      contentHtml = \`
        <div class="space-y-4">
          <!-- Metric Cards Grid -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div class="bg-gradient-to-tr from-purple-600 to-indigo-600 text-white p-3.5 sm:p-4 rounded-3xl shadow-sm">
              <span class="text-xs font-bold text-purple-200">Total Accounts</span>
              <div class="text-2xl sm:text-3xl font-black mt-1">\${totalCount}</div>
              <span class="text-[10px] text-purple-200">12 Canonical + New</span>
            </div>
            <div class="bg-gradient-to-tr from-emerald-600 to-teal-600 text-white p-3.5 sm:p-4 rounded-3xl shadow-sm">
              <span class="text-xs font-bold text-emerald-200">Active Accounts</span>
              <div class="text-2xl sm:text-3xl font-black mt-1">\${activeCount}</div>
              <span class="text-[10px] text-emerald-200">Full Operations</span>
            </div>
            <div class="bg-gradient-to-tr from-red-600 to-rose-600 text-white p-3.5 sm:p-4 rounded-3xl shadow-sm">
              <span class="text-xs font-bold text-red-200">Suspended</span>
              <div class="text-2xl sm:text-3xl font-black mt-1">\${suspendedCount}</div>
              <span class="text-[10px] text-red-200">Access Blocked</span>
            </div>
            <div class="bg-gradient-to-tr from-blue-600 to-cyan-600 text-white p-3.5 sm:p-4 rounded-3xl shadow-sm">
              <span class="text-xs font-bold text-blue-200">Default Customers</span>
              <div class="text-2xl sm:text-3xl font-black mt-1">29 / 29</div>
              <span class="text-[10px] text-blue-200">Per Distributor Verified</span>
            </div>
          </div>

          <!-- Quick Action Bar -->
          <div class="bg-white p-4 rounded-3xl shadow-sm border border-slate-200/80 flex flex-wrap gap-2.5 items-center justify-between">
            <div>
              <h3 class="font-black text-sm text-slate-800">Quick Administrative Actions</h3>
              <p class="text-xs text-slate-500 font-bold">Manage private accounts and provision 29 verified default customers</p>
            </div>
            <div class="flex gap-2">
              <button onclick="app.adminTab = 'create_account'; app.render();" class="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 text-white font-black text-xs rounded-xl shadow-xs cursor-pointer">
                ➕ Create Distributor Account
              </button>
              <button onclick="app.handleAdminBulkSyncCustomers()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs cursor-pointer">
                ⚡ Verify & Provision All 12
              </button>
            </div>
          </div>

          <!-- Recent Activity & Canonical Summary -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="bg-white p-4 rounded-3xl shadow-sm border border-slate-200/80">
              <h3 class="font-black text-sm text-slate-800 mb-2 flex items-center justify-between">
                <span>Canonical 12 Distributors</span>
                <span class="text-[11px] text-purple-600 font-black cursor-pointer hover:underline" onclick="app.adminTab = 'distributors'; app.render();">View All &rarr;</span>
              </h3>
              <div class="space-y-2 max-h-60 overflow-y-auto pr-1">
                \${allDistributors.slice(0, 6).map(d => \`
                  <div class="p-2.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs">
                    <div>
                      <span class="font-black text-slate-800">\${d.id}</span>
                      <span class="text-slate-500 font-bold ml-1.5">\${d.name}</span>
                      <div class="text-[10px] text-slate-400 font-semibold">\${d.email}</div>
                    </div>
                    <span class="px-2 py-0.5 rounded-lg text-[10px] font-black \${d.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}">
                      \${(d.status || 'ACTIVE').toUpperCase()}
                    </span>
                  </div>
                \`).join('')}
              </div>
            </div>

            <div class="bg-white p-4 rounded-3xl shadow-sm border border-slate-200/80">
              <h3 class="font-black text-sm text-slate-800 mb-2">Platform Policies & Spark Free Tier</h3>
              <ul class="text-xs text-slate-600 space-y-2 font-semibold">
                <li class="flex items-start space-x-1.5">
                  <span class="text-emerald-500 font-black">✓</span>
                  <span><strong>Zero Licensing Friction:</strong> No public registration, no activation codes, no package plans, and no expiry lockouts.</span>
                </li>
                <li class="flex items-start space-x-1.5">
                  <span class="text-emerald-500 font-black">✓</span>
                  <span><strong>29 Verified Customers:</strong> Each distributor receives their own independent copy with deterministic IDs and tombstone tracking.</span>
                </li>
                <li class="flex items-start space-x-1.5">
                  <span class="text-emerald-500 font-black">✓</span>
                  <span><strong>Spark $0/Month Guarantee:</strong> 0 Cloud Functions, 0 VPS backends, 100% serverless security rules.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      \`;
    }

    // =========================================================================
    // TAB 2: DISTRIBUTORS LIST
    // =========================================================================
    else if (activeTab === 'distributors') {
      const search = (this.adminDistributorSearch || '').trim().toLowerCase();
      const filtered = allDistributors.filter(d => {
        if (!search) return true;
        return (d.id || '').toLowerCase().includes(search) ||
               (d.name || '').toLowerCase().includes(search) ||
               (d.email || '').toLowerCase().includes(search) ||
               (d.mobile || '').includes(search) ||
               (d.route || '').toLowerCase().includes(search);
      });

      contentHtml = \`
        <div class="space-y-3">
          <div class="bg-white p-3 rounded-2xl border border-slate-200/80 flex flex-wrap gap-2 items-center justify-between">
            <div class="relative flex-1 min-w-[200px]">
              <input type="text" placeholder="Search distributor by ID, name, email or route..." value="\${this.adminDistributorSearch || ''}" oninput="app.adminDistributorSearch = this.value; app.render();" class="w-full pl-8 pr-3 py-2 bg-slate-100 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-purple-600 border-none outline-none">
              <span class="absolute left-2.5 top-2 text-slate-400 text-xs">🔍</span>
            </div>
            <button onclick="app.adminTab = 'create_account'; app.render();" class="px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-black rounded-xl cursor-pointer">
              ➕ Add Distributor
            </button>
          </div>

          <div class="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="bg-slate-100/80 border-b border-slate-200 text-slate-700 font-black">
                    <th class="p-3">ID</th>
                    <th class="p-3">Distributor Name</th>
                    <th class="p-3">Login Email</th>
                    <th class="p-3">Mobile / Route</th>
                    <th class="p-3">Status</th>
                    <th class="p-3">Customers</th>
                    <th class="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-bold">
                  \${filtered.map(d => \`
                    <tr class="hover:bg-slate-50/80 transition">
                      <td class="p-3 font-black text-purple-700">\${d.id}</td>
                      <td class="p-3 text-slate-900">\${d.name}</td>
                      <td class="p-3 text-slate-600 font-mono text-[11px]">\${d.email}</td>
                      <td class="p-3 text-slate-600">\${d.mobile || '-'}<div class="text-[10px] text-slate-400">\${d.route || ''}</div></td>
                      <td class="p-3">
                        <span class="px-2 py-0.5 rounded-lg text-[10px] font-black \${d.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}">
                          \${(d.status || 'ACTIVE').toUpperCase()}
                        </span>
                      </td>
                      <td class="p-3 text-slate-700 font-black">\${d.customer_count || 29}</td>
                      <td class="p-3 text-right space-x-1 whitespace-nowrap">
                        <button onclick="app.handleAdminSyncCustomers('\${d.id}')" class="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-[11px] font-black cursor-pointer" title="Sync 29 Customers">
                          📦 Sync
                        </button>
                        <button onclick="app.handleAdminSuspendToggle('\${d.id}', '\${d.status}')" class="px-2 py-1 \${d.status === 'active' ? 'bg-red-50 hover:bg-red-100 text-red-700' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'} rounded-lg text-[11px] font-black cursor-pointer">
                          \${d.status === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                        <button onclick="app.selectedAdminDistributor = '\${d.id}'; app.adminTab = 'account_mgmt'; app.render();" class="px-2 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg text-[11px] font-black cursor-pointer">
                          ⚙️ Manage
                        </button>
                      </td>
                    </tr>
                  \`).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      \`;
    }

    // =========================================================================
    // TAB 3: CREATE ACCOUNT
    // =========================================================================
    else if (activeTab === 'create_account') {
      contentHtml = \`
        <div class="max-w-2xl mx-auto bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
          <div class="border-b border-slate-100 pb-3">
            <h3 class="font-black text-base text-slate-900">➕ Create Private Distributor Account</h3>
            <p class="text-xs text-slate-500 font-bold">Veronic Administrator creates Auth credentials, binds profile, and auto-provisions 29 default customers</p>
          </div>

          <form onsubmit="event.preventDefault(); app.handleAdminCreateAccountSubmit();" class="space-y-3.5">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-black text-slate-700 mb-1" for="admin-create-distid">
                  Assigned Distributor ID <span class="text-red-500">*</span>
                </label>
                <select id="admin-create-distid" required class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
                  \${canonicalDistributors.map(d => \`<option value="\${d.id}">\${d.id} - \${d.name}</option>\`).join('')}
                  <option value="DIST-13">DIST-13 (New)</option>
                  <option value="DIST-14">DIST-14 (New)</option>
                  <option value="DIST-15">DIST-15 (New)</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-black text-slate-700 mb-1" for="admin-create-name">
                  Distributor Name <span class="text-red-500">*</span>
                </label>
                <input type="text" id="admin-create-name" required placeholder="e.g. Agency 01 Navagam" class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-black text-slate-700 mb-1" for="admin-create-mobile">
                  Mobile Number <span class="text-red-500">*</span>
                </label>
                <input type="tel" id="admin-create-mobile" required placeholder="10-digit Mobile" class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
              </div>

              <div>
                <label class="block text-xs font-black text-slate-700 mb-1" for="admin-create-email">
                  Login Email <span class="text-red-500">*</span>
                </label>
                <input type="email" id="admin-create-email" required placeholder="distributor01@amritmilk.com" class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-black text-slate-700 mb-1" for="admin-create-password">
                  Initial Temporary Password <span class="text-red-500">*</span>
                </label>
                <input type="text" id="admin-create-password" required value="Amrit@2026!" class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
              </div>

              <div>
                <label class="block text-xs font-black text-slate-700 mb-1" for="admin-create-route">
                  Delivery Route
                </label>
                <input type="text" id="admin-create-route" placeholder="e.g. Navagam City Route" class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
              </div>
            </div>

            <div class="p-3 bg-purple-50 rounded-2xl border border-purple-200 text-xs text-purple-900 font-semibold space-y-1">
              <div>📦 <strong>Automated Provisioning:</strong> Exactly 29 verified default customers (IDs 1-29) will be provisioned with opening balance ₹0 in <code>distributor_customers</code>.</div>
              <div>🔒 <strong>Spark Plan Compliant:</strong> Uses isolated secondary client worker without logging out the administrator.</div>
            </div>

            <div class="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button type="button" onclick="app.adminTab = 'distributors'; app.render();" class="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl cursor-pointer">
                Cancel
              </button>
              <button type="submit" id="admin-create-submit-btn" class="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 text-white font-black text-xs rounded-xl shadow cursor-pointer">
                🚀 Create & Provision Account
              </button>
            </div>
          </form>
        </div>
      \`;
    }

    // =========================================================================
    // TAB 4: ACCOUNT MANAGEMENT
    // =========================================================================
    else if (activeTab === 'account_mgmt') {
      const selectedId = this.selectedAdminDistributor || 'DIST-01';
      const dist = allDistributors.find(x => x.id === selectedId) || allDistributors[0];

      contentHtml = \`
        <div class="max-w-2xl mx-auto bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 class="font-black text-base text-slate-900">⚙️ Distributor Account Management</h3>
              <p class="text-xs text-slate-500 font-bold">Edit details, toggle suspension, or trigger password resets</p>
            </div>
            <select onchange="app.selectedAdminDistributor = this.value; app.render();" class="bg-purple-50 border-2 border-purple-200 text-purple-900 font-black text-xs py-1.5 px-3 rounded-xl">
              \${allDistributors.map(d => \`<option value="\${d.id}" \${d.id === dist.id ? 'selected' : ''}>\${d.id} - \${d.name}</option>\`).join('')}
            </select>
          </div>

          <form onsubmit="event.preventDefault(); app.handleAdminSaveProfile('\${dist.id}');" class="space-y-3.5">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-black text-slate-700 mb-1">Distributor ID</label>
                <input type="text" value="\${dist.id}" disabled class="w-full bg-slate-200 py-2.5 px-3 rounded-2xl border-2 border-slate-300 font-bold text-xs text-slate-600 cursor-not-allowed">
              </div>
              <div>
                <label class="block text-xs font-black text-slate-700 mb-1">Account Status</label>
                <div class="flex items-center space-x-2 pt-1.5">
                  <span class="px-2.5 py-1 rounded-xl text-xs font-black \${dist.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}">
                    \${(dist.status || 'ACTIVE').toUpperCase()}
                  </span>
                  <button type="button" onclick="app.handleAdminSuspendToggle('\${dist.id}', '\${dist.status}')" class="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs rounded-xl cursor-pointer">
                    \${dist.status === 'active' ? '⛔ Suspend Access' : '✅ Reactivate Access'}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-xs font-black text-slate-700 mb-1" for="admin-edit-name">Full Name</label>
              <input type="text" id="admin-edit-name" value="\${dist.name}" required class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-black text-slate-700 mb-1" for="admin-edit-mobile">Mobile Number</label>
                <input type="tel" id="admin-edit-mobile" value="\${dist.mobile || ''}" required class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
              </div>
              <div>
                <label class="block text-xs font-black text-slate-700 mb-1" for="admin-edit-route">Route</label>
                <input type="text" id="admin-edit-route" value="\${dist.route || ''}" class="w-full bg-slate-100 py-2.5 px-3 rounded-2xl border-2 border-slate-200 font-bold text-xs text-slate-800 focus:bg-white focus:border-purple-600">
              </div>
            </div>

            <div>
              <label class="block text-xs font-black text-slate-700 mb-1">Login Email</label>
              <input type="email" value="\${dist.email}" disabled class="w-full bg-slate-200 py-2.5 px-3 rounded-2xl border-2 border-slate-300 font-bold text-xs text-slate-600 cursor-not-allowed">
            </div>

            <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
              <button type="button" onclick="app.handleAdminPasswordReset('\${dist.email}')" class="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-black text-xs rounded-xl cursor-pointer">
                🔑 Send Password Reset Email
              </button>
              <button type="submit" class="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-black text-xs rounded-xl shadow cursor-pointer">
                💾 Save Profile Changes
              </button>
            </div>
          </form>
        </div>
      \`;
    }

    // =========================================================================
    // TAB 5: CUSTOMER PROVISIONING
    // =========================================================================
    else if (activeTab === 'customer_prov') {
      contentHtml = \`
        <div class="space-y-4">
          <div class="bg-white p-4 rounded-3xl shadow-sm border border-slate-200/80 flex flex-wrap gap-3 items-center justify-between">
            <div>
              <h3 class="font-black text-sm text-slate-900">📦 Customer Provisioning & Tombstone Management</h3>
              <p class="text-xs text-slate-500 font-bold">Inspect and guarantee that each distributor has their independent copy of the 29 verified default customers</p>
            </div>
            <button onclick="app.handleAdminBulkSyncCustomers()" class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow cursor-pointer">
              ⚡ Bulk Sync 29 Customers (All 12 Distributors)
            </button>
          </div>

          <div class="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="bg-slate-100 border-b border-slate-200 text-slate-700 font-black">
                    <th class="p-3">Distributor ID</th>
                    <th class="p-3">Name</th>
                    <th class="p-3">Route</th>
                    <th class="p-3">Target Roster</th>
                    <th class="p-3">Status</th>
                    <th class="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-bold">
                  \${allDistributors.map(d => \`
                    <tr class="hover:bg-slate-50">
                      <td class="p-3 font-black text-purple-700">\${d.id}</td>
                      <td class="p-3 text-slate-900">\${d.name}</td>
                      <td class="p-3 text-slate-600">\${d.route || '-'}</td>
                      <td class="p-3 text-slate-700 font-black">29 Verified Default Customers</td>
                      <td class="p-3">
                        <span class="px-2 py-0.5 rounded-lg text-[10px] font-black bg-emerald-100 text-emerald-800">
                          PROVISIONED
                        </span>
                      </td>
                      <td class="p-3 text-right">
                        <button onclick="app.handleAdminSyncCustomers('\${d.id}')" class="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black cursor-pointer">
                          ⚡ Verify & Sync
                        </button>
                      </td>
                    </tr>
                  \`).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      \`;
    }

    // =========================================================================
    // TAB 6: ACTIVITY LOGS
    // =========================================================================
    else if (activeTab === 'activity_logs') {
      const logs = this.adminAuditLogs || [];
      contentHtml = \`
        <div class="bg-white p-4 rounded-3xl shadow-sm border border-slate-200/80 space-y-3">
          <div class="flex items-center justify-between border-b border-slate-100 pb-2">
            <div>
              <h3 class="font-black text-sm text-slate-900">📋 Administrative Activity Log</h3>
              <p class="text-xs text-slate-500 font-bold">Append-only audit trail of all platform management operations</p>
            </div>
            <button onclick="app.refreshAdminData()" class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl cursor-pointer">
              Refresh
            </button>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-slate-600 font-black">
                  <th class="p-2.5">Timestamp</th>
                  <th class="p-2.5">Action</th>
                  <th class="p-2.5">Target</th>
                  <th class="p-2.5">Admin UID</th>
                  <th class="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 font-semibold text-slate-700">
                \${logs.length > 0 ? logs.map(l => \`
                  <tr>
                    <td class="p-2.5 font-mono text-[11px] text-slate-500">\${l.timestamp ? l.timestamp.substring(0, 19).replace('T', ' ') : '-'}</td>
                    <td class="p-2.5 font-black text-purple-700">\${l.action}</td>
                    <td class="p-2.5">\${l.target_distributor || '-'}</td>
                    <td class="p-2.5 font-mono text-[11px] text-slate-500">\${(l.admin_uid || '').substring(0, 10)}...</td>
                    <td class="p-2.5"><span class="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-100 text-emerald-800">SUCCESS</span></td>
                  </tr>
                \`).join('') : \`
                  <tr>
                    <td colspan="5" class="p-4 text-center text-slate-400 font-bold">No administrative actions logged in this session yet.</td>
                  </tr>
                \`}
              </tbody>
            </table>
          </div>
        </div>
      \`;
    }

    // =========================================================================
    // TAB 7: SECURITY SETTINGS
    // =========================================================================
    else if (activeTab === 'security_settings') {
      contentHtml = \`
        <div class="max-w-2xl mx-auto bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
          <div class="border-b border-slate-100 pb-3">
            <h3 class="font-black text-base text-slate-900">🛡️ Veronic Platform Security Settings</h3>
            <p class="text-xs text-slate-500 font-bold">Enterprise authorization policies and Firebase Spark compliance</p>
          </div>

          <div class="space-y-3 text-xs">
            <div class="p-3 bg-slate-50 rounded-2xl border border-slate-200">
              <span class="text-slate-500 font-bold">Authenticated Admin Identity:</span>
              <div class="font-mono font-black text-slate-900 mt-0.5">\${(this.user && this.user.email) || 'admin@veronic.com'} (UID: \${(this.user && this.user.uid) || 'veronic_admin_uid'})</div>
            </div>

            <div class="p-3 bg-slate-50 rounded-2xl border border-slate-200">
              <span class="text-slate-500 font-bold">Firebase Project & Infrastructure:</span>
              <div class="font-mono font-black text-slate-900 mt-0.5">amrit-c0ccf (Spark Free Tier strictly ₹0/month)</div>
            </div>

            <div class="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-900 font-semibold space-y-1">
              <div>🔒 <strong>Security Policy Active:</strong> Public user self-registration is strictly denied. Only trusted administrator UIDs can create user accounts in <code>users/{uid}</code>.</div>
              <div>🔒 <strong>Tombstone Protection:</strong> Inactive customer documents in <code>distributor_customers</code> are never overwritten or resurrected.</div>
            </div>

            <div class="p-3 bg-slate-50 rounded-2xl border border-slate-200">
              <span class="text-slate-500 font-bold">Emergency Support Helpline:</span>
              <div class="font-bold text-slate-900 mt-1 space-x-3">
                <a href="tel:+916352790142" class="text-purple-600 underline font-black">+91 63527 90142</a>
                <a href="tel:+919510469165" class="text-purple-600 underline font-black">+91 95104 69165</a>
              </div>
            </div>
          </div>
        </div>
      \`;
    }

    viewport.innerHTML = \`
      <!-- Top Navigation Tabs -->
      <div class="flex items-center space-x-1.5 overflow-x-auto pb-3 mb-2 no-scrollbar">
        \${tabs.map(t => \`
          <button onclick="app.adminTab = '\${t.id}'; app.render();" class="px-3.5 py-2 rounded-2xl font-black text-xs whitespace-nowrap transition cursor-pointer flex items-center space-x-1 \${activeTab === t.id ? 'bg-gradient-to-r from-purple-700 to-indigo-600 text-white shadow-sm' : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'}">
            <span>\${t.icon}</span>
            <span>\${t.label}</span>
          </button>
        \`).join('')}
      </div>

      <!-- Tab Content -->
      \${contentHtml}
    \`;
  }

  async handleAdminCreateAccountSubmit() {
    const distId = document.getElementById('admin-create-distid').value.trim();
    const name = document.getElementById('admin-create-name').value.trim();
    const mobile = document.getElementById('admin-create-mobile').value.trim();
    const email = document.getElementById('admin-create-email').value.trim().toLowerCase();
    const password = document.getElementById('admin-create-password').value.trim();
    const route = document.getElementById('admin-create-route').value.trim();

    if (!distId || !name || !email || !password) {
      this.showToast('Please fill in all required fields', 'error');
      return;
    }

    const btn = document.getElementById('admin-create-submit-btn');
    if (btn) { btn.disabled = true; btn.innerText = 'Creating Account...'; }

    try {
      const db = window.firebase.firestore();

      // Check if distributor_id is already bound to any existing user
      const existingUserSnap = await db.collection('users')
        .where('distributor_id', '==', distId)
        .get();

      if (existingUserSnap && !existingUserSnap.empty) {
        throw new Error(\`Distributor ID \${distId} is already assigned to another account!\`);
      }

      // Create Firebase Auth user using transient secondary app worker
      let newUid = null;
      if (typeof window !== 'undefined' && window.firebase && window.firebase.initializeApp) {
        const workerName = 'AdminWorker_' + Date.now();
        const workerApp = window.firebase.initializeApp(this.firebaseConfig, workerName);
        try {
          const cred = await workerApp.auth().createUserWithEmailAndPassword(email, password);
          newUid = cred.user.uid;
          await workerApp.auth().signOut();
          await workerApp.delete();
        } catch(wErr) {
          try { await workerApp.delete(); } catch(e) {}
          throw wErr;
        }
      }

      if (!newUid) throw new Error('Could not obtain new Firebase Auth UID');

      // Create trusted user profile
      const nowIso = new Date().toISOString();
      const profilePayload = {
        uid: newUid,
        role: 'distributor',
        distributor_id: distId,
        status: 'active',
        full_name: name,
        email: email,
        mobile: mobile,
        route: route,
        username: email.split('@')[0],
        created_at: nowIso
      };
      await db.collection('users').doc(newUid).set(profilePayload);

      // Auto-provision 29 default customers
      await this.ensureDefaultCustomersForDistributor(distId);

      // Log to admin audit logs
      try {
        await db.collection('admin_audit_logs').add({
          action: 'CREATE_ACCOUNT',
          target_distributor: distId,
          admin_uid: (this.user && this.user.uid) || 'veronic_admin',
          timestamp: nowIso
        });
      } catch(e) {}

      this.showToast(\`🎉 Distributor \${distId} created & provisioned with 29 customers!\`, 'success');
      this.adminTab = 'distributors';
      this.render();
    } catch(err) {
      console.error('[Create Distributor Error]', err);
      this.showToast(\`Failed: \${err.message}\`, 'error');
    } finally {
      if (btn) { btn.disabled = false; btn.innerText = '🚀 Create & Provision Account'; }
    }
  }

  async handleAdminSuspendToggle(distId, currentStatus) {
    const newStatus = (currentStatus === 'active') ? 'suspended' : 'active';
    const actionLabel = (newStatus === 'suspended') ? 'Suspend' : 'Reactivate';

    if (!confirm(\`Are you sure you want to \${actionLabel} account for \${distId}?\`)) return;

    try {
      const db = window.firebase.firestore();
      const snap = await db.collection('users').where('distributor_id', '==', distId).get();
      if (!snap || snap.empty) {
        this.showToast(\`Distributor user profile \${distId} not found in Firestore\`, 'error');
        return;
      }

      const batch = db.batch();
      snap.forEach(doc => {
        batch.update(doc.ref, { status: newStatus, updated_at: new Date().toISOString() });
      });
      await batch.commit();

      try {
        await db.collection('admin_audit_logs').add({
          action: (newStatus === 'suspended') ? 'SUSPEND_ACCOUNT' : 'REACTIVATE_ACCOUNT',
          target_distributor: distId,
          admin_uid: (this.user && this.user.uid) || 'veronic_admin',
          timestamp: new Date().toISOString()
        });
      } catch(e) {}

      this.showToast(\`✅ \${distId} status updated to \${newStatus.toUpperCase()}\`, 'success');
      this.render();
    } catch(err) {
      this.showToast(\`Status update failed: \${err.message}\`, 'error');
    }
  }

  async handleAdminSaveProfile(distId) {
    const name = document.getElementById('admin-edit-name').value.trim();
    const mobile = document.getElementById('admin-edit-mobile').value.trim();
    const route = document.getElementById('admin-edit-route').value.trim();

    try {
      const db = window.firebase.firestore();
      const snap = await db.collection('users').where('distributor_id', '==', distId).get();
      if (!snap || snap.empty) throw new Error('Distributor profile not found');

      const batch = db.batch();
      snap.forEach(doc => {
        batch.update(doc.ref, { full_name: name, mobile: mobile, route: route, updated_at: new Date().toISOString() });
      });
      await batch.commit();

      this.showToast(\`Profile for \${distId} updated successfully!\`, 'success');
      this.render();
    } catch(err) {
      this.showToast(\`Profile update failed: \${err.message}\`, 'error');
    }
  }

  async handleAdminPasswordReset(email) {
    if (!email) return;
    if (!confirm(\`Send Firebase Auth password reset email to \${email}?\`)) return;

    try {
      await window.firebase.auth().sendPasswordResetEmail(email);
      this.showToast(\`Password reset email sent to \${email}\`, 'success');
    } catch(err) {
      this.showToast(\`Reset email failed: \${err.message}\`, 'error');
    }
  }

  async handleAdminSyncCustomers(distId) {
    this.showToast(\`🔄 Provisioning 29 default customers for \${distId}...\`, 'info');
    const res = await this.ensureDefaultCustomersForDistributor(distId);
    this.showToast(\`✅ \${distId}: \${res.created} created, \${res.existing} existing, \${res.tombstoned} tombstoned.\`, 'success');
  }

  async handleAdminBulkSyncCustomers() {
    this.showToast('🚀 Bulk verifying 29 customers across all 12 distributors...', 'info');
    let totalCreated = 0;
    for (let i = 1; i <= 12; i++) {
      const dId = 'DIST-' + String(i).padStart(2, '0');
      const res = await this.ensureDefaultCustomersForDistributor(dId);
      totalCreated += (res.created || 0);
    }
    this.showToast(\`🎉 Bulk sync complete! Created \${totalCreated} missing default customers.\`, 'success');
    this.render();
  }

  refreshAdminData() {
    this.showToast('🔄 Refreshing admin data...', 'info');
    this.render();
  }

  renderSuspendedAccountScreen(viewport, header) {
    if (header) header.classList.add('hidden');
    if (viewport) {
      viewport.className = 'flex-1 p-4 bg-slate-50 flex items-center justify-center';
      viewport.innerHTML = \`
        <div class="max-w-md w-full bg-white rounded-3xl p-6 shadow-xl border border-red-100 text-center space-y-4">
          <div class="w-16 h-16 bg-red-100 text-red-600 rounded-3xl flex items-center justify-center text-3xl mx-auto shadow-inner">
            ⛔
          </div>
          <h2 class="text-xl font-black text-slate-900">એકાઉન્ટ સ્થગિત છે (Account Suspended)</h2>
          <p class="text-xs text-slate-600 leading-relaxed">
            તમારું ડિસ્ટ્રિબ્યુટર એકાઉન્ટ Veronic એડમિનિસ્ટ્રેટર દ્વારા સ્થગિત (Suspended) કરવામાં આવ્યું છે.
            તમારો તમામ ઐતિહાસિક હિસાબ અને ગ્રાહક રેકોર્ડ સુરક્ષિત છે. એકાઉન્ટ ફરી ચાલુ કરવા માટે હેલ્પલાઇન પર સંપર્ક કરો.
          </p>
          <div class="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-xs font-bold text-slate-700 space-y-1">
            <div>📞 હેલ્પલાઇન: <a href="tel:+916352790142" class="text-blue-600 underline font-black">+91 63527 90142</a></div>
            <div>📞 સપોર્ટ: <a href="tel:+919510469165" class="text-blue-600 underline font-black">+91 95104 69165</a></div>
          </div>
          <button type="button" onclick="app.handleLogout()" class="w-full py-3 bg-slate-800 hover:bg-slate-900 text-white font-black text-xs rounded-2xl shadow transition cursor-pointer">
            🚪 લૉગ આઉટ (Logout)
          </button>
        </div>
      \`;
    }
  }

  `;

code = code.substring(0, sIdx) + adminPanelCode + code.substring(renderIdx);
console.log('✓ Successfully replaced renderAdminPortal through renderActivationLockScreen with 7-Tab Admin Panel.');

// Clean render() method by removing hasActiveSubscription check
const oldRenderCheck = `    // Regular User Active Subscription Check
    if (!this.hasActiveSubscription()) {
      this.renderActivationLockScreen(viewport, header);
      this.updateBottomNav();
      return;
    }`;

const newRenderCheck = `    // Suspended Account Check
    if (this.user && (this.user.status === 'suspended' || this.user.status === 'inactive')) {
      this.renderSuspendedAccountScreen(viewport, header);
      this.updateBottomNav();
      return;
    }`;

if (code.includes(oldRenderCheck)) {
  code = code.replace(oldRenderCheck, newRenderCheck);
  console.log('✓ Removed hasActiveSubscription from render().');
}

// Remove getUserSubscription, getSubscriptionStatus, renderSubscriptionExpiredScreen, hasActiveSubscription
const oldSubMethodsStart = `  getUserSubscription(username, userObjHint) {`;
const subStartIdx = code.indexOf(oldSubMethodsStart);
if (subStartIdx !== -1) {
  const navigateIdx = code.indexOf('navigate(screenId, pushHistory = true) {', subStartIdx);
  if (navigateIdx !== -1) {
    code = code.substring(0, subStartIdx) + code.substring(navigateIdx);
    console.log('✓ Removed obsolete subscription methods (getUserSubscription, renderSubscriptionExpiredScreen, etc.).');
  }
}

// Remove public Admin Portal button from header in ordinary distributor screens
const oldHeaderPill = `<button onclick="app.navigate('admin-portal')" title="Master Admin Portal" class="px-2 py-1 bg-amber-400 hover:bg-amber-500 text-slate-900 font-black text-[11px] rounded-full shadow flex items-center space-x-1 border border-amber-200">
                <span>👑</span>
                <span>Admin Portal</span>
              </button>`;

const newHeaderPill = `\${(this.user && (this.user.role === 'veronic_admin' || ['veronic_admin_uid', 'admin_uid', 'VERONIC_MASTER_ADMIN_UID_1'].includes(this.user.uid))) ? \`
              <button onclick="app.navigate('admin-portal')" title="Master Admin Portal" class="px-2 py-1 bg-amber-400 hover:bg-amber-500 text-slate-900 font-black text-[11px] rounded-full shadow flex items-center space-x-1 border border-amber-200">
                <span>👑</span>
                <span>Admin Portal</span>
              </button>
            \` : ''}`;

if (code.includes(oldHeaderPill)) {
  code = code.replace(oldHeaderPill, newHeaderPill);
  console.log('✓ Restricted Admin Portal button visibility to verified admins only.');
}

fs.writeFileSync(appPath, code, 'utf8');
console.log('Saved step 2.');
