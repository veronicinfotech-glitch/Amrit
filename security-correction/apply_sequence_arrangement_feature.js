const fs = require('fs');
const path = require('path');

const appPath = path.resolve('E:/Amrit/Amrit/frontend/public/app.js');
let code = fs.readFileSync(appPath, 'utf8');

console.log(`Initial app.js length: ${code.length}`);

// =========================================================================
// 1. Add preference & sequence methods after getActiveStateKey()
// =========================================================================
const targetActiveKey = `  getActiveStateKey() {
    const distId = this.getDistributorId ? this.getDistributorId() : 'default';
    return \`amrit_products_active_state_\${distId}\`;
  }`;

const sequenceMethods = `  getActiveStateKey() {
    const distId = this.getDistributorId ? this.getDistributorId() : 'default';
    return \`amrit_products_active_state_\${distId}\`;
  }

  getProductOrderKey(distId = null) {
    const dId = distId || (this.getDistributorId ? this.getDistributorId() : 'default');
    return \`amrit_product_order_\${dId}\`;
  }

  getCustomerOrderKey(distId = null) {
    const dId = distId || (this.getDistributorId ? this.getDistributorId() : 'default');
    return \`amrit_customer_order_\${dId}\`;
  }

  getProductOrder(distId = null) {
    try {
      const key = this.getProductOrderKey(distId);
      const val = localStorage.getItem(key);
      if (val) {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed)) return parsed.map(Number).filter(n => !isNaN(n));
      }
    } catch (e) { }
    return null;
  }

  setProductOrder(orderArray, distId = null, syncCloud = true) {
    try {
      const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
      if (!dId || dId === 'DIST-DEMO') return;
      const key = this.getProductOrderKey(dId);
      const cleanArray = Array.isArray(orderArray) ? orderArray.map(Number).filter(n => !isNaN(n)) : [];
      localStorage.setItem(key, JSON.stringify(cleanArray));
      this.applyCustomProductOrder();
      if (syncCloud) {
        this.syncPreferencesToCloud(dId);
      }
    } catch (e) { }
  }

  resetProductOrder(distId = null, syncCloud = true) {
    try {
      const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
      if (dId && dId !== 'DIST-DEMO') {
        localStorage.removeItem(this.getProductOrderKey(dId));
        this.applyCustomProductOrder();
        if (syncCloud) {
          this.syncPreferencesToCloud(dId);
        }
      }
    } catch (e) { }
  }

  applyCustomProductOrder() {
    try {
      if (!Array.isArray(this.products) || this.products.length === 0) return;
      const dId = this.getDistributorId ? this.getDistributorId() : null;
      if (!dId || dId === 'DIST-DEMO') return;
      const savedOrder = this.getProductOrder(dId);
      if (!savedOrder || savedOrder.length === 0) {
        // Default ordering: canonical default IDs (1..33) first, then custom products by ID
        this.products.sort((a, b) => {
          const aCustom = (a.is_custom === true || Number(a.id) > 33);
          const bCustom = (b.is_custom === true || Number(b.id) > 33);
          if (aCustom !== bCustom) return aCustom ? 1 : -1;
          return Number(a.id) - Number(b.id);
        });
        return;
      }
      const rankMap = new Map();
      savedOrder.forEach((id, idx) => rankMap.set(Number(id), idx));

      this.products.sort((a, b) => {
        const idA = Number(a.id);
        const idB = Number(b.id);
        const rankA = rankMap.has(idA) ? rankMap.get(idA) : (100000 + idA);
        const rankB = rankMap.has(idB) ? rankMap.get(idB) : (100000 + idB);
        return rankA - rankB;
      });
    } catch (e) { }
  }

  getCustomerOrder(distId = null) {
    try {
      const key = this.getCustomerOrderKey(distId);
      const val = localStorage.getItem(key);
      if (val) {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed)) return parsed.map(String).filter(s => s && s.length > 0);
      }
    } catch (e) { }
    return null;
  }

  setCustomerOrder(orderArray, distId = null, syncCloud = true) {
    try {
      const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
      if (!dId || dId === 'DIST-DEMO') return;
      const key = this.getCustomerOrderKey(dId);
      const cleanArray = Array.isArray(orderArray) ? orderArray.map(String).filter(s => s && s.length > 0) : [];
      localStorage.setItem(key, JSON.stringify(cleanArray));
      this.applyCustomCustomerOrder();
      if (syncCloud) {
        this.syncPreferencesToCloud(dId);
      }
    } catch (e) { }
  }

  resetCustomerOrder(distId = null, syncCloud = true) {
    try {
      const dId = distId || (this.getDistributorId ? this.getDistributorId() : null);
      if (dId && dId !== 'DIST-DEMO') {
        localStorage.removeItem(this.getCustomerOrderKey(dId));
        this.applyCustomCustomerOrder();
        if (syncCloud) {
          this.syncPreferencesToCloud(dId);
        }
      }
    } catch (e) { }
  }

  applyCustomCustomerOrder() {
    try {
      if (!Array.isArray(this.membersCache) || this.membersCache.length === 0) return;
      const dId = this.getDistributorId ? this.getDistributorId() : null;
      if (!dId || dId === 'DIST-DEMO') return;
      const savedOrder = this.getCustomerOrder(dId);
      if (!savedOrder || savedOrder.length === 0) {
        // Default ordering: by customer ID numeric order (1..29)
        this.membersCache.sort((a, b) => (parseInt(a.id, 10) || 0) - (parseInt(b.id, 10) || 0));
        return;
      }
      const rankMap = new Map();
      savedOrder.forEach((id, idx) => rankMap.set(String(id), idx));

      this.membersCache.sort((a, b) => {
        const idA = String(a.id);
        const idB = String(b.id);
        const numA = parseInt(a.id, 10) || 0;
        const numB = parseInt(b.id, 10) || 0;
        const rankA = rankMap.has(idA) ? rankMap.get(idA) : (100000 + numA);
        const rankB = rankMap.has(idB) ? rankMap.get(idB) : (100000 + numB);
        return rankA - rankB;
      });
    } catch (e) { }
  }

  async syncPreferencesToCloud(distId) {
    if (!distId || distId === 'DIST-DEMO') return;
    const prodOrder = this.getProductOrder(distId);
    const custOrder = this.getCustomerOrder(distId);
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        const payload = {
          distributor_id: distId,
          product_order: prodOrder || [],
          customer_order: custOrder || [],
          updated_at: firebase.firestore.FieldValue.serverTimestamp()
        };
        await db.collection('settings').doc(\`\${distId}_preferences\`).set(payload, { merge: true }).catch(() => {});
        try {
          await db.collection('distributor_preferences').doc(distId).set(payload, { merge: true }).catch(() => {});
        } catch (e) {}
        localStorage.removeItem(\`amrit_preferences_pending_\${distId}\`);
      } catch (err) {
        localStorage.setItem(\`amrit_preferences_pending_\${distId}\`, 'true');
      }
    } else {
      localStorage.setItem(\`amrit_preferences_pending_\${distId}\`, 'true');
    }
  }

  async fetchPreferencesFromCloud(distId) {
    if (!distId || distId === 'DIST-DEMO') return;
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        let snap = null;
        try {
          snap = await db.collection('settings').doc(\`\${distId}_preferences\`).get();
        } catch (e) {}
        if (!snap || !snap.exists) {
          try {
            snap = await db.collection('distributor_preferences').doc(distId).get();
          } catch (e) {}
        }
        if (snap && snap.exists) {
          const data = snap.data();
          if (data) {
            let updated = false;
            if (Array.isArray(data.product_order) && data.product_order.length > 0) {
              localStorage.setItem(this.getProductOrderKey(distId), JSON.stringify(data.product_order));
              updated = true;
            }
            if (Array.isArray(data.customer_order) && data.customer_order.length > 0) {
              localStorage.setItem(this.getCustomerOrderKey(distId), JSON.stringify(data.customer_order));
              updated = true;
            }
            if (updated) {
              this.applyCustomProductOrder();
              this.applyCustomCustomerOrder();
            }
          }
        }
      } catch (err) {
        console.warn('[Fetch Preferences Notice]', err.message);
      }
    }
  }

  // --- Product Sequence UI Modal ---
  openArrangeProductsModal() {
    const distId = this.getDistributorId ? this.getDistributorId() : null;
    if (!distId || distId === 'DIST-DEMO') {
      this.showToast(this.lang === 'en' ? 'Please login as distributor to arrange products' : 'પ્રોડક્ટ ક્રમ ગોઠવવા માટે ડિસ્ટ્રિબ્યુટર તરીકે લૉગિન કરો', 'error');
      return;
    }
    this._arrangeProductsList = (this.products || []).map(p => ({ ...p }));
    this._arrangeProductsDirty = false;
    this._draggedProdIndex = null;

    const modalHtml = \`
      <div class="p-4 sm:p-5 w-full max-w-xl mx-auto flex flex-col font-sans text-left bg-white rounded-3xl overflow-hidden shadow-2xl" style="max-height: 90vh;">
        <!-- Top Bar -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 flex-shrink-0">
          <div class="flex items-center space-x-2.5">
            <div class="w-10 h-10 rounded-2xl bg-[#0860BC] text-white flex items-center justify-center font-black text-lg shadow-md">
              ↕️
            </div>
            <div>
              <div class="flex items-center space-x-2">
                <h3 class="font-black text-slate-900 text-base leading-tight">
                  \${this.lang === 'en' ? 'Arrange Product Sequence' : 'પ્રોડક્ટ ક્રમ ગોઠવો'}
                </h3>
                <span id="arrange-prods-dirty-badge" class="hidden px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-black rounded-md border border-amber-300">
                  ⚠️ \${this.lang === 'en' ? 'Unsaved' : 'સેવ બાકી'}
                </span>
              </div>
              <p class="text-[11px] text-slate-500 font-bold mt-0.5">
                \${this.lang === 'en' ? 'Set custom display order for order entry & tempo sheet' : 'ઓર્ડર એન્ટ્રી અને ટેમ્પો શીટ માટે ઉત્પાદનોનો ક્રમ ગોઠવો'}
              </p>
            </div>
          </div>
          <button onclick="app.closeArrangeProductsModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-black flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>

        <!-- Instructions Bar -->
        <div class="py-2.5 px-3 bg-sky-50 border border-sky-100 rounded-2xl my-2.5 flex items-center justify-between text-xs font-bold text-sky-900 flex-shrink-0">
          <div class="flex items-center space-x-1.5">
            <span>👆</span>
            <span>\${this.lang === 'en' ? 'Move items using ▲ / ▼ or drag handles' : 'ક્રમ બદલવા ▲ / ▼ બટન દબાવો અથવા પકડીને ખસેડો'}</span>
          </div>
          <span class="px-2 py-0.5 bg-white rounded-lg text-[10.5px] font-black text-[#0860BC] shadow-2xs">
            \${this._arrangeProductsList.length} \${this.lang === 'en' ? 'Products' : 'પ્રોડક્ટ્સ'}
          </span>
        </div>

        <!-- Scrollable List of Items -->
        <div id="arrange-products-list-wrapper" class="flex-1 overflow-y-auto space-y-2 pr-1 my-1">
          \${this.renderArrangeProductsListHtml()}
        </div>

        <!-- Action Footer -->
        <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-shrink-0 mt-2">
          <button type="button" onclick="app.resetArrangeProductsToDefault()" class="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-xl text-xs font-black transition active:scale-95 flex items-center space-x-1" title="\${this.lang === 'en' ? 'Reset to Default Order' : 'મૂળ ક્રમ પર લાવો'}">
            <span>↺</span>
            <span>\${this.lang === 'en' ? 'Reset Default' : 'મૂળ ક્રમ'}</span>
          </button>
          <div class="flex items-center space-x-2">
            <button type="button" onclick="app.closeArrangeProductsModal()" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition active:scale-95">
              \${this.lang === 'en' ? 'Cancel' : 'રદ કરો'}
            </button>
            <button type="button" onclick="app.saveArrangeProducts()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md transition active:scale-95 flex items-center space-x-1.5 cursor-pointer">
              <span>✓</span>
              <span>\${this.lang === 'en' ? 'Save Sequence' : 'ક્રમ સેવ કરો'}</span>
            </button>
          </div>
        </div>
      </div>
    \`;
    this.openModal(modalHtml);
  }

  renderArrangeProductsListHtml() {
    if (!this._arrangeProductsList || this._arrangeProductsList.length === 0) {
      return \`<div class="p-6 text-center text-slate-400 font-bold text-xs">\${this.lang === 'en' ? 'No products to arrange' : 'ગોઠવવા માટે કોઈ પ્રોડક્ટ નથી'}</div>\`;
    }
    const len = this._arrangeProductsList.length;
    return this._arrangeProductsList.map((p, idx) => {
      const isCustom = (p.is_custom === true || Number(p.id) > 33);
      const isActive = (p.is_active !== false);
      const name = this.getProductName(p);
      const size = p.packet_size || p.baseQuantity || 24;

      return \`
        <div class="arrange-product-item bg-white p-2.5 rounded-2xl border \${isActive ? 'border-slate-200' : 'border-slate-200 opacity-60 bg-slate-50'} hover:border-[#0860BC] shadow-xs flex items-center justify-between gap-2 transition select-none"
             draggable="true"
             ondragstart="app.handleArrangeProductDragStart(event, \${idx})"
             ondragover="app.handleArrangeProductDragOver(event)"
             ondrop="app.handleArrangeProductDrop(event, \${idx})"
             data-index="\${idx}">
          <!-- Drag Handle & Index Badge -->
          <div class="flex items-center space-x-2.5 min-w-0 flex-1">
            <div class="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-700 text-lg px-1 font-bold select-none" title="Drag to reorder">
              ⠿
            </div>
            <span class="w-6 h-6 rounded-lg bg-slate-100 text-slate-700 font-black text-[11px] flex items-center justify-center border border-slate-300 flex-shrink-0">
              \${idx + 1}
            </span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center space-x-1.5 flex-wrap">
                <span class="font-black text-slate-900 text-xs sm:text-sm truncate">\${name}</span>
                \${isCustom ? \`<span class="px-1.5 py-0.2 bg-purple-100 text-purple-800 text-[9px] font-black rounded border border-purple-200">ખાનગી</span>\` : ''}
                \${!isActive ? \`<span class="px-1.5 py-0.2 bg-slate-200 text-slate-600 text-[9px] font-bold rounded">બંધ</span>\` : ''}
              </div>
              <div class="text-[10px] text-slate-500 font-bold truncate mt-0.5">
                ID: \${p.id} • \${size} pkts/crate • ₹\${p.rate || p.selling_price || 0}
              </div>
            </div>
          </div>

          <!-- Move Up & Down Buttons -->
          <div class="flex items-center space-x-1 flex-shrink-0">
            <button type="button"
                    onclick="app.moveArrangeProductUp(\${idx})"
                    \${idx === 0 ? 'disabled' : ''}
                    class="w-7 h-7 rounded-xl \${idx === 0 ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-sky-50 text-[#0860BC] hover:bg-sky-100 active:scale-90 cursor-pointer border border-sky-200'} font-black text-xs flex items-center justify-center transition"
                    title="\${this.lang === 'en' ? 'Move Up' : 'ઉપર ખસેડો'}">
              ▲
            </button>
            <button type="button"
                    onclick="app.moveArrangeProductDown(\${idx})"
                    \${idx === len - 1 ? 'disabled' : ''}
                    class="w-7 h-7 rounded-xl \${idx === len - 1 ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-sky-50 text-[#0860BC] hover:bg-sky-100 active:scale-90 cursor-pointer border border-sky-200'} font-black text-xs flex items-center justify-center transition"
                    title="\${this.lang === 'en' ? 'Move Down' : 'નીચે ખસેડો'}">
              ▼
            </button>
          </div>
        </div>
      \`;
    }).join('');
  }

  moveArrangeProductUp(index) {
    if (!this._arrangeProductsList || index <= 0) return;
    const temp = this._arrangeProductsList[index];
    this._arrangeProductsList[index] = this._arrangeProductsList[index - 1];
    this._arrangeProductsList[index - 1] = temp;
    this.markArrangeProductsDirty();
    this.refreshArrangeProductsListDom();
  }

  moveArrangeProductDown(index) {
    if (!this._arrangeProductsList || index >= this._arrangeProductsList.length - 1) return;
    const temp = this._arrangeProductsList[index];
    this._arrangeProductsList[index] = this._arrangeProductsList[index + 1];
    this._arrangeProductsList[index + 1] = temp;
    this.markArrangeProductsDirty();
    this.refreshArrangeProductsListDom();
  }

  handleArrangeProductDragStart(e, index) {
    this._draggedProdIndex = index;
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(index));
    }
  }

  handleArrangeProductDragOver(e) {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
  }

  handleArrangeProductDrop(e, targetIndex) {
    e.preventDefault();
    const sourceIndex = (this._draggedProdIndex !== null) ? this._draggedProdIndex : (e.dataTransfer ? parseInt(e.dataTransfer.getData('text/plain'), 10) : null);
    if (sourceIndex === null || isNaN(sourceIndex) || sourceIndex === targetIndex) return;
    if (!this._arrangeProductsList) return;

    const [moved] = this._arrangeProductsList.splice(sourceIndex, 1);
    this._arrangeProductsList.splice(targetIndex, 0, moved);
    this._draggedProdIndex = null;
    this.markArrangeProductsDirty();
    this.refreshArrangeProductsListDom();
  }

  markArrangeProductsDirty() {
    this._arrangeProductsDirty = true;
    const badge = document.getElementById('arrange-prods-dirty-badge');
    if (badge) badge.classList.remove('hidden');
  }

  refreshArrangeProductsListDom() {
    const wrapper = document.getElementById('arrange-products-list-wrapper');
    if (wrapper) wrapper.innerHTML = this.renderArrangeProductsListHtml();
  }

  saveArrangeProducts() {
    if (!this._arrangeProductsList) return;
    const distId = this.getDistributorId ? this.getDistributorId() : null;
    if (!distId || distId === 'DIST-DEMO') return;

    const newOrder = this._arrangeProductsList.map(p => Number(p.id));
    this.setProductOrder(newOrder, distId, true);
    this._arrangeProductsDirty = false;
    this._arrangeProductsList = null;
    this.closeModal();

    if (this.currentScreen === 'products') {
      this.filterProductsList(this.productSearchQuery || '');
    } else if (this.currentScreen === 'order') {
      this.render();
    }
    this.showToast(this.lang === 'en' ? 'Product sequence saved successfully!' : 'પ્રોડક્ટ ક્રમ સફળતાપૂર્વક સાચવવામાં આવ્યો!', 'success');
  }

  resetArrangeProductsToDefault() {
    const distId = this.getDistributorId ? this.getDistributorId() : null;
    if (!distId || distId === 'DIST-DEMO') return;

    if (!confirm(this.lang === 'en' ? 'Reset product sequence to default order?' : 'શું તમે પ્રોડક્ટ ક્રમ મૂળ ડિફોલ્ટ સ્થિતિમાં પાછો લાવવા માંગો છો?')) return;

    this.resetProductOrder(distId, true);
    this._arrangeProductsDirty = false;
    this._arrangeProductsList = null;
    this.closeModal();

    if (this.currentScreen === 'products') {
      this.filterProductsList(this.productSearchQuery || '');
    } else if (this.currentScreen === 'order') {
      this.render();
    }
    this.showToast(this.lang === 'en' ? 'Product sequence reset to default.' : 'પ્રોડક્ટ ક્રમ મૂળ ડિફોલ્ટ સેટ કરવામાં આવ્યો.', 'info');
  }

  closeArrangeProductsModal() {
    if (this._arrangeProductsDirty) {
      if (!confirm(this.lang === 'en' ? 'You have unsaved changes. Discard changes?' : 'તમારા ફેરફારો સેવ થયા નથી. શું તમે ખરેખર બંધ કરવા માંગો છો?')) {
        return;
      }
    }
    this._arrangeProductsDirty = false;
    this._arrangeProductsList = null;
    this.closeModal();
  }

  // --- Customer Sequence UI Modal ---
  openArrangeCustomersModal() {
    const distId = this.getDistributorId ? this.getDistributorId() : null;
    if (!distId || distId === 'DIST-DEMO') {
      this.showToast(this.lang === 'en' ? 'Please login as distributor to arrange customers' : 'ગ્રાહક ક્રમ ગોઠવવા માટે ડિસ્ટ્રિબ્યુટર તરીકે લૉગિન કરો', 'error');
      return;
    }
    this._arrangeCustomersList = (this.membersCache || []).map(m => ({ ...m }));
    this._arrangeCustomersDirty = false;
    this._draggedCustIndex = null;

    const modalHtml = \`
      <div class="p-4 sm:p-5 w-full max-w-xl mx-auto flex flex-col font-sans text-left bg-white rounded-3xl overflow-hidden shadow-2xl" style="max-height: 90vh;">
        <!-- Top Bar -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 flex-shrink-0">
          <div class="flex items-center space-x-2.5">
            <div class="w-10 h-10 rounded-2xl bg-[#0860BC] text-white flex items-center justify-center font-black text-lg shadow-md">
              ↕️
            </div>
            <div>
              <div class="flex items-center space-x-2">
                <h3 class="font-black text-slate-900 text-base leading-tight">
                  \${this.lang === 'en' ? 'Arrange Customer Sequence' : 'ગ્રાહક ક્રમ ગોઠવો'}
                </h3>
                <span id="arrange-cust-dirty-badge" class="hidden px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-black rounded-md border border-amber-300">
                  ⚠️ \${this.lang === 'en' ? 'Unsaved' : 'સેવ બાકી'}
                </span>
              </div>
              <p class="text-[11px] text-slate-500 font-bold mt-0.5">
                \${this.lang === 'en' ? 'Set delivery route order for customer lists & tempo sheets' : 'ડિલિવરી રૂટ અને ટેમ્પો શીટ માટે ગ્રાહકોનો યોગ્ય ક્રમ ગોઠવો'}
              </p>
            </div>
          </div>
          <button onclick="app.closeArrangeCustomersModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-black flex items-center justify-center text-sm transition active:scale-95">✕</button>
        </div>

        <!-- Instructions Bar -->
        <div class="py-2.5 px-3 bg-sky-50 border border-sky-100 rounded-2xl my-2.5 flex items-center justify-between text-xs font-bold text-sky-900 flex-shrink-0">
          <div class="flex items-center space-x-1.5">
            <span>🚚</span>
            <span>\${this.lang === 'en' ? 'Move customers using ▲ / ▼ or drag handles' : 'રૂટ ક્રમ બદલવા ▲ / ▼ બટન દબાવો અથવા ડ્રેગ કરો'}</span>
          </div>
          <span class="px-2 py-0.5 bg-white rounded-lg text-[10.5px] font-black text-[#0860BC] shadow-2xs">
            \${this._arrangeCustomersList.length} \${this.lang === 'en' ? 'Customers' : 'ગ્રાહકો'}
          </span>
        </div>

        <!-- Scrollable List of Items -->
        <div id="arrange-customers-list-wrapper" class="flex-1 overflow-y-auto space-y-2 pr-1 my-1">
          \${this.renderArrangeCustomersListHtml()}
        </div>

        <!-- Action Footer -->
        <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-shrink-0 mt-2">
          <button type="button" onclick="app.resetArrangeCustomersToDefault()" class="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-xl text-xs font-black transition active:scale-95 flex items-center space-x-1" title="\${this.lang === 'en' ? 'Reset to Default Order' : 'મૂળ ક્રમ પર લાવો'}">
            <span>↺</span>
            <span>\${this.lang === 'en' ? 'Reset Default' : 'મૂળ ક્રમ'}</span>
          </button>
          <div class="flex items-center space-x-2">
            <button type="button" onclick="app.closeArrangeCustomersModal()" class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition active:scale-95">
              \${this.lang === 'en' ? 'Cancel' : 'રદ કરો'}
            </button>
            <button type="button" onclick="app.saveArrangeCustomers()" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md transition active:scale-95 flex items-center space-x-1.5 cursor-pointer">
              <span>✓</span>
              <span>\${this.lang === 'en' ? 'Save Sequence' : 'ક્રમ સેવ કરો'}</span>
            </button>
          </div>
        </div>
      </div>
    \`;
    this.openModal(modalHtml);
  }

  renderArrangeCustomersListHtml() {
    if (!this._arrangeCustomersList || this._arrangeCustomersList.length === 0) {
      return \`<div class="p-6 text-center text-slate-400 font-bold text-xs">\${this.lang === 'en' ? 'No customers to arrange' : 'ગોઠવવા માટે કોઈ ગ્રાહક નથી'}</div>\`;
    }
    const len = this._arrangeCustomersList.length;
    return this._arrangeCustomersList.map((m, idx) => {
      const shift = this.getCustomerShift(m);
      const shiftBadge = shift === 'both' ? '☀️🌙 સ+બ' : (shift === 'સ' ? '☀️ સવાર' : (shift === 'બ' ? '🌙 સાંજ' : '⚪ અનિયુક્ત'));
      const balance = parseFloat(m.balance || m.current_balance || 0);

      return \`
        <div class="arrange-customer-item bg-white p-2.5 rounded-2xl border border-slate-200 hover:border-[#0860BC] shadow-xs flex items-center justify-between gap-2 transition select-none"
             draggable="true"
             ondragstart="app.handleArrangeCustomerDragStart(event, \${idx})"
             ondragover="app.handleArrangeCustomerDragOver(event)"
             ondrop="app.handleArrangeCustomerDrop(event, \${idx})"
             data-index="\${idx}">
          <!-- Drag Handle & Index Badge -->
          <div class="flex items-center space-x-2.5 min-w-0 flex-1">
            <div class="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-700 text-lg px-1 font-bold select-none" title="Drag to reorder">
              ⠿
            </div>
            <span class="w-6 h-6 rounded-lg bg-slate-100 text-slate-700 font-black text-[11px] flex items-center justify-center border border-slate-300 flex-shrink-0">
              \${idx + 1}
            </span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center space-x-1.5 flex-wrap">
                <span class="font-black text-slate-900 text-xs sm:text-sm truncate">\${m.full_name}</span>
                <span class="px-1.5 py-0.2 bg-sky-100 text-sky-800 text-[9px] font-black rounded">\${shiftBadge}</span>
                \${m.village ? \`<span class="text-[10px] text-slate-400 font-bold truncate">(\${m.village})</span>\` : ''}
              </div>
              <div class="text-[10px] text-slate-500 font-bold truncate mt-0.5">
                \${m.member_code} • \${m.mobile || 'No Mobile'} • \${balance > 0.01 ? \`<span class="text-rose-600 font-bold">બાકી: ₹\${balance.toFixed(0)}</span>\` : '<span class="text-emerald-700 font-bold">સરભર (₹0)</span>'}
              </div>
            </div>
          </div>

          <!-- Move Up & Down Buttons -->
          <div class="flex items-center space-x-1 flex-shrink-0">
            <button type="button"
                    onclick="app.moveArrangeCustomerUp(\${idx})"
                    \${idx === 0 ? 'disabled' : ''}
                    class="w-7 h-7 rounded-xl \${idx === 0 ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-sky-50 text-[#0860BC] hover:bg-sky-100 active:scale-90 cursor-pointer border border-sky-200'} font-black text-xs flex items-center justify-center transition"
                    title="\${this.lang === 'en' ? 'Move Up' : 'ઉપર ખસેડો'}">
              ▲
            </button>
            <button type="button"
                    onclick="app.moveArrangeCustomerDown(\${idx})"
                    \${idx === len - 1 ? 'disabled' : ''}
                    class="w-7 h-7 rounded-xl \${idx === len - 1 ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-sky-50 text-[#0860BC] hover:bg-sky-100 active:scale-90 cursor-pointer border border-sky-200'} font-black text-xs flex items-center justify-center transition"
                    title="\${this.lang === 'en' ? 'Move Down' : 'નીચે ખસેડો'}">
              ▼
            </button>
          </div>
        </div>
      \`;
    }).join('');
  }

  moveArrangeCustomerUp(index) {
    if (!this._arrangeCustomersList || index <= 0) return;
    const temp = this._arrangeCustomersList[index];
    this._arrangeCustomersList[index] = this._arrangeCustomersList[index - 1];
    this._arrangeCustomersList[index - 1] = temp;
    this.markArrangeCustomersDirty();
    this.refreshArrangeCustomersListDom();
  }

  moveArrangeCustomerDown(index) {
    if (!this._arrangeCustomersList || index >= this._arrangeCustomersList.length - 1) return;
    const temp = this._arrangeCustomersList[index];
    this._arrangeCustomersList[index] = this._arrangeCustomersList[index + 1];
    this._arrangeCustomersList[index + 1] = temp;
    this.markArrangeCustomersDirty();
    this.refreshArrangeCustomersListDom();
  }

  handleArrangeCustomerDragStart(e, index) {
    this._draggedCustIndex = index;
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(index));
    }
  }

  handleArrangeCustomerDragOver(e) {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
  }

  handleArrangeCustomerDrop(e, targetIndex) {
    e.preventDefault();
    const sourceIndex = (this._draggedCustIndex !== null) ? this._draggedCustIndex : (e.dataTransfer ? parseInt(e.dataTransfer.getData('text/plain'), 10) : null);
    if (sourceIndex === null || isNaN(sourceIndex) || sourceIndex === targetIndex) return;
    if (!this._arrangeCustomersList) return;

    const [moved] = this._arrangeCustomersList.splice(sourceIndex, 1);
    this._arrangeCustomersList.splice(targetIndex, 0, moved);
    this._draggedCustIndex = null;
    this.markArrangeCustomersDirty();
    this.refreshArrangeCustomersListDom();
  }

  markArrangeCustomersDirty() {
    this._arrangeCustomersDirty = true;
    const badge = document.getElementById('arrange-cust-dirty-badge');
    if (badge) badge.classList.remove('hidden');
  }

  refreshArrangeCustomersListDom() {
    const wrapper = document.getElementById('arrange-customers-list-wrapper');
    if (wrapper) wrapper.innerHTML = this.renderArrangeCustomersListHtml();
  }

  saveArrangeCustomers() {
    if (!this._arrangeCustomersList) return;
    const distId = this.getDistributorId ? this.getDistributorId() : null;
    if (!distId || distId === 'DIST-DEMO') return;

    const newOrder = this._arrangeCustomersList.map(m => String(m.id));
    this.setCustomerOrder(newOrder, distId, true);
    this._arrangeCustomersDirty = false;
    this._arrangeCustomersList = null;
    this.closeModal();

    if (this.currentScreen === 'customers') {
      this.filterCustomers();
    } else if (this.currentScreen === 'dashboard') {
      const wrapper = document.getElementById('home-customers-list-wrapper');
      if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
    } else if (this.currentScreen === 'order') {
      this.render();
    }
    this.showToast(this.lang === 'en' ? 'Customer sequence saved successfully!' : 'ગ્રાહક ક્રમ સફળતાપૂર્વક સાચવવામાં આવ્યો!', 'success');
  }

  resetArrangeCustomersToDefault() {
    const distId = this.getDistributorId ? this.getDistributorId() : null;
    if (!distId || distId === 'DIST-DEMO') return;

    if (!confirm(this.lang === 'en' ? 'Reset customer sequence to default order?' : 'શું તમે ગ્રાહક ક્રમ મૂળ ડિફોલ્ટ સ્થિતિમાં પાછો લાવવા માંગો છો?')) return;

    this.resetCustomerOrder(distId, true);
    this._arrangeCustomersDirty = false;
    this._arrangeCustomersList = null;
    this.closeModal();

    if (this.currentScreen === 'customers') {
      this.filterCustomers();
    } else if (this.currentScreen === 'dashboard') {
      const wrapper = document.getElementById('home-customers-list-wrapper');
      if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
    } else if (this.currentScreen === 'order') {
      this.render();
    }
    this.showToast(this.lang === 'en' ? 'Customer sequence reset to default.' : 'ગ્રાહક ક્રમ મૂળ ડિફોલ્ટ સેટ કરવામાં આવ્યો.', 'info');
  }

  closeArrangeCustomersModal() {
    if (this._arrangeCustomersDirty) {
      if (!confirm(this.lang === 'en' ? 'You have unsaved changes. Discard changes?' : 'તમારા ફેરફારો સેવ થયા નથી. શું તમે ખરેખર બંધ કરવા માંગો છો?')) {
        return;
      }
    }
    this._arrangeCustomersDirty = false;
    this._arrangeCustomersList = null;
    this.closeModal();
  }`;

if (!code.includes(targetActiveKey)) {
  console.error("Could not find targetActiveKey!");
  process.exit(1);
}
code = code.replace(targetActiveKey, sequenceMethods);
console.log("✓ Added sequence and UI methods");

// =========================================================================
// 2. Call this.applyCustomProductOrder() in loadProductsFromStorage()
// =========================================================================
const targetStepE = `      // Step E: Composite visible products = shared defaults + custom products of authenticated distributor
      this.products = [...baseProds.map(p => this.normalizeProductRecord(p)), ...customProds];
      return this.products;`;

const replacementStepE = `      // Step E: Composite visible products = shared defaults + custom products of authenticated distributor
      this.products = [...baseProds.map(p => this.normalizeProductRecord(p)), ...customProds];
      this.applyCustomProductOrder();
      return this.products;`;

if (!code.includes(targetStepE)) {
  console.error("Could not find targetStepE!");
  process.exit(1);
}
code = code.replace(targetStepE, replacementStepE);
console.log("✓ Updated loadProductsFromStorage with applyCustomProductOrder");

// =========================================================================
// 3. Call this.applyCustomCustomerOrder() in initUserScopedData()
// =========================================================================
const targetLoadedMembers = `    if (loadedMembers && Array.isArray(loadedMembers)) {
      this.membersCache = loadedMembers;
    } else {`;

const replacementLoadedMembers = `    if (loadedMembers && Array.isArray(loadedMembers)) {
      this.membersCache = loadedMembers;
      this.applyCustomCustomerOrder();
    } else {`;

if (!code.includes(targetLoadedMembers)) {
  console.error("Could not find targetLoadedMembers!");
  process.exit(1);
}
code = code.replace(targetLoadedMembers, replacementLoadedMembers);
console.log("✓ Updated initUserScopedData with applyCustomCustomerOrder");

// =========================================================================
// 4. Update syncCloudData for customers & preferences
// =========================================================================
const targetCloudMembers = `              cloudMembers.sort((a, b) => parseInt(a.id, 10) - parseInt(b.id, 10));
              this.membersCache = cloudMembers;`;

const replacementCloudMembers = `              cloudMembers.sort((a, b) => parseInt(a.id, 10) - parseInt(b.id, 10));
              this.membersCache = cloudMembers;
              this.applyCustomCustomerOrder();`;

if (!code.includes(targetCloudMembers)) {
  console.error("Could not find targetCloudMembers!");
  process.exit(1);
}
code = code.replace(targetCloudMembers, replacementCloudMembers);
console.log("✓ Updated syncCloudData customers with applyCustomCustomerOrder");

const targetProdPullNotice = `              console.log(\`[Cloud Sync] Pulled \${cloudCustomProds.length} custom products and \${Object.keys(cloudOverrides).length} overrides for distributor \${distId}\`);
              if (this.currentScreen === 'products') {
                this.filterProductsList(this.productSearchQuery || '');
              }
            }
          } catch (pErr) {
            console.warn('[Cloud Sync Product Pull Notice]', pErr.message);
          }`;

const replacementProdPullNotice = `              console.log(\`[Cloud Sync] Pulled \${cloudCustomProds.length} custom products and \${Object.keys(cloudOverrides).length} overrides for distributor \${distId}\`);
              if (this.currentScreen === 'products') {
                this.filterProductsList(this.productSearchQuery || '');
              }
            }
          } catch (pErr) {
            console.warn('[Cloud Sync Product Pull Notice]', pErr.message);
          }

          // 4. Pull & Push Distributor Preferences (Multi-tenant isolated sequence preferences)
          try {
            if (localStorage.getItem(\`amrit_preferences_pending_\${distId}\`) === 'true') {
              await this.syncPreferencesToCloud(distId);
            } else {
              await this.fetchPreferencesFromCloud(distId);
            }
          } catch (prefErr) {
            console.warn('[Cloud Sync Preferences Notice]', prefErr.message);
          }`;

if (!code.includes(targetProdPullNotice)) {
  console.error("Could not find targetProdPullNotice!");
  process.exit(1);
}
code = code.replace(targetProdPullNotice, replacementProdPullNotice);
console.log("✓ Added Step 4 Preferences sync in syncCloudData");

// =========================================================================
// 5. Append newly added product in handleAddProductSubmit
// =========================================================================
const targetAddProdPush = `      this.products.push(newProd);
      this.orderState.items[newId] = { morning: 0, evening: 0 };
      this.saveProductsToStorage();`;

const replacementAddProdPush = `      this.products.push(newProd);
      const currentProdOrder = this.getProductOrder(distId);
      if (currentProdOrder && Array.isArray(currentProdOrder)) {
        if (!currentProdOrder.includes(Number(newProd.id))) {
          currentProdOrder.push(Number(newProd.id));
          this.setProductOrder(currentProdOrder, distId, true);
        }
      } else {
        this.applyCustomProductOrder();
      }
      this.orderState.items[newId] = { morning: 0, evening: 0 };
      this.saveProductsToStorage();`;

if (!code.includes(targetAddProdPush)) {
  console.error("Could not find targetAddProdPush!");
  process.exit(1);
}
code = code.replace(targetAddProdPush, replacementAddProdPush);
console.log("✓ Updated handleAddProductSubmit to append new product in sequence");

// =========================================================================
// 6. Append newly added customer in handleCreatePrivateCustomer & handleAddCustomerSubmit
// =========================================================================
const targetPrivCustPush = `    this.membersCache.push(newCust);
    this.saveMembersToStorage(false);`;

const replacementPrivCustPush = `    this.membersCache.push(newCust);
    const currentPrivCustOrder = this.getCustomerOrder(distId);
    if (currentPrivCustOrder && Array.isArray(currentPrivCustOrder)) {
      if (!currentPrivCustOrder.includes(String(newCust.id))) {
        currentPrivCustOrder.push(String(newCust.id));
        this.setCustomerOrder(currentPrivCustOrder, distId, true);
      }
    } else {
      this.applyCustomCustomerOrder();
    }
    this.saveMembersToStorage(false);`;

if (!code.includes(targetPrivCustPush)) {
  console.error("Could not find targetPrivCustPush!");
  process.exit(1);
}
code = code.replace(targetPrivCustPush, replacementPrivCustPush);
console.log("✓ Updated handleCreatePrivateCustomer to append new customer in sequence");

const targetAddCustPush = `    this.membersCache.push(createdMember);
    this.saveMembersToStorage();
    this.showToast('કસ્ટમર સફળતાપૂર્વક ઉમેરાયો!', 'success');`;

const replacementAddCustPush = `    this.membersCache.push(createdMember);
    const currentPubCustOrder = this.getCustomerOrder(this.getDistributorId ? this.getDistributorId() : null);
    if (currentPubCustOrder && Array.isArray(currentPubCustOrder)) {
      if (!currentPubCustOrder.includes(String(createdMember.id))) {
        currentPubCustOrder.push(String(createdMember.id));
        this.setCustomerOrder(currentPubCustOrder, this.getDistributorId ? this.getDistributorId() : null, true);
      }
    } else {
      this.applyCustomCustomerOrder();
    }
    this.saveMembersToStorage();
    this.showToast('કસ્ટમર સફળતાપૂર્વક ઉમેરાયો!', 'success');`;

if (!code.includes(targetAddCustPush)) {
  console.error("Could not find targetAddCustPush!");
  process.exit(1);
}
code = code.replace(targetAddCustPush, replacementAddCustPush);
console.log("✓ Updated handleAddCustomerSubmit to append new customer in sequence");

// =========================================================================
// 7. Update Tempo Sheet generateCollectionSheetData
// =========================================================================
const targetTempoProdSort = `    applicableProducts.sort((a, b) => Number(a.id) - Number(b.id));`;

const replacementTempoProdSort = `    // Sort applicableProducts by distributor's custom product sequence
    const prodRankMap = new Map();
    (allProducts || []).forEach((p, idx) => prodRankMap.set(Number(p.id), idx));
    applicableProducts.sort((a, b) => {
      const rA = prodRankMap.has(Number(a.id)) ? prodRankMap.get(Number(a.id)) : (100000 + Number(a.id));
      const rB = prodRankMap.has(Number(b.id)) ? prodRankMap.get(Number(b.id)) : (100000 + Number(b.id));
      return rA - rB;
    });`;

if (!code.includes(targetTempoProdSort)) {
  console.error("Could not find targetTempoProdSort!");
  process.exit(1);
}
code = code.replace(targetTempoProdSort, replacementTempoProdSort);
console.log("✓ Updated Tempo Sheet product columns ordering");

const targetTempoRows = `    let rows = Object.values(customerMap);

    // Apply shift filter
    if (filterShift === 'morning') {
      rows = rows.filter(r => r.s === 'સ' || r.s === 'બ' || r.isBoth);
    } else if (filterShift === 'evening') {
      rows = rows.filter(r => r.s === 'સા' || r.s === 'બ' || r.isBoth);
    } else if (filterShift === 'both') {
      rows = rows.filter(r => r.s === 'બ' || r.s === 'સ+બ' || r.isBoth || (r.sessions && r.sessions.size > 1));
    }`;

const replacementTempoRows = `    let rows = Object.values(customerMap);

    // Apply shift filter
    if (filterShift === 'morning') {
      rows = rows.filter(r => r.s === 'સ' || r.s === 'બ' || r.isBoth);
    } else if (filterShift === 'evening') {
      rows = rows.filter(r => r.s === 'સા' || r.s === 'બ' || r.isBoth);
    } else if (filterShift === 'both') {
      rows = rows.filter(r => r.s === 'બ' || r.s === 'સ+બ' || r.isBoth || (r.sessions && r.sessions.size > 1));
    }

    // Sort customer rows by distributor's custom customer sequence (this.membersCache)
    const custRankMap = new Map();
    (this.membersCache || []).forEach((m, idx) => {
      custRankMap.set((m.full_name || '').trim().toLowerCase(), idx);
      if (m.member_code) custRankMap.set((m.member_code || '').trim().toLowerCase(), idx);
      if (m.id) custRankMap.set(String(m.id), idx);
    });
    rows.sort((a, b) => {
      const nameA = (a.name || '').trim().toLowerCase();
      const nameB = (b.name || '').trim().toLowerCase();
      const idA = a.member_id ? String(a.member_id) : '';
      const idB = b.member_id ? String(b.member_id) : '';
      const rA = custRankMap.has(nameA) ? custRankMap.get(nameA) : (idA && custRankMap.has(idA) ? custRankMap.get(idA) : 100000);
      const rB = custRankMap.has(nameB) ? custRankMap.get(nameB) : (idB && custRankMap.has(idB) ? custRankMap.get(idB) : 100000);
      if (rA !== rB) return rA - rB;
      return nameA.localeCompare(nameB);
    });`;

if (!code.includes(targetTempoRows)) {
  console.error("Could not find targetTempoRows!");
  process.exit(1);
}
code = code.replace(targetTempoRows, replacementTempoRows);
console.log("✓ Updated Tempo Sheet customer rows ordering");

// =========================================================================
// 8. Add Realtime Preference Listener in setupFirestoreListeners
// =========================================================================
const targetListenerEnd = `          this._firestoreUnsubs.push(unsubOrders);
        } catch (e) { }
      }

      console.log(\`[Cloud Sync] Firestore real-time snapshot listeners connected for distributor: \${distId}\`);`;

const replacementListenerEnd = `          this._firestoreUnsubs.push(unsubOrders);
        } catch (e) { }

        // 4. Distributor-Isolated Preferences Realtime Listener
        try {
          const prefDoc = db.collection('settings').doc(\`\${distId}_preferences\`);
          const unsubPref = (prefDoc && typeof prefDoc.onSnapshot === 'function')
            ? prefDoc.onSnapshot(docSnap => {
              if (this._sessionGeneration !== sessionGen) return;
              if (docSnap && docSnap.exists) {
                const data = docSnap.data();
                if (data) {
                  let changed = false;
                  if (Array.isArray(data.product_order) && data.product_order.length > 0) {
                    localStorage.setItem(this.getProductOrderKey(distId), JSON.stringify(data.product_order));
                    this.applyCustomProductOrder();
                    changed = true;
                  }
                  if (Array.isArray(data.customer_order) && data.customer_order.length > 0) {
                    localStorage.setItem(this.getCustomerOrderKey(distId), JSON.stringify(data.customer_order));
                    this.applyCustomCustomerOrder();
                    changed = true;
                  }
                  if (changed) {
                    if (this.currentScreen === 'products') this.filterProductsList(this.productSearchQuery || '');
                    if (this.currentScreen === 'customers') this.filterCustomers();
                    if (this.currentScreen === 'dashboard') {
                      const wrapper = document.getElementById('home-customers-list-wrapper');
                      if (wrapper) wrapper.innerHTML = this.renderHomeCustomerCardsHtml();
                    }
                  }
                }
              }
            }, err => console.warn('[Firestore Preferences Listener Notice]', err.message))
            : null;
          if (unsubPref) this._firestoreUnsubs.push(unsubPref);
        } catch (e) { }
      }

      console.log(\`[Cloud Sync] Firestore real-time snapshot listeners connected for distributor: \${distId}\`);`;

if (!code.includes(targetListenerEnd)) {
  console.error("Could not find targetListenerEnd!");
  process.exit(1);
}
code = code.replace(targetListenerEnd, replacementListenerEnd);
console.log("✓ Added realtime preference snapshot listener");

// =========================================================================
// 9. Add "Arrange Products" Button to renderProducts
// =========================================================================
const targetProdHeaderBtns = `          <button onclick="app.openAddProductModal()" class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black rounded-xl shadow flex items-center space-x-1 cursor-pointer active:scale-95 transition" title="\${this.lang === 'en' ? 'Add Product' : 'નવી પ્રોડક્ટ'}">
            <span>+</span><span>\${this.lang === 'en' ? 'Add Product' : (this.lang === 'hi' ? 'नया उत्पाद' : 'નવી પ્રોડક્ટ')}</span>
          </button>`;

const replacementProdHeaderBtns = `          <button onclick="app.openAddProductModal()" class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black rounded-xl shadow flex items-center space-x-1 cursor-pointer active:scale-95 transition" title="\${this.lang === 'en' ? 'Add Product' : 'નવી પ્રોડક્ટ'}">
            <span>+</span><span>\${this.lang === 'en' ? 'Add Product' : (this.lang === 'hi' ? 'नया उत्पाद' : 'નવી પ્રોડક્ટ')}</span>
          </button>
          <button onclick="app.openArrangeProductsModal()" class="px-2.5 py-1.5 bg-sky-500 hover:bg-sky-600 text-white text-[11px] font-black rounded-xl shadow flex items-center space-x-1 cursor-pointer active:scale-95 transition" title="\${this.lang === 'en' ? 'Arrange Product Sequence' : 'પ્રોડક્ટ ક્રમ ગોઠવો'}">
            <span>↕️</span><span>\${this.lang === 'en' ? 'Arrange' : (this.lang === 'hi' ? 'क्रम' : 'ક્રમ')}</span>
          </button>`;

if (!code.includes(targetProdHeaderBtns)) {
  console.error("Could not find targetProdHeaderBtns!");
  process.exit(1);
}
code = code.replace(targetProdHeaderBtns, replacementProdHeaderBtns);

const targetProdToolbar = `          <div class="flex items-center justify-between pb-1">
            <span class="text-xs font-black text-slate-700">📋 \${this.lang === 'en' ? 'All Products Catalog' : 'બધા પ્રોડક્ટ રેકોર્ડ્સ'} (\${this.products.length} Items)</span>
            <button onclick="app.openAddProductModal()" class="px-2.5 py-1 bg-[#0860BC] hover:bg-[#064a93] text-white text-[11px] font-black rounded-lg shadow-xs flex items-center space-x-1 cursor-pointer active:scale-95 transition">
              <span>+</span><span>\${this.lang === 'en' ? 'Add Product' : 'નવી પ્રોડક્ટ ઉમેરો'}</span>
            </button>
          </div>`;

const replacementProdToolbar = `          <div class="flex items-center justify-between pb-1 flex-wrap gap-1.5">
            <span class="text-xs font-black text-slate-700">📋 \${this.lang === 'en' ? 'All Products Catalog' : 'બધા પ્રોડક્ટ રેકોર્ડ્સ'} (\${this.products.length} Items)</span>
            <div class="flex items-center space-x-1.5">
              <button onclick="app.openArrangeProductsModal()" class="px-2.5 py-1 bg-sky-50 hover:bg-sky-100 border border-sky-300 text-[#0860BC] text-[11px] font-black rounded-lg shadow-xs flex items-center space-x-1 cursor-pointer active:scale-95 transition" title="\${this.lang === 'en' ? 'Arrange Product Sequence' : 'પ્રોડક્ટ ક્રમ ગોઠવો'}">
                <span>↕️</span><span>\${this.lang === 'en' ? 'Arrange Order' : 'ક્રમ ગોઠવો'}</span>
              </button>
              <button onclick="app.openAddProductModal()" class="px-2.5 py-1 bg-[#0860BC] hover:bg-[#064a93] text-white text-[11px] font-black rounded-lg shadow-xs flex items-center space-x-1 cursor-pointer active:scale-95 transition">
                <span>+</span><span>\${this.lang === 'en' ? 'Add Product' : 'નવી પ્રોડક્ટ ઉમેરો'}</span>
              </button>
            </div>
          </div>`;

if (!code.includes(targetProdToolbar)) {
  console.error("Could not find targetProdToolbar!");
  process.exit(1);
}
code = code.replace(targetProdToolbar, replacementProdToolbar);
console.log("✓ Added Arrange Products buttons to Product Page");

// =========================================================================
// 10. Add "Arrange Customers" Button to renderCustomers
// =========================================================================
const targetCustHeaderBtns = `          <button onclick="app.openAddCustomerModal()" title="નવો ખાનગી ગ્રાહક ઉમેરો" class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow flex items-center space-x-1 transition active:scale-95">
            <span>➕</span>
            <span class="hidden xs:inline">નવો ગ્રાહક</span>
          </button>`;

const replacementCustHeaderBtns = `          <button onclick="app.openAddCustomerModal()" title="નવો ખાનગી ગ્રાહક ઉમેરો" class="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow flex items-center space-x-1 transition active:scale-95">
            <span>➕</span>
            <span class="hidden xs:inline">નવો ગ્રાહક</span>
          </button>
          <button onclick="app.openArrangeCustomersModal()" title="ગ્રાહક ક્રમ ગોઠવો" class="px-2.5 py-1.5 bg-sky-500 hover:bg-sky-600 text-white rounded-xl text-xs font-black shadow flex items-center space-x-1 transition active:scale-95">
            <span>↕️</span>
            <span class="hidden xs:inline">\${this.lang === 'en' ? 'Arrange' : 'ક્રમ ગોઠવો'}</span>
          </button>`;

if (!code.includes(targetCustHeaderBtns)) {
  console.error("Could not find targetCustHeaderBtns!");
  process.exit(1);
}
code = code.replace(targetCustHeaderBtns, replacementCustHeaderBtns);
console.log("✓ Added Arrange Customers button to Customer Page");

fs.writeFileSync(appPath, code, 'utf8');
console.log(`Updated app.js successfully! New length: ${code.length}`);
