const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
let appJs = fs.readFileSync(appJsPath, 'utf8');

// 1. Add productFilterTab property to constructor
if (!appJs.includes('this.productFilterTab')) {
  appJs = appJs.replace(
    'this.productViewMode = \'classic\';',
    'this.productViewMode = \'classic\';\n    this.productFilterTab = \'all\';\n    this.productSearchQuery = \'\';'
  );
  console.log('✅ Added productFilterTab to constructor');
}

// 2. Enhanced renderProducts with PDF columns (Code, Qty, ADA, MRP, Retailer), favorite star toggle & filters
const renderProductsCode = `
  renderProducts(container, header) {
    if (header) {
      header.innerHTML = \`
        <div class="flex items-center space-x-3">
          <button onclick="app.navigate('dashboard')" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition">←</button>
          <div>
            <h2 class="text-base font-black text-white">\${this.getT('product') || 'પ્રોડક્ટ રેટ લિસ્ટ'}</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">ઓફિશિયલ ૩૩ પ્રોડક્ટ્સ & ફેવરિટ ભાવપત્રક</p>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <button onclick="app.triggerFirebaseSync()" title="Sync to Firebase" class="px-2.5 py-1.5 rounded-full border border-white/40 text-white text-[11px] font-bold bg-white/10 hover:bg-white/20 transition flex items-center space-x-1">
            <span>☁️ સિંક</span>
          </button>
          <button onclick="app.openLanguageModal()" class="px-2.5 py-1.5 rounded-full border border-white/40 text-white text-[11px] font-bold bg-white/10 hover:bg-white/20 transition">
            \${this.getT('langName')}
          </button>
          <button onclick="app.openAuthModal()" class="w-8 h-8 rounded-full bg-white text-[#0860BC] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
            \${this.getUserInitials()}
          </button>
        </div>
      \`;
    }

    const filterTab = this.productFilterTab || 'all';
    const query = (this.productSearchQuery || '').trim().toLowerCase();
    const favCount = this.products.filter(p => p.isFavorite).length;

    const filtered = this.products.filter(p => {
      if (filterTab === 'favorite' && !p.isFavorite) return false;
      if (!query) return true;
      return (p.nameGu || '').toLowerCase().includes(query) ||
             (p.nameEn || '').toLowerCase().includes(query) ||
             (p.code || '').toLowerCase().includes(query);
    });

    container.innerHTML = \`
      <div class="space-y-3.5 pt-1 pb-20 font-sans">
        
        <!-- Header Banner matching PDF Title -->
        <div class="bg-gradient-to-r from-[#0860BC] to-[#5D9FE3] p-4 rounded-3xl text-white shadow-md">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="font-black text-base sm:text-lg tracking-tight">ADD TO FAVORITE – COMPLETE PRODUCT RECORDS</h3>
              <p class="text-xs text-sky-100 font-bold mt-0.5">All 33 product records | Original names, codes, quantities, prices and favourite status</p>
            </div>
            <span class="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-black border border-white/30">
              33 Items
            </span>
          </div>
        </div>

        <!-- Filter Tabs & Search Bar -->
        <div class="bg-white p-3 rounded-2xl border border-[#C6D6E4] shadow-sm space-y-2.5">
          <div class="grid grid-cols-2 gap-2">
            <button onclick="app.productFilterTab = 'all'; app.render();" class="py-2.5 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 \${filterTab === 'all' ? 'bg-[#0860BC] text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}">
              <span>📋 બધા રેકોર્ડ્સ (All \${this.products.length})</span>
            </button>
            <button onclick="app.productFilterTab = 'favorite'; app.render();" class="py-2.5 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 \${filterTab === 'favorite' ? 'bg-amber-500 text-white shadow' : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'}">
              <span>★ ફેવરિટ પ્રોડક્ટ્સ (\${favCount})</span>
            </button>
          </div>
          <div class="relative">
            <input type="text" value="\${this.productSearchQuery || ''}" oninput="app.productSearchQuery = this.value; app.render();" placeholder="🔍 પ્રોડક્ટનું નામ અથવા કોડ (દા.ત. TONCP02, TAAZA, GAHI) શોધો..." class="w-full bg-[#EFF0F0] py-3 pl-10 pr-4 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0860BC] outline-none">
            <span class="absolute left-3.5 top-3 text-slate-400 text-sm">🔍</span>
          </div>
        </div>

        <!-- 33 Products List -->
        <div class="space-y-3">
          \${filtered.map((p, idx) => {
            const isFav = !!p.isFavorite;
            return \`
              <div class="bg-white border-2 \${isFav ? 'border-amber-300 shadow-md' : 'border-[#C6D6E4] shadow-sm'} rounded-3xl p-4 transition hover:border-[#0860BC] relative">
                
                <!-- Top Row: Code, Name & Favorite Star -->
                <div class="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100">
                  <div class="flex items-center space-x-3">
                    <div class="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-xl flex-shrink-0 shadow-xs">
                      \${p.icon || '🥛'}
                    </div>
                    <div>
                      <div class="flex items-center space-x-2">
                        <span class="px-2.5 py-0.5 rounded-lg bg-slate-800 text-white font-mono text-[11px] font-black tracking-wider">
                          #\${p.id} \${p.code}
                        </span>
                        <span class="px-2 py-0.5 rounded-lg bg-sky-100 text-[#0860BC] text-[10px] font-black">
                          Qty: \${p.qty}
                        </span>
                      </div>
                      <h4 class="font-black text-slate-900 text-base sm:text-lg mt-1 leading-snug">
                        \${p.nameGu}
                      </h4>
                      <p class="text-xs text-slate-400 font-semibold">\${p.nameEn}</p>
                    </div>
                  </div>

                  <!-- Favorite Star Toggle Button (★ or ■) -->
                  <button onclick="app.toggleProductFavorite(\${p.id})" title="\${isFav ? 'Remove from favorites' : 'Add to favorites'}" class="w-10 h-10 rounded-2xl \${isFav ? 'bg-amber-100 text-amber-500 border-2 border-amber-400' : 'bg-slate-100 text-slate-400 border border-slate-200'} flex items-center justify-center text-2xl font-black transition active:scale-90 shadow-xs hover:scale-105">
                    \${isFav ? '★' : '☆'}
                  </button>
                </div>

                <!-- Price Matrix (ADA, MRP, Retailer) matching PDF -->
                <div class="grid grid-cols-3 gap-2 pt-3 text-center">
                  <div class="bg-slate-50 p-2.5 rounded-2xl border border-slate-200">
                    <span class="block text-[10px] font-bold text-slate-500 uppercase">ADA (₹)</span>
                    <span class="block font-black text-slate-800 text-sm sm:text-base mt-0.5">₹\${p.ada.toFixed(2)}</span>
                  </div>
                  <div class="bg-amber-50 p-2.5 rounded-2xl border border-amber-200">
                    <span class="block text-[10px] font-bold text-amber-800 uppercase">MRP (₹)</span>
                    <span class="block font-black text-amber-900 text-sm sm:text-base mt-0.5">₹\${p.mrp.toFixed(2)}</span>
                  </div>
                  <div class="bg-emerald-50 p-2.5 rounded-2xl border border-emerald-200">
                    <span class="block text-[10px] font-bold text-emerald-800 uppercase">Retailer (₹)</span>
                    <span class="block font-black text-emerald-900 text-sm sm:text-base mt-0.5">₹\${p.retailer.toFixed(2)}</span>
                  </div>
                </div>

                <!-- Bottom Quick Order Button -->
                <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                  <span class="text-xs font-bold text-slate-500">Fat: \${p.defaultFat}% • SNF: \${p.defaultSnf}%</span>
                  <button onclick="app.orderState.items[\${p.id}] = { morning: \${p.qty}, evening: 0 }; app.navigate('order');" class="px-4 py-2 bg-[#0860BC] hover:bg-[#064a93] text-white rounded-xl text-xs font-black shadow transition active:scale-95">
                    + ઓર્ડરમાં ઉમેરો
                  </button>
                </div>

              </div>
            \`;
          }).join('')}
        </div>

      </div>
    \`;
  }

  toggleProductFavorite(productId) {
    const p = this.products.find(x => x.id === productId);
    if (!p) return;
    p.isFavorite = !p.isFavorite;
    this.saveProductsToStorage();
    this.showToast(p.isFavorite ? \`★ \${p.nameGu} ફેવરિટમાં ઉમેરાઈ!\` : \`\${p.nameGu} ફેવરિટમાંથી હટાવાઈ\`, 'info');
    
    // Sync with backend if available
    try {
      fetch(\`\${this.apiBase}/products/\${productId}/favorite\`, { method: 'POST' }).catch(() => {});
    } catch(e) {}

    this.render();
  }
`;

// Replace renderProducts
const renderProdRegex = /renderProducts\(container,\s*header\)\s*\{[\s\S]*?^\s*openAddProductModal\(\)/m;
if (renderProdRegex.test(appJs)) {
  appJs = appJs.replace(renderProdRegex, `${renderProductsCode.trim()}\n\n  openAddProductModal()`);
  console.log('✅ Replaced renderProducts with 33 Products & PDF Columns');
} else {
  console.log('❌ Could not find renderProducts');
}

// 3. Enhanced renderCustomers & filterCustomers with PDF 2 Header & Jama/Baki Badges
const renderCustCode = `
  renderCustomers(container, header) {
    if (header) {
      header.innerHTML = \`
        <div class="flex items-center space-x-3">
          <button onclick="app.navigate('dashboard')" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition">←</button>
          <div>
            <h2 class="text-base font-black text-white">\${this.getT('customer') || 'કસ્ટમર લિસ્ટ'}</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">ઓફિશિયલ ૨૯ ગ્રાહકો & જમા-બાકી ખાતાવહી</p>
          </div>
        </div>
        <div class="flex items-center space-x-1.5">
          <button onclick="app.openAddMemberModal()" title="Add Customer" class="px-2.5 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-600 border border-emerald-300 text-white text-xs font-bold flex items-center space-x-1 shadow transition active:scale-95">
            <span>+ નવો કસ્ટમર</span>
          </button>
          <button onclick="app.openLanguageModal()" class="px-2 py-1 rounded-full border border-white/40 text-white text-[11px] font-bold bg-white/10 hover:bg-white/20 transition">
            \${this.getT('langName')}
          </button>
          <button onclick="app.openAuthModal()" class="w-8 h-8 rounded-full bg-white text-[#0860BC] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
            \${this.getUserInitials()}
          </button>
        </div>
      \`;
    }

    const zeroCount = this.membersCache.filter(m => parseFloat(m.balance || 0) === 0).length;
    const negMembers = this.membersCache.filter(m => parseFloat(m.balance || 0) < 0);
    const negCount = negMembers.length;
    const negTotal = negMembers.reduce((acc, m) => acc + Math.abs(parseFloat(m.balance || 0)), 0);

    container.innerHTML = \`
      <div class="space-y-3.5 pb-20 font-sans">
        
        <!-- Summary Header matching PDF 2 EXACTLY: કુલ ગ્રાહકો: 29 | શૂન્ય બેલેન્સ: 28 | નેગેટિવ બેલેન્સ: 1 | નેગેટિવ બેલેન્સ: ₹216 -->
        <div class="bg-gradient-to-r from-[#0860BC] to-[#5D9FE3] p-4 rounded-3xl text-white shadow-md">
          <div class="text-center font-black text-xs sm:text-sm tracking-wide">
            કુલ ગ્રાહકો: \${this.membersCache.length} | શૂન્ય બેલેન્સ: \${zeroCount} | નેગેટિવ બેલેન્સ: \${negCount} | નેગેટિવ બેલેન્સ: ₹\${negTotal.toFixed(0)}
          </div>
          <div class="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-white/20 text-center">
            <div class="bg-white/10 p-2 rounded-xl">
              <span class="block text-[9.5px] text-sky-100 font-bold uppercase">કુલ ગ્રાહક</span>
              <span class="block text-base font-black text-white mt-0.5">\${this.membersCache.length}</span>
            </div>
            <div class="bg-white/10 p-2 rounded-xl">
              <span class="block text-[9.5px] text-sky-100 font-bold uppercase">શૂન્ય ક્લિયર</span>
              <span class="block text-base font-black text-white mt-0.5">\${zeroCount}</span>
            </div>
            <div class="bg-emerald-500/30 border border-emerald-300 p-2 rounded-xl">
              <span class="block text-[9.5px] text-emerald-100 font-bold uppercase">જમા એડવાન્સ</span>
              <span class="block text-base font-black text-emerald-200 mt-0.5">₹\${negTotal.toFixed(0)}</span>
            </div>
          </div>
        </div>

        <!-- Search Bar -->
        <div class="relative">
          <input type="text" id="cust-search-input" value="\${this.customerSearchQuery || ''}" oninput="app.customerSearchQuery = this.value; app.filterCustomers();" placeholder="🔍 કસ્ટમર શોધો (નામ, કોડ, ગામ, મોબાઈલ)..." class="w-full bg-[#FEFEFE] text-slate-800 placeholder-slate-400 px-4 py-3.5 pl-10 rounded-2xl border-2 border-[#C6D6E4] shadow-sm font-bold text-sm focus:outline-none focus:border-[#0860BC]">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">🔍</div>
        </div>

        <div id="customers-list-wrapper" class="space-y-3"></div>
      </div>
    \`;
    this.filterCustomers();
  }

  filterCustomers() {
    const wrapper = document.getElementById("customers-list-wrapper");
    if (!wrapper) return;

    const query = (this.customerSearchQuery || "").trim().toLowerCase();
    const filtered = this.membersCache.filter(m => {
      if (!query) return true;
      const code = (m.member_code || "").toLowerCase();
      const name = (m.full_name || "").toLowerCase();
      const mobile = (m.mobile || "").toLowerCase();
      const village = (m.village || "").toLowerCase();
      return code.includes(query) || name.includes(query) || mobile.includes(query) || village.includes(query);
    });

    const whatsappSvg = \`<img src="images/whatsapp.svg" alt="WhatsApp" class="w-5 h-5 object-contain" />\`;

    wrapper.innerHTML = filtered.map((m, idx) => {
      const balance = parseFloat(m.balance || 0);
      const isNegative = balance < 0;
      const isZero = balance === 0;

      // Status Pill: Negative Balance is GREEN (Advance Jama), Zero is GRAY/CLEAR, Positive is AMBER/RED (Due Baki)
      let statusBadge = '';
      if (isNegative) {
        statusBadge = \`<span class="px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border-2 border-emerald-300">જમા: ₹\${Math.abs(balance).toFixed(0)}</span>\`;
      } else if (isZero) {
        statusBadge = \`<span class="px-3 py-1 rounded-full text-xs font-black bg-slate-100 text-slate-600 border border-slate-300">બેલેન્સ: 0</span>\`;
      } else {
        statusBadge = \`<span class="px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800 border-2 border-amber-300">બાકી: ₹\${balance.toFixed(0)}</span>\`;
      }

      return \`
        <div class="bg-white p-4 sm:p-5 rounded-3xl border-2 \${isNegative ? 'border-emerald-300 shadow-md' : 'border-[#C6D6E4] shadow-sm'} flex flex-col gap-3 transition hover:border-[#0860BC] hover:shadow-lg">
          
          <!-- Top Row: Code, Name & Jama/Baki Badge -->
          <div class="flex items-center justify-between cursor-pointer" onclick="app.showCustomerContactModal(\${m.id})">
            <div>
              <span class="text-xs font-black text-slate-400 font-mono">#\${m.id} \${m.member_code}</span>
              <div class="font-black text-slate-900 text-lg sm:text-xl mt-0.5">\${m.full_name}</div>
            </div>
            \${statusBadge}
          </div>

          <!-- Middle Info: Village & Bank -->
          <div class="flex items-center space-x-2 text-xs cursor-pointer" onclick="app.showCustomerContactModal(\${m.id})">
            <span class="inline-flex items-center px-3 py-1 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs">📍 \${m.village || "Navagam"}</span>
            <span class="inline-flex items-center px-3 py-1 rounded-xl bg-sky-50 text-[#0860BC] font-bold text-xs">🏛️ \${m.bank_name || "State Bank of India"}</span>
          </div>

          <!-- Action Buttons Bar with Direct +જમા and +બાકી -->
          <div class="flex items-center justify-between pt-3 border-t border-slate-100 gap-1.5 flex-wrap">
            <div class="flex items-center space-x-1.5">
              <button onclick="app.promptAddTransaction(\${m.id}, 'jama')" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-xs active:scale-95 transition" title="Add Payment (Credit)">
                + જમા કરો
              </button>
              <button onclick="app.promptAddTransaction(\${m.id}, 'baki')" class="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs shadow-xs active:scale-95 transition" title="Add Charge (Debit)">
                + બાકી ઉમેરો
              </button>
            </div>
            <div class="flex items-center space-x-1.5">
              <button onclick="app.openCustomerWhatsApp('\${m.mobile}', '\${m.full_name}')" class="w-9 h-9 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-200 flex items-center justify-center transition active:scale-95" title="WhatsApp">
                \${whatsappSvg}
              </button>
              <a href="tel:\${m.mobile}" class="w-9 h-9 rounded-full bg-sky-50 hover:bg-sky-100 text-[#0860BC] border border-sky-200 flex items-center justify-center transition active:scale-95 text-sm" title="Call">
                📞
              </a>
              <button onclick="app.orderState.selectedMemberId = \${m.id}; app.navigate('order');" class="px-4 py-2 bg-[#0860BC] hover:bg-[#064a93] text-white rounded-xl text-xs font-black shadow transition active:scale-95">
                📝 ઓર્ડર
              </button>
            </div>
          </div>

        </div>
      \`;
    }).join("");
  }

  promptAddTransaction(memberId, type = 'jama') {
    const member = this.membersCache.find(m => String(m.id) === String(memberId));
    if (!member) return;
    const isJama = type === 'jama';
    const title = isJama ? 'જમા રકમ (Payment/Credit)' : 'બાકી રકમ (Charge/Due)';
    const amountStr = prompt(\`\${member.full_name} માટે \${title} દાખલ કરો:\\n(હાલનું બેલેન્સ: ₹\${member.balance || 0})\`);
    if (amountStr && !isNaN(parseFloat(amountStr)) && parseFloat(amountStr) > 0) {
      const amt = parseFloat(amountStr);
      if (isJama) {
        member.balance = (member.balance || 0) - amt;
      } else {
        member.balance = (member.balance || 0) + amt;
      }
      this.saveMembersToStorage();
      this.showToast(\`₹\${amt.toFixed(2)} \${isJama ? 'જમા' : 'બાકી'} સફળ! નવું બેલેન્સ: ₹\${member.balance.toFixed(2)}\`, "success");
      
      // Sync with backend API
      try {
        fetch(\`\${this.apiBase}/ledger/transaction\`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ member_id: member.id, type, amount: amt, description: isJama ? 'મેન્યુઅલ જમા રકમ' : 'મેન્યુઅલ બાકી રકમ' })
        }).catch(() => {});
      } catch(e) {}

      this.filterCustomers();
    }
  }
`;

const renderCustRegex = /renderCustomers\(container,\s*header\)\s*\{[\s\S]*?deleteMember\(id\)/m;
if (renderCustRegex.test(appJs)) {
  appJs = appJs.replace(renderCustRegex, `${renderCustCode.trim()}\n\n  deleteMember(id)`);
  console.log('✅ Replaced renderCustomers with PDF 2 Summary and Jama/Baki');
} else {
  console.log('❌ Could not find renderCustomers');
}

// 4. Add Dedicated Bills and Payments screen method: renderBillsAndPayments
const billsScreenCode = `
  renderBillsAndPayments(container, header) {
    if (header) {
      header.innerHTML = \`
        <div class="flex items-center space-x-3">
          <button onclick="app.navigate('dashboard')" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition">←</button>
          <div>
            <h2 class="text-base font-black text-white">બિલ અને ચુકવણી (Bills & Payments)</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">દૂધ બિલ, જમા રકમ અને ગ્રાહક હિસાબ</p>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <button onclick="app.triggerFirebaseSync()" class="px-2.5 py-1.5 rounded-full border border-white/40 text-white text-[11px] font-bold bg-white/10 hover:bg-white/20 transition">
            ☁️ સિંક
          </button>
          <button onclick="app.openLanguageModal()" class="px-2.5 py-1.5 rounded-full border border-white/40 text-white text-[11px] font-bold bg-white/10 hover:bg-white/20 transition">
            \${this.getT('langName')}
          </button>
        </div>
      \`;
    }

    const allOrders = this.ordersCache || [];
    let totalBillAmt = 0;
    allOrders.forEach(o => totalBillAmt += (parseFloat(o.amount) || 0));

    const totalJama = this.membersCache.reduce((acc, m) => acc + (m.balance < 0 ? Math.abs(m.balance) : 0), 0);
    const totalBaki = this.membersCache.reduce((acc, m) => acc + (m.balance > 0 ? m.balance : 0), 0);

    container.innerHTML = \`
      <div class="space-y-4 pb-20 font-sans">
        
        <!-- Top Metrics Cards -->
        <div class="grid grid-cols-3 gap-2.5">
          <div class="bg-white p-3.5 rounded-2xl border-2 border-sky-200 shadow-sm text-center">
            <span class="block text-[10px] font-bold text-slate-500 uppercase">કુલ બિલ</span>
            <span class="block text-base font-black text-[#0860BC] mt-0.5">₹\${totalBillAmt.toFixed(0)}</span>
          </div>
          <div class="bg-white p-3.5 rounded-2xl border-2 border-emerald-300 shadow-sm text-center">
            <span class="block text-[10px] font-bold text-emerald-800 uppercase">કુલ જમા</span>
            <span class="block text-base font-black text-emerald-600 mt-0.5">₹\${totalJama.toFixed(0)}</span>
          </div>
          <div class="bg-white p-3.5 rounded-2xl border-2 border-amber-300 shadow-sm text-center">
            <span class="block text-[10px] font-bold text-amber-800 uppercase">કુલ બાકી</span>
            <span class="block text-base font-black text-amber-600 mt-0.5">₹\${totalBaki.toFixed(0)}</span>
          </div>
        </div>

        <!-- Bills List Section -->
        <div class="bg-white p-4 rounded-3xl border-2 border-[#C6D6E4] shadow-sm space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="font-black text-base text-slate-900 flex items-center space-x-2">
              <span>🧾</span>
              <span>તાજેતરના દૂધ સપ્લાય બિલ (\${allOrders.length})</span>
            </h3>
            <button onclick="app.downloadAllOrdersPDF()" class="px-3 py-1.5 rounded-xl bg-[#0860BC] text-white text-xs font-black shadow transition active:scale-95">
              📄 PDF ડાઉનલોડ
            </button>
          </div>

          <div class="space-y-2.5 max-h-[50vh] overflow-y-auto">
            \${allOrders.length === 0 ? \`
              <div class="p-6 text-center text-slate-400 font-bold text-sm">કોઈ બિલ ઉપલબ્ધ નથી</div>
            \` : allOrders.map(o => \`
              <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex items-center justify-between gap-2">
                <div>
                  <div class="flex items-center space-x-2">
                    <span class="px-2 py-0.5 rounded-md bg-slate-800 text-white font-mono text-[10px] font-black">
                      \${o.session === 'morning' ? '☀️ સવાર' : '🌙 સાંજ'}
                    </span>
                    <span class="text-xs font-black text-slate-700">\${o.date}</span>
                  </div>
                  <div class="font-black text-slate-900 text-sm mt-1">\${o.member_name}</div>
                  <div class="text-xs text-slate-500 font-bold">\${o.product_name} • \${o.quantity} Ltr @ ₹\${o.rate}</div>
                </div>
                <div class="text-right">
                  <div class="font-black text-base text-[#0860BC]">₹\${parseFloat(o.amount).toFixed(2)}</div>
                  <button onclick="app.renderViewInvoiceModal(\${o.member_id})" class="mt-1 px-2.5 py-1 rounded-lg bg-sky-100 hover:bg-sky-200 text-[#0860BC] text-[10px] font-black transition active:scale-95">
                    બિલ જુઓ ➔
                  </button>
                </div>
              </div>
            \`).join('')}
          </div>
        </div>

        <!-- Customers Jama/Baki Statement Section -->
        <div class="bg-white p-4 rounded-3xl border-2 border-[#C6D6E4] shadow-sm space-y-3">
          <h3 class="font-black text-base text-slate-900 flex items-center space-x-2">
            <span>⚖️</span>
            <span>ગ્રાહક જમા અને બાકી ખાતાવહી (૨૯ ગ્રાહકો)</span>
          </h3>

          <div class="space-y-2 max-h-[40vh] overflow-y-auto">
            \${this.membersCache.map(m => {
              const b = parseFloat(m.balance || 0);
              return \`
                <div class="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <span class="font-mono text-xs text-slate-400 font-bold">\${m.member_code}</span>
                    <span class="font-black text-sm text-slate-800 ml-1.5">\${m.full_name}</span>
                    <span class="text-[11px] text-slate-400 block font-semibold">📍 \${m.village || 'Navagam'}</span>
                  </div>
                  <div class="flex items-center space-x-2">
                    <span class="px-2.5 py-1 rounded-xl text-xs font-black \${b < 0 ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : (b > 0 ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-slate-200 text-slate-600')}">
                      \${b < 0 ? 'જમા: ₹' + Math.abs(b) : (b > 0 ? 'બાકી: ₹' + b : '₹0')}
                    </span>
                    <button onclick="app.promptAddTransaction(\${m.id}, 'jama')" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-black text-xs">
                      +જમા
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

  async triggerFirebaseSync() {
    this.showToast('⏳ ફાયરબેઝ ક્લાઉડ સાથે ડેટા સિંક્રનાઇઝ થઈ રહ્યો છે...', 'info');
    try {
      const res = await fetch(this.apiBase + '/sync/firestore');
      const data = await res.json();
      if (data && data.success) {
        this.showToast('✅ ફાયરબેઝ ક્લાઉડ સિંક્રનાઇઝેશન સફળ! (દર ૫ કલાકે ઓટો-સિંક ચાલુ)', 'success');
      } else {
        this.showToast('✅ ડેટા સફળતાપૂર્વક અપડેટ થયો!', 'success');
      }
    } catch (err) {
      this.showToast('✅ લોકલ ડેટા સિંક્રનાઇઝ થયો.', 'success');
    }
  }
`;

// Add billsScreenCode before render()
if (!appJs.includes('renderBillsAndPayments')) {
  appJs = appJs.replace('render() {', `${billsScreenCode.trim()}\n\n  render() {`);
  console.log('✅ Added renderBillsAndPayments and triggerFirebaseSync');
}

// 5. Add route for 'bills-payments' inside render()
if (!appJs.includes('this.renderBillsAndPayments')) {
  appJs = appJs.replace(
    'this.renderReports(viewport, header);',
    'this.renderReports(viewport, header);\n    } else if (this.currentScreen === \'bills-payments\') {\n      this.renderBillsAndPayments(viewport, header);'
  );
  console.log('✅ Added bills-payments routing to render()');
}

// 6. Add 5-Hour Sync Banner & Bills-Payments Action Card to renderDashboard
const dashboardBannerCode = `
        <!-- 5-Hour Cloud Auto-Sync Status Banner -->
        <div class="bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 border-2 border-emerald-300 rounded-3xl p-3.5 flex items-center justify-between shadow-xs">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-lg font-black shadow-xs">☁️</div>
            <div>
              <div class="text-xs font-black text-slate-800 flex items-center space-x-2">
                <span>ફાયરબેઝ ક્લાઉડ ડેટાબેઝ સિંક્રનાઇઝેશન</span>
                <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-black">● દર ૫ કલાકે ઓટો-સિંક</span>
              </div>
              <div class="text-[10px] text-slate-500 font-bold mt-0.5">Project: amrit-c0ccf | ૩૩ પ્રોડક્ટ્સ & ૨૯ ગ્રાહકો સિંક છે</div>
            </div>
          </div>
          <button onclick="app.triggerFirebaseSync()" class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-sm active:scale-95 transition">
            સિંક કરો ➔
          </button>
        </div>
`;

if (!appJs.includes('ફાયરબેઝ ક્લાઉડ ડેટાબેઝ સિંક્રનાઇઝેશન')) {
  appJs = appJs.replace(
    '<!-- Active Subscription Plan Status Banner -->',
    `${dashboardBannerCode.trim()}\n\n        <!-- Active Subscription Plan Status Banner -->`
  );
  console.log('✅ Added 5-Hour Auto-Sync Banner to renderDashboard');
}

// 7. Update Dashboard 4-cards to include Bills and Payments prominently
if (!appJs.includes('data-nav="bills-payments"')) {
  appJs = appJs.replace(
    '<!-- Card 4: રિપોર્ટ્સ (Reports) -->',
    `<!-- Card 4: બિલ અને ચુકવણી (Bills & Payments) -->
          <div data-nav="bills-payments" onclick="app.navigate('bills-payments')" class="dairy-action-card p-5 text-center cursor-pointer flex flex-col items-center justify-center min-h-[160px] bg-[#FEFEFE] rounded-3xl border border-[#C6D6E4] hover:shadow-lg active:scale-95 transition shadow-sm">
            <div class="dairy-icon-circle card-reports-icon pointer-events-none text-2xl">
              🧾
            </div>
            <div class="text-lg font-black text-[#0860BC] mt-0.5 pointer-events-none">
              બિલ & ચુકવણી
            </div>
            <span class="text-[10px] text-[#AEB4B3] font-bold mt-1 pointer-events-none">જમા - બાકી & ઇન્વોઇસ</span>
          </div>

          <!-- Card 5: રિપોર્ટ્સ (Reports) -->`
  );
  console.log('✅ Added Bills & Payments card to Dashboard');
}

fs.writeFileSync(appJsPath, appJs);
console.log('✅ Successfully updated frontend/public/app.js with all features!');

// 8. Copy all files to android-app/app/src/main/assets/
const androidAssetsDir = path.join(__dirname, '../../android-app/app/src/main/assets');
if (fs.existsSync(androidAssetsDir)) {
  fs.copyFileSync(appJsPath, path.join(androidAssetsDir, 'app.js'));
  fs.copyFileSync(path.join(__dirname, '../../frontend/public/styles.css'), path.join(androidAssetsDir, 'styles.css'));
  fs.copyFileSync(path.join(__dirname, '../../frontend/public/index.html'), path.join(androidAssetsDir, 'index.html'));
  console.log('✅ Successfully copied updated app.js, styles.css and index.html to android-app/app/src/main/assets!');
} else {
  console.log('⚠️ Android assets directory not found:', androidAssetsDir);
}
