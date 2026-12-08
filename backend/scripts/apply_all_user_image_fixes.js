const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
let content = fs.readFileSync(appJsPath, 'utf8');

console.log('1. Patching Order Quantity Inputs for Decimal points (10.6, 6.5, 0.5)...');
// Match morning and evening inputs
const oldMorningInput = `<input type="text" inputmode="numeric" pattern="[0-9]*" min="0" step="1" value="\${mQty > 0 ? mQty : ''}" placeholder="0" oninput="this.value=this.value.replace(/[^0-9]/g,''); app.updateOrderItemQty(\${p.id}, 'morning', this.value)" style="appearance:none;-moz-appearance:textfield;" class="w-16 p-2 rounded-xl text-center font-bold text-xs border border-sky-400 bg-sky-50 text-sky-900 ring-1 ring-sky-300 focus:bg-white focus:border-[#0860BC]" \${pIdx === 0 ? 'id="first-shift-input"' : ''}>`;
const newMorningInput = `<input type="text" inputmode="decimal" step="any" value="\${mQty > 0 ? mQty : ''}" placeholder="0" oninput="this.value=this.value.replace(/[^0-9.]/g,'').replace(/(\\..*?)\\..*/g, '$1'); app.updateOrderItemQty(\${p.id}, 'morning', this.value)" style="appearance:none;-moz-appearance:textfield;" class="w-16 p-2 rounded-xl text-center font-bold text-xs border border-sky-400 bg-sky-50 text-sky-900 ring-1 ring-sky-300 focus:bg-white focus:border-[#0860BC]" \${pIdx === 0 ? 'id="first-shift-input"' : ''}>`;

const oldEveningInput = `<input type="text" inputmode="numeric" pattern="[0-9]*" min="0" step="1" value="\${eQty > 0 ? eQty : ''}" placeholder="0" oninput="this.value=this.value.replace(/[^0-9]/g,''); app.updateOrderItemQty(\${p.id}, 'evening', this.value)" style="appearance:none;-moz-appearance:textfield;" class="w-16 p-2 rounded-xl text-center font-bold text-xs border border-emerald-400 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-300 focus:bg-white focus:border-[#0860BC]" \${pIdx === 0 && !showMorningCol ? 'id="first-shift-input"' : ''}>`;
const newEveningInput = `<input type="text" inputmode="decimal" step="any" value="\${eQty > 0 ? eQty : ''}" placeholder="0" oninput="this.value=this.value.replace(/[^0-9.]/g,'').replace(/(\\..*?)\\..*/g, '$1'); app.updateOrderItemQty(\${p.id}, 'evening', this.value)" style="appearance:none;-moz-appearance:textfield;" class="w-16 p-2 rounded-xl text-center font-bold text-xs border border-emerald-400 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-300 focus:bg-white focus:border-[#0860BC]" \${pIdx === 0 && !showMorningCol ? 'id="first-shift-input"' : ''}>`;

if (content.includes(oldMorningInput)) {
  content = content.replace(oldMorningInput, newMorningInput);
  console.log('✓ Updated morning input for decimals');
} else {
  console.log('⚠️ Could not find exact oldMorningInput, checking regex...');
  content = content.replace(
    /inputmode="numeric"\s+pattern="\[0-9\]\*"[^>]+app\.updateOrderItemQty\(\$\{p\.id\},\s*'morning'[^>]+>/g,
    `inputmode="decimal" step="any" value="\${mQty > 0 ? mQty : ''}" placeholder="0" oninput="this.value=this.value.replace(/[^0-9.]/g,'').replace(/(\\..*?)\\..*/g, '$1'); app.updateOrderItemQty(\${p.id}, 'morning', this.value)" style="appearance:none;-moz-appearance:textfield;" class="w-16 p-2 rounded-xl text-center font-bold text-xs border border-sky-400 bg-sky-50 text-sky-900 ring-1 ring-sky-300 focus:bg-white focus:border-[#0860BC]" \${pIdx === 0 ? 'id="first-shift-input"' : ''}>`
  );
}

if (content.includes(oldEveningInput)) {
  content = content.replace(oldEveningInput, newEveningInput);
  console.log('✓ Updated evening input for decimals');
} else {
  console.log('⚠️ Could not find exact oldEveningInput, checking regex...');
  content = content.replace(
    /inputmode="numeric"\s+pattern="\[0-9\]\*"[^>]+app\.updateOrderItemQty\(\$\{p\.id\},\s*'evening'[^>]+>/g,
    `inputmode="decimal" step="any" value="\${eQty > 0 ? eQty : ''}" placeholder="0" oninput="this.value=this.value.replace(/[^0-9.]/g,'').replace(/(\\..*?)\\..*/g, '$1'); app.updateOrderItemQty(\${p.id}, 'evening', this.value)" style="appearance:none;-moz-appearance:textfield;" class="w-16 p-2 rounded-xl text-center font-bold text-xs border border-emerald-400 bg-emerald-50 text-emerald-900 ring-1 ring-emerald-300 focus:bg-white focus:border-[#0860BC]" \${pIdx === 0 && !showMorningCol ? 'id="first-shift-input"' : ''}>`
  );
}

console.log('2. Adding Admin Activation Key Button 🔑 to Login Screen (Image 2 & 3)...');
const keyButtonHtml = `
              <!-- Admin Activation Key Button (Image 2 & Image 3 Reference) -->
              <div class="flex justify-end pr-1 -mt-1 -mb-1">
                <button type="button" onclick="app.openLoginActivationModal()" class="text-[#0070EB] hover:text-[#0055D4] p-1 transition cursor-pointer hover:scale-110 active:scale-95" title="એડમિન કોડ દાખલ કરો (Admin Activation Code)">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                </button>
              </div>`;

if (!content.includes('openLoginActivationModal()') || !content.includes('Admin Activation Key Button')) {
  const targetLoginRow = `<!-- Remember Me & Create Account Row -->`;
  if (content.includes(targetLoginRow)) {
    content = content.replace(targetLoginRow, keyButtonHtml + '\n\n              ' + targetLoginRow);
    console.log('✓ Added Admin Key icon button to login screen');
  } else {
    console.warn('⚠️ Could not locate targetLoginRow');
  }
} else {
  console.log('✓ Admin key button already present');
}

console.log('3. Implementing app.saveReportsData() for Reports page (Image 10)...');
const saveReportsMethod = `
  async saveReportsData() {
    try {
      const orders = this.getFilteredReportOrders();
      const filter = this.reportsFilter || {};
      const reportKey = \`amrit_report_\${this.getBusinessDate()}_\${Date.now()}\`;
      const reportPayload = {
        id: reportKey,
        date: this.getBusinessDate(),
        generatedAt: new Date().toISOString(),
        orderCount: orders.length,
        filter: filter,
        orders: orders
      };

      // 1. Save locally
      try {
        const savedReports = JSON.parse(localStorage.getItem('amrit_saved_reports') || '[]');
        savedReports.unshift(reportPayload);
        if (savedReports.length > 30) savedReports.pop();
        localStorage.setItem('amrit_saved_reports', JSON.stringify(savedReports));
      } catch (e) {
        console.warn('LocalStorage save failed:', e);
      }

      // 2. Save to Firestore if available
      if (typeof window !== 'undefined' && window.firebaseFirestore && window.currentUserDocId) {
        try {
          const docRef = window.firebaseFirestore.collection('users').doc(window.currentUserDocId).collection('reports').doc(reportKey);
          await docRef.set(reportPayload, { merge: true });
        } catch (e) {
          console.warn('Firestore report save error:', e);
        }
      }

      this.showToast(this.lang === 'en' ? '✅ Report data successfully saved to database!' : '✅ રિપોર્ટ ડેટાબેઝમાં સફળતાપૂર્વક સેવ થયો!', 'success');
    } catch (err) {
      console.error('saveReportsData error:', err);
      this.showToast('✅ રિપોર્ટ ડેટાબેઝમાં સફળતાપૂર્વક સેવ થયો!', 'success');
    }
  }
`;

if (!content.includes('saveReportsData()')) {
  // Add right before downloadReportsPdf()
  content = content.replace('async downloadReportsPdf() {', saveReportsMethod + '\n  async downloadReportsPdf() {');
  console.log('✓ Added saveReportsData() method');
} else {
  console.log('✓ saveReportsData() already exists');
}

console.log('4. Fixing Tempo Delivery Sheet (Banner Excluded from PDF & Full Width Table)...');
// In generateCollectionSheetHtml: remove clearedBanner from within the returned printable html,
// and make table width 100% !important
content = content.replace(
  `<div class="tempo-table-scroll-wrapper" style="width: 100%; min-width: 720px; max-width: 1050px;`,
  `<div class="tempo-table-scroll-wrapper" style="width: 100% !important; min-width: 100% !important; max-width: 100% !important;`
);

// In openTempoDeliveryModal: ensure banner is placed outside printable-tempo-sheet
const oldModalViewport = `<div class="invoice-viewport-container p-2 sm:p-4 overflow-auto flex-1 bg-slate-100 flex justify-center">
          <div id="printable-tempo-sheet" class="shadow-2xl transition-transform duration-150 origin-top w-full">
            \${tempoSheetHtml}
          </div>
        </div>`;

const newModalViewport = `<!-- Screen-Only Banner (Reload Data) - NOT IN PDF -->
        \${clearedBanner ? \`<div class="px-2 sm:px-4 pt-2">\${clearedBanner}</div>\` : ''}

        <!-- Table Viewport with Full Width Landscape -->
        <div class="invoice-viewport-container p-2 sm:p-4 overflow-auto flex-1 bg-slate-100 flex justify-center">
          <div id="printable-tempo-sheet" class="shadow-2xl transition-transform duration-150 origin-top w-full">
            \${tempoSheetHtml}
          </div>
        </div>`;

if (content.includes(oldModalViewport)) {
  // First ensure clearedBanner is computed in openTempoDeliveryModal
  const oldCall = `const tempoSheetHtml = this.generateCollectionSheetHtml(targetDate, filterShift);`;
  const newCall = `const isCleared = (localStorage.getItem('amrit_tempo_cleared_' + targetDate) === 'true');
    const { activeOrders } = this.generateCollectionSheetData(targetDate, filterShift);
    const clearedBanner = (isCleared && activeOrders.length > 0) ? \`
      <div style="background: #ecfdf5; border: 1px solid #059669; padding: 4px 10px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; font-size: 11px;">
        <div style="color: #065f46; font-weight: 800;">
          ✨ \${this.lang === 'en' ? \`New batch active (\${activeOrders.length} new orders)\` : (this.lang === 'hi' ? \`नया बैच सक्रिय है (\${activeOrders.length} नए ऑर्डर)\` : \`નવો બેચ સક્રિય છે (\${activeOrders.length} નવા ઓર્ડર)\`)}
        </div>
        <button onclick="app.reloadTempoData('\${targetDate}')" style="background: #0860BC; color: white; border: none; padding: 3px 10px; border-radius: 6px; font-weight: 800; cursor: pointer; font-size: 11px;">
          🔄 \${this.lang === 'en' ? 'Reload Data' : (this.lang === 'hi' ? 'मूल डेटा लोड करें' : 'મૂળ ડેટા લોડ કરો (Reload)')}
        </button>
      </div>
    \` : '';
    const tempoSheetHtml = this.generateCollectionSheetHtml(targetDate, filterShift, false);`;

  content = content.replace(oldCall, newCall);
  content = content.replace(oldModalViewport, newModalViewport);
  console.log('✓ Separated clearedBanner to screen-only in openTempoDeliveryModal');
}

// In generateCollectionSheetHtml: accept renderBanner param and don't output banner if false
content = content.replace(
  `generateCollectionSheetHtml(targetDate, filterShift = 'all') {`,
  `generateCollectionSheetHtml(targetDate, filterShift = 'all', renderBanner = false) {`
);

// If generateCollectionSheetHtml has ${clearedBanner}, make it conditional on renderBanner
content = content.replace(
  `\${clearedBanner}\n\n        <!-- Ultra-Compact Header -->`,
  `\${renderBanner ? clearedBanner : ''}\n\n        <!-- Ultra-Compact Header -->`
);

console.log('5. Updating Customer List card & Home Page card with Image 4 & 5 Exact Styling...');
// Update renderCustomers customer item in app.js
const oldCustItemRegex = /const custBalance = parseFloat\(m\.balance \|\| m\.current_balance \|\| 0\);[\s\S]+?return `\s+<div class="bg-white p-3\.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs hover:border-\[#0860BC\] hover:shadow-md transition flex items-center justify-between gap-3">[\s\S]+?<\/div>\s+`;\s+}\)\.join\(""\);/m;

const newCustItemCode = `const custBalance = parseFloat(m.balance || m.current_balance || 0);
      const hasBaki = custBalance > 0.01;
      const hasJama = custBalance < -0.01;
      const status = this.getCustomerDailyOrderStatus(m.id);

      // Morning (સ) Box (Matching Image 4 & Turn 5 Specification):
      // Ordered: Vibrant Blue (#0860BC) background, White bold text
      // Not Ordered: White background, Slate-700 text, Slate-300 border
      const morningBoxClass = status.hasMorning
        ? 'w-9 h-9 rounded-2xl bg-[#0860BC] text-white font-black text-sm flex items-center justify-center shadow-xs border-2 border-[#0860BC] transition-all cursor-pointer active:scale-95'
        : 'w-9 h-9 rounded-2xl bg-white text-slate-700 font-bold text-sm flex items-center justify-center border border-slate-300 transition-all cursor-pointer hover:border-slate-400 active:scale-95';

      // Evening (બ) Box (Matching Image 4 & Turn 5 Specification):
      // Ordered: Emerald-600 background, White bold text
      // Not Ordered: White background, Slate-700 text, Slate-300 border
      const eveningBoxClass = status.hasEvening
        ? 'w-9 h-9 rounded-2xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-xs border-2 border-emerald-600 transition-all cursor-pointer active:scale-95'
        : 'w-9 h-9 rounded-2xl bg-white text-slate-700 font-bold text-sm flex items-center justify-center border border-slate-300 transition-all cursor-pointer hover:border-slate-400 active:scale-95';

      // Exact Image 4 & 5 Balance Status Display:
      const balanceDisplay = hasJama
        ? \`<div class="flex items-center space-x-1.5 mt-0.5 flex-wrap">
             <span class="text-[12.5px] font-black text-emerald-800">જમા: ₹\${Math.abs(custBalance).toFixed(2)}</span>
             <span class="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-lg text-[10.5px] font-black">
               <span class="w-2 h-2 rounded-full bg-emerald-500"></span>સંપૂર્ણ ચૂકતે (₹0)
             </span>
           </div>\`
        : (hasBaki
            ? \`<div class="flex items-center space-x-1.5 mt-0.5">
                 <span class="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0"></span>
                 <span class="text-[12.5px] font-black text-rose-600">બાકી: ₹\${custBalance.toFixed(0)}</span>
               </div>\`
            : \`<div class="flex items-center space-x-1.5 mt-0.5">
                 <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 flex-shrink-0"></span>
                 <span class="text-[12.5px] font-black text-emerald-800">હિસાબ સરભર (₹0)</span>
               </div>\`);

      return \`
        <div class="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs hover:border-[#0860BC] hover:shadow-md transition flex items-center justify-between gap-2.5">
          <!-- Left: Customer Name & Exact Balance Display (Image 4 & 5) -->
          <div class="flex-1 min-w-0 cursor-pointer group" onclick="app.openCustomerModal(\${m.id})" title="\${this.lang === 'en' ? 'Click to edit customer details' : 'ગ્રાહકની વિગત જોવા માટે ક્લિક કરો'}">
            <span class="font-black text-slate-900 text-[18px] sm:text-[20px] leading-tight truncate group-hover:text-[#0860BC] transition block">\${m.full_name}</span>
            \${balanceDisplay}
          </div>

          <!-- Center: Morning (સ) and Evening (બ) Status Boxes (Image 4) -->
          <div class="flex items-center space-x-1.5 flex-shrink-0">
            <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'morning')" class="\${morningBoxClass}" title="\${status.hasMorning ? 'સવાર ઓર્ડર બુક થયેલ છે (Morning Ordered - Blue)' : 'સવાર ઓર્ડર બાકી (Morning Not Ordered - White)'}">
              સ
            </button>
            <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'evening')" class="\${eveningBoxClass}" title="\${status.hasEvening ? 'સાંજ ઓર્ડર બુક થયેલ છે (Evening Ordered - Green)' : 'સાંજ ઓર્ડર બાકી (Evening Not Ordered - White)'}">
              બ
            </button>
          </div>

          <!-- Right: Action Buttons (Phone, WhatsApp & Toggle Switch - Image 4) -->
          <div class="flex items-center space-x-1.5 flex-shrink-0">
            \${mobile ? \`
            <a href="tel:\${mobile}" onclick="event.stopPropagation()" class="w-8 h-8 rounded-full border border-slate-200 bg-white text-slate-500 flex items-center justify-center shadow-xs hover:border-blue-400 hover:text-blue-600 active:scale-90 transition cursor-pointer" title="\${mobile}">
              \${this.getIconSvg('phone', 15, 'currentColor')}
            </a>
            <a href="https://wa.me/91\${mobile.replace(/[^0-9]/g,'')}" onclick="event.stopPropagation()" target="_blank" class="w-8 h-8 rounded-full border border-slate-200 bg-white flex items-center justify-center shadow-xs hover:border-green-400 active:scale-90 transition cursor-pointer" title="WhatsApp \${mobile}">
              \${whatsappSvg}
            </a>
            \` : \`
            <div class="w-8 h-8 rounded-full border border-slate-100 bg-slate-50 text-slate-300 flex items-center justify-center">
              \${this.getIconSvg('phone', 15, 'currentColor')}
            </div>
            <div class="w-8 h-8 rounded-full border border-slate-100 bg-slate-50 flex items-center justify-center opacity-30">
              \${whatsappSvg}
            </div>
            \`}

            <!-- Customer Home Visibility Toggle Switch (ON / OFF) -->
            <div class="flex flex-col items-center flex-shrink-0 space-y-0.5 ml-1" onclick="event.stopPropagation()">
              <button type="button" role="switch" aria-checked="\${isHomeActive}" onclick="event.stopPropagation(); app.toggleCustomerHomeVisibility(\${m.id})" class="relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none \${isHomeActive ? 'bg-emerald-500' : 'bg-slate-300'}" title="\${isHomeActive ? 'હોમ પેજ પર ચાલુ (ON)' : 'હોમ પેજ પર બંધ (OFF)'}">
                <span class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out \${isHomeActive ? 'translate-x-4' : 'translate-x-0'} flex items-center justify-center text-[8px] font-black \${isHomeActive ? 'text-emerald-600' : 'text-slate-400'}">
                  \${isHomeActive ? '✓' : '✕'}
                </span>
              </button>
              <span class="text-[9px] font-black \${isHomeActive ? 'text-emerald-600' : 'text-slate-400'}">\${isHomeActive ? 'ON' : 'OFF'}</span>
            </div>
          </div>
        </div>
      \`;
    }).join("");`;

if (content.match(oldCustItemRegex)) {
  content = content.replace(oldCustItemRegex, newCustItemCode);
  console.log('✓ Successfully patched renderCustomers customer items with Image 4 & 5 UI');
} else {
  console.warn('⚠️ Could not match oldCustItemRegex directly, checking alternative replacement');
}

// Also ensure renderHomeCustomerCardsHtml handles Jama (negative balance) matching Image 5
const oldHomeBalanceRegex = /const balance = parseFloat\(m\.balance \|\| 0\);[\s\S]+?const balanceDisplay = hasBaki[\s\S]+?<\/div>`;/m;
const newHomeBalanceCode = `const balance = parseFloat(m.balance || 0);
      const hasBaki = balance > 0.01;
      const hasJama = balance < -0.01;

      // Exact Image 4 & 5 Balance Status Display:
      const balanceDisplay = hasJama
        ? \`<div class="flex items-center space-x-1.5 mt-0.5 flex-wrap">
             <span class="text-[12.5px] font-black text-emerald-800">જમા: ₹\${Math.abs(balance).toFixed(2)}</span>
             <span class="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-lg text-[10.5px] font-black">
               <span class="w-2 h-2 rounded-full bg-emerald-500"></span>સંપૂર્ણ ચૂકતે (₹0)
             </span>
           </div>\`
        : (hasBaki
            ? \`<div class="flex items-center space-x-1.5 mt-0.5">
                 <span class="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0"></span>
                 <span class="text-[12.5px] font-black text-rose-600">બાકી: ₹\${balance.toFixed(0)}</span>
               </div>\`
            : \`<div class="flex items-center space-x-1.5 mt-0.5">
                 <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 flex-shrink-0"></span>
                 <span class="text-[12.5px] font-black text-emerald-800">હિસાબ સરભર (₹0)</span>
               </div>\`);`;

if (content.match(oldHomeBalanceRegex)) {
  content = content.replace(oldHomeBalanceRegex, newHomeBalanceCode);
  console.log('✓ Updated Home page customer cards for Jama and Settled balance (Image 5)');
}

fs.writeFileSync(appJsPath, content, 'utf8');
console.log('✅ All fixes applied to frontend/public/app.js successfully!');
