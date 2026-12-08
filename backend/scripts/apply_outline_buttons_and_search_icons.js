const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
const androidAppJsPath = path.join(__dirname, '../../android-app/app/src/main/assets/app.js');

let code = fs.readFileSync(appJsPath, 'utf8');

// 1. Add extra icons to getIconSvg: cloud, truck, passbook, file-text
const targetIconsPoint = "'globe': `<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"${s}\" height=\"${s}\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"${c}\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"${extraClass} pointer-events-none\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/></svg>`";

const extraIcons = `'globe': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>\`,
        'cloud': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>\`,
        'truck': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14v10Z"/><circle cx="17" cy="18.5" r="2.5"/><circle cx="7" cy="18.5" r="2.5"/></svg>\`,
        'passbook': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10"/><path d="M6 10h10"/><path d="M6 14h10"/></svg>\`,
        'file-text': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>\``;

if (code.includes(targetIconsPoint)) {
  code = code.replace(targetIconsPoint, extraIcons);
  console.log('✅ Added extra icons to getIconSvg');
} else {
  console.warn('⚠️ targetIconsPoint not found');
}

// 2. Remove "હોમ ડિસ્પ્લે" text above toggle
const homeDisplayLabel = '<span class="text-[9.5px] font-black text-slate-400 uppercase tracking-wider">${this.lang === \'en\' ? \'Home\' : \'હોમ ડિસ્પ્લે\'}</span>';
if (code.includes(homeDisplayLabel)) {
  code = code.replace(homeDisplayLabel, '');
  console.log('✅ Removed "હોમ ડિસ્પ્લે" text label');
} else {
  console.warn('⚠️ homeDisplayLabel not found');
}

// 3. Bills & Payments Outline Buttons: only border & text color, no solid background
const billsButtonsTarget = `<button onclick="app.promptAddTransaction(\${m.id}, 'jama')" class="px-3 py-2 \${hasBaki ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer active:scale-95' : 'bg-slate-200 text-slate-400 opacity-60 cursor-not-allowed'} rounded-xl text-xs font-bold shadow-xs transition" \${hasBaki ? '' : 'disabled title="હિસાબ સરભર (કોઈ બાકી નથી)"'}>
                      + \${this.lang === 'en' ? 'Pay' : (this.lang === 'hi' ? 'जमा' : 'જમા')}
                    </button>
                    <button onclick="app.promptAddTransaction(\${m.id}, 'baki')" class="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs active:scale-95 transition">
                      + \${this.lang === 'en' ? 'Due' : (this.lang === 'hi' ? 'बाकी' : 'બાકી')}
                    </button>
                    <button onclick="app.openPassbookPeriodModal(\${m.id})" class="p-2.5 bg-white border border-slate-200 text-[#0860BC] hover:bg-slate-50 rounded-xl text-xs font-bold active:scale-95 transition" title="\${this.lang === 'en' ? 'Passbook' : (this.lang === 'hi' ? 'पासबुक' : 'પાસબુક')}">
                      <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                    </button>`;

const billsButtonsReplacement = `<button onclick="app.promptAddTransaction(\${m.id}, 'jama')" class="px-3 py-1.5 \${hasBaki ? 'border-2 border-emerald-500 text-emerald-600 hover:bg-emerald-50 bg-transparent cursor-pointer active:scale-95' : 'border border-slate-300 text-slate-400 bg-transparent opacity-60 cursor-not-allowed'} rounded-xl text-xs font-black transition" \${hasBaki ? '' : 'disabled title="હિસાબ સરભર (કોઈ બાકી નથી)"'}>
                      + \${this.lang === 'en' ? 'Pay' : (this.lang === 'hi' ? 'जमा' : 'જમા')}
                    </button>
                    <button onclick="app.promptAddTransaction(\${m.id}, 'baki')" class="px-3 py-1.5 border-2 border-rose-500 text-rose-600 bg-transparent hover:bg-rose-50 rounded-xl text-xs font-black active:scale-95 transition">
                      + \${this.lang === 'en' ? 'Due' : (this.lang === 'hi' ? 'बाकी' : 'બાકી')}
                    </button>
                    <button onclick="app.openPassbookPeriodModal(\${m.id})" class="p-2 bg-transparent border border-slate-300 text-[#60A5FA] hover:bg-sky-50 rounded-xl text-xs font-bold active:scale-95 transition flex items-center justify-center" title="\${this.lang === 'en' ? 'Passbook' : (this.lang === 'hi' ? 'पासबुक' : 'પાસબુક')}">
                      \${this.getIconSvg('passbook', 18, '#60A5FA')}
                    </button>`;

if (code.includes(billsButtonsTarget)) {
  code = code.replace(billsButtonsTarget, billsButtonsReplacement);
  console.log('✅ Applied outline border & text styling for bills & payments buttons');
} else {
  console.warn('⚠️ billsButtonsTarget not found');
}

// 4. Update all search bars to Royal / Light Blue Lucide SVG icon, remove cartoon emoji
// a) Customer Modal product search
const modalSearchTarget = `<input type="text" oninput="app.filterCustomerModalProducts(this.value)" placeholder="\${this.lang === 'en' ? '🔍 Search products...' : '🔍 પ્રોડક્ટ શોધો...'}" class="flex-1 bg-slate-100 text-slate-800 placeholder-slate-400 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold focus:bg-white focus:outline-none focus:border-[#0860BC]">`;
const modalSearchReplacement = `<div class="relative flex-1">
                <input type="text" oninput="app.filterCustomerModalProducts(this.value)" placeholder="\${this.lang === 'en' ? 'Search products...' : 'પ્રોડક્ટ શોધો...'}" class="w-full bg-slate-100 text-slate-800 placeholder-slate-400 pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-xs font-bold focus:bg-white focus:outline-none focus:border-[#0860BC]">
                <span class="absolute left-2.5 top-2.5 text-[#60A5FA] pointer-events-none flex items-center">\${this.getIconSvg('search', 14, '#60A5FA')}</span>
              </div>`;

if (code.includes(modalSearchTarget)) {
  code = code.replace(modalSearchTarget, modalSearchReplacement);
  console.log('✅ Updated modal product search bar');
} else {
  console.warn('⚠️ modalSearchTarget not found');
}

// b) Admin code search
const adminSearchTarget = `<span class="absolute left-2.5 top-2 text-slate-400 text-xs">🔍</span>`;
const adminSearchReplacement = `<span class="absolute left-2.5 top-2.5 text-[#60A5FA] pointer-events-none flex items-center">\${this.getIconSvg('search', 14, '#60A5FA')}</span>`;
if (code.includes(adminSearchTarget)) {
  code = code.replace(adminSearchTarget, adminSearchReplacement);
  console.log('✅ Updated admin code search bar');
} else {
  console.warn('⚠️ adminSearchTarget not found');
}

// c) Home customer search
const homeSearchPlaceholderTarget = `placeholder="\${this.lang === 'en' ? '🔍 Search customer by name, ID...' : '🔍 ગ્રાહક શોધો (નામ, કોડ)...'}"`;
const homeSearchPlaceholderReplacement = `placeholder="\${this.lang === 'en' ? 'Search customer by name, ID...' : 'ગ્રાહક શોધો (નામ, કોડ)...'}"`;
if (code.includes(homeSearchPlaceholderTarget)) {
  code = code.replace(homeSearchPlaceholderTarget, homeSearchPlaceholderReplacement);
  console.log('✅ Updated home customer search placeholder');
}

// d) Orders search
const ordersSearchTarget = `<span class="absolute left-3 top-2.5 text-slate-400 text-sm">🔍</span>`;
const ordersSearchReplacement = `<span class="absolute left-3 top-3 text-[#60A5FA] pointer-events-none flex items-center">\${this.getIconSvg('search', 15, '#60A5FA')}</span>`;
if (code.includes(ordersSearchTarget)) {
  code = code.replace(ordersSearchTarget, ordersSearchReplacement);
  console.log('✅ Updated orders search icon');
}

// e) Customers page search (where double magnifying glass emoji was!)
const custSearchTarget = `<input type="text" id="cust-search-input" value="\${this.customerSearchQuery || ''}" oninput="app.customerSearchQuery = this.value; app.filterCustomers();" placeholder="\${this.lang === 'en' ? '🔍 Search Customer (Name, Code, Village, Mobile)...' : (this.lang === 'hi' ? '🔍 कस्टमर खोजें (नाम, कोड, गांव, मोबाइल)...' : '🔍 કસ્ટમર શોધો (નામ, કોડ, ગામ, મોબાઈલ)...')}" class="w-full bg-[#FEFEFE] text-slate-800 placeholder-slate-400 px-4 py-3.5 pl-10 rounded-2xl border-2 border-[#C6D6E4] shadow-sm font-bold text-sm focus:outline-none focus:border-[#0860BC]">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">🔍</div>`;

const custSearchReplacement = `<input type="text" id="cust-search-input" value="\${this.customerSearchQuery || ''}" oninput="app.customerSearchQuery = this.value; app.filterCustomers();" placeholder="\${this.lang === 'en' ? 'Search Customer (Name, Code, Village, Mobile)...' : (this.lang === 'hi' ? 'કસ્ટમર શોધો (નામ, કોડ, ગામ, મોબાઈલ)...' : 'કસ્ટમર શોધો (નામ, કોડ, ગામ, મોબાઈલ)...')}" class="w-full bg-[#FEFEFE] text-slate-800 placeholder-slate-400 px-4 py-3.5 pl-10 rounded-2xl border-2 border-[#C6D6E4] shadow-sm font-bold text-sm focus:outline-none focus:border-[#0860BC]">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#60A5FA]">\${this.getIconSvg('search', 18, '#60A5FA')}</div>`;

if (code.includes(custSearchTarget)) {
  code = code.replace(custSearchTarget, custSearchReplacement);
  console.log('✅ Updated customers page search icon & placeholder (removed double magnifying glass)');
} else {
  console.warn('⚠️ custSearchTarget not found');
}

// f) Product search bar
const prodSearchTarget = `<input type="text" id="product-search-input" value="\${this.productSearchQuery || ''}" oninput="app.filterProductsList(this.value);" placeholder="\${this.lang === 'en' ? '🔍 Search product name or code (e.g. TONCP02, TAAZA)...' : '🔍 પ્રોડક્ટનું નામ અથવા કોડ (દા.ત. TONCP02, TAAZA) શોધો...'}" class="w-full bg-[#EFF0F0] py-3 pl-10 pr-4 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0860BC] outline-none">
            <span class="absolute left-3.5 top-3 text-slate-400 text-sm">🔍</span>`;

const prodSearchReplacement = `<input type="text" id="product-search-input" value="\${this.productSearchQuery || ''}" oninput="app.filterProductsList(this.value);" placeholder="\${this.lang === 'en' ? 'Search product name or code (e.g. TONCP02, TAAZA)...' : 'પ્રોડક્ટનું નામ અથવા કોડ (દા.ત. TONCP02, TAAZA) શોધો...'}" class="w-full bg-[#EFF0F0] py-3 pl-10 pr-4 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-800 focus:bg-white focus:border-[#0860BC] outline-none">
            <span class="absolute left-3.5 top-3.5 text-[#60A5FA] pointer-events-none flex items-center">\${this.getIconSvg('search', 16, '#60A5FA')}</span>`;

if (code.includes(prodSearchTarget)) {
  code = code.replace(prodSearchTarget, prodSearchReplacement);
  console.log('✅ Updated product page search icon & placeholder');
} else {
  console.warn('⚠️ prodSearchTarget not found');
}

// g) Empty state product search
const emptyProdSearchTarget = `<div class="text-3xl">🔍</div>`;
const emptyProdSearchReplacement = `<div class="text-[#93C5FD] flex justify-center py-1">\${this.getIconSvg('search', 36, '#93C5FD')}</div>`;
if (code.includes(emptyProdSearchTarget)) {
  code = code.replace(emptyProdSearchTarget, emptyProdSearchReplacement);
  console.log('✅ Updated empty search icon');
}

// 5. Header cloud button & Orders top buttons
const cloudHeaderTarget = `<button onclick="app.triggerFirebaseSync()" title="Firebase Cloud Sync" class="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 border border-white/40 text-white text-base flex items-center justify-center shadow active:scale-95 transition">
              <span>☁️</span>
            </button>`;
const cloudHeaderReplacement = `<button onclick="app.triggerFirebaseSync()" title="Firebase Cloud Sync" class="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 border border-white/40 text-white text-base flex items-center justify-center shadow active:scale-95 transition">
              \${this.getIconSvg('cloud', 18, '#FFFFFF')}
            </button>`;
if (code.includes(cloudHeaderTarget)) {
  code = code.replace(cloudHeaderTarget, cloudHeaderReplacement);
  console.log('✅ Replaced header cloud emoji with SVG');
}

const tempoButtonTarget = `<button onclick="app.openTempoDeliveryModal('\${activeTab === 'history' && historyDateFilter !== 'all' ? historyDateFilter : todayDate}')" class="py-2.5 px-2 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black text-xs shadow-md active:scale-95 transition flex items-center justify-center space-x-1 cursor-pointer">
            <span>🚚</span>
            <span class="truncate">\${this.lang === 'en' ? 'Tempo Crate Sheet' : (this.lang === 'hi' ? 'टेंपो क्रेट शीट' : 'ટેમ્પો કેરેટ શીટ')}</span>
          </button>`;
const tempoButtonReplacement = `<button onclick="app.openTempoDeliveryModal('\${activeTab === 'history' && historyDateFilter !== 'all' ? historyDateFilter : todayDate}')" class="py-2.5 px-2 bg-[#60A5FA] hover:bg-[#3B82F6] text-white rounded-2xl font-black text-xs shadow-md active:scale-95 transition flex items-center justify-center space-x-1.5 cursor-pointer">
            <span>\${this.getIconSvg('truck', 18, '#FFFFFF')}</span>
            <span class="truncate">\${this.lang === 'en' ? 'Tempo Crate Sheet' : (this.lang === 'hi' ? 'टेंपो क्रेट शीट' : 'ટેમ્પો કેરેટ શીટ')}</span>
          </button>`;
if (code.includes(tempoButtonTarget)) {
  code = code.replace(tempoButtonTarget, tempoButtonReplacement);
  console.log('✅ Updated Orders tempo sheet button to light-blue with SVG truck');
}

// Write back to frontend/public/app.js and android-app assets
fs.writeFileSync(appJsPath, code, 'utf8');
fs.writeFileSync(androidAppJsPath, code, 'utf8');

console.log('🚀 Successfully updated both frontend/public/app.js and android-app/app/src/main/assets/app.js');
