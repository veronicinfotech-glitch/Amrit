const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
let code = fs.readFileSync(appJsPath, 'utf8');

// 1. Fix CRLF normalized replacements
code = code.replace(/\r\n/g, '\n');

// 2. Fix handleSaveOrderAndGenerateInvoice
const oldSaveInvoice = `handleSaveOrderAndGenerateInvoice(memberId) {
    const member = this.membersCache.find(m => String(m.id) === String(memberId)) || this.membersCache[0];`;
const newSaveInvoice = `handleSaveOrderAndGenerateInvoice(memberId) {
    const memId = memberId || this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];`;

if (code.includes(oldSaveInvoice)) {
  code = code.replace(oldSaveInvoice, newSaveInvoice);
  console.log('✅ handleSaveOrderAndGenerateInvoice fixed to use selectedMemberId');
} else {
  console.log('⚠️ oldSaveInvoice pattern not found');
}

// 3. Fix handleEditProductSubmit
const oldEditProd = `  handleEditProductSubmit(id) {
    const p = this.products.find(x => x.id === id);
    if (!p) return;

    p.nameGu = document.getElementById('edit-prod-name-gu')?.value || p.nameGu;
    p.nameEn = document.getElementById('edit-prod-name-en')?.value || p.nameEn;
    p.packType = document.getElementById('edit-prod-pack')?.value || p.packType;
    p.rate = parseFloat(document.getElementById('edit-prod-rate')?.value) || p.rate;
    p.defaultFat = parseFloat(document.getElementById('edit-prod-fat')?.value) || p.defaultFat;
    p.defaultSnf = parseFloat(document.getElementById('edit-prod-snf')?.value) || p.defaultSnf;
    p.image = document.getElementById('edit-prod-img')?.value || p.image;

    localStorage.setItem('amrit_products_cache', JSON.stringify(this.products));
    this.showToast(\`✅ '\${p.nameGu}' સફળતાપૂર્વક અપડેટ થઈ ગયું!\`, 'success');
    this.closeModal();
    this.render();
  }`;

const newEditProd = `  async handleEditProductSubmit(id) {
    const p = this.products.find(x => x.id === id);
    if (!p) return;

    p.nameGu = document.getElementById('edit-prod-name-gu')?.value || p.nameGu;
    p.nameEn = document.getElementById('edit-prod-name-en')?.value || p.nameEn;
    p.packType = document.getElementById('edit-prod-pack')?.value || p.packType;
    p.rate = parseFloat(document.getElementById('edit-prod-rate')?.value) || p.rate;
    p.mrp = p.rate; // Ensure MRP matches the updated rate
    p.defaultFat = parseFloat(document.getElementById('edit-prod-fat')?.value) || p.defaultFat;
    p.defaultSnf = parseFloat(document.getElementById('edit-prod-snf')?.value) || p.defaultSnf;
    p.image = document.getElementById('edit-prod-img')?.value || p.image;

    this.saveProductsToStorage();

    // Persist to backend database SQLite / Firebase
    try {
      await fetch('/api/products/' + id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nameGu: p.nameGu,
          nameEn: p.nameEn,
          packType: p.packType,
          rate: p.rate,
          defaultFat: p.defaultFat,
          defaultSnf: p.defaultSnf,
          image: p.image
        })
      });
    } catch (e) {
      console.warn('Backend update error (offline mode active):', e);
    }

    this.showToast(\`✅ '\${p.nameGu}' (નવો ભાવ: ₹\${p.rate.toFixed(2)}) સફળતાપૂર્વક અપડેટ થયો!\`, 'success');
    this.closeModal();
    this.render();
  }`;

if (code.includes(oldEditProd)) {
  code = code.replace(oldEditProd, newEditProd);
  console.log('✅ handleEditProductSubmit updated');
} else {
  console.log('⚠️ oldEditProd pattern not found');
}

// 4. Update renderProducts & add filterProducts() to fix focus loss while typing
const oldRenderProductsHeader = `  renderProducts(container, header) {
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
                    <button onclick="app.openEditProductModal(\${p.id})" class="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-black shadow-md active:scale-95 transition flex items-center space-x-1.5" title="પ્રોડક્ટ વિગત સુધારો (Update)">
      <span>✏️</span>
      <span>\${this.lang === 'en' ? 'Update' : 'સુધારો (Update)'}</span>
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
  }`;

const newRenderProductsHeader = `  renderProducts(container, header) {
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
    const favCount = this.products.filter(p => p.isFavorite).length;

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

        <!-- Filter Tabs & Search Bar (Focus Preserving) -->
        <div class="bg-white p-3 rounded-2xl border border-[#C6D6E4] shadow-sm space-y-2.5">
          <div class="grid grid-cols-2 gap-2">
            <button id="prod-tab-all" onclick="app.setProductFilterTab('all')" class="py-2.5 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 \${filterTab === 'all' ? 'bg-[#0860BC] text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}">
              <span>📋 \${this.lang === 'en' ? 'All Records' : 'બધા રેકોર્ડ્સ'} (\${this.products.length})</span>
            </button>
            <button id="prod-tab-fav" onclick="app.setProductFilterTab('favorite')" class="py-2.5 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 \${filterTab === 'favorite' ? 'bg-amber-500 text-white shadow' : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'}">
              <span>★ \${this.lang === 'en' ? 'Favorites' : 'ફેવરિટ પ્રોડક્ટ્સ'} (\${favCount})</span>
            </button>
          </div>
          <div class="relative">
            <input type="text" id="product-search-input" value="\${this.productSearchQuery || ''}" oninput="app.filterProductsList(this.value);" placeholder="\${this.lang === 'en' ? '🔍 Search product name or code (e.g. TONCP02, TAAZA)...' : '🔍 પ્રોડક્ટનું નામ અથવા કોડ (દા.ત. TONCP02, TAAZA) શોધો...'}" class="w-full bg-[#EFF0F0] py-3 pl-10 pr-4 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0860BC] outline-none">
            <span class="absolute left-3.5 top-3 text-slate-400 text-sm">🔍</span>
          </div>
        </div>

        <!-- 33 Products List Wrapper (Updated smoothly without destroying search input) -->
        <div id="products-list-wrapper" class="space-y-3"></div>

      </div>
    \`;
    this.filterProductsList(this.productSearchQuery || '');
  }

  setProductFilterTab(tab) {
    this.productFilterTab = tab;
    const allBtn = document.getElementById('prod-tab-all');
    const favBtn = document.getElementById('prod-tab-fav');
    if (allBtn && favBtn) {
      if (tab === 'all') {
        allBtn.className = 'py-2.5 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 bg-[#0860BC] text-white shadow';
        favBtn.className = 'py-2.5 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100';
      } else {
        allBtn.className = 'py-2.5 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200';
        favBtn.className = 'py-2.5 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 bg-amber-500 text-white shadow';
      }
    }
    this.filterProductsList(this.productSearchQuery || '');
  }

  filterProductsList(query) {
    this.productSearchQuery = query;
    const wrapper = document.getElementById('products-list-wrapper');
    if (!wrapper) return;

    const filterTab = this.productFilterTab || 'all';
    const q = (query || '').trim().toLowerCase();

    const filtered = this.products.filter(p => {
      if (filterTab === 'favorite' && !p.isFavorite) return false;
      if (!q) return true;
      return (p.nameGu || '').toLowerCase().includes(q) ||
             (p.nameEn || '').toLowerCase().includes(q) ||
             (p.code || '').toLowerCase().includes(q);
    });

    if (filtered.length === 0) {
      wrapper.innerHTML = \`
        <div class="bg-white p-8 rounded-3xl border border-slate-200 text-center space-y-2">
          <div class="text-3xl">🔍</div>
          <div class="font-black text-slate-800 text-sm">કોઈ પ્રોડક્ટ મળ્યા નથી</div>
          <div class="text-xs text-slate-400">કૃપા કરીને અન્ય નામ અથવા કોડ શોધો.</div>
        </div>
      \`;
      return;
    }

    wrapper.innerHTML = filtered.map((p, idx) => {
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
              <button onclick="app.openEditProductModal(\${p.id})" class="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-black shadow-md active:scale-95 transition flex items-center space-x-1.5" title="પ્રોડક્ટ વિગત સુધારો (Update)">
                <span>✏️</span>
                <span>\${this.lang === 'en' ? 'Update' : 'સુધારો (Update)'}</span>
              </button>
              <button onclick="app.orderState.items[\${p.id}] = { morning: \${p.qty}, evening: 0 }; app.navigate('order');" class="px-4 py-2 bg-[#0860BC] hover:bg-[#064a93] text-white rounded-xl text-xs font-black shadow transition active:scale-95 flex items-center space-x-1">
                <span>+</span>
                <span>\${this.lang === 'en' ? 'Order' : 'ઓર્ડરમાં ઉમેરો'}</span>
              </button>
            </div>
          </div>

        </div>
      \`;
    }).join('');
  }`;

if (code.includes(oldRenderProductsHeader)) {
  code = code.replace(oldRenderProductsHeader, newRenderProductsHeader);
  console.log('✅ renderProducts updated with non-destructive focus-preserving search');
} else {
  console.log('⚠️ oldRenderProductsHeader pattern not found');
}

// 5. Update renderViewOrders & add filterOrdersList() to fix focus loss while typing in orders search
const oldRenderOrders = `        <!-- Search input -->
        <div class="relative">
          <input type="text" placeholder="કસ્ટમર નામ અથવા કોડ શોધો..." value="\${this.ordersFilter.search || ''}" oninput="app.ordersFilter.search = this.value; app.render();" class="w-full bg-[#EFF0F0] py-2.5 pl-9 pr-4 rounded-xl border border-[#C6D6E4] text-xs font-semibold text-slate-800">
          <span class="absolute left-3 top-2.5 text-slate-400 text-sm">🔍</span>
        </div>

        <!-- Orders List -->
        <div class="space-y-2.5">
          \${filtered.map(ord => \`
            <div class="bg-white p-3.5 rounded-2xl border border-[#C6D6E4] shadow-sm flex items-center justify-between">
              <div>
                <div class="font-black text-sm text-[#0860BC]">\${ord.member_code} - \${ord.member_name}</div>
                <div class="text-xs text-slate-600 font-bold mt-0.5">\${ord.product_name} • \${ord.quantity} L • ₹\${ord.amount.toFixed(2)}</div>
                <span class="text-[10px] text-slate-400 font-semibold">\${ord.session === 'morning' ? '☀️ સવાર' : '🌙 સાંજ'} • \${ord.date || 'Today'}</span>
              </div>
              <div class="flex items-center space-x-1.5">
                <button onclick="app.openThermalReceiptModal(\${ord.id})" class="p-2 bg-sky-50 text-[#0860BC] rounded-xl text-xs font-bold" title="View Slip">🧾</button>
                <button onclick="app.shareOrderWhatsApp(\${ord.id})" class="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-xl text-xs font-bold flex items-center justify-center" title="WhatsApp Share"><img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain" /></button>
                <button onclick="app.renderViewInvoiceModal(\${ord.member_id})" class="px-2.5 py-1.5 bg-[#0860BC] text-white rounded-xl text-xs font-black" title="Tax Invoice">બિલ</button>
              </div>
            </div>
          \`).join('')}
        </div>
      </div>
    \`;
  }`;

const newRenderOrders = `        <!-- Search input (Focus Preserving) -->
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

if (code.includes(oldRenderOrders)) {
  code = code.replace(oldRenderOrders, newRenderOrders);
  console.log('✅ renderViewOrders updated with focus-preserving search');
} else {
  console.log('⚠️ oldRenderOrders pattern not found');
}

fs.writeFileSync(appJsPath, code, 'utf8');
console.log('Successfully completed search and product updates.');
