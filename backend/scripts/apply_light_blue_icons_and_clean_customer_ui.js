const fs = require('fs');

function applyAllUpdates(appJsPath, indexHtmlPath) {
  console.log(`\n=============================================================`);
  console.log(`Updating: ${appJsPath} and ${indexHtmlPath}`);
  console.log(`=============================================================`);

  // --- 1. UPDATE app.js ---
  let appCode = fs.readFileSync(appJsPath, 'utf8');

  // Add getIconSvg method if not present
  const getIconSvgDef = `
  getIconSvg(name, size = 20, color = '#60A5FA', extraClass = '') {
    const s = size;
    const c = color;
    const icons = {
      'home': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>\`,
      'clipboard-list': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>\`,
      'users': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>\`,
      'shopping-basket': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><path d="m15 11-1 9"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"/><path d="M4.5 15.5h15"/><path d="m5 11 4-7"/><path d="m9 11 1 9"/></svg>\`,
      'receipt-text': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/></svg>\`,
      'chart': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/></svg>\`,
      'download': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>\`,
      'share': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>\`,
      'search': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>\`,
      'edit': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>\`,
      'trash': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>\`,
      'phone': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>\`,
      'calendar': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>\`,
      'printer': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>\`,
      'package': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>\`,
      'bell': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>\`,
      'globe': \`<svg xmlns="http://www.w3.org/2000/svg" width="\${s}" height="\${s}" viewBox="0 0 24 24" fill="none" stroke="\${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="\${extraClass} pointer-events-none"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>\`
    };
    return icons[name] || '';
  }
`;

  if (!appCode.includes('getIconSvg(name,')) {
    appCode = appCode.replace('class SwatMilkApp {', `class SwatMilkApp {\n${getIconSvgDef}`);
    console.log('✓ Added getIconSvg helper to SwatMilkApp');
  }

  // --- 2. UPDATE updateBottomNav() TO USE PROFESSIONAL LIGHT-BLUE LUCIDE ICONS ---
  const oldBottomNavRegex = /updateBottomNav\(\)\s*\{[\s\S]*?bottomNav\.innerHTML = tabs\.map\(tab => \{[\s\S]*?\}\)\.join\(''\);\s*\}/;

  const newBottomNavFn = `updateBottomNav() {
    const bottomNav = document.getElementById('bottom-navbar');
    const fabButton = document.getElementById('fab-button');
    if (!bottomNav) return;

    const isLoginOrLocked = !this.checkDailySession() || (!this.hasActiveSubscription() && !(this.user && this.user.username === 'VeronicByAmrit'));
    if (isLoginOrLocked || this.currentScreen === 'login' || this.currentScreen === 'activation') {
      bottomNav.classList.add('hidden');
      if (fabButton) fabButton.classList.add('hidden');
      return;
    }

    bottomNav.classList.remove('hidden');
    if (fabButton) fabButton.classList.remove('hidden');

    const tabs = [
      { id: 'dashboard', label: this.getT('dashboard') || (this.lang === 'en' ? 'Home' : (this.lang === 'hi' ? 'होम' : 'હોમ')), iconName: 'home' },
      { id: 'order', label: this.getT('orders') || (this.lang === 'en' ? 'Orders' : (this.lang === 'hi' ? 'ऑर्डર્સ' : 'ઓર્ડર્સ')), iconName: 'clipboard-list' },
      { id: 'customers', label: this.getT('customer') || (this.lang === 'en' ? 'Customers' : (this.lang === 'hi' ? 'कस्टमर' : 'કસ્ટમર')), iconName: 'users' },
      { id: 'products', label: this.getT('product') || (this.lang === 'en' ? 'Products' : (this.lang === 'hi' ? 'प्रोडक्ट' : 'પ્રોડક્ટ')), iconName: 'shopping-basket' },
      { id: 'bills-payments', label: this.getT('billsPayments') || (this.lang === 'en' ? 'Bills' : (this.lang === 'hi' ? 'बिल-जमा' : 'બિલ-જમા')), iconName: 'receipt-text' },
      { id: 'reports', label: this.getT('reports') || (this.lang === 'en' ? 'Reports' : (this.lang === 'hi' ? 'रिपोर्ट्स' : 'રિપોર્ટ્સ')), iconName: 'chart' }
    ];

    const current = (this.currentScreen === 'view-orders' || this.currentScreen === 'new-order') ? 'order' : this.currentScreen;

    bottomNav.innerHTML = tabs.map(tab => {
      const isActive = (tab.id === current);
      const iconColor = isActive ? '#2563EB' : '#7BA9D6';
      const iconSvg = this.getIconSvg(tab.iconName, 24, iconColor);
      return \`
        <button data-nav="\${tab.id}" onclick="app.navigate('\${tab.id}')" class="flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all duration-200 cursor-pointer \${isActive ? 'bg-[#EFF6FF] text-[#2563EB] font-black scale-105 shadow-xs' : 'text-slate-500 hover:text-[#2563EB] font-bold'}">
          <span class="w-6 h-6 flex items-center justify-center mb-0.5 pointer-events-none transition-colors">\${iconSvg}</span>
          <span class="text-[10px] tracking-tight pointer-events-none \${isActive ? 'text-[#2563EB] font-black' : 'text-slate-500'}">\${tab.label}</span>
          \${isActive ? \`<span class="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-0.5 pointer-events-none"></span>\` : ''}
        </button>
      \`;
    }).join('');
  }`;

  if (oldBottomNavRegex.test(appCode)) {
    appCode = appCode.replace(oldBottomNavRegex, newBottomNavFn);
    console.log('✓ Replaced updateBottomNav() with light-blue Lucide SVG icons');
  } else {
    console.warn('⚠️ Could not match oldBottomNavRegex in app.js');
  }

  // --- 3. CLEAN CUSTOMER HOME PAGE UI ---
  // In renderDashboard: remove the Total Active Header Card
  const oldTotalActiveCardRegex = /<!-- Total Active Header -->[\s\S]*?<!-- Dropdown Filter & Search Bar -->/;
  const newHeaderDirect = `<!-- Dropdown Filter & Search Bar -->`;
  if (oldTotalActiveCardRegex.test(appCode)) {
    appCode = appCode.replace(oldTotalActiveCardRegex, newHeaderDirect);
    console.log('✓ Removed Total Active Header Card from renderDashboard()');
  }

  // In renderHomeCustomerCardsHtml: remove prodSummaryText and address preview
  const oldHomeCustomerCardsRegex = /renderHomeCustomerCardsHtml\(\)\s*\{[\s\S]*?return filtered\.map\(m => \{[\s\S]*?\}\)\.join\(''\);\s*\}/;

  const newHomeCustomerCardsFn = `renderHomeCustomerCardsHtml() {
    const shiftFilter = this.homeShiftFilter || 'all';
    const query = (this.homeCustomerSearch || '').trim().toLowerCase();

    // STRICT: Only show customers whose toggle is ON (m.show_in_home !== false)
    const activeList = this.membersCache.filter(m => m.show_in_home !== false);

    const filtered = activeList.filter(m => {
      const s = this.getCustomerShift(m);
      if (shiftFilter === 'morning' && s !== 'સ') return false;
      if (shiftFilter === 'evening' && s !== 'બ') return false;
      if (shiftFilter === 'both' && s !== 'both') return false;
      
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
      const balanceDisplay = hasBaki
        ? ('<span class="text-rose-600 font-black text-xs sm:text-sm">🔴 બાકી: ₹' + Math.abs(balance).toFixed(0) + '</span>')
        : '<span class="text-slate-400 font-bold text-xs sm:text-sm">₹0 સરભર</span>';

      const shiftVal = this.getCustomerShift(m);
      let shiftBadge = '';
      if (shiftVal === 'both') {
        shiftBadge = \`<button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'both')" class="px-2.5 h-8 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-600 hover:from-sky-600 hover:to-emerald-700 active:scale-90 text-white font-black text-xs flex items-center justify-center shadow-sm transition cursor-pointer border border-teal-300" title="Both Shifts (સવાર & સાંજ)">સ+બ</button>\`;
      } else if (shiftVal === 'સ') {
        shiftBadge = \`<button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'morning')" class="w-8 h-8 rounded-xl bg-sky-500 hover:bg-sky-600 active:scale-90 text-white font-black text-sm flex items-center justify-center shadow-sm transition cursor-pointer border border-sky-300" title="Morning Customer (સવાર)">સ</button>\`;
      } else {
        shiftBadge = \`<button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'evening')" class="w-8 h-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-90 text-white font-black text-sm flex items-center justify-center shadow-sm transition cursor-pointer border border-emerald-400" title="Evening Customer (સાંજ)">બ</button>\`;
      }

      return \`
        <div class="bg-white px-3.5 py-3 rounded-2xl border border-slate-200 shadow-xs hover:border-[#0860BC] hover:shadow-md transition">
          <div class="flex items-center justify-between gap-2">
            <!-- Left: Customer Name & Outstanding Balance Only (Cleaned per Master Prompt) -->
            <div class="flex-1 min-w-0 cursor-pointer group" onclick="app.openCustomerOrder(\${m.id})">
              <span class="font-black text-slate-900 text-sm sm:text-base leading-snug truncate group-hover:text-[#0860BC] transition block">\${m.full_name}</span>
              <div class="mt-0.5 leading-none">
                \${balanceDisplay}
              </div>
            </div>

            <!-- Center: Shift Badge (સ, બ, or સ+બ) -->
            <div class="flex items-center justify-center px-1">
              \${shiftBadge}
            </div>

            <!-- Right: Working Call Button & WhatsApp with Light Blue Theme -->
            <div class="flex items-center space-x-1.5 flex-shrink-0">
              <a href="tel:\${m.mobile || '9825100001'}" class="w-8 h-8 rounded-full bg-[#EFF6FF] hover:bg-blue-600 hover:text-white text-[#2563EB] border border-[#BFDBFE] flex items-center justify-center shadow-xs active:scale-95 transition cursor-pointer" title="Call \${m.full_name}">
                \${this.getIconSvg('phone', 15, 'currentColor')}
              </a>
              <button onclick="app.openCustomerWhatsApp('\${m.mobile}', '\${m.full_name}')" class="w-8 h-8 rounded-full bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-600 border border-emerald-200 flex items-center justify-center text-xs shadow-xs active:scale-95 transition cursor-pointer" title="WhatsApp">
                <img src="images/whatsapp.svg" alt="WA" class="w-4 h-4 object-contain inline-block pointer-events-none" />
              </button>
            </div>
          </div>
        </div>
      \`;
    }).join('');
  }`;

  if (oldHomeCustomerCardsRegex.test(appCode)) {
    appCode = appCode.replace(oldHomeCustomerCardsRegex, newHomeCustomerCardsFn);
    console.log('✓ Updated renderHomeCustomerCardsHtml() to remove product & address previews');
  } else {
    console.warn('⚠️ Could not match oldHomeCustomerCardsRegex');
  }

  // --- 4. REPLACE DOWNLOAD / SHARE / RECEIPT / EDIT / SEARCH ICONS ---
  // Replace DOWNLOAD PDF icon
  appCode = appCode.replace(/<span>📥<\/span>\s*<span>DOWNLOAD PDF<\/span>/g, `<span class="inline-flex items-center mr-1 text-[#93C5FD]">\${this.getIconSvg('download', 18, 'currentColor')}</span><span>DOWNLOAD PDF</span>`);
  // Replace SHARE PDF icon
  appCode = appCode.replace(/<span>📤<\/span>\s*<span>SHARE PDF<\/span>/g, `<span class="inline-flex items-center mr-1 text-[#93C5FD]">\${this.getIconSvg('share', 18, 'currentColor')}</span><span>SHARE PDF</span>`);

  // Replace search icon in customer search input
  appCode = appCode.replace(/<span class="absolute left-2\.5 top-2\.5 text-slate-400 text-xs pointer-events-none">🔍<\/span>/g, `<span class="absolute left-2.5 top-2.5 text-[#7BA9D6] pointer-events-none flex items-center">\${this.getIconSvg('search', 16, '#7BA9D6')}</span>`);

  fs.writeFileSync(appJsPath, appCode, 'utf8');
  console.log(`✅ app.js successfully saved to: ${appJsPath}`);

  // --- 5. UPDATE index.html ---
  let indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');

  // Remove Total Active Header Card from index.html if present
  const oldIndexActiveHeaderRegex = /<!-- Total Active Header Card -->[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/;
  if (oldIndexActiveHeaderRegex.test(indexHtml)) {
    indexHtml = indexHtml.replace(oldIndexActiveHeaderRegex, '');
    console.log('✓ Removed Total Active Header Card from index.html');
  }

  // Update bottom navigation bar in index.html to 6 professional light-blue SVG tabs
  const oldIndexNavRegex = /<nav id="bottom-navbar"[\s\S]*?<\/nav>/;
  const newIndexNav = `<nav id="bottom-navbar" class="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 flex items-center justify-around z-40 shadow-lg">
      <button data-nav="dashboard" onclick="(window.app || app).navigate('dashboard')" class="flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all duration-200 bg-[#EFF6FF] text-[#2563EB] font-black scale-105 shadow-xs">
        <span class="w-6 h-6 flex items-center justify-center mb-0.5 pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="pointer-events-none"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        </span>
        <span class="text-[10px] tracking-tight pointer-events-none text-[#2563EB] font-black">હોમ</span>
        <span class="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-0.5 pointer-events-none"></span>
      </button>
      <button data-nav="order" onclick="(window.app || app).navigate('order')" class="flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all duration-200 text-slate-500 hover:text-[#2563EB] font-bold">
        <span class="w-6 h-6 flex items-center justify-center mb-0.5 pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#7BA9D6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="pointer-events-none"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>
        </span>
        <span class="text-[10px] tracking-tight pointer-events-none text-slate-500">ઓર્ડર્સ</span>
      </button>
      <button data-nav="customers" onclick="(window.app || app).navigate('customers')" class="flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all duration-200 text-slate-500 hover:text-[#2563EB] font-bold">
        <span class="w-6 h-6 flex items-center justify-center mb-0.5 pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#7BA9D6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="pointer-events-none"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        </span>
        <span class="text-[10px] tracking-tight pointer-events-none text-slate-500">કસ્ટમર</span>
      </button>
      <button data-nav="products" onclick="(window.app || app).navigate('products')" class="flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all duration-200 text-slate-500 hover:text-[#2563EB] font-bold">
        <span class="w-6 h-6 flex items-center justify-center mb-0.5 pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#7BA9D6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="pointer-events-none"><path d="m15 11-1 9"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"/><path d="M4.5 15.5h15"/><path d="m5 11 4-7"/><path d="m9 11 1 9"/></svg>
        </span>
        <span class="text-[10px] tracking-tight pointer-events-none text-slate-500">પ્રોડક્ટ</span>
      </button>
      <button data-nav="bills-payments" onclick="(window.app || app).navigate('bills-payments')" class="flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all duration-200 text-slate-500 hover:text-[#2563EB] font-bold">
        <span class="w-6 h-6 flex items-center justify-center mb-0.5 pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#7BA9D6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="pointer-events-none"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/></svg>
        </span>
        <span class="text-[10px] tracking-tight pointer-events-none text-slate-500">બિલ-જમા</span>
      </button>
      <button data-nav="reports" onclick="(window.app || app).navigate('reports')" class="flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all duration-200 text-slate-500 hover:text-[#2563EB] font-bold">
        <span class="w-6 h-6 flex items-center justify-center mb-0.5 pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#7BA9D6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="pointer-events-none"><line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/></svg>
        </span>
        <span class="text-[10px] tracking-tight pointer-events-none text-slate-500">રિપોર્ટ્સ</span>
      </button>
    </nav>`;

  if (oldIndexNavRegex.test(indexHtml)) {
    indexHtml = indexHtml.replace(oldIndexNavRegex, newIndexNav);
    console.log('✓ Updated bottom-navbar in index.html to 6 light-blue SVG tabs');
  } else {
    console.warn('⚠️ Could not match oldIndexNavRegex in index.html');
  }

  fs.writeFileSync(indexHtmlPath, indexHtml, 'utf8');
  console.log(`✅ index.html successfully saved to: ${indexHtmlPath}`);
}

applyAllUpdates('frontend/public/app.js', 'frontend/public/index.html');
applyAllUpdates('android-app/app/src/main/assets/app.js', 'android-app/app/src/main/assets/index.html');
