const fs = require('fs');

let appJs = fs.readFileSync('frontend/public/app.js', 'utf8');

// 1. Add getBusinessDate, setupMidnightScheduler, checkAndPerformMidnightReset, archivePreviousDayOrders to App class
const targetMethod = `  saveOrdersToStorage() {
    const userKey = this.getUserDataKey();
    localStorage.setItem(\`amrit_orders_user_\${userKey}\`, JSON.stringify(this.ordersCache || []));
    localStorage.setItem('amrit_orders_cache', JSON.stringify(this.ordersCache || []));
  }`;

const replacementMethods = `  saveOrdersToStorage() {
    const userKey = this.getUserDataKey();
    localStorage.setItem(\`amrit_orders_user_\${userKey}\`, JSON.stringify(this.ordersCache || []));
    localStorage.setItem('amrit_orders_cache', JSON.stringify(this.ordersCache || []));
  }

  // Indian Standard Time (Asia/Kolkata) Business Date Helper
  getBusinessDate() {
    try {
      return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    } catch(e) {
      return new Date().toISOString().split('T')[0];
    }
  }

  // Automatic Midnight 12:00 AM IST Scheduler
  setupMidnightScheduler() {
    if (this._midnightTimerInitialized) return;
    this._midnightTimerInitialized = true;

    const scheduleNext = () => {
      try {
        const now = new Date();
        const istString = now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
        const istDate = new Date(istString);
        const nextMidnight = new Date(istDate);
        nextMidnight.setHours(24, 0, 0, 0); // Next 00:00:00 IST
        const diff = Math.max(1000, nextMidnight.getTime() - istDate.getTime());

        setTimeout(() => {
          this.checkAndPerformMidnightReset(true);
          scheduleNext();
        }, diff);
      } catch(e) {
        console.warn('Midnight scheduler setup error:', e);
      }
    };
    scheduleNext();

    // Check periodically (every 30s) and on app visibility in case device was sleeping
    setInterval(() => this.checkAndPerformMidnightReset(false), 30000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.checkAndPerformMidnightReset(false);
      }
    });
  }

  // Midnight Transition Check & Daily Order Reset
  checkAndPerformMidnightReset(forceNotify = false) {
    const todayIST = this.getBusinessDate();
    const storedDate = localStorage.getItem('amrit_current_business_date');

    if (!storedDate) {
      localStorage.setItem('amrit_current_business_date', todayIST);
      return;
    }

    if (storedDate !== todayIST) {
      console.log(\`[Midnight Reset Triggered] Advancing business date from \${storedDate} to \${todayIST}\`);
      const count = this.archivePreviousDayOrders(storedDate);
      localStorage.setItem('amrit_current_business_date', todayIST);

      if (forceNotify || count > 0) {
        this.showToast(\`🌙 મધ્યરાત્રિ 12:00 AM: ગત દિવસના \${count} ઓર્ડર્સ ઈતિહાસમાં સુરક્ષિત સેવ થયા. આજનો નવો દિવસ શરૂ થયો (00 Orders)!\`, 'info');
      }

      // Live update if currently viewing orders or dashboard
      if (['view-orders', 'orders', 'dashboard', 'order'].includes(this.currentScreen)) {
        this.render();
      }
    }
  }

  // Archive past orders into permanent history
  archivePreviousDayOrders(prevDate) {
    const todayIST = this.getBusinessDate();
    let archivedCount = 0;
    const nowIso = new Date().toISOString();

    (this.ordersCache || []).forEach(o => {
      const isPast = !o.date || o.date < todayIST || (prevDate && o.date === prevDate);
      if (isPast && !o.is_archived) {
        o.is_archived = true;
        o.archived_at = nowIso;
        archivedCount++;
      }
    });

    if (archivedCount > 0) {
      this.saveOrdersToStorage();
      fetch('/api/orders/midnight-archive', { method: 'POST' }).catch(() => {});
    }
    return archivedCount;
  }`;

// 2. In constructor, add setupMidnightScheduler call
const targetConstructor = `    this.ordersFilter = { session: 'all', search: '', date: '', tab: 'active' };`;
const replacementConstructor = `    this.ordersFilter = { session: 'all', search: '', date: '', tab: 'active', historyDate: 'all' };
    this.setupMidnightScheduler();
    this.checkAndPerformMidnightReset(false);`;

// 3. Update renderOrdersScreen and filterOrdersList with complete 00 display and history management
const targetRenderOrders = `    const allOrders = this.ordersCache || [];
    const activeTab = this.ordersFilter.tab || 'active';
    const searchQuery = (this.ordersFilter.search || '').toLowerCase().trim();
    const sessionFilter = this.ordersFilter.session || 'all';

    const activeList = allOrders.filter(o => o.status !== 'completed');
    const historyList = allOrders.filter(o => o.status === 'completed');
    const sourceList = activeTab === 'active' ? activeList : historyList;

    const filtered = sourceList.filter(ord => {
      if (sessionFilter !== 'all' && ord.session !== sessionFilter) return false;
      if (searchQuery) {
        const nameMatch = (ord.member_name || '').toLowerCase().includes(searchQuery);
        const codeMatch = (ord.member_code || '').toLowerCase().includes(searchQuery);
        if (!nameMatch && !codeMatch) return false;
      }
      return true;
    });

    let totalQty = 0, totalAmt = 0;
    filtered.forEach(o => { totalQty += (parseFloat(o.quantity) || 0); totalAmt += (parseFloat(o.amount) || 0); });

    container.innerHTML = \`
      <div class="space-y-4 pb-12">
        <!-- Switcher -->
        <div class="grid grid-cols-2 gap-2 p-1 bg-[#EFF0F0] rounded-2xl border border-[#C6D6E4]">
          <button onclick="app.ordersFilter.tab = 'active'; app.render();" class="py-2.5 rounded-xl font-black text-xs transition \${activeTab === 'active' ? 'bg-[#0860BC] text-white shadow-md' : 'text-slate-600'}">
            ⚡ \${this.getT('activeOrders')} (\${activeList.length})
          </button>
          <button onclick="app.ordersFilter.tab = 'history'; app.render();" class="py-2.5 rounded-xl font-black text-xs transition \${activeTab === 'history' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-600'}">
            📜 \${this.getT('orderHistory')} (\${historyList.length})
          </button>
        </div>

        <!-- Top Action Bar -->
        <div class="grid grid-cols-3 gap-2">
          <button onclick="app.downloadAllOrdersPDF()" class="py-3 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xs shadow-md active:scale-95 transition flex items-center justify-center space-x-1">
            <span>📄</span>
            <span class="truncate">ઓર્ડર્સ PDF</span>
          </button>
          <button onclick="app.openTempoDeliveryModal()" class="py-3 px-2 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black text-xs shadow-md active:scale-95 transition flex items-center justify-center space-x-1">
            <span>🚚</span>
            <span class="truncate">ટેમ્પો કેરેટ</span>
          </button>
          <button onclick="app.navigate('order')" class="py-3 px-2 bg-[#0860BC] hover:bg-[#064a93] text-white rounded-2xl font-black text-xs shadow-md active:scale-95 transition flex items-center justify-center space-x-1">
            <span>+</span>
            <span class="truncate">\${this.getT('addNewOrder')}</span>
          </button>
        </div>

        <!-- Search input (Focus Preserving) -->
        <div class="relative">
          <input type="text" id="orders-search-input" placeholder="કસ્ટમર નામ અથવા કોડ શોધો..." value="\${this.ordersFilter.search || ''}" oninput="app.filterOrdersList(this.value);" class="w-full bg-[#EFF0F0] py-2.5 pl-9 pr-4 rounded-xl border border-[#C6D6E4] text-xs font-semibold text-slate-800 focus:bg-white focus:border-[#0860BC] outline-none">
          <span class="absolute left-3 top-2.5 text-slate-400 text-sm">🔍</span>
        </div>

        <!-- Orders List Wrapper -->
        <div id="orders-list-wrapper" class="space-y-2.5"></div>
      </div>
    \`;
    this.filterOrdersList(this.ordersFilter.search || '');
  }

  filterOrdersList(query) {
    this.ordersFilter.search = query;
    const wrapper = document.getElementById('orders-list-wrapper');
    if (!wrapper) return;

    let filtered = this.ordersCache || [];
    if (this.ordersFilter.session !== 'all') {
      filtered = filtered.filter(o => o.session === this.ordersFilter.session);
    }
    if (query) {
      const q = query.toLowerCase().trim();
      filtered = filtered.filter(o =>
        (o.member_name && o.member_name.toLowerCase().includes(q)) ||
        (o.member_code && o.member_code.toLowerCase().includes(q)) ||
        (o.product_name && o.product_name.toLowerCase().includes(q))
      );
    }

    if (filtered.length === 0) {
      wrapper.innerHTML = \`
        <div class="bg-white p-6 rounded-2xl border border-slate-200 text-center text-slate-400 text-xs font-bold">
          કોઈ ઓર્ડર મળ્યા નથી
        </div>
      \`;
      return;
    }

    wrapper.innerHTML = filtered.map(ord => \`
      <div class="bg-white p-3.5 rounded-2xl border border-[#C6D6E4] shadow-sm flex items-center justify-between">
        <div>
          <div class="font-black text-sm text-[#0860BC]">\${ord.member_code} - \${ord.member_name}</div>
          <div class="text-xs text-slate-600 font-bold mt-0.5">\${ord.product_name} • \${ord.quantity} L • ₹\${parseFloat(ord.amount || 0).toFixed(2)}</div>
          <span class="text-[10px] text-slate-400 font-semibold">\${ord.session === 'morning' ? '☀️ સવાર' : '🌙 સાંજ'} • \${ord.date || 'Today'}</span>
        </div>
        <div class="flex items-center space-x-1.5">
          <button onclick="app.openThermalReceiptModal(\${ord.id})" class="p-2 bg-sky-50 text-[#0860BC] rounded-xl text-xs font-bold" title="View Slip">🧾</button>
          <button onclick="app.shareOrderWhatsApp(\${ord.id})" class="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-xl text-xs font-bold flex items-center justify-center" title="WhatsApp Share"><img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain" /></button>
          <button onclick="app.renderViewInvoiceModal(\${ord.member_id})" class="px-2.5 py-1.5 bg-[#0860BC] text-white rounded-xl text-xs font-black" title="Tax Invoice">બિલ</button>
        </div>
      </div>
    \`).join('');
  }`;

const replacementRenderOrders = `    const allOrders = this.ordersCache || [];
    const todayDate = this.getBusinessDate();
    const activeTab = this.ordersFilter.tab || 'active';
    const searchQuery = (this.ordersFilter.search || '').toLowerCase().trim();
    const sessionFilter = this.ordersFilter.session || 'all';
    const historyDateFilter = this.ordersFilter.historyDate || 'all';

    // 1. ACTIVE ORDERS: Strictly ONLY current business day orders that are NOT archived and NOT completed
    const activeList = allOrders.filter(o => (o.date === todayDate) && !o.is_archived && o.status !== 'completed' && o.status !== 'cancelled');

    // 2. ORDER HISTORY: All previous-day orders, archived orders, and completed orders permanently preserved
    const historyList = allOrders.filter(o => o.is_archived || (o.date && o.date < todayDate) || o.status === 'completed' || o.status === 'cancelled');

    // Extract unique historical dates for the History date filter dropdown
    const historyDates = Array.from(new Set(historyList.map(o => o.date).filter(Boolean))).sort().reverse();

    // Source list based on current active tab
    let sourceList = (activeTab === 'active') ? activeList : historyList;

    if (activeTab === 'history' && historyDateFilter !== 'all') {
      sourceList = sourceList.filter(o => o.date === historyDateFilter);
    }

    // Calculate Active Totals (Formatted with 00 when 0)
    let activeQty = 0, activeAmt = 0, activeCrates = 0;
    activeList.forEach(o => {
      activeQty += (parseFloat(o.quantity) || 0);
      activeAmt += (parseFloat(o.amount) || 0);
      activeCrates += (parseFloat(o.crates) || ((parseFloat(o.quantity) || 1) / 24));
    });

    const activeCountFormatted = activeList.length === 0 ? '00' : (activeList.length < 10 ? '0' + activeList.length : String(activeList.length));
    const activeAmtFormatted = activeAmt === 0 ? '₹0.00' : ('₹' + activeAmt.toFixed(2));
    const activeCratesFormatted = activeCrates === 0 ? '0' : activeCrates.toFixed(1);

    // Calculate Tab Totals
    let tabQty = 0, tabAmt = 0;
    sourceList.forEach(o => {
      tabQty += (parseFloat(o.quantity) || 0);
      tabAmt += (parseFloat(o.amount) || 0);
    });

    container.innerHTML = \`
      <div class="space-y-3.5 pb-20 font-sans select-none">
        <!-- Switcher: Active (Today) vs Order History -->
        <div class="grid grid-cols-2 gap-2 p-1 bg-[#EFF0F0] rounded-2xl border border-[#C6D6E4]">
          <button onclick="app.ordersFilter.tab = 'active'; app.render();" class="py-2.5 rounded-xl font-black text-xs transition flex items-center justify-center space-x-1.5 cursor-pointer \${activeTab === 'active' ? 'bg-[#0860BC] text-white shadow-md' : 'text-slate-600 hover:text-slate-900'}">
            <span>⚡</span>
            <span>\${this.getT('activeOrders')} (\${activeCountFormatted})</span>
          </button>
          <button onclick="app.ordersFilter.tab = 'history'; app.render();" class="py-2.5 rounded-xl font-black text-xs transition flex items-center justify-center space-x-1.5 cursor-pointer \${activeTab === 'history' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-600 hover:text-slate-900'}">
            <span>📜</span>
            <span>\${this.getT('orderHistory')} (\${historyList.length})</span>
          </button>
        </div>

        <!-- Real-Time Metrics Banner (Always Clean 00 at Midnight / When Empty) -->
        \${activeTab === 'active' ? \`
          <div class="bg-gradient-to-r from-blue-900 via-[#0860BC] to-sky-700 text-white rounded-3xl p-4 shadow-md flex items-center justify-between">
            <div class="space-y-0.5">
              <span class="text-[10px] font-bold text-sky-200 uppercase tracking-widest flex items-center space-x-1">
                <span class="w-2 h-2 rounded-full \${activeList.length > 0 ? 'bg-emerald-400 animate-pulse' : 'bg-amber-300'}"></span>
                <span>આજના લાઈવ ઓર્ડર (\${todayDate})</span>
              </span>
              <div class="text-2xl font-black tracking-tight">\${activeCountFormatted} <span class="text-xs font-bold text-sky-200">ઓર્ડર્સ</span></div>
            </div>
            <div class="text-right space-y-0.5">
              <span class="text-[10px] font-bold text-sky-200 uppercase tracking-widest">કુલ રકમ</span>
              <div class="text-xl font-black text-amber-300">\${activeAmtFormatted}</div>
              <div class="text-[10px] font-bold text-sky-100">કેરેટ: \${activeCratesFormatted} • \${activeQty.toFixed(0)} L</div>
            </div>
          </div>
        \` : \`
          <div class="bg-gradient-to-r from-slate-800 via-slate-700 to-emerald-900 text-white rounded-3xl p-4 shadow-md space-y-2.5">
            <div class="flex items-center justify-between">
              <div>
                <span class="text-[10px] font-bold text-emerald-300 uppercase tracking-widest">📜 કાયમી ઓર્ડર્સ ઈતિહાસ</span>
                <div class="text-xl font-black">\${sourceList.length} <span class="text-xs font-bold text-slate-300">ઓર્ડર્સ સંગ્રહિત</span></div>
              </div>
              <div class="text-right">
                <span class="text-[10px] font-bold text-slate-300 uppercase tracking-widest">કુલ રેવન્યુ</span>
                <div class="text-lg font-black text-emerald-300">₹\${tabAmt.toFixed(2)}</div>
              </div>
            </div>
            <!-- History Date Filter Dropdown -->
            <div class="flex items-center space-x-2 pt-1 border-t border-white/15">
              <span class="text-[11px] font-bold text-slate-300 shrink-0">તારીખ પસંદ કરો:</span>
              <select onchange="app.ordersFilter.historyDate = this.value; app.render();" class="flex-1 bg-white/15 hover:bg-white/20 text-white border border-white/30 rounded-xl px-2.5 py-1.5 text-xs font-bold focus:outline-none cursor-pointer">
                <option value="all" \${historyDateFilter === 'all' ? 'selected' : ''} class="text-slate-900">બધી તારીખો (All History Dates)</option>
                \${historyDates.map(d => \`
                  <option value="\${d}" \${historyDateFilter === d ? 'selected' : ''} class="text-slate-900">📅 \${d} (\${historyList.filter(o => o.date === d).length} ઓર્ડર્સ)</option>
                \`).join('')}
              </select>
            </div>
          </div>
        \`}

        <!-- Action Buttons Bar -->
        <div class="grid grid-cols-3 gap-2">
          <button onclick="app.downloadAllOrdersPDF('\${activeTab === 'history' && historyDateFilter !== 'all' ? historyDateFilter : todayDate}')" class="py-2.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xs shadow-md active:scale-95 transition flex items-center justify-center space-x-1 cursor-pointer">
            <span>📄</span>
            <span class="truncate">\${activeTab === 'history' ? 'ઈતિહાસ PDF' : 'ઓર્ડર્સ PDF'}</span>
          </button>
          <button onclick="app.openTempoDeliveryModal('\${activeTab === 'history' && historyDateFilter !== 'all' ? historyDateFilter : todayDate}')" class="py-2.5 px-2 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black text-xs shadow-md active:scale-95 transition flex items-center justify-center space-x-1 cursor-pointer">
            <span>🚚</span>
            <span class="truncate">ટેમ્પો કેરેટ</span>
          </button>
          <button onclick="app.navigate('order')" class="py-2.5 px-2 bg-[#0860BC] hover:bg-[#064a93] text-white rounded-2xl font-black text-xs shadow-md active:scale-95 transition flex items-center justify-center space-x-1 cursor-pointer">
            <span>+</span>
            <span class="truncate">\${this.getT('addNewOrder')}</span>
          </button>
        </div>

        <!-- Search & Shift Filter Row -->
        <div class="flex items-center space-x-2">
          <div class="relative flex-1">
            <input type="text" id="orders-search-input" placeholder="કસ્ટમર નામ, કોડ અથવા પ્રોડક્ટ શોધો..." value="\${this.ordersFilter.search || ''}" oninput="app.filterOrdersList(this.value);" class="w-full bg-[#EFF0F0] py-2.5 pl-9 pr-4 rounded-xl border border-[#C6D6E4] text-xs font-semibold text-slate-800 focus:bg-white focus:border-[#0860BC] outline-none">
            <span class="absolute left-3 top-2.5 text-slate-400 text-sm">🔍</span>
          </div>
          <select onchange="app.ordersFilter.session = this.value; app.filterOrdersList(document.getElementById('orders-search-input')?.value || '');" class="bg-[#EFF0F0] py-2 px-2.5 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-700 focus:bg-white focus:border-[#0860BC] outline-none cursor-pointer">
            <option value="all" \${sessionFilter === 'all' ? 'selected' : ''}>બધા (All)</option>
            <option value="morning" \${sessionFilter === 'morning' ? 'selected' : ''}>☀️ સવાર</option>
            <option value="evening" \${sessionFilter === 'evening' ? 'selected' : ''}>🌙 સાંજ</option>
          </select>
        </div>

        <!-- Orders List Wrapper -->
        <div id="orders-list-wrapper" class="space-y-2.5"></div>
      </div>
    \`;
    this.filterOrdersList(this.ordersFilter.search || '');
  }

  filterOrdersList(query) {
    this.ordersFilter.search = query;
    const wrapper = document.getElementById('orders-list-wrapper');
    if (!wrapper) return;

    const allOrders = this.ordersCache || [];
    const todayDate = this.getBusinessDate();
    const activeTab = this.ordersFilter.tab || 'active';
    const sessionFilter = this.ordersFilter.session || 'all';
    const historyDateFilter = this.ordersFilter.historyDate || 'all';

    // Strictly separate Active (Current Day only) vs History (Previous days & archived)
    let sourceList = [];
    if (activeTab === 'active') {
      sourceList = allOrders.filter(o => (o.date === todayDate) && !o.is_archived && o.status !== 'completed' && o.status !== 'cancelled');
    } else {
      sourceList = allOrders.filter(o => o.is_archived || (o.date && o.date < todayDate) || o.status === 'completed' || o.status === 'cancelled');
      if (historyDateFilter !== 'all') {
        sourceList = sourceList.filter(o => o.date === historyDateFilter);
      }
    }

    if (sessionFilter !== 'all') {
      sourceList = sourceList.filter(o => (o.session || '').toLowerCase() === sessionFilter.toLowerCase());
    }

    if (query) {
      const q = query.toLowerCase().trim();
      sourceList = sourceList.filter(o =>
        (o.member_name && o.member_name.toLowerCase().includes(q)) ||
        (o.member_code && o.member_code.toLowerCase().includes(q)) ||
        (o.product_name && o.product_name.toLowerCase().includes(q)) ||
        (o.order_no && o.order_no.toLowerCase().includes(q))
      );
    }

    // EMPTY STATE DISPLAY: Shows Clean 00 when active orders are 0
    if (sourceList.length === 0) {
      if (activeTab === 'active') {
        wrapper.innerHTML = \`
          <div class="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-dashed border-[#0860BC]/30 rounded-3xl p-7 text-center space-y-3.5 my-2">
            <div class="w-16 h-16 mx-auto rounded-3xl bg-blue-100 text-[#0860BC] flex items-center justify-center text-3xl font-black shadow-inner">
              🛒
            </div>
            <div class="space-y-1">
              <div class="inline-block px-3 py-1 bg-blue-100 text-[#0860BC] text-xs font-black rounded-full mb-1">
                ✨ આજનો નવો બેચ શરૂ થયો • 00 ઓર્ડર
              </div>
              <h3 class="font-black text-slate-800 text-sm sm:text-base">આજે હજુ કોઈ ઓર્ડર આવ્યા નથી</h3>
              <p class="text-xs text-slate-500 font-bold max-w-xs mx-auto">મધ્યરાત્રિ 12:00 AM એ જૂના તમામ ઓર્ડર "ઓર્ડર્સ ઈતિહાસ (History)" માં સુરક્ષિત સંગ્રહિત થયા છે.</p>
              <p class="text-[11px] text-[#0860BC] font-black">નવો ઓર્ડર બુક કરો એટલે અહીં તરત લાઈવ દેખાશે!</p>
            </div>
            <div class="pt-1 flex flex-col sm:flex-row items-center justify-center gap-2">
              <button onclick="app.navigate('order')" class="w-full sm:w-auto px-5 py-2.5 bg-[#0860BC] hover:bg-[#064a93] text-white font-black text-xs rounded-xl shadow-md active:scale-95 transition flex items-center justify-center space-x-1.5 cursor-pointer">
                <span>+</span>
                <span>નવો ઓર્ડર ઉમેરો</span>
              </button>
              <button onclick="app.ordersFilter.tab = 'history'; app.render();" class="w-full sm:w-auto px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-black text-xs rounded-xl shadow-xs active:scale-95 transition flex items-center justify-center space-x-1.5 cursor-pointer">
                <span>📜</span>
                <span>ઓર્ડર્સ ઈતિહાસ જુઓ</span>
              </button>
            </div>
          </div>
        \`;
      } else {
        wrapper.innerHTML = \`
          <div class="bg-white p-7 rounded-3xl border border-slate-200 text-center space-y-2 text-slate-400 text-xs font-bold my-2">
            <div class="text-3xl">📜</div>
            <div class="text-slate-600 font-black">પસંદ કરેલ તારીખમાં કોઈ જૂના ઓર્ડર મળ્યા નથી</div>
            <div class="text-[11px] text-slate-400">તારીખ ફિલ્ટર બદલીને અન્ય તારીખોના ઓર્ડર્સ જોઈ શકો છો</div>
          </div>
        \`;
      }
      return;
    }

    wrapper.innerHTML = sourceList.map(ord => \`
      <div class="bg-white p-3.5 rounded-2xl border border-[#C6D6E4] shadow-sm flex items-center justify-between hover:border-[#0860BC] transition">
        <div>
          <div class="flex items-center space-x-1.5">
            <span class="font-black text-sm text-[#0860BC]">\${ord.member_code || ''} \${ord.member_name}</span>
            \${ord.is_archived ? \`<span class="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[9px] font-black">સંગ્રહિત</span>\` : \`<span class="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[9px] font-black">લાઈવ</span>\`}
          </div>
          <div class="text-xs text-slate-600 font-bold mt-0.5">\${ord.product_name} • \${ord.quantity} L • <span class="font-black text-slate-800">₹\${parseFloat(ord.amount || 0).toFixed(2)}</span></div>
          <div class="flex items-center space-x-2 text-[10px] text-slate-400 font-semibold mt-0.5">
            <span>\${ord.session === 'morning' ? '☀️ સવાર' : '🌙 સાંજ'}</span>
            <span>•</span>
            <span>📅 \${ord.date || todayDate}</span>
            \${ord.order_no ? \`<span>•</span><span>#\${ord.order_no}</span>\` : ''}
          </div>
        </div>
        <div class="flex items-center space-x-1.5">
          <button onclick="app.openThermalReceiptModal(\${ord.id})" class="p-2 bg-sky-50 hover:bg-sky-100 text-[#0860BC] rounded-xl text-xs font-bold transition cursor-pointer" title="Thermal Slip">🧾</button>
          <button onclick="app.shareOrderWhatsApp(\${ord.id})" class="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-xl text-xs font-bold flex items-center justify-center transition cursor-pointer" title="WhatsApp Share"><img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain" /></button>
          <button onclick="app.renderViewInvoiceModal(\${ord.member_id})" class="px-2.5 py-1.5 bg-[#0860BC] hover:bg-[#064a93] text-white rounded-xl text-xs font-black transition cursor-pointer" title="Tax Invoice">બિલ</button>
        </div>
      </div>
    \`).join('');
  }`;

// 4. Update order creation in prepareDirectInvoiceData / handleSaveDailyOrder to use getBusinessDate()
const targetToday = `    const today = new Date().toISOString().split('T')[0];`;
const replacementToday = `    const today = this.getBusinessDate();`;

// 5. Update prepareDirectInvoiceData order stamping
const targetOrderObjM = `        const ord = {
          id: Date.now() + Math.floor(Math.random() * 100),
          member_id: member.id,
          member_code: member.member_code,
          member_name: member.full_name,
          mobile: member.mobile,
          product_id: p.id,
          product_name: p.nameGu,
          quantity: mQty,
          rate: p.rate,
          amount: mQty * p.rate,
          session: 'morning',
          date: today,
          status: 'active',
          fat: p.defaultFat || 4.5,
          snf: p.defaultSnf || 8.5
        };`;

const replacementOrderObjM = `        const ord = {
          id: Date.now() + Math.floor(Math.random() * 100),
          order_no: 'ORD-' + Date.now().toString().slice(-6) + '-' + Math.floor(100 + Math.random() * 900),
          member_id: member.id,
          member_code: member.member_code,
          member_name: member.full_name,
          mobile: member.mobile,
          product_id: p.id,
          product_name: p.nameGu,
          quantity: mQty,
          rate: p.rate,
          amount: mQty * p.rate,
          session: 'morning',
          date: today,
          status: 'active',
          is_archived: false,
          created_at: new Date().toISOString(),
          fat: p.defaultFat || 4.5,
          snf: p.defaultSnf || 8.5
        };`;

const targetOrderObjE = `        const ord = {
          id: Date.now() + Math.floor(Math.random() * 100) + 1,
          member_id: member.id,
          member_code: member.member_code,
          member_name: member.full_name,
          mobile: member.mobile,
          product_id: p.id,
          product_name: p.nameGu,
          quantity: eQty,
          rate: p.rate,
          amount: eQty * p.rate,
          session: 'evening',
          date: today,
          status: 'active',
          fat: p.defaultFat || 4.5,
          snf: p.defaultSnf || 8.5
        };`;

const replacementOrderObjE = `        const ord = {
          id: Date.now() + Math.floor(Math.random() * 100) + 1,
          order_no: 'ORD-' + Date.now().toString().slice(-6) + '-' + Math.floor(100 + Math.random() * 900),
          member_id: member.id,
          member_code: member.member_code,
          member_name: member.full_name,
          mobile: member.mobile,
          product_id: p.id,
          product_name: p.nameGu,
          quantity: eQty,
          rate: p.rate,
          amount: eQty * p.rate,
          session: 'evening',
          date: today,
          status: 'active',
          is_archived: false,
          created_at: new Date().toISOString(),
          fat: p.defaultFat || 4.5,
          snf: p.defaultSnf || 8.5
        };`;

// Helper replacement
function replaceExact(source, target, replacement, desc) {
  const normSource = source.replace(/\\r\\n/g, '\\n');
  const normTarget = target.replace(/\\r\\n/g, '\\n');
  const normReplacement = replacement.replace(/\\r\\n/g, '\\n');

  if (normSource.includes(normTarget)) {
    console.log('SUCCESS: Replaced ' + desc);
    return normSource.replace(normTarget, normReplacement);
  } else {
    console.error('ERROR: Target not found for ' + desc);
    return source;
  }
}

let updated = replaceExact(appJs, targetMethod, replacementMethods, 'midnight scheduler & date methods');
updated = replaceExact(updated, targetConstructor, replacementConstructor, 'constructor midnight scheduler call');
updated = replaceExact(updated, targetRenderOrders, replacementRenderOrders, 'renderOrdersScreen and filterOrdersList');
updated = replaceExact(updated, targetOrderObjM, replacementOrderObjM, 'morning order object fields');
updated = replaceExact(updated, targetOrderObjE, replacementOrderObjE, 'evening order object fields');

fs.writeFileSync('frontend/public/app.js', updated, 'utf8');
console.log('Successfully wrote updated frontend/public/app.js');
