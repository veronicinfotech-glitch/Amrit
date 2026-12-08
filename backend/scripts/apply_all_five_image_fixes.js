const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
const androidAppJsPath = path.join(__dirname, '../../android-app/app/src/main/assets/app.js');

let content = fs.readFileSync(appJsPath, 'utf8');

// =========================================================================
// 1. TOP HEADER: REMOVE TEMPO TRUCK BUTTON (Image 1)
// =========================================================================
const tempoHeaderBtnRegex = /<!-- Tempo: Only Tempo Truck Icon \(Image 3\) -->[\s\S]*?<button onclick="app\.openTempoDeliveryModal\(\)"[\s\S]*?<\/button>/;
if (tempoHeaderBtnRegex.test(content)) {
  content = content.replace(tempoHeaderBtnRegex, '<!-- Tempo header button removed per user request -->');
  console.log('✓ 1. Removed tempo truck icon button from dashboard header');
} else {
  console.log('Notice: tempo header button already removed');
}

// =========================================================================
// 2. PRODUCT PAGE UI CLEANUP & PROFESSIONAL DESIGN (Image 2)
// =========================================================================
// 2.1 In filterProductsList: Product ID smaller (13-14px font-semibold), remove "બેઝ જથ્થો:" badge
const oldProdBadgeRegex = /<div class="flex items-center space-x-1\.5 flex-wrap">\s*<span class="px-1\.5 py-0\.5 rounded-md bg-slate-800 text-white font-mono text-\[10px\] font-bold tracking-wider">\s*#\$\{p\.id\}\s*\$\{p\.code\}\s*<\/span>\s*<span class="px-1\.5 py-0\.5 rounded-md bg-sky-100 text-\[#0860BC\] text-\[10px\] font-bold">[\s\S]*?<\/span>\s*<\/div>/;

const newProdBadge = `<div class="flex items-center space-x-1.5 flex-wrap">
                  <span class="px-2 py-0.5 rounded-md bg-slate-900 text-white font-mono text-[13px] font-semibold tracking-wide inline-flex items-center">
                    #\${p.id} \${p.code}
                  </span>
                </div>`;

if (oldProdBadgeRegex.test(content)) {
  content = content.replace(oldProdBadgeRegex, newProdBadge);
  console.log('✓ 2.1 Removed duplicate bag quantity badge and resized Product ID to 13-14px font-semibold');
} else {
  console.log('Notice: oldProdBadgeRegex already updated');
}

// 2.2 Product Active Toggle Switch: reduce size by 25-30% (h-5 w-9 with h-4 w-4 thumb)
const oldProdToggleRegex = /<!-- Compact Product Active Toggle Switch \(ON \/ OFF\) -->[\s\S]*?<button type="button" role="switch" aria-checked="\$\{p\.is_active !== false\}" onclick="event\.stopPropagation\(\); app\.toggleGlobalProductActive\(\$\{p\.id\}\)" class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none \$\{p\.is_active !== false \? 'bg-emerald-500' : 'bg-slate-300'\}" title="\$\{p\.is_active !== false \? 'Product ON' : 'Product OFF'\}">\s*<span class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out \$\{p\.is_active !== false \? 'translate-x-5' : 'translate-x-0'\} flex items-center justify-center text-\[9px\] font-black \$\{p\.is_active !== false \? 'text-emerald-600' : 'text-slate-400'\}">\s*\$\{p\.is_active !== false \? '✓' : '✕'\}\s*<\/span>\s*<\/button>\s*<span class="text-\[9px\] font-black \$\{p\.is_active !== false \? 'text-emerald-600' : 'text-slate-400'\}">\$\{p\.is_active !== false \? 'ON' : 'OFF'\}<\/span>/;

const newProdToggle = `<!-- Compact Product Active Toggle Switch (ON / OFF - 25-30% smaller) -->
            <div class="flex flex-col items-end flex-shrink-0 space-y-0.5">
              <button type="button" role="switch" aria-checked="\${p.is_active !== false}" onclick="event.stopPropagation(); app.toggleGlobalProductActive(\${p.id})" class="relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none \${p.is_active !== false ? 'bg-emerald-500' : 'bg-slate-300'}" title="\${p.is_active !== false ? 'Product ON' : 'Product OFF'}">
                <span class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out \${p.is_active !== false ? 'translate-x-4' : 'translate-x-0'} flex items-center justify-center text-[8px] font-black \${p.is_active !== false ? 'text-emerald-600' : 'text-slate-400'}">
                  \${p.is_active !== false ? '✓' : '✕'}
                </span>
              </button>
              <span class="text-[9px] font-black \${p.is_active !== false ? 'text-emerald-600' : 'text-slate-400'}">\${p.is_active !== false ? 'ON' : 'OFF'}</span>
            </div>`;

if (oldProdToggleRegex.test(content)) {
  content = content.replace(oldProdToggleRegex, newProdToggle);
  console.log('✓ 2.2 Resized Product ON/OFF switch by 25-30% to h-5 w-9 with h-4 w-4 thumb');
} else {
  console.log('Notice: oldProdToggleRegex already updated');
}

// 2.3 Change "સુધારો" button to Black background (#111827), white text, 13-14px font
const oldEditBtnRegex = /<button onclick="app\.openEditProductModal\(\$\{p\.id\}\)" class="px-3 py-1\.5 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-2xs active:scale-95 transition flex items-center space-x-1 cursor-pointer" title="\$\{this\.lang === 'en' \? 'Edit' : 'સુધારો'\}">\s*<span>✏️<\/span>\s*<span>\$\{this\.lang === 'en' \? 'Edit' : 'સુધારો'\}<\/span>\s*<\/button>/;

const newEditBtn = `<button onclick="app.openEditProductModal(\${p.id})" class="px-3.5 py-1.5 bg-[#111827] hover:bg-black active:scale-95 text-white rounded-xl text-[13px] font-semibold shadow-xs transition flex items-center space-x-1.5 cursor-pointer" title="\${this.lang === 'en' ? 'Edit' : 'સુધારો'}">
                <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                <span>\${this.lang === 'en' ? 'Edit' : 'સુધારો'}</span>
              </button>`;

if (oldEditBtnRegex.test(content)) {
  content = content.replace(oldEditBtnRegex, newEditBtn);
  console.log('✓ 2.3 Updated "સુધારો" button to black background (#111827), white text/icon, 13-14px font');
} else {
  console.log('Notice: oldEditBtnRegex already updated');
}

// =========================================================================
// 3. BILLS & PAYMENTS CUSTOMER CARD UI IMPROVEMENT (Image 3)
// =========================================================================
const oldBillsCardRegex = /\$\{this\.membersCache\.map\(m => \{[\s\S]*?return `\s*<div class="p-3 bg-slate-50 border border-slate-200\/80 rounded-2xl flex items-center justify-between gap-2">[\s\S]*?<\/button>\s*<\/div>\s*<\/div>\s*`;\s*\}\)\.join\(''\)\}/;

const newBillsCard = `\${this.membersCache.map(m => {
              const bal = Math.abs(parseFloat(m.balance) || 0);
              const hasBaki = bal > 0.01;
              return \`
                <div class="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between gap-3 hover:border-[#0860BC] transition shadow-2xs">
                  <!-- Left: Large Customer Name (19-21px, bold) + Deposit/Due Info (14-15px label, 16-17px amount) -->
                  <div class="min-w-0 flex-1">
                    <div class="font-bold text-[19px] sm:text-[21px] text-slate-900 leading-tight truncate">\${m.full_name}</div>
                    <div class="mt-1.5 flex items-center">
                      <span class="px-2.5 py-1 rounded-lg text-[14px] sm:text-[15px] font-semibold \${hasBaki ? 'bg-rose-100 text-rose-700 font-bold' : 'bg-slate-200 text-slate-600'}">
                        \${hasBaki 
                          ? ((this.lang === 'en' ? 'Due: ' : (this.lang === 'hi' ? 'बकाया: ' : 'બાકી: ')) + '<span class="text-[16px] sm:text-[17px] font-black">₹' + bal.toFixed(2) + '</span>') 
                          : (this.lang === 'en' ? 'Settled (₹0)' : (this.lang === 'hi' ? 'हिसाब चुकता (₹0)' : 'હિસાબ સરભર (₹0)'))}
                      </span>
                    </div>
                  </div>

                  <!-- Right: Action Buttons (+ Pay, + Due, Passbook/Invoice) -->
                  <div class="flex items-center space-x-1.5 flex-shrink-0">
                    <button onclick="app.promptAddTransaction(\${m.id}, 'jama')" class="px-3 py-2 \${hasBaki ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer active:scale-95' : 'bg-slate-200 text-slate-400 opacity-60 cursor-not-allowed'} rounded-xl text-xs font-bold shadow-xs transition" \${hasBaki ? '' : 'disabled title="હિસાબ સરભર (કોઈ બાકી નથી)"'}>
                      + \${this.lang === 'en' ? 'Pay' : (this.lang === 'hi' ? 'जमा' : 'જમા')}
                    </button>
                    <button onclick="app.promptAddTransaction(\${m.id}, 'baki')" class="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs active:scale-95 transition">
                      + \${this.lang === 'en' ? 'Due' : (this.lang === 'hi' ? 'बाकी' : 'બાકી')}
                    </button>
                    <button onclick="app.openPassbookPeriodModal(\${m.id})" class="p-2.5 bg-white border border-slate-200 text-[#0860BC] hover:bg-slate-50 rounded-xl text-xs font-bold active:scale-95 transition" title="\${this.lang === 'en' ? 'Passbook' : (this.lang === 'hi' ? 'पासबुक' : 'પાસબુક')}">
                      <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                    </button>
                  </div>
                </div>
              \`;
            }).join('')}`;

if (oldBillsCardRegex.test(content)) {
  content = content.replace(oldBillsCardRegex, newBillsCard);
  console.log('✓ 3. Cleaned up Bills & Payments cards: removed ID & address, enlarged name (19-21px) and balance (14-17px)');
} else {
  console.log('Notice: oldBillsCardRegex already updated');
}

// =========================================================================
// 4. COMPLETE REPORTS PAGE LANGUAGE FIX & COMPACT UI DESIGN (Image 4)
// =========================================================================
const reportsStartIdx = content.indexOf('<!-- Top Date Range & Shift Filter Controls -->');
const afterTableIdx = content.indexOf('</table>', reportsStartIdx);
const reportsEndTarget = `/* -------------------------------------------------------------
     A4 TAX INVOICE GENERATOR & MODAL (MATCHING IMAGE 5 EXACTLY)`;
const reportsEndIdx = content.indexOf(reportsEndTarget, afterTableIdx);

if (reportsStartIdx !== -1 && reportsEndIdx !== -1) {
  const newReportsSection = `<!-- Top Date Range & Shift Filter Controls (Compact Single-Language UI) -->
        <div class="bg-white p-3 rounded-2xl border border-[#C6D6E4] shadow-xs space-y-2">
          <div class="flex items-center justify-between pb-1 border-b border-slate-100">
            <h3 class="font-black text-xs text-[#0860BC] flex items-center space-x-1.5">
              <span>📅</span>
              <span>\${this.lang === 'en' ? 'Date Range Report' : 'તારીખ મુજબ રિપોર્ટ'}</span>
            </h3>
            \${(this.reportsFilter.startDate || this.reportsFilter.endDate || this.reportsFilter.shift !== 'all' || this.reportsFilter.search) ? \`
              <button onclick="app.reportsFilter = { startDate: '', endDate: '', shift: 'all', search: '' }; app.renderReports(document.getElementById('app-viewport'));" class="text-xs text-rose-600 hover:underline font-bold cursor-pointer">
                ✕ \${this.lang === 'en' ? 'Reset' : 'સાફ કરો'}
              </button>
            \` : ''}
          </div>

          <!-- Date Inputs: "From Date" to "To Date" (Side by side, compact) -->
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[10px] font-bold text-slate-600 mb-0.5">
                \${this.lang === 'en' ? 'From Date' : 'શરૂઆતની તારીખ'}
              </label>
              <input type="date" value="\${this.reportsFilter.startDate || ''}" onchange="app.reportsFilter.startDate = this.value; app.renderReports(document.getElementById('app-viewport'));" class="w-full bg-[#EFF0F0] py-2 px-2.5 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0860BC] outline-none cursor-pointer">
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-600 mb-0.5">
                \${this.lang === 'en' ? 'To Date' : 'અંતિમ તારીખ'}
              </label>
              <input type="date" value="\${this.reportsFilter.endDate || ''}" onchange="app.reportsFilter.endDate = this.value; app.renderReports(document.getElementById('app-viewport'));" class="w-full bg-[#EFF0F0] py-2 px-2.5 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0860BC] outline-none cursor-pointer">
            </div>
          </div>

          <!-- Shift & Search Inputs (Full width or responsive, compact) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label class="block text-[10px] font-bold text-slate-600 mb-0.5">
                \${this.lang === 'en' ? 'Select Shift' : 'શિફ્ટ પસંદ કરો'}
              </label>
              <select onchange="app.reportsFilter.shift = this.value; app.renderReports(document.getElementById('app-viewport'));" class="w-full bg-[#EFF0F0] py-2 px-2.5 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0860BC] outline-none cursor-pointer">
                <option value="all" \${this.reportsFilter.shift === 'all' ? 'selected' : ''}>\${this.lang === 'en' ? 'All Shifts' : 'બધી શિફ્ટ'}</option>
                <option value="morning" \${this.reportsFilter.shift === 'morning' ? 'selected' : ''}>\${this.lang === 'en' ? 'Morning' : 'સવાર'}</option>
                <option value="evening" \${this.reportsFilter.shift === 'evening' ? 'selected' : ''}>\${this.lang === 'en' ? 'Evening' : 'સાંજ'}</option>
                <option value="both" \${this.reportsFilter.shift === 'both' ? 'selected' : ''}>\${this.lang === 'en' ? 'Both' : 'સવાર+સાંજ'}</option>
              </select>
            </div>
            <div>
              <label class="block text-[10px] font-bold text-slate-600 mb-0.5">
                \${this.lang === 'en' ? 'Search Customer or Product' : 'ગ્રાહક અથવા પ્રોડક્ટ શોધો'}
              </label>
              <input type="text" placeholder="\${this.lang === 'en' ? 'Search name or product...' : 'નામ અથવા પ્રોડક્ટ શોધો...'}" value="\${this.reportsFilter.search || ''}" oninput="app.reportsFilter.search = this.value; app.renderReports(document.getElementById('app-viewport'));" class="w-full bg-[#EFF0F0] py-2 px-2.5 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0860BC] outline-none">
            </div>
          </div>
        </div>

        <!-- Summary Metrics Cards (Reduced Height 20-25%, Strict Single-Language) -->
        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
            <span class="block text-[9.5px] font-bold text-slate-500 uppercase tracking-wide">\${this.lang === 'en' ? 'Total Entries' : 'કુલ એન્ટ્રી'}</span>
            <span class="block text-base sm:text-lg font-black text-slate-900 mt-0.5">\${filteredOrders.length}</span>
          </div>
          <div class="bg-sky-50 p-2.5 rounded-xl border border-sky-200 shadow-2xs">
            <span class="block text-[9.5px] font-bold text-[#0860BC] uppercase tracking-wide">\${this.lang === 'en' ? 'Total Quantity' : 'કુલ જથ્થો'}</span>
            <span class="block text-base sm:text-lg font-black text-[#0860BC] mt-0.5">\${totalQty.toFixed(0)}</span>
          </div>
          <div class="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 shadow-2xs">
            <span class="block text-[9.5px] font-bold text-emerald-800 uppercase tracking-wide">\${this.lang === 'en' ? 'Total Amount' : 'કુલ રકમ'}</span>
            <span class="block text-base sm:text-lg font-black text-emerald-700 mt-0.5">₹\${totalAmount.toFixed(2)}</span>
          </div>
        </div>

        <!-- Detailed Report Table Container (Compact & Clean) -->
        <div id="printable-custom-report" class="bg-white rounded-2xl border border-[#C6D6E4] shadow-xs overflow-hidden p-3">
          
          <div class="flex items-center justify-between pb-2 mb-2 border-b border-slate-200 flex-wrap gap-2">
            <div>
              <h3 class="font-black text-sm text-slate-900 leading-tight">
                \${this.lang === 'en' ? 'Customer Order Details Report' : 'ગ્રાહક ઓર્ડર વિગતો રિપોર્ટ'}
              </h3>
              <p class="text-[10px] text-slate-500 font-bold mt-0.5">
                \${this.reportsFilter.startDate || this.reportsFilter.endDate ? \`\${this.reportsFilter.startDate || (this.lang === 'en' ? 'Beginning' : 'શરૂઆત')} \${this.lang === 'en' ? 'to' : 'થી'} \${this.reportsFilter.endDate || (this.lang === 'en' ? 'Today' : 'આજે')}\` : (this.lang === 'en' ? 'All Available Records' : 'બધા ઉપલબ્ધ રેકોર્ડ')}
              </p>
            </div>
            <div class="flex items-center space-x-2 flex-wrap">
              <button onclick="app.downloadReportsPdf()" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-xs active:scale-95 transition flex items-center space-x-1 cursor-pointer" title="\${this.lang === 'en' ? 'Download PDF' : 'ડાઉનલોડ PDF'}">
                <span class="inline-flex items-center mr-0.5 text-[#93C5FD]">\${this.getIconSvg('download', 16, 'currentColor')}</span><span>\${this.lang === 'en' ? 'Download PDF' : 'ડાઉનલોડ PDF'}</span>
              </button>
              <button onclick="app.shareReportsPdf()" class="px-3 py-1.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-black rounded-xl shadow-xs active:scale-95 transition flex items-center space-x-1 cursor-pointer" title="\${this.lang === 'en' ? 'Share PDF' : 'PDF શેર કરો'}">
                <span class="inline-flex items-center mr-0.5 text-[#93C5FD]">\${this.getIconSvg('share', 16, 'currentColor')}</span><span>\${this.lang === 'en' ? 'Share PDF' : 'PDF શેર કરો'}</span>
              </button>
            </div>
          </div>

          \${filteredOrders.length === 0 ? \`
            <div class="py-8 text-center text-slate-400 font-bold text-xs space-y-1">
              <div class="text-2xl">📋</div>
              <div>\${this.lang === 'en' ? 'No order records found for the selected date range.' : 'પસંદ કરેલ તારીખ મુજબ કોઈ ઓર્ડર મળ્યા નથી.'}</div>
            </div>
          \` : \`
            <div class="overflow-x-auto scrollbar-none">
              <table class="w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="bg-slate-100 text-slate-700 font-black text-[10.5px] border-b border-slate-200">
                    <th class="py-2 px-2.5 whitespace-nowrap">\${this.lang === 'en' ? 'Customer Name' : 'ગ્રાહકનું નામ'}</th>
                    <th class="py-2 px-2.5 whitespace-nowrap">\${this.lang === 'en' ? 'Product Name' : 'પ્રોડક્ટનું નામ'}</th>
                    <th class="py-2 px-2 text-center whitespace-nowrap">\${this.lang === 'en' ? 'Quantity' : 'કુલ જથ્થો'}</th>
                    <th class="py-2 px-2 text-center whitespace-nowrap">\${this.lang === 'en' ? 'Shift' : 'શિફ્ટ'}</th>
                    <th class="py-2 px-2.5 text-right whitespace-nowrap">\${this.lang === 'en' ? 'Total Amount' : 'કુલ રકમ'}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  \${filteredOrders.map((o, idx) => {
                    const custMem = (this.membersCache || []).find(m => m.full_name === o.member_name || m.nameGu === o.member_name || String(m.id) === String(o.member_id));
                    const memShift = this.getCustomerShift(custMem);
                    let shiftBadge = '';
                    if (o.session === 'morning' || memShift === 'સ') {
                      shiftBadge = '<span class="px-2 py-0.5 rounded-lg bg-sky-100 text-sky-800 font-black text-[10px]">' + (this.lang === 'en' ? 'Morning' : 'સવાર') + '</span>';
                    } else if (o.session === 'evening' || memShift === 'બ') {
                      shiftBadge = '<span class="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 font-black text-[10px]">' + (this.lang === 'en' ? 'Evening' : 'સાંજ') + '</span>';
                    } else {
                      shiftBadge = '<span class="px-2 py-0.5 rounded-lg bg-indigo-100 text-indigo-900 font-black text-[10px]">' + (this.lang === 'en' ? 'Both' : 'સ+બ') + '</span>';
                    }

                    const qtyNum = parseFloat(o.quantity) || 0;
                    const priceNum = parseFloat(o.amount) || (qtyNum * (parseFloat(o.rate) || 0));

                    return \`
                      <tr class="\${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'} hover:bg-sky-50/50 transition">
                        <td class="py-2 px-2.5 font-black text-slate-900 whitespace-nowrap">
                          <div>\${o.member_name || 'Customer'}</div>
                          <div class="text-[9px] text-slate-400 font-bold">\${o.date || ''} • #\${o.member_code || ''}</div>
                        </td>
                        <td class="py-2 px-2.5 font-bold text-slate-800 whitespace-nowrap">
                          \${o.product_name || 'Milk'}
                        </td>
                        <td class="py-2 px-2 text-center font-black text-[#0860BC] whitespace-nowrap">
                          \${qtyNum}
                        </td>
                        <td class="py-2 px-2 text-center whitespace-nowrap">
                          \${shiftBadge}
                        </td>
                        <td class="py-2 px-2.5 text-right font-black text-emerald-700 whitespace-nowrap">
                          <div>₹\${priceNum.toFixed(2)}</div>
                          \${o.rate ? \`<div class="text-[9px] text-slate-400 font-bold">@ ₹\${parseFloat(o.rate).toFixed(2)}</div>\` : ''}
                        </td>
                      </tr>
                    \`;
                  }).join('')}
                </tbody>
                <tfoot>
                  <tr class="bg-slate-100 font-black text-slate-900 text-xs border-t-2 border-slate-300">
                    <td colspan="2" class="py-2.5 px-2.5 uppercase tracking-wider">\${this.lang === 'en' ? 'Grand Total' : 'કુલ સરવાળો'}</td>
                    <td class="py-2.5 px-2 text-center text-[#0860BC]">\${totalQty.toFixed(0)}</td>
                    <td class="py-2.5 px-2 text-center">-</td>
                    <td class="py-2.5 px-2.5 text-right text-emerald-800 text-sm">₹\${totalAmount.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          \`}

        </div>

      </div>
    \`;
  }

  `;
  content = content.slice(0, reportsStartIdx) + newReportsSection + content.slice(reportsEndIdx);
  console.log('✓ 4.1 Reports page updated with strict single-language display, compact filters, and compact summary cards');
} else {
  console.error('Error: could not slice renderReports section');
  process.exit(1);
}

// 4.2 In generateOfficialReportHtml: Ensure strict single-language PDF output
const oldPdfReportHeadRegex = /const periodStr = \(filter\.startDate \|\| filter\.endDate\)[\s\S]*?let shiftFilterStr = 'બધી શિફ્ટ \(All\)';[\s\S]*?if \(filter\.shift === 'both'\) shiftFilterStr = '☀️🌙 સવાર\+સાંજ \(Both\)';/;

const newPdfReportHead = `const isEn = this.lang === 'en';
    const periodStr = (filter.startDate || filter.endDate)
      ? \`\${filter.startDate || (isEn ? 'Beginning' : 'શરૂઆત')} \${isEn ? 'to' : 'થી'} \${filter.endDate || (isEn ? 'Today' : 'આજે')}\`
      : (isEn ? 'All Available Records' : 'બધા ઉપલબ્ધ રેકોર્ડ');

    let shiftFilterStr = isEn ? 'All Shifts' : 'બધી શિફ્ટ';
    if (filter.shift === 'morning') shiftFilterStr = isEn ? 'Morning' : 'સવાર';
    else if (filter.shift === 'evening') shiftFilterStr = isEn ? 'Evening' : 'સાંજ';
    else if (filter.shift === 'both') shiftFilterStr = isEn ? 'Both' : 'સવાર+સાંજ';`;

if (oldPdfReportHeadRegex.test(content)) {
  content = content.replace(oldPdfReportHeadRegex, newPdfReportHead);
  console.log('✓ 4.2 PDF Report generation header updated with strict single-language logic');
} else {
  console.log('Notice: oldPdfReportHeadRegex already updated or handled');
}

// =========================================================================
// 5. NEW ORDER PAGE PRODUCT CARD CLEANUP & DUPLICATE QUANTITY FIX (Image 5)
// =========================================================================
// 5.1 In renderOrder: Remove bag badge (બેઝ: 24) and remove green tick on product image
const oldOrderProductCardRegex = /<div class="w-12 h-12 rounded-xl bg-sky-50 border border-slate-200 flex items-center justify-center p-1 flex-shrink-0 overflow-hidden shadow-xs relative">\s*<img src="\$\{p\.image\}" alt="\$\{p\.nameGu\}" onerror="this\.src='images\/logo\.png'" class="w-full h-full object-contain pointer-events-none" \/>\s*\$\{isCustSelected \? '<span class="absolute top-0 right-0 w-3\.5 h-3\.5 rounded-full bg-emerald-600 text-white font-black text-\[9px\] flex items-center justify-center shadow-xs">✓<\/span>' : ''\}\s*<\/div>\s*<div class="min-w-0">\s*<div class="flex items-center space-x-1\.5 flex-wrap">\s*<span class="font-black text-sm text-slate-900 truncate">\$\{this\.getProductName\(p\)\}<\/span>\s*<span class="text-\[10px\] font-bold px-1\.5 py-0\.2 rounded bg-sky-50 text-sky-800 border border-sky-200">બેઝ: \$\{baseQty\}<\/span>[\s\S]*?<\/div>\s*<div class="text-xs text-slate-700 font-bold flex items-center space-x-2 mt-0\.5 flex-wrap">\s*<span id="order-line-detail-\$\{p\.id\}" class="text-slate-600 font-semibold text-\[11\.5px\]">[\s\S]*?<\/span>\s*<span id="order-line-total-\$\{p\.id\}" class="text-\[#0860BC\] font-black text-xs sm:text-sm">₹\$\{lineTotal\.toFixed\(2\)\}<\/span>\s*<span id="order-line-qty-\$\{p\.id\}" class="px-1\.5 py-0\.2 rounded bg-amber-100 text-amber-900 font-black text-\[10\.5px\]">[\s\S]*?<\/span>\s*<\/div>/;

const newOrderProductCard = `<div class="w-12 h-12 rounded-xl bg-sky-50 border border-slate-200 flex items-center justify-center p-1 flex-shrink-0 overflow-hidden shadow-xs">
                      <img src="\${p.image}" alt="\${p.nameGu}" onerror="this.src='images/logo.png'" class="w-full h-full object-contain pointer-events-none" />
                    </div>
                    <div class="min-w-0">
                      <div class="flex items-center space-x-1.5 flex-wrap">
                        <span class="font-black text-sm text-slate-900 truncate">\${this.getProductName(p)}</span>
                        \${isCustSelected ? ('<span class="px-1.5 py-0.2 rounded-md bg-emerald-100 text-emerald-800 text-[9.5px] font-black border border-emerald-300">✓ ' + (this.lang === "en" ? "Selected" : "પસંદ કરેલ") + '</span>') : ''}
                      </div>
                      <div class="text-xs text-slate-700 font-bold flex items-center space-x-2 mt-0.5 flex-wrap">
                        <span id="order-line-detail-\${p.id}" class="text-slate-600 font-semibold text-[11.5px]">\${lineMultiplier > 0 ? (lineMultiplier + ' Qty × ₹' + unitRate.toFixed(2) + ' = ') : ('₹' + unitRate.toFixed(2) + ' / યુનિટ')}</span>
                        <span id="order-line-total-\${p.id}" class="text-[#0860BC] font-black text-xs sm:text-sm">₹\${lineTotal.toFixed(2)}</span>
                        <span id="order-line-qty-\${p.id}" class="px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 font-black text-[10.5px]">\${finalLineQty > 0 ? (finalLineQty + " Qty") : "0 Qty"}</span>
                      </div>`;

if (oldOrderProductCardRegex.test(content)) {
  content = content.replace(oldOrderProductCardRegex, newOrderProductCard);
  console.log('✓ 5.1 Removed bag badge, removed green checkmark overlay, fixed single quantity display in renderOrder');
} else {
  console.error('Error: oldOrderProductCardRegex not matched');
  process.exit(1);
}

// 5.2 In updateOrderItemQty: fix detailEl textContent to show lineMultiplier instead of finalLineQty to eliminate duplicate 72 Qty
const oldUpdateOrderQtyRegex = /if \(detailEl && p\) \{\s*detailEl\.textContent = finalLineQty > 0 \? \(finalLineQty \+ ' Qty × ₹' \+ \(p\.rate \|\| p\.mrp \|\| 0\)\.toFixed\(2\) \+ ' = '\) : \('₹' \+ \(p\.rate \|\| p\.mrp \|\| 0\)\.toFixed\(2\) \+ ' \/ યુનિટ'\);\s*\}/;

const newUpdateOrderQty = `if (detailEl && p) {
      detailEl.textContent = lineMultiplier > 0 ? (lineMultiplier + ' Qty × ₹' + (p.rate || p.mrp || 0).toFixed(2) + ' = ') : ('₹' + (p.rate || p.mrp || 0).toFixed(2) + ' / યુનિટ');
    }`;

if (oldUpdateOrderQtyRegex.test(content)) {
  content = content.replace(oldUpdateOrderQtyRegex, newUpdateOrderQty);
  console.log('✓ 5.2 In updateOrderItemQty, fixed lineMultiplier display so final quantity badge appears only ONCE');
} else {
  console.error('Error: oldUpdateOrderQtyRegex not matched');
  process.exit(1);
}

// Write back to both files
fs.writeFileSync(appJsPath, content, 'utf8');
fs.writeFileSync(androidAppJsPath, content, 'utf8');
console.log('✓ All 5 Master Prompt changes successfully synchronized to frontend and android app.js!');
