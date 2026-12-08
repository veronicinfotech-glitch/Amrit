const fs = require('fs');

const appPath = 'frontend/public/app.js';
let code = fs.readFileSync(appPath, 'utf8');

// 1. Add getProductName and getProductSubName right before getT(key)
if (!code.includes('getProductName(p)')) {
  const getTHelper = '  getT(key) {';
  const newHelpers = `  getProductName(p) {
    if (!p) return '';
    if (this.lang === 'en') {
      return p.nameEn || p.nameGu;
    }
    return p.nameGu || p.nameEn;
  }

  getProductSubName(p) {
    if (!p) return '';
    if (this.lang === 'en') {
      return p.nameGu || '';
    }
    return p.nameEn || '';
  }

  updateOrderItemQty(productId, shift, val) {
    if (!this.orderState.items[productId]) {
      this.orderState.items[productId] = { morning: 0, evening: 0 };
    }
    const num = parseFloat(val) || 0;
    this.orderState.items[productId][shift] = num;

    const m = parseFloat(this.orderState.items[productId].morning) || 0;
    const e = parseFloat(this.orderState.items[productId].evening) || 0;
    const p = this.products.find(x => x.id === productId);
    const lineEl = document.getElementById('order-line-total-' + productId);
    if (lineEl && p) {
      lineEl.textContent = '₹' + ((m + e) * p.rate).toFixed(2);
    }

    let grandAmt = 0, grandQty = 0;
    this.products.forEach(prod => {
      const itm = this.orderState.items[prod.id] || { morning: 0, evening: 0 };
      const q = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      grandQty += q;
      grandAmt += (q * prod.rate);
    });

    const amtEl = document.getElementById('order-grand-total-amt');
    const qtyEl = document.getElementById('order-grand-total-qty');
    if (amtEl) amtEl.textContent = '₹' + grandAmt.toFixed(2);
    if (qtyEl) qtyEl.textContent = grandQty.toFixed(1) + ' Litres Total';
  }

  getT(key) {`;
  code = code.replace(getTHelper, newHelpers);
}

// 2. Set Language enhancement
code = code.replace(
  `  setLanguage(lang) {
    this.lang = lang;
    localStorage.setItem('amrit_milk_lang', lang);
    localStorage.setItem('swat_milk_lang', lang);
    localStorage.setItem('preferred_language', lang);
    this.closeModal();
    this.render();
  }`,
  `  setLanguage(lang) {
    this.lang = lang;
    localStorage.setItem('amrit_milk_lang', lang);
    localStorage.setItem('swat_milk_lang', lang);
    localStorage.setItem('preferred_language', lang);
    const langBtnText = document.getElementById('lang-btn-text');
    if (langBtnText) {
      langBtnText.textContent = lang === 'en' ? '🌐 EN' : '🌐 GU';
    }
    this.closeModal();
    this.showToast(lang === 'en' ? 'Language switched to English' : 'ભાષા બદલાઈ: ગુજરાતી', 'info');
    this.render();
  }`
);

// 3. Top Header strictly "AMRIT" in English (not Gujarati)
// Splash / Login
code = code.replace(
  `<h1 class="text-2xl sm:text-3xl font-black tracking-tight leading-none text-white drop-shadow-sm">AMRIT (\${this.lang === 'hi' ? 'अमृत' : (this.lang === 'en' ? 'Amrit' : 'અમૃત')})</h1>`,
  `<h1 class="text-2xl sm:text-3xl font-black tracking-wider leading-none text-white drop-shadow-sm">AMRIT</h1>`
);
// Admin
code = code.replace(
  `<h1 class="text-sm font-black text-white">AMRIT (અમૃત મિલ્ક)</h1>`,
  `<h1 class="text-base font-black tracking-wider text-white">AMRIT</h1>`
);
// Dashboard Header
code = code.replace(
  `<h1 class="text-sm sm:text-base font-black tracking-tight text-white leading-tight">AMRIT (અમૃત મિલ્ક)</h1>`,
  `<h1 class="text-base sm:text-lg font-black tracking-wider text-white leading-tight">AMRIT</h1>`
);

// 4. Dashboard Banners (High contrast, real SVG icons, Image 2 resolution)
const oldBannersRegex = /<!-- 5-Hour Cloud Auto-Sync Status Banner -->[\s\S]*?<!-- 4 Grid Square Action Cards/;
const newBanners = `<!-- 5-Hour Cloud Auto-Sync Status Banner (High Contrast, Resolves Image 2) -->
        <div class="bg-white rounded-3xl p-4 border-2 border-emerald-400 shadow-sm flex items-center justify-between gap-3" style="background-color: #ffffff !important;">
          <div class="flex items-center space-x-3.5 min-w-0">
            <div class="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md flex-shrink-0" style="background-color: #059669 !important; color: #ffffff !important;">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 00-9.78 2.096A4.001 4.001 0 003 15z"></path>
              </svg>
            </div>
            <div class="min-w-0">
              <div class="flex items-center space-x-2 flex-wrap">
                <span class="text-sm font-black text-slate-900 tracking-tight" style="color: #0f172a !important;">\${this.lang === 'en' ? 'Firebase Cloud Database' : 'ફાયરબેઝ ક્લાઉડ ડેટાબેઝ'}</span>
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black border border-emerald-300" style="background-color: #d1fae5 !important; color: #065f46 !important;">● \${this.lang === 'en' ? 'Auto-Sync: Every 5h' : 'દર ૫ કલાકે ઓટો-સિંક'}</span>
              </div>
              <div class="text-xs font-bold text-slate-600 mt-1 truncate" style="color: #475569 !important;">Project: <span class="font-mono text-emerald-700 font-black">amrit-c0ccf</span> | \${this.lang === 'en' ? '33 Products & 29 Customers Synced' : '૩૩ પ્રોડક્ટ્સ & ૨૯ ગ્રાહકો સિંક છે'}</div>
            </div>
          </div>
          <button onclick="app.triggerFirebaseSync()" class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-black shadow-md active:scale-95 transition flex items-center space-x-1.5 flex-shrink-0" style="background-color: #059669 !important; color: #ffffff !important;">
            <span>🔄</span>
            <span>\${this.lang === 'en' ? 'Sync Now' : 'સિંક કરો'}</span>
          </button>
        </div>

        <!-- Active Subscription Plan Status Banner (High Contrast, Resolves Image 2) -->
        <div class="bg-white rounded-3xl p-4 border-2 border-amber-400 shadow-sm flex items-center justify-between gap-3" style="background-color: #ffffff !important;">
          <div class="flex items-center space-x-3.5 min-w-0">
            <div class="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md flex-shrink-0" style="background-color: #d97706 !important; color: #ffffff !important;">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
              </svg>
            </div>
            <div class="min-w-0">
              <div class="flex items-center space-x-2 flex-wrap">
                <span class="text-sm font-black text-slate-900 tracking-tight" style="color: #0f172a !important;">\${isSuperAdmin ? '🛡️ Lifetime Admin' : (activePlan + ' (' + (this.lang === 'en' ? 'Free Trial' : '૨ દિવસ ફ્રી ટ્રાયલ') + ')')}</span>
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black border border-emerald-300" style="background-color: #d1fae5 !important; color: #065f46 !important;">● \${this.lang === 'en' ? 'Active' : 'સક્રિય (Active)'}</span>
              </div>
              <div class="text-xs font-bold text-slate-600 mt-1 truncate" style="color: #475569 !important;">\${this.lang === 'en' ? 'Validity:' : 'વેલિડિટી:'} <span class="font-mono text-amber-700 font-black">\${displayExpiry}</span> \${daysLeftText ? '(\${daysLeftText})' : ''}</div>
            </div>
          </div>
          <button onclick="app.openPackagesModal()" class="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl text-xs font-black shadow-md active:scale-95 transition flex items-center space-x-1.5 flex-shrink-0" style="background-color: #d97706 !important; color: #ffffff !important;">
            <span>👑</span>
            <span>\${this.lang === 'en' ? 'Plans ➔' : 'પ્લાન્સ ➔'}</span>
          </button>
        </div>

        <!-- 4 Grid Square Action Cards`;

code = code.replace(oldBannersRegex, newBanners);

// 5. Order screen scrolling & real-time input (Resolves Image 1)
const oldOrderRenderRegex = /renderOrder\(container, header\) \{[\s\S]*?handleSaveOrderAndGenerateInvoice\(memberId\) \{/;
const newOrderRender = `renderOrder(container, header) {
    if (header) {
      header.innerHTML = \`
        <div class="flex items-center space-x-3">
          <button onclick="app.navigate('dashboard')" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition">←</button>
          <div>
            <h2 class="text-base font-black text-white">\${this.getT('addNewOrder') || (this.lang === 'en' ? 'New Milk Order' : 'નવો દૂધ ઓર્ડર')}</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">\${this.lang === 'en' ? 'Milk Distribution Entry' : 'દૂધ વિતરણ એન્ટ્રી'}</p>
          </div>
        </div>
        <div class="flex items-center space-x-1.5">
          <button onclick="app.openAddMemberModal()" title="Add Customer" class="px-2.5 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-600 border border-emerald-300 text-white text-xs font-bold flex items-center space-x-1 shadow transition active:scale-95">
            <span>+ \${this.getT('customer')}</span>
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
    const selectedMember = this.membersCache.find(m => String(m.id) === String(this.orderState.selectedMemberId)) || this.membersCache[0];
    let grandTotalAmt = 0, grandTotalQty = 0;

    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const q = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      grandTotalQty += q;
      grandTotalAmt += (q * p.rate);
    });

    container.innerHTML = \`
      <div class="space-y-4 pb-36 font-sans">
        <!-- Customer Selector -->
        <div class="bg-white p-4 rounded-3xl border border-[#C6D6E4] shadow-sm space-y-2">
          <label class="block font-bold text-xs text-slate-700">\${this.lang === 'en' ? 'Select Customer / Buyer:' : 'કસ્ટમર / ગ્રાહક પસંદ કરો:'}</label>
          <select onchange="app.orderState.selectedMemberId = this.value; app.render();" class="w-full bg-[#EFF0F0] p-3 rounded-2xl border border-[#C6D6E4] font-black text-sm text-[#0860BC]">
            \${this.membersCache.map(m => \`
              <option value="\${m.id}" \${String(m.id) === String(selectedMember.id) ? 'selected' : ''}>\${m.member_code} - \${m.full_name} (\${m.village || 'Navagam'})</option>
            \`).join('')}
          </select>
        </div>

        <!-- Products Matrix Input List -->
        <div class="space-y-2.5">
          \${this.products.map(p => {
            const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
            const mQty = itm.morning || 0;
            const eQty = itm.evening || 0;
            const lineTotal = (mQty + eQty) * p.rate;
            return \`
              <div class="bg-white p-3.5 rounded-2xl border border-[#C6D6E4] shadow-sm flex items-center justify-between gap-2 transition hover:border-[#0860BC]">
                <div class="flex-1 flex items-center space-x-2.5">
                  <div class="w-12 h-12 rounded-xl bg-sky-50 border border-slate-200 flex items-center justify-center p-1 flex-shrink-0 overflow-hidden shadow-xs">
                    <img src="\${p.image}" alt="\${p.nameGu}" onerror="this.src='images/logo.png'" class="w-full h-full object-contain pointer-events-none" />
                  </div>
                  <div>
                    <div class="font-black text-sm text-slate-900">\${this.getProductName(p)} (\${p.packType})</div>
                    <div class="text-xs text-emerald-700 font-bold flex items-center space-x-2">
                      <span>₹\${p.rate.toFixed(2)} / Ltr</span>
                      <span class="text-slate-400">•</span>
                      <span id="order-line-total-\${p.id}" class="text-[#0860BC] font-black">₹\${lineTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <div class="flex items-center space-x-2">
                  <div>
                    <label class="text-[9px] font-bold text-slate-500 block text-center">☀️ \${this.lang === 'en' ? 'Morn' : 'સવાર'}</label>
                    <input type="number" min="0" step="0.5" value="\${mQty}" oninput="app.updateOrderItemQty(\${p.id}, 'morning', this.value)" class="w-14 p-2 bg-[#EFF0F0] rounded-xl text-center font-bold text-xs border border-slate-300 focus:bg-white focus:border-[#0860BC]">
                  </div>
                  <div>
                    <label class="text-[9px] font-bold text-slate-500 block text-center">🌙 \${this.lang === 'en' ? 'Eve' : 'સાંજ'}</label>
                    <input type="number" min="0" step="0.5" value="\${eQty}" oninput="app.updateOrderItemQty(\${p.id}, 'evening', this.value)" class="w-14 p-2 bg-[#EFF0F0] rounded-xl text-center font-bold text-xs border border-slate-300 focus:bg-white focus:border-[#0860BC]">
                  </div>
                </div>
              </div>
            \`;
          }).join('')}
        </div>

        <!-- Sticky Floating Grand Total Bar (Image 1 Fixed & Non-Blocking) -->
        <div class="sticky bottom-16 z-30 p-4 rounded-3xl shadow-2xl flex items-center justify-between text-white" style="background: linear-gradient(135deg, #0860BC 0%, #0284c7 100%) !important; color: #ffffff !important;">
          <div>
            <div class="text-[10px] font-bold text-sky-100 uppercase tracking-wider">\${this.lang === 'en' ? 'Grand Total' : 'કુલ ઓર્ડર રકમ (GRAND TOTAL)'}</div>
            <div id="order-grand-total-amt" class="text-xl font-black text-white">₹\${grandTotalAmt.toFixed(2)}</div>
            <div id="order-grand-total-qty" class="text-[10px] text-sky-100 font-bold">\${grandTotalQty.toFixed(1)} Litres Total</div>
          </div>
          <button onclick="app.handleSaveOrderAndGenerateInvoice(\${selectedMember.id})" class="px-5 py-3 bg-white hover:bg-sky-50 text-[#0860BC] font-black rounded-2xl text-xs shadow-md active:scale-95 transition flex items-center space-x-1.5">
            <span>🧾</span>
            <span>\${this.lang === 'en' ? 'Save & Create Bill' : 'સેવ & બિલ બનાવો'}</span>
          </button>
        </div>
      </div>
    \`;
  }

  handleSaveOrderAndGenerateInvoice(memberId) {`;

code = code.replace(oldOrderRenderRegex, newOrderRender);

// 6. Customers filter & render (Remove Jama/Baki from every card, add Update button)
const oldFilterCustRegex = /filterCustomers\(\) \{[\s\S]*?promptAddTransaction\(memberId, type = 'jama'\) \{/;
const newFilterCust = `filterCustomers() {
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
        statusBadge = \`<span class="px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border-2 border-emerald-300">\${this.lang === 'en' ? 'Advance: ₹' : 'જમા: ₹'}\${Math.abs(balance).toFixed(0)}</span>\`;
      } else if (isZero) {
        statusBadge = \`<span class="px-3 py-1 rounded-full text-xs font-black bg-slate-100 text-slate-600 border border-slate-300">\${this.lang === 'en' ? 'Balance: 0' : 'બેલેન્સ: 0'}</span>\`;
      } else {
        statusBadge = \`<span class="px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800 border-2 border-amber-300">\${this.lang === 'en' ? 'Due: ₹' : 'બાકી: ₹'}\${balance.toFixed(0)}</span>\`;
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

          <!-- Action Buttons Bar: WhatsApp, Call, Edit / Update Button, and Order Button -->
          <div class="flex items-center justify-between pt-3 border-t border-slate-100 gap-2 flex-wrap">
            <div class="flex items-center space-x-2">
              <a href="tel:\${m.mobile}" class="w-9 h-9 rounded-full bg-sky-50 hover:bg-sky-100 text-[#0860BC] border border-sky-200 flex items-center justify-center transition active:scale-95 text-sm" title="\${this.lang === 'en' ? 'Call' : 'કૉલ'}">
                📞
              </a>
              <button onclick="app.openCustomerWhatsApp('\${m.mobile}', '\${m.full_name}')" class="w-9 h-9 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-200 flex items-center justify-center transition active:scale-95" title="WhatsApp">
                \${whatsappSvg}
              </button>
            </div>
            <div class="flex items-center space-x-2">
              <button onclick="app.openEditMemberModal(\${m.id})" class="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-black shadow-xs active:scale-95 transition flex items-center space-x-1" title="\${this.lang === 'en' ? 'Edit / Update Customer' : 'કસ્ટમર સુધારો'}">
                <span>✏️</span>
                <span>\${this.lang === 'en' ? 'Update' : 'સુધારો'}</span>
              </button>
              <button onclick="app.orderState.selectedMemberId = \${m.id}; app.navigate('order');" class="px-4 py-2 bg-[#0860BC] hover:bg-[#064a93] text-white rounded-xl text-xs font-black shadow transition active:scale-95 flex items-center space-x-1">
                <span>📝</span>
                <span>\${this.lang === 'en' ? 'Order' : 'ઓર્ડર'}</span>
              </button>
            </div>
          </div>

        </div>
      \`;
    }).join("");
  }

  promptAddTransaction(memberId, type = 'jama') {`;

code = code.replace(oldFilterCustRegex, newFilterCust);

// 7. Products renderProducts (Real images, favorite star click instant, update button)
const oldRenderProductsRegex = /renderProducts\(container, header\) \{[\s\S]*?toggleProductFavorite\(productId\) \{[\s\S]*?this\.render\(\);\s*\}/;
const newRenderProducts = `renderProducts(container, header) {
    if (header) {
      header.innerHTML = \`
        <div class="flex items-center space-x-3">
          <button onclick="app.navigate('dashboard')" class="text-white text-xl font-bold p-1 hover:opacity-80 active:scale-95 transition">←</button>
          <div>
            <h2 class="text-base font-black text-white">\${this.getT('product') || (this.lang === 'en' ? 'Product Catalog' : 'પ્રોડક્ટ રેટ લિસ્ટ')}</h2>
            <p class="text-[9.5px] text-sky-100 font-bold">\${this.lang === 'en' ? 'Official 33 Products & Rate Card' : 'ઓફિશિયલ ૩૩ પ્રોડક્ટ્સ & ફેવરિટ ભાવપત્રક'}</p>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <button onclick="app.triggerFirebaseSync()" title="Sync to Firebase" class="px-2.5 py-1.5 rounded-full border border-white/40 text-white text-[11px] font-bold bg-white/10 hover:bg-white/20 transition flex items-center space-x-1">
            <span>☁️ \${this.lang === 'en' ? 'Sync' : 'સિંક'}</span>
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
      <div class="space-y-3.5 pt-1 pb-24 font-sans">
        
        <!-- Header Banner matching PDF Title -->
        <div class="bg-gradient-amrit p-4 rounded-3xl text-white shadow-md" style="background: linear-gradient(135deg, #0860BC 0%, #0284c7 100%) !important; color: #ffffff !important;">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="font-black text-base sm:text-lg tracking-tight">\${this.lang === 'en' ? 'ADD TO FAVORITE – PRODUCT RECORDS' : 'ફેવરિટ પ્રોડક્ટ લિસ્ટ & ભાવપત્રક'}</h3>
              <p class="text-xs text-sky-100 font-bold mt-0.5">\${this.lang === 'en' ? 'All 33 product records with original rates & images' : 'બધા ૩૩ પ્રોડક્ટ રેકોર્ડ્સ • અસલ ફોટો, કોડ અને ભાવ'}</p>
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
              <span>📋 \${this.lang === 'en' ? 'All Records' : 'બધા રેકોર્ડ્સ'} (\${this.products.length})</span>
            </button>
            <button id="fav-count-badge" onclick="app.productFilterTab = 'favorite'; app.render();" class="py-2.5 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 \${filterTab === 'favorite' ? 'bg-amber-500 text-white shadow' : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'}">
              <span>★ \${this.lang === 'en' ? 'Favorites' : 'ફેવરિટ પ્રોડક્ટ્સ'} (\${favCount})</span>
            </button>
          </div>
          <div class="relative">
            <input type="text" value="\${this.productSearchQuery || ''}" oninput="app.productSearchQuery = this.value; app.render();" placeholder="\${this.lang === 'en' ? '🔍 Search product name or code (e.g. TONCP02, TAAZA)...' : '🔍 પ્રોડક્ટનું નામ અથવા કોડ (દા.ત. TONCP02, TAAZA) શોધો...'}" class="w-full bg-[#EFF0F0] py-3 pl-10 pr-4 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0860BC] outline-none">
            <span class="absolute left-3.5 top-3 text-slate-400 text-sm">🔍</span>
          </div>
        </div>

        <!-- 33 Products List with Real Images & Update Button -->
        <div class="space-y-3">
          \${filtered.map((p, idx) => {
            const isFav = !!p.isFavorite;
            return \`
              <div id="product-card-\${p.id}" class="bg-white border-2 \${isFav ? 'border-amber-300 shadow-md' : 'border-[#C6D6E4] shadow-sm'} rounded-3xl p-4 transition hover:border-[#0860BC] relative">
                
                <!-- Top Row: Real Product Image, Code, Title & Favorite Star -->
                <div class="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                  <div class="flex items-center space-x-3">
                    <div class="w-14 h-14 rounded-2xl bg-white border border-slate-200 p-1 flex items-center justify-center flex-shrink-0 shadow-xs overflow-hidden">
                      <img src="\${p.image || 'images/pro1.jpeg'}" alt="\${p.nameGu}" class="w-full h-full object-contain pointer-events-none" onerror="this.src='images/logo.png'">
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
                        \${this.getProductName(p)}
                      </h4>
                      <p class="text-xs text-slate-400 font-semibold">\${this.getProductSubName(p)}</p>
                    </div>
                  </div>

                  <!-- Favorite Star Toggle Button (Instant State Update) -->
                  <button id="star-btn-\${p.id}" onclick="app.toggleProductFavorite(\${p.id}, event)" title="\${isFav ? (this.lang === 'en' ? 'Remove from favorites' : 'ફેવરિટમાંથી હટાવો') : (this.lang === 'en' ? 'Add to favorites' : 'ફેવરિટમાં ઉમેરો')}" class="w-10 h-10 rounded-2xl \${isFav ? 'bg-amber-100 text-amber-500 border-2 border-amber-400' : 'bg-slate-100 text-slate-400 border border-slate-200'} flex items-center justify-center text-2xl font-black transition active:scale-90 shadow-xs hover:scale-105 flex-shrink-0">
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

                <!-- Bottom Action Buttons: Update Button & Add to Order Button -->
                <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span class="text-xs font-bold text-slate-500">Fat: \${p.defaultFat}% • SNF: \${p.defaultSnf}%</span>
                  <div class="flex items-center space-x-2">
                    <button onclick="app.openEditProductModal(\${p.id})" class="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-black shadow-xs active:scale-95 transition flex items-center space-x-1" title="\${this.lang === 'en' ? 'Edit / Update Product' : 'પ્રોડક્ટ સુધારો'}">
                      <span>✏️</span>
                      <span>\${this.lang === 'en' ? 'Update' : 'સુધારો'}</span>
                    </button>
                    <button onclick="app.orderState.items[\${p.id}] = { morning: \${p.qty}, evening: 0 }; app.navigate('order');" class="px-4 py-2 bg-[#0860BC] hover:bg-[#064a93] text-white rounded-xl text-xs font-black shadow transition active:scale-95 flex items-center space-x-1">
                      <span>+</span>
                      <span>\${this.lang === 'en' ? 'Order' : 'ઓર્ડરમાં ઉમેરો'}</span>
                    </button>
                  </div>
                </div>

              </div>
            \`;
          }).join('')}
        </div>

      </div>
    \`;
  }

  toggleProductFavorite(productId, event) {
    if (event) {
      event.stopPropagation();
    }
    const p = this.products.find(x => x.id === productId);
    if (!p) return;
    p.isFavorite = !p.isFavorite;
    this.saveProductsToStorage();
    
    const starBtn = document.getElementById('star-btn-' + productId);
    const cardEl = document.getElementById('product-card-' + productId);
    if (starBtn) {
      starBtn.innerHTML = p.isFavorite ? '★' : '☆';
      if (p.isFavorite) {
        starBtn.className = 'w-10 h-10 rounded-2xl bg-amber-100 text-amber-500 border-2 border-amber-400 flex items-center justify-center text-2xl font-black transition active:scale-90 shadow-xs hover:scale-105 flex-shrink-0';
        if (cardEl) {
          cardEl.classList.add('border-amber-300', 'shadow-md');
          cardEl.classList.remove('border-[#C6D6E4]', 'shadow-sm');
        }
      } else {
        starBtn.className = 'w-10 h-10 rounded-2xl bg-slate-100 text-slate-400 border border-slate-200 flex items-center justify-center text-2xl font-black transition active:scale-90 shadow-xs hover:scale-105 flex-shrink-0';
        if (cardEl) {
          cardEl.classList.remove('border-amber-300', 'shadow-md');
          cardEl.classList.add('border-[#C6D6E4]', 'shadow-sm');
        }
      }
    }

    const toastMsg = p.isFavorite 
      ? (this.lang === 'en' ? '★ Added \'' + p.nameEn + '\' to Favorites!' : '★ \'' + p.nameGu + '\' ફેવરિટમાં ઉમેરાઈ!')
      : (this.lang === 'en' ? 'Removed \'' + p.nameEn + '\' from Favorites' : '\'' + p.nameGu + '\' ફેવરિટમાંથી હટાવાઈ');
    this.showToast(toastMsg, 'info');

    // Sync with backend if available
    try {
      fetch(\`\${this.apiBase}/products/\${productId}/favorite\`, { method: 'POST' }).catch(() => {});
    } catch(e) {}

    if (this.productFilterTab === 'favorite') {
      this.render();
    } else {
      const favBadge = document.getElementById('fav-count-badge');
      if (favBadge) {
        const favCount = this.products.filter(x => x.isFavorite).length;
        favBadge.innerHTML = '<span>★ ' + (this.lang === 'en' ? 'Favorites' : 'ફેવરિટ પ્રોડક્ટ્સ') + ' (' + favCount + ')</span>';
      }
    }
  }`;

code = code.replace(oldRenderProductsRegex, newRenderProducts);

// 8. Update Product Modal Submit button styling
code = code.replace(
  `<span>અપડેટ સાચવો (Save Changes)</span>`,
  `<span>\${this.lang === 'en' ? 'Update Product (Save Changes)' : 'પ્રોડક્ટ અપડેટ કરો (Save Changes)'}</span>`
);

// 9. Update Member Modal Submit button
code = code.replace(
  `<button type="submit" class="flex-1 py-3.5 bg-[#0860BC] hover:bg-[#064a93] text-white font-black rounded-2xl shadow-md text-sm transition active:scale-95">✓ અપડેટ કરો</button>`,
  `<button type="submit" class="flex-1 py-3.5 bg-[#0860BC] hover:bg-[#064a93] text-white font-black rounded-2xl shadow-md text-sm transition active:scale-95">✓ \${this.lang === 'en' ? 'Update Customer' : 'કસ્ટમર અપડેટ કરો'}</button>`
);

fs.writeFileSync(appPath, code, 'utf8');

// Copy directly to android-app assets
const androidAppPath = 'android-app/app/src/main/assets/app.js';
fs.writeFileSync(androidAppPath, code, 'utf8');

console.log('app.js patched successfully for web and android assets!');
