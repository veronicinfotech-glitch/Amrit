const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, '../../frontend/public/app.js');
let app = fs.readFileSync(appPath, 'utf8');

// Replace renderHomeCustomerCardsHtml to match the user's attached screenshot 100% exactly
const oldRenderFnRegex = /renderHomeCustomerCardsHtml\(\)\s*\{[\s\S]*?\n  \}/;

const newRenderFn = `renderHomeCustomerCardsHtml() {
    const shiftFilter = this.homeShiftFilter || 'all';
    const query = (this.homeCustomerSearch || '').trim().toLowerCase();

    // STRICT: Only show customers whose toggle is ON (m.show_in_home !== false)
    const activeList = this.membersCache.filter(m => m.show_in_home !== false);

    const filtered = activeList.filter(m => {
      if (shiftFilter === 'morning' && m.shift === 'બ') return false;
      if (shiftFilter === 'evening' && m.shift === 'સ') return false;
      
      if (!query) return true;
      const code = (m.member_code || '').toLowerCase();
      const name = (m.full_name || '').toLowerCase();
      const mobile = (m.mobile || '').toLowerCase();
      const village = (m.village || '').toLowerCase();
      return code.includes(query) || name.includes(query) || mobile.includes(query) || village.includes(query);
    });

    if (filtered.length === 0) {
      return \`
        <div class="bg-white p-6 rounded-2xl border border-slate-200 text-center text-slate-400 font-bold text-xs sm:text-sm">
          \${this.lang === 'en' ? 'No active customers found for this filter. You can turn ON toggles in Customers section.' : 'કોઈ ગ્રાહક મળ્યા નથી. કસ્ટમર સેક્શનમાંથી ટોગલ બટન ચાલુ કરો.'}
        </div>
      \`;
    }

    return filtered.map(m => {
      const balance = parseFloat(m.balance || 0);
      const hasBaki = Math.abs(balance) > 0.01;

      // Exact Home Page Screenshot display:
      // When Due > 0: Red indicator with Baki
      // When Settled (0): Green indicator with હિસાબ સરભર (₹0)
      const balanceDisplay = hasBaki
        ? \`<div class="flex items-center space-x-1.5 mt-1">
             <span class="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0"></span>
             <span class="text-[12px] font-black text-rose-600">બાકી: ₹\${Math.abs(balance).toFixed(0)}</span>
           </div>\`
        : \`<div class="flex items-center space-x-1.5 mt-1">
             <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 flex-shrink-0"></span>
             <span class="text-[12px] font-black text-emerald-800">હિસાબ સરભર (₹0)</span>
           </div>\`;

      const status = this.getCustomerDailyOrderStatus(m.id);

      // Morning (S / સ) Box (Matching Screenshot):
      // Ordered: Vibrant Blue (#0860BC) background, White bold text
      // Not Ordered: White background, Slate-700 text, Slate-300 border
      const morningBoxClass = status.hasMorning
        ? 'w-9 h-9 rounded-2xl bg-[#0860BC] text-white font-black text-sm flex items-center justify-center shadow-xs border-2 border-[#0860BC] transition-all cursor-pointer active:scale-95'
        : 'w-9 h-9 rounded-2xl bg-white text-slate-700 font-bold text-sm flex items-center justify-center border border-slate-300 transition-all cursor-pointer hover:border-slate-400 active:scale-95';

      // Evening (B / બ) Box (Matching Screenshot):
      // Ordered: Emerald-600 background, White bold text
      // Not Ordered: White background, Slate-700 text, Slate-300 border
      const eveningBoxClass = status.hasEvening
        ? 'w-9 h-9 rounded-2xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-xs border-2 border-emerald-600 transition-all cursor-pointer active:scale-95'
        : 'w-9 h-9 rounded-2xl bg-white text-slate-700 font-bold text-sm flex items-center justify-center border border-slate-300 transition-all cursor-pointer hover:border-slate-400 active:scale-95';

      return \`
        <div class="bg-white px-3.5 py-3 rounded-2xl border border-slate-200 shadow-xs hover:border-[#0860BC] hover:shadow-md transition">
          <div class="flex items-center justify-between gap-2">
            <!-- Left: Customer Name & Status (Exact Screenshot Look) -->
            <div class="flex-1 min-w-0 cursor-pointer group" onclick="app.openCustomerOrder(\${m.id})">
              <span class="font-black text-slate-900 text-[17px] sm:text-[19px] leading-tight truncate group-hover:text-[#0860BC] transition block">\${m.full_name}</span>
              \${balanceDisplay}
            </div>

            <!-- Center: Morning (સ) and Evening (બ) Status Boxes -->
            <div class="flex items-center space-x-1.5 px-1 flex-shrink-0">
              <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'morning')" class="\${morningBoxClass}" title="\${status.hasMorning ? 'સવાર ઓર્ડર બુક થયેલ છે (Morning Ordered - Blue)' : 'સવાર ઓર્ડર બાકી (Morning Not Ordered - White)'}">
                સ
              </button>
              <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'evening')" class="\${eveningBoxClass}" title="\${status.hasEvening ? 'સાંજ ઓર્ડર બુક થયેલ છે (Evening Ordered - Green)' : 'સાંજ ઓર્ડર બાકી (Evening Not Ordered - White)'}">
                બ
              </button>
            </div>

            <!-- Right: Working Call Button & WhatsApp (Exact Screenshot Look) -->
            <div class="flex items-center space-x-1.5 flex-shrink-0">
              <a href="tel:\${m.mobile || '9825100001'}" class="w-9 h-9 rounded-full bg-white hover:bg-blue-50 text-slate-700 border border-slate-200 flex items-center justify-center shadow-xs active:scale-95 transition cursor-pointer" title="Call \${m.full_name}">
                \${this.getIconSvg('phone', 15, '#2563EB')}
              </a>
              <button onclick="app.openCustomerWhatsApp('\${m.mobile}', '\${m.full_name}')" class="w-9 h-9 rounded-full bg-white hover:bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center text-xs shadow-xs active:scale-95 transition cursor-pointer" title="WhatsApp">
                <img src="images/whatsapp.svg" alt="WA" class="w-4 h-4 object-contain inline-block pointer-events-none" />
              </button>
            </div>
          </div>
        </div>
      \`;
    }).join('');
  }`;

if (oldRenderFnRegex.test(app)) {
  app = app.replace(oldRenderFnRegex, newRenderFn);
  console.log('Successfully replaced renderHomeCustomerCardsHtml with exact screenshot replica.');
} else {
  console.warn('Regex match failed for renderHomeCustomerCardsHtml');
}

fs.writeFileSync(appPath, app, 'utf8');
console.log('Saved app.js');
