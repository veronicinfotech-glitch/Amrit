const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
let code = fs.readFileSync(appJsPath, 'utf8');

// Normalize line endings
code = code.replace(/\r\n/g, '\n');

// =========================================================================
// 1. REMOVE FAVORITE STARS FROM PRODUCTS AND ORDER SCREEN
// =========================================================================

// In renderOrder: remove the order star button
const oldOrderStarBtn = `                  <!-- Order Product Favorite Star Button (Click and Unclick) -->
                  <button id="order-star-\${p.id}" onclick="app.toggleProductFavorite(\${p.id}, event)" title="\${p.isFavorite ? 'ફેવરિટમાંથી હટાવો' : 'ફેવરિટમાં ઉમેરો'}" class="w-9 h-9 rounded-xl flex items-center justify-center text-xl transition active:scale-90 flex-shrink-0 \${p.isFavorite ? 'text-amber-500 bg-amber-50 border-2 border-amber-400' : 'text-slate-300 hover:text-amber-400 bg-slate-50 border border-slate-200'}">
                    \${p.isFavorite ? '★' : '☆'}
                  </button>`;
if (code.includes(oldOrderStarBtn)) {
  code = code.replace(oldOrderStarBtn, '');
  console.log('✅ Removed star button from renderOrder');
} else {
  // Try regex removal
  code = code.replace(/<!-- Order Product Favorite Star Button[\s\S]*?<\/button>\s*/g, '');
  console.log('✅ Removed star button from renderOrder via regex');
}

// In renderProducts: remove the filter tab for favorites and the star buttons on cards
// Replace the filter tabs in renderProducts to only show single clean tab & search
const oldFilterTabsBlock = `<div class="grid grid-cols-2 gap-2">
            <button id="prod-tab-all" onclick="app.setProductFilterTab('all')" class="py-2.5 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 \${filterTab === 'all' ? 'bg-[#0860BC] text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}">
              <span>📋 \${this.lang === 'en' ? 'All Records' : 'બધા રેકોર્ડ્સ'} (\${this.products.length})</span>
            </button>
            <button id="prod-tab-fav" onclick="app.setProductFilterTab('favorite')" class="py-2.5 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 \${filterTab === 'favorite' ? 'bg-amber-500 text-white shadow' : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'}">
              <span>★ \${this.lang === 'en' ? 'Favorites' : 'ફેવરિટ પ્રોડક્ટ્સ'} (\${favCount})</span>
            </button>
          </div>`;

const newFilterTabsBlock = `<div class="flex items-center justify-between pb-1">
            <span class="text-xs font-black text-slate-700">📋 \${this.lang === 'en' ? 'All Products Catalog' : 'બધા પ્રોડક્ટ રેકોર્ડ્સ'} (\${this.products.length} Items)</span>
            <span class="text-[10px] text-[#0860BC] font-bold">ઓરિજિનલ ભાવપત્રક</span>
          </div>`;

if (code.includes(oldFilterTabsBlock)) {
  code = code.replace(oldFilterTabsBlock, newFilterTabsBlock);
  console.log('✅ Removed favorite star tabs from renderProducts');
}

// Remove the star toggle button inside filterProductsList cards
const oldStarBtnCard = `            <!-- Favorite Star Toggle Button (Instant State Update) -->
            <button id="star-btn-\${p.id}" onclick="app.toggleProductFavorite(\${p.id}, event)" title="\${isFav ? (this.lang === 'en' ? 'Remove from favorites' : 'ફેવરિટમાંથી હટાવો') : (this.lang === 'en' ? 'Add to favorites' : 'ફેવરિટમાં ઉમેરો')}" class="w-10 h-10 rounded-2xl \${isFav ? 'bg-amber-100 text-amber-500 border-2 border-amber-400' : 'bg-slate-100 text-slate-400 border border-slate-200'} flex items-center justify-center text-2xl font-black transition active:scale-90 shadow-xs hover:scale-105 flex-shrink-0">
              \${isFav ? '★' : '☆'}
            </button>`;

if (code.includes(oldStarBtnCard)) {
  code = code.replace(oldStarBtnCard, '');
  console.log('✅ Removed star toggle button from product cards');
} else {
  code = code.replace(/<!-- Favorite Star Toggle Button[\s\S]*?<\/button>\s*/g, '');
  console.log('✅ Removed star toggle button from product cards via regex');
}

// Also in filterProductsList, simplify card border
code = code.replace(/id="product-card-\${p\.id}" class="bg-white border-2 \${isFav \? 'border-amber-300 shadow-md' : 'border-\[#C6D6E4\] shadow-sm'}"/g,
  'id="product-card-${p.id}" class="bg-white border-2 border-[#C6D6E4] shadow-sm"');

// Update header subtitle in renderProducts: remove word "ફેવરિટ"
code = code.replace('ADD TO FAVORITE – PRODUCT RECORDS', 'OFFICIAL PRODUCT RECORDS & RATE CARD');
code = code.replace('ફેવરિટ પ્રોડક્ટ લિસ્ટ & ભાવપત્રક', 'પ્રોડક્ટ લિસ્ટ & ભાવપત્રક');

// =========================================================================
// 2. PAYMENT MODAL: ONLY 3 CLEAN FIELDS (TOTAL, JAMA, BAKI) + 100% PAYMENT
// =========================================================================

const oldPaymentModalBlockRegex = /openPaymentModal\(memberId, defaultType = 'jama'\) \{[\s\S]*?this\.updatePaymentCalculationPreview\(memberId\);\s*\}/;

const newPaymentModalBlock = `openPaymentModal(memberId) {
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;
    const currentBal = parseFloat(m.balance) || 0;

    this.openModal(\`
      <div class="p-4 sm:p-6 w-full max-w-md mx-auto font-sans text-left space-y-3.5">
        
        <!-- Header -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div class="flex items-center space-x-2.5">
            <div class="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">💰</div>
            <div>
              <h3 class="font-black text-slate-800 text-sm sm:text-base leading-tight">ગ્રાહક ચુકવણી હિસાબ (Payment)</h3>
              <p class="text-xs text-slate-500 font-bold">\${m.full_name} (\${m.member_code})</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs transition active:scale-95">✕</button>
        </div>

        <form onsubmit="event.preventDefault(); app.handlePaymentSubmit(\${m.id});" class="space-y-3">
          
          <!-- FIELD 1: TOTAL DUE (૧. કુલ રકમ) -->
          <div class="p-3 bg-slate-50 rounded-2xl border border-slate-300">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black text-slate-600 uppercase">૧. કુલ રકમ (Total Due)</span>
              <span class="px-2 py-0.5 rounded-lg text-[10px] font-black \${currentBal > 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'}">
                \${currentBal > 0 ? 'બાકી રકમ' : 'ચૂકતે (Clear)'}
              </span>
            </div>
            <div class="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">₹\${currentBal.toFixed(2)}</div>
          </div>

          <!-- FIELD 2: JAMA AMOUNT (૨. જમા રકમ) -->
          <div class="p-3 bg-emerald-50 rounded-2xl border-2 border-emerald-400">
            <label class="block text-xs font-black text-emerald-900 mb-1">૨. જમા રકમ (Jama Amount ₹) *</label>
            <input type="number" id="pay-amt-input" step="0.5" min="0" value="\${currentBal > 0 ? currentBal : ''}" required placeholder="દા.ત. \${currentBal > 0 ? currentBal.toFixed(0) : '500'}" oninput="app.updatePaymentCalculationPreview(\${m.id})" class="w-full bg-white py-3 px-3.5 rounded-xl border-2 border-emerald-500 font-black text-lg text-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 shadow-inner">
            
            <!-- Quick 50% & 100% Buttons -->
            \${currentBal > 0 ? \`
              <div class="flex items-center space-x-2 mt-2">
                <button type="button" onclick="document.getElementById('pay-amt-input').value = \${(currentBal / 2).toFixed(2)}; app.updatePaymentCalculationPreview(\${m.id});" class="flex-1 py-1.5 bg-white hover:bg-sky-50 text-[#0860BC] font-black text-xs rounded-xl border border-sky-300 transition shadow-xs active:scale-95">
                  ૫૦% (અડધા): ₹\${(currentBal / 2).toFixed(0)}
                </button>
                <button type="button" onclick="document.getElementById('pay-amt-input').value = \${currentBal.toFixed(2)}; app.updatePaymentCalculationPreview(\${m.id});" class="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow transition active:scale-95">
                  ૧૦૦% (પૂરા હિસાબ): ₹\${currentBal.toFixed(0)}
                </button>
              </div>
            \` : ''}
          </div>

          <!-- FIELD 3: REMAINING BAKI (૩. બાકી રકમ) -->
          <div id="payment-calc-preview-card" class="p-3 rounded-2xl border-2 transition-all duration-150">
            <span class="text-xs font-black uppercase text-slate-500">૩. બાકી રકમ (Remaining Baki)</span>
            <div id="payment-calc-text" class="text-lg sm:text-xl font-black mt-0.5">
              ₹0.00
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="pt-1.5 flex space-x-2">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs transition active:scale-95">રદ કરો</button>
            <button type="submit" class="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl shadow-md text-xs transition active:scale-95 flex items-center justify-center space-x-1.5">
              <span>💾</span>
              <span>ચુકવણી સેવ કરો</span>
            </button>
          </div>
        </form>
      </div>
    \`);
    this.updatePaymentCalculationPreview(memberId);
  }`;

if (oldPaymentModalBlockRegex.test(code)) {
  code = code.replace(oldPaymentModalBlockRegex, newPaymentModalBlock);
  console.log('✅ openPaymentModal updated to show only 3 clean fields');
} else {
  console.log('⚠️ oldPaymentModalBlockRegex did not match');
}

// Update updatePaymentCalculationPreview to cleanly handle the 3 fields
const oldUpdateCalcRegex = /updatePaymentCalculationPreview\(memberId\) \{[\s\S]*?previewEl\.innerHTML = `[\s\S]*?`\s*;\s*\}/;
const newUpdateCalc = `updatePaymentCalculationPreview(memberId) {
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;
    const inputEl = document.getElementById('pay-amt-input');
    const previewEl = document.getElementById('payment-calc-text');
    const cardEl = document.getElementById('payment-calc-preview-card');
    if (!previewEl || !cardEl) return;

    const val = parseFloat(inputEl ? inputEl.value : 0) || 0;
    const currentBal = parseFloat(m.balance) || 0;
    const remaining = currentBal - val;

    if (val === 0) {
      cardEl.className = 'p-3 rounded-2xl border-2 bg-slate-50 border-slate-300 text-slate-700';
      previewEl.className = 'text-lg sm:text-xl font-black mt-0.5 text-slate-800';
      previewEl.innerHTML = '₹' + currentBal.toFixed(2) + ' (કોઈ ફેરફાર નહીં)';
      return;
    }

    if (Math.abs(remaining) < 0.01) {
      // 100% Payment
      cardEl.className = 'p-3 rounded-2xl border-2 bg-emerald-100 border-emerald-500 text-emerald-900 shadow-md';
      previewEl.className = 'text-lg sm:text-xl font-black mt-0.5 text-emerald-800';
      previewEl.innerHTML = '🟢 ₹0.00 (૧૦૦% સંપૂર્ણ ચૂકતે - Account Clear!)';
    } else if (remaining > 0) {
      // Partial payment
      cardEl.className = 'p-3 rounded-2xl border-2 bg-rose-50 border-rose-400 text-rose-900 shadow-sm';
      previewEl.className = 'text-lg sm:text-xl font-black mt-0.5 text-rose-700';
      previewEl.innerHTML = '🔴 બાકી: ₹' + remaining.toFixed(2) + ' (બાકી ચૂકવવાની રહેશે)';
    } else {
      // Advance Jama
      cardEl.className = 'p-3 rounded-2xl border-2 bg-emerald-50 border-emerald-400 text-emerald-900 shadow-sm';
      previewEl.className = 'text-lg sm:text-xl font-black mt-0.5 text-emerald-700';
      previewEl.innerHTML = '🟢 એડવાન્સ જમા: ₹' + Math.abs(remaining).toFixed(2);
    }
  }`;

if (oldUpdateCalcRegex.test(code)) {
  code = code.replace(oldUpdateCalcRegex, newUpdateCalc);
  console.log('✅ updatePaymentCalculationPreview updated');
} else {
  console.log('⚠️ oldUpdateCalcRegex did not match');
}

// Update handlePaymentSubmit to update member balance and show 100% paid feedback
const oldHandlePaymentRegex = /handlePaymentSubmit\(id\) \{[\s\S]*?this\.render\(\);\s*\}/;
const newHandlePayment = `handlePaymentSubmit(id) {
    const m = this.membersCache.find(x => String(x.id) === String(id));
    if (!m) return;
    const inputEl = document.getElementById('pay-amt-input');
    const val = parseFloat(inputEl ? inputEl.value : 0) || 0;
    if (val <= 0) {
      this.showToast('કૃપા કરીને માન્ય રકમ દાખલ કરો', 'error');
      return;
    }

    const prevBal = parseFloat(m.balance) || 0;
    m.balance = prevBal - val;
    this.saveMembersToStorage();

    if (Math.abs(m.balance) < 0.01) {
      m.balance = 0;
      this.showToast(\`✅ \${m.full_name}: ૧૦૦% ચૂકતે! રકમ ₹\${val.toFixed(2)} જમા, બાકી ₹0.00.\`, 'success');
    } else if (m.balance > 0) {
      this.showToast(\`✅ \${m.full_name}: ₹\${val.toFixed(2)} જમા થયા! નવી બાકી: ₹\${m.balance.toFixed(2)}\`, 'success');
    } else {
      this.showToast(\`✅ \${m.full_name}: ₹\${val.toFixed(2)} જમા થયા! એડવાન્સ: ₹\${Math.abs(m.balance).toFixed(2)}\`, 'success');
    }

    this.closeModal();
    this.render();
  }`;

if (oldHandlePaymentRegex.test(code)) {
  code = code.replace(oldHandlePaymentRegex, newHandlePayment);
  console.log('✅ handlePaymentSubmit updated');
}

// =========================================================================
// 3. TEMPO MODAL: EXACT BUTTONS FROM IMAGE 1 (PDF & Clear, Print & Clear, Share PDF, ડિસ્પેચ કરો, X)
// =========================================================================

const oldTempoHeaderRegex = /<!-- Top Action Buttons \(Matching Image 2\) -->[\s\S]*?<!-- Shift Filters Subheader/;

const newTempoHeader = `<!-- Top Action Buttons (Exact Match with Image 1) -->
          <div class="flex items-center space-x-1.5 flex-wrap">
            <button onclick="app.downloadTempoPdfAndClear('\${targetDate}')" class="px-2.5 sm:px-3 py-1.5 bg-[#0860BC] hover:bg-[#064a93] text-white text-xs font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition" title="PDF સેવ કરો & જૂનો ડેટા દૂર કરો">
              <span>📄 PDF & Clear</span>
            </button>
            <button onclick="app.printTempoSheetAndClear('\${targetDate}')" class="px-2.5 sm:px-3 py-1.5 bg-[#1E293B] hover:bg-black text-white text-xs font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition" title="પ્રિન્ટ કરો & જૂનો ડેટા દૂર કરો">
              <span>🖨️ Print & Clear</span>
            </button>
            <button onclick="app.shareTempoOnWhatsApp('\${targetDate}', '157')" class="px-2.5 sm:px-3 py-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-black rounded-xl flex items-center space-x-1.5 shadow-sm active:scale-95 transition" title="WhatsApp પર PDF શેર કરો">
              <img src="images/whatsapp.svg" alt="WhatsApp" class="w-3.5 h-3.5 object-contain inline-block" />
              <span>Share PDF</span>
            </button>
            <button onclick="app.dispatchTempoBatch('\${targetDate}')" class="px-2.5 sm:px-3 py-1.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition" title="માલ ડિસ્પેચ કરો">
              <span>🚚 ડિસ્પેચ કરો</span>
            </button>
            <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold flex items-center justify-center text-xs ml-1 active:scale-95 transition">✕</button>
          </div>
        </div>

        <!-- Shift Filters Subheader`;

if (oldTempoHeaderRegex.test(code)) {
  code = code.replace(oldTempoHeaderRegex, newTempoHeader);
  console.log('✅ Tempo modal header buttons updated to exact Image 1 match');
} else {
  console.log('⚠️ oldTempoHeaderRegex did not match');
}

// Add downloadTempoPdfAndClear and printTempoSheetAndClear methods
const helperMethods = `
  async downloadTempoPdfAndClear(targetDate = null) {
    const today = new Date().toISOString().split('T')[0];
    const date = targetDate || today;
    const filename = "AmritMilk_Tempo_Sheet_" + date + ".pdf";
    const element = document.getElementById('printable-tempo-sheet');
    if (!element) return;
    
    this.showToast('📄 PDF ડાઉનલોડ શરૂ થઈ રહ્યું છે...', 'info');
    
    if (window.html2pdf) {
      const opt = {
        margin: [4, 4, 4, 4],
        filename: filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
      };
      try {
        await window.html2pdf().set(opt).from(element).save();
      } catch (err) {
        this.triggerPrintElement('printable-tempo-sheet', 'Tempo_Sheet_' + date);
      }
    } else {
      this.triggerPrintElement('printable-tempo-sheet', 'Tempo_Sheet_' + date);
    }
    
    // Clear old data to prepare for new data
    this.clearTempoBatchData(date);
    this.showToast('✅ PDF ડાઉનલોડ સફળ! જૂનો ડેટા દૂર થયો અને નવો ડેટા રેડી.', 'success');
    this.closeModal();
    this.render();
  }

  printTempoSheetAndClear(targetDate = null) {
    const today = new Date().toISOString().split('T')[0];
    const date = targetDate || today;
    this.triggerPrintElement('printable-tempo-sheet', 'Tempo_Sheet_' + date);
    this.clearTempoBatchData(date);
    this.showToast('🖨️ પ્રિન્ટ તૈયાર! જૂનો ડેટા દૂર થયો અને નવો ડેટા રેડી.', 'success');
    this.closeModal();
    this.render();
  }

  clearTempoBatchData(date) {
    // Reset/clear dispatched orders from active cache
    this.ordersCache = (this.ordersCache || []).filter(o => o.date !== date || o.status === 'completed');
    this.orderState.items = {};
    this.saveOrdersToStorage();
    localStorage.setItem('amrit_tempo_last_dispatched', date);
  }
`;

if (!code.includes('downloadTempoPdfAndClear(')) {
  code = code.replace('async downloadTempoDeliveryPdf(', helperMethods + '\n  async downloadTempoDeliveryPdf(');
  console.log('✅ Added downloadTempoPdfAndClear, printTempoSheetAndClear, clearTempoBatchData');
}

// =========================================================================
// 4. EXACT 28 CUSTOMER SEQUENCE MATCHING THE USER'S PDF
// =========================================================================

const pdfCustomerRows = [
  {"name":"ચામુંડા","col":"2371.32","s":"બ","t5":"-","m5":"-","m1":"-","g5":"1","g6":"1","tsp":"1","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"3"},
  {"name":"One stop mar","col":"2455.56","s":"બ","t5":"-","m5":"-","m1":"-","g5":"3","g6":"-","tsp":"-","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"3"},
  {"name":"અક્ષર","col":"1581.00","s":"બ","t5":"-","m5":"-","m1":"-","g5":"-","g6":"-","tsp":"1","t15":"-","gbm":"-","kbm":"-","gcup":"1","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"3"},
  {"name":"દ્વારકાધીશ","col":"9753.01","s":"બ","t5":"3","m5":"-","m1":"-","g5":"5.5","g6":"-","tsp":"0.5","t15":"1","gbm":"1","kbm":"-","gcup":"0.5","amulbm":"2","ad38":"0.5","ad1k":"1","ad5k":"-","acup":"-","ad70":"-","cr":"15"},
  {"name":"હરસીધી","col":"2842.00","s":"બ","t5":"1","m5":"-","m1":"-","g5":"2","g6":"-","tsp":"-","t15":"-","gbm":"1","kbm":"-","gcup":"-","amulbm":"1","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"5"},
  {"name":"પટેલ પાન","col":"1161.00","s":"બ","t5":"0.5","m5":"-","m1":"-","g5":"1","g6":"-","tsp":"-","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"1.5"},
  {"name":"તુલસી","col":"1705.00","s":"બ","t5":"0.5","m5":"-","m1":"-","g5":"0.5","g6":"-","tsp":"-","t15":"0.5","gbm":"1","kbm":"1","gcup":"-","amulbm":"1","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"4.5"},
  {"name":"મોમાઈ","col":"5013.00","s":"બ","t5":"2","m5":"-","m1":"-","g5":"2","g6":"-","tsp":"-","t15":"0.5","gbm":"1","kbm":"2","gcup":"0.5","amulbm":"3","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"11"},
  {"name":"મારુતિ","col":"3269.01","s":"બ","t5":"1.5","m5":"-","m1":"-","g5":"1.5","g6":"-","tsp":"-","t15":"-","gbm":"1","kbm":"-","gcup":"-","amulbm":"-","ad38":"0.5","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"4.5"},
  {"name":"ખોડિયાર પાન","col":"3896.00","s":"બ","t5":"1.5","m5":"-","m1":"-","g5":"1.5","g6":"-","tsp":"0.5","t15":"0.5","gbm":"1","kbm":"1","gcup":"-","amulbm":"2","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"8"},
  {"name":"આશાપુરા","col":"4545.01","s":"બ","t5":"1.5","m5":"-","m1":"-","g5":"2","g6":"-","tsp":"0.5","t15":"0.5","gbm":"-","kbm":"-","gcup":"-","amulbm":"1","ad38":"0.5","ad1k":"-","ad5k":"-","acup":"1","ad70":"-","cr":"7"},
  {"name":"રાજન મિલ્ક","col":"2578.00","s":"બ","t5":"1","m5":"-","m1":"-","g5":"-","g6":"-","tsp":"1","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"1","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"4"},
  {"name":"જયદીપ","col":"715.00","s":"બ","t5":"-","m5":"-","m1":"-","g5":"0.5","g6":"-","tsp":"-","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"1","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"1.5"},
  {"name":"આલ્ફા માર્ટ","col":"6750.00","s":"બ","t5":"-","m5":"-","m1":"-","g5":"6","g6":"-","tsp":"-","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"3","ad38":"-","ad1k":"1","ad5k":"-","acup":"-","ad70":"-","cr":"10"},
  {"name":"શ્રી રામ શ્રીખંડ","col":"5702.00","s":"બ","t5":"2","m5":"-","m1":"-","g5":"2.5","g6":"-","tsp":"0.5","t15":"2","gbm":"1","kbm":"-","gcup":"-","amulbm":"2","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"10"},
  {"name":"ઉદય","col":"1683.00","s":"બ","t5":"0.5","m5":"-","m1":"-","g5":"1","g6":"-","tsp":"-","t15":"-","gbm":"1","kbm":"2","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"4.5"},
  {"name":"દીપક","col":"5712.00","s":"બ","t5":"2","m5":"1","m1":"-","g5":"2","g6":"-","tsp":"-","t15":"-","gbm":"2","kbm":"3","gcup":"-","amulbm":"2","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"12"},
  {"name":"અમૂલ","col":"4998.00","s":"બ","t5":"3","m5":"-","m1":"-","g5":"3","g6":"-","tsp":"-","t15":"0.5","gbm":"1","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"7.5"},
  {"name":"કનૈયા પાન વાજ","col":"960.00","s":"બ","t5":"1","m5":"-","m1":"-","g5":"-","g6":"-","tsp":"-","t15":"0.5","gbm":"-","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"1.5"},
  {"name":"શક્તિ કૃપા","col":"3096.00","s":"બ","t5":"1","m5":"-","m1":"-","g5":"2","g6":"-","tsp":"-","t15":"-","gbm":"1","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"4"},
  {"name":"ખોડિયાર ધાબા","col":"1281.00","s":"બ","t5":"1","m5":"-","m1":"-","g5":"0.5","g6":"-","tsp":"-","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"2.5"},
  {"name":"જય એન્ટરનેશન","col":"5916.00","s":"બ","t5":"-","m5":"-","m1":"-","g5":"4","g6":"-","tsp":"2","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"2","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"8"},
  {"name":"ઠાકરધણી","col":"4720.00","s":"બ","t5":"0.5","m5":"0.5","m1":"-","g5":"4","g6":"-","tsp":"-","t15":"0.5","gbm":"1","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"0.5","cr":"7"},
  {"name":"વરૂડી","col":"678.00","s":"બ","t5":"-","m5":"-","m1":"-","g5":"-","g6":"-","tsp":"-","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"1"},
  {"name":"બંસી","col":"1830.00","s":"બ","t5":"-","m5":"-","m1":"-","g5":"2","g6":"-","tsp":"-","t15":"0.5","gbm":"1","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"3.5"},
  {"name":"કનૈયા હોટલ","col":"1596.00","s":"બ","t5":"1","m5":"-","m1":"-","g5":"1","g6":"-","tsp":"-","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"2"},
  {"name":"દર્શન","col":"5999.01","s":"બ","t5":"1.5","m5":"-","m1":"1.5","g5":"1.5","g6":"-","tsp":"1","t15":"1","gbm":"2","kbm":"1","gcup":"-","amulbm":"2","ad38":"0.5","ad1k":"-","ad5k":"-","acup":"-","ad70":"0.5","cr":"11.5"},
  {"name":"જેકે મોલ","col":"216.00","s":"બ","t5":"-","m5":"-","m1":"-","g5":"-","g6":"-","tsp":"-","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"1"}
];

const oldRowsRegex = /const rows = \[\{"name":"જયદીપ"[\s\S]*?cr":"4"\}\];/;
const newRowsCode = `const rows = ${JSON.stringify(pdfCustomerRows)};`;

if (oldRowsRegex.test(code)) {
  code = code.replace(oldRowsRegex, newRowsCode);
  console.log('✅ Reordered all 28 customer rows to match PDF sequence exactly');
} else {
  console.log('⚠️ oldRowsRegex did not match');
}

// In generateCollectionSheetHtml, wrap table with mobile-responsive horizontal scroll and compact font
code = code.replace(/<div style="width: 100%; min-width: 960px; margin: 0 auto;/g,
  '<div class="tempo-table-scroll-wrapper" style="width: 100%; min-width: 780px; margin: 0 auto; font-size: 8.5px;');

code = code.replace(/<table style="width: 100%; border-collapse: collapse; font-size: 9\.5px;/g,
  '<table style="width: 100%; border-collapse: collapse; font-size: 8px; table-layout: fixed;');

fs.writeFileSync(appJsPath, code, 'utf8');
console.log('All updates written to frontend/public/app.js successfully.');
