const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
const androidAppJsPath = path.join(__dirname, '../../android-app/app/src/main/assets/app.js');

let content = fs.readFileSync(appJsPath, 'utf8');

// 1. Update Tabs in renderViewOrders
const oldTabsRegex = /<!-- Switcher: Active \(Today\) vs Order History -->[\s\S]*?<\/div>\s*<\/div>/;
const newTabs = `<!-- Switcher: Active (Today) vs Order History (Compact Top Tabs) -->
        <div class="flex items-center gap-1.5 p-1 bg-[#EFF0F0] rounded-xl border border-[#C6D6E4] mb-2">
          <button onclick="app.ordersFilter.tab = 'active'; app.render();" class="flex-1 py-1.5 px-2 rounded-lg font-black text-xs transition flex items-center justify-center space-x-1 cursor-pointer \${activeTab === 'active' ? 'bg-[#0860BC] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
            <span>\${this.getT('activeOrders')} (\${activeCountFormatted})</span>
          </button>
          <button onclick="app.ordersFilter.tab = 'history'; app.render();" class="flex-1 py-1.5 px-2 rounded-lg font-black text-xs transition flex items-center justify-center space-x-1 cursor-pointer \${activeTab === 'history' ? 'bg-[#0860BC] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}">
            <span>\${this.getT('orderHistory')} (\${historyList.length})</span>
          </button>
        </div>`;

if (!oldTabsRegex.test(content)) {
  console.error('Error: old tabs not found');
  process.exit(1);
}
content = content.replace(oldTabsRegex, newTabs);
console.log('Step 1: Tabs updated successfully');

// 2. Update Order Card in filterOrdersList
const oldOrderCardRegex = /<div class="bg-white p-3\.5 rounded-2xl border border-\[#C6D6E4\] shadow-sm hover:border-\[#0860BC\] transition space-y-2\.5">[\s\S]*?<!-- Product Count & Grand Total Banner -->/;
const newOrderCardTop = `<div class="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs hover:border-[#0860BC] transition space-y-2">
          <!-- Top Row: Customer Name & Single Bill Action Button (LIVE Badge Removed) -->
          <div class="flex items-center justify-between pb-2 border-b border-slate-100 gap-2">
            <div class="min-w-0 flex-1">
              <div class="flex items-center space-x-1.5">
                <span class="font-black text-[15px] sm:text-base text-slate-900 truncate">\${ord.member_code ? (ord.member_code + ' ') : ''}\${ord.member_name || ord.customerName}</span>
              </div>
              <div class="flex items-center space-x-2 text-[10.5px] text-slate-500 font-semibold mt-0.5 flex-wrap">
                <span class="font-mono text-slate-700 font-bold">#\${orderNo}</span>
                <span>•</span>
                <span>\${ord.session === 'morning' ? (this.lang === 'en' ? 'Morning' : 'સવાર') : (ord.session === 'evening' ? (this.lang === 'en' ? 'Evening' : 'સાંજ') : (this.lang === 'en' ? 'Both' : 'બન્ને'))}</span>
                <span>•</span>
                <span>📅 \${ord.date || todayDate}</span>
              </div>
            </div>
            
            <!-- Single Primary Action Button: Opens Full Bill / Invoice Modal -->
            <div class="flex items-center flex-shrink-0">
              <button onclick="app.renderViewInvoiceModal(\${ord.member_id}, '\${ord.id}')" class="px-3.5 py-1.5 bg-[#0860BC] hover:bg-[#064a93] text-white rounded-xl text-xs font-black shadow-xs active:scale-95 transition cursor-pointer flex items-center space-x-1.5" title="\${this.lang === 'en' ? 'View Bill' : 'બિલ જુઓ'}">
                <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                <span>\${this.lang === 'en' ? 'Bill' : 'બિલ'}</span>
              </button>
            </div>
          </div>

          <!-- Product Count & Grand Total Banner -->`;

if (!oldOrderCardRegex.test(content)) {
  console.error('Error: old order card top not found');
  process.exit(1);
}
content = content.replace(oldOrderCardRegex, newOrderCardTop);
console.log('Step 2: Order card top and single button updated successfully');

// 3. Update Product item typography in filterOrdersList
const oldItemsRegex = /<!-- Items List \(Shows first 2 or all if expanded\) -->[\s\S]*?<div class="min-w-0 pr-2 flex-1">[\s\S]*?<div class="font-black text-slate-800 text-xs truncate">\$\{it\.productName \|\| it\.nameGu \|\| 'Product'\}<\/div>[\s\S]*?<div class="text-\[10\.5px\] text-slate-500 font-bold">[\s\S]*?\$\{it\.quantity\} Qty × ₹\$\{parseFloat\(it\.unitPrice \|\| it\.rate \|\| 0\)\.toFixed\(2\)\} = <span class="text-slate-900 font-black">₹\$\{parseFloat\(it\.totalPrice \|\| it\.amount \|\| 0\)\.toFixed\(2\)\}<\/span>[\s\S]*?<\/div>[\s\S]*?<\/div>/;

const newItemsTop = `<!-- Items List: Product Name 16px-17px, Quantity & Price 13px-14px -->
          <div class="space-y-1.5 text-xs">
            \${(isExpanded ? items : items.slice(0, 2)).map((it, itemIdx) => \`
              <div class="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-100 hover:bg-slate-50/80">
                <div class="min-w-0 pr-2 flex-1">
                  <div class="font-black text-slate-900 text-[16px] sm:text-[17px] leading-snug truncate">\${it.productName || it.nameGu || 'Product'}</div>
                  <div class="text-[13px] sm:text-[14px] text-slate-600 font-medium mt-0.5">
                    \${it.quantity} Qty × ₹\${parseFloat(it.unitPrice || it.rate || 0).toFixed(2)} = <span class="text-slate-900 font-black">₹\${parseFloat(it.totalPrice || it.amount || 0).toFixed(2)}</span>
                  </div>
                </div>`;

if (!oldItemsRegex.test(content)) {
  console.error('Error: old items list not found');
  process.exit(1);
}
content = content.replace(oldItemsRegex, newItemsTop);
console.log('Step 3: Product typography updated to 16px-17px and 13px-14px');

// 4. Update Customer Card in filterCustomers
const oldCustomerCardRegex = /wrapper\.innerHTML = filtered\.map\(\(m, idx\) => \{[\s\S]*?return `\s*<div class="bg-white p-3\.5 sm:p-4 rounded-2xl border border-slate-200[\s\S]*?<\/button>\s*<span class="text-\[9\.5px\] font-black \$\{isHomeActive \? 'text-emerald-600' : 'text-slate-400'\}">\$\{isHomeActive \? 'ON' : 'OFF'\}<\/span>\s*<\/div>\s*<\/div>\s*`;\s*\}\)\.join\(""\);/;

const newCustomerCard = `wrapper.innerHTML = filtered.map((m, idx) => {
      const shiftVal = this.getCustomerShift(m);
      const isHomeActive = (m.show_in_home !== false);

      return \`
        <div class="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs hover:border-[#0860BC] hover:shadow-md transition flex items-center justify-between gap-3">
          <!-- Left: Click to configure Timing & Products (Large Name 19-21px, Clean Timing Badge without emojis) -->
          <div class="flex-1 min-w-0 cursor-pointer group" onclick="app.openCustomerModal(\${m.id})" title="\${this.lang === 'en' ? 'Click to edit timing & products' : 'સમય અને ઉત્પાદનો પસંદ કરવા માટે ક્લિક કરો'}">
            <div class="flex items-center space-x-2.5 flex-wrap">
              <span class="font-black text-slate-900 text-[19px] sm:text-[21px] leading-tight truncate group-hover:text-[#0860BC] transition">\${m.full_name}</span>
              <span class="px-2.5 py-0.5 rounded-lg text-xs font-black bg-sky-50 text-[#0860BC] border border-sky-200 shadow-2xs">
                \${shiftVal === 'both' ? 'સ+બ' : (shiftVal === 'સ' ? 'સવાર' : 'સાંજ')}
              </span>
            </div>
          </div>

          <!-- Right: Compact Home Section Toggle Switch (25-30% Smaller: h-5 w-9 with h-4 w-4 thumb) -->
          <div class="flex flex-col items-end flex-shrink-0 space-y-1">
            <span class="text-[9.5px] font-black text-slate-400 uppercase tracking-wider">\${this.lang === 'en' ? 'Home' : 'હોમ ડિસ્પ્લે'}</span>
            <button type="button" role="switch" aria-checked="\${isHomeActive}" onclick="event.stopPropagation(); app.toggleCustomerHomeVisibility(\${m.id})" class="relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none \${isHomeActive ? 'bg-emerald-500' : 'bg-slate-300'}" title="\${isHomeActive ? 'Visible in Home Section' : 'Hidden from Home Section'}">
              <span class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out \${isHomeActive ? 'translate-x-4' : 'translate-x-0'} flex items-center justify-center text-[8px] font-black \${isHomeActive ? 'text-emerald-600' : 'text-slate-400'}">
                \${isHomeActive ? '✓' : '✕'}
              </span>
            </button>
            <span class="text-[9px] font-black \${isHomeActive ? 'text-emerald-600' : 'text-slate-400'}">\${isHomeActive ? 'ON' : 'OFF'}</span>
          </div>
        </div>
      \`;
    }).join("");`;

if (!oldCustomerCardRegex.test(content)) {
  console.error('Error: old customer card not found');
  process.exit(1);
}
content = content.replace(oldCustomerCardRegex, newCustomerCard);
console.log('Step 4: Customer card cleaned up (no ID/phone/balance, 19-21px font, smaller toggle, no emojis)');

// Save to both files
fs.writeFileSync(appJsPath, content, 'utf8');
fs.writeFileSync(androidAppJsPath, content, 'utf8');
console.log('Updated both frontend/public/app.js and android-app/app/src/main/assets/app.js');
