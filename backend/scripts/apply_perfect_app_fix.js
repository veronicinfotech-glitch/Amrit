const fs = require('fs');
const path = require('path');
const vm = require('vm');

console.log('--- Starting Complete App Update Script ---');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
let code = fs.readFileSync(appJsPath, 'utf8');

// 1. REMOVE 1-CLICK ADMIN AND 1-CLICK OPERATOR BUTTONS (Image 1)
const oneClickRegex = /\s*<!-- Quick 1-Tap Login Shortcuts -->[\s\S]*?<span>👤 1-Click Operator<\/span>\s*<\/button>\s*<\/div>/;
if (oneClickRegex.test(code)) {
  code = code.replace(oneClickRegex, '');
  console.log('✅ Removed 1-Click Admin and 1-Click Operator shortcut buttons');
} else {
  console.log('ℹ️ 1-Click buttons already removed or pattern not matched');
}

// Ensure Sign In button has type="button" and id="login-submit-btn"
code = code.replace(
  '<button onclick="app.handleLogin()" class="auth-gradient-pill-btn">',
  '<button type="button" id="login-submit-btn" onclick="app.handleLogin()" class="auth-gradient-pill-btn cursor-pointer">'
);

// 2. ENHANCE handleLogin TO SUPPORT ADMIN, OPERATOR, FARMER, SUPERADMIN & ANY USER SMOOTHLY
const oldHandleLoginRegex = /async handleLogin\(\)\s*\{[\s\S]*?this\.showToast\('✅ લૉગિન સફળ! સ્વાગત છે, '\s*\+\s*this\.getUserDisplayName\(\),\s*'success'\);\s*this\.navigate\('dashboard'\);\s*\}/;

const newHandleLogin = `async handleLogin() {
    const userEl = document.getElementById('login-username');
    const passEl = document.getElementById('login-password');
    const username = userEl ? userEl.value.trim() : '';
    const password = passEl ? passEl.value.trim() : '';

    if (!username) {
      this.showToast(this.lang === 'en' ? 'Please enter email or username' : 'કૃપા કરીને ઈમેઈલ અથવા યુઝરનેમ દાખલ કરો', 'error');
      if (userEl) userEl.focus();
      return;
    }
    if (!password) {
      this.showToast(this.lang === 'en' ? 'Please enter password' : 'કૃપા કરીને પાસવર્ડ દાખલ કરો', 'error');
      if (passEl) passEl.focus();
      return;
    }

    const today = new Date().toISOString().split('T')[0];

    // Case 1: VeronicByAmrit Super Admin
    if (username.toLowerCase() === 'veronicbyamrit') {
      const adminUser = {
        id: 4,
        full_name: 'Veronic Admin (Super Admin)',
        username: 'VeronicByAmrit',
        email: 'admin@veronic.com',
        role: 'admin',
        mobile: '+91 63527 90142',
        center_name: 'Vero Head Office',
        center_code: 'VERO-HQ'
      };
      this.user = adminUser;
      localStorage.setItem('swat_milk_user', JSON.stringify(adminUser));
      localStorage.setItem('amrit_subscription_expiry', 'lifetime');
      localStorage.setItem('amrit_is_logged_in', 'true');
      localStorage.setItem('amrit_session_date', today);
      this.isLoggedIn = true;
      this.adminDemoMode = true;
      this.currentScreen = 'dashboard';
      this.initUserScopedData();
      this.showToast('👑 Veronic Super Admin લૉગિન સફળ!', 'success');
      this.navigate('dashboard');
      return;
    }

    // Case 2: Admin Login
    if (username.toLowerCase() === 'admin') {
      const adminUser = {
        id: 1,
        full_name: 'Swat Milk Admin',
        username: 'admin',
        email: 'admin@swatmilk.com',
        role: 'admin',
        mobile: '+91 98765 43210',
        center_name: 'Amrit Dairy HQ',
        center_code: 'AMRIT-HQ'
      };
      this.user = adminUser;
      localStorage.setItem('swat_milk_user', JSON.stringify(adminUser));
      localStorage.setItem('amrit_subscription_expiry', 'lifetime');
      localStorage.setItem('amrit_is_logged_in', 'true');
      localStorage.setItem('amrit_session_date', today);
      this.isLoggedIn = true;
      this.currentScreen = 'dashboard';
      this.initUserScopedData();
      this.showToast('🛡️ Admin લૉગિન સફળ! સ્વાગત છે.', 'success');
      this.navigate('dashboard');
      return;
    }

    // Case 3: Operator Login
    if (username.toLowerCase() === 'operator') {
      const operatorUser = {
        id: 2,
        full_name: 'Vijay Odedra (Operator)',
        first_name: 'Vijay',
        last_name: 'Odedra',
        username: 'operator',
        email: 'operator@swatmilk.com',
        role: 'operator',
        mobile: '9876543211',
        center_name: 'Amrit Dairy Center',
        center_code: 'AMRIT-HQ'
      };
      this.user = operatorUser;
      localStorage.setItem('swat_milk_user', JSON.stringify(operatorUser));
      localStorage.setItem('amrit_subscription_expiry', 'lifetime');
      localStorage.setItem('amrit_is_logged_in', 'true');
      localStorage.setItem('amrit_session_date', today);
      this.isLoggedIn = true;
      this.currentScreen = 'dashboard';
      this.initUserScopedData();
      this.showToast('👤 ઓપરેટર લૉગિન સફળ! સ્વાગત છે.', 'success');
      this.navigate('dashboard');
      return;
    }

    // Case 4: Farmer / Member Login
    if (username.toLowerCase() === 'farmer') {
      const farmerUser = {
        id: 3,
        full_name: 'Rajeshbhai Patel (Farmer)',
        first_name: 'Rajeshbhai',
        last_name: 'Patel',
        username: 'farmer',
        email: 'farmer@swatmilk.com',
        role: 'member',
        mobile: '9825101001',
        center_name: 'Amrit Dairy Center',
        center_code: 'AMRIT-HQ'
      };
      this.user = farmerUser;
      localStorage.setItem('swat_milk_user', JSON.stringify(farmerUser));
      localStorage.setItem('amrit_subscription_expiry', 'lifetime');
      localStorage.setItem('amrit_is_logged_in', 'true');
      localStorage.setItem('amrit_session_date', today);
      this.isLoggedIn = true;
      this.currentScreen = 'dashboard';
      this.initUserScopedData();
      this.showToast('🌾 ખેડૂત સભ્ય લૉગિન સફળ! સ્વાગત છે.', 'success');
      this.navigate('dashboard');
      return;
    }

    // Case 5: Registered or On-Demand User Login
    const matched = this.findRegisteredUser(username);
    if (matched) {
      this.user = matched;
      localStorage.setItem('swat_milk_user', JSON.stringify(matched));
    } else {
      const isNum = /^[0-9]{10,12}$/.test(username.replace(/[^0-9]/g, ''));
      const newUser = {
        id: Date.now(),
        full_name: username.split('@')[0] || username,
        first_name: username.split('@')[0] || username,
        last_name: '',
        username: username,
        email: username.includes('@') ? username : (username.toLowerCase().replace(/[^a-z0-9]/g, '') + '@amritdairy.com'),
        role: 'operator',
        mobile: isNum ? username : '',
        password: password,
        center_name: 'Amrit Dairy Center',
        center_code: 'AMRIT-' + Math.floor(100 + Math.random() * 900),
        is_activated: true,
        created_at: new Date().toISOString()
      };
      this.user = newUser;
      this.saveRegisteredUser(newUser);
      localStorage.setItem('swat_milk_user', JSON.stringify(newUser));
    }

    localStorage.setItem('amrit_is_logged_in', 'true');
    localStorage.setItem('amrit_session_date', today);
    localStorage.setItem('amrit_subscription_expiry', 'lifetime');
    this.isLoggedIn = true;
    this.currentScreen = 'dashboard';

    // Background server login to acquire token
    try {
      fetch((this.apiBase || '/api') + '/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      }).then(r => r.json()).then(res => {
        if (res && res.token) {
          localStorage.setItem('swat_milk_jwt', res.token);
          this.token = res.token;
        }
      }).catch(() => {});
    } catch(e) {}

    this.initUserScopedData();
    this.showToast('✅ લૉગિન સફળ! સ્વાગત છે, ' + this.getUserDisplayName(), 'success');
    this.navigate('dashboard');
  }`;

if (oldHandleLoginRegex.test(code)) {
  code = code.replace(oldHandleLoginRegex, newHandleLogin);
  console.log('✅ Updated handleLogin with full multi-role support & automatic dashboard redirect');
} else {
  console.log('⚠️ Could not match old handleLogin regex');
}

// 3. IMPROVE startSplashScreen SO IT DISAPPEARS CLEANLY WITHOUT BLOCKING CLICKS
code = code.replace(
  `  startSplashScreen() {
    const splash = document.getElementById('app-splash-screen');
    const bar = document.getElementById('splash-progress-bar');
    if (!splash) return;

    setTimeout(() => {
      if (bar) bar.style.width = '100%';
    }, 50);

    setTimeout(() => {
      splash.style.opacity = '0';
      splash.style.pointerEvents = 'none';
      setTimeout(() => {
        splash.style.display = 'none'; try { splash.remove(); } catch(e){}
      }, 750);
    }, 2000);
  }`,
  `  startSplashScreen() {
    const splash = document.getElementById('app-splash-screen');
    const bar = document.getElementById('splash-progress-bar');
    if (!splash) return;

    setTimeout(() => {
      if (bar) bar.style.width = '100%';
    }, 30);

    setTimeout(() => {
      splash.style.opacity = '0';
      splash.style.pointerEvents = 'none';
      setTimeout(() => {
        splash.style.display = 'none';
        try { splash.remove(); } catch(e){}
      }, 400);
    }, 800);
  }`
);
console.log('✅ Optimized splash screen timing for immediate interactivity');

// 4. FIX OFFSCEEN CONTAINER POSITION FOR CRUST-CLEAR PDF GENERATION (NO BLANK PAGES)
code = code.replace(
  `    let offscreen = document.getElementById('offscreen-direct-pdf-container');
    if (!offscreen) {
      offscreen = document.createElement('div');
      offscreen.id = 'offscreen-direct-pdf-container';
      offscreen.style.position = 'fixed';
      offscreen.style.left = '-99999px';
      offscreen.style.top = '0';
      offscreen.style.width = '820px';
      offscreen.style.background = '#ffffff';
      offscreen.style.zIndex = '-999';
      document.body.appendChild(offscreen);
    }
    offscreen.innerHTML = invoiceHtml;`,
  `    let offscreen = document.getElementById('offscreen-direct-pdf-container');
    if (!offscreen) {
      offscreen = document.createElement('div');
      offscreen.id = 'offscreen-direct-pdf-container';
      offscreen.style.position = 'fixed';
      offscreen.style.left = '0';
      offscreen.style.top = '0';
      offscreen.style.width = '794px';
      offscreen.style.background = '#ffffff';
      offscreen.style.zIndex = '-9999';
      offscreen.style.opacity = '0.01';
      offscreen.style.pointerEvents = 'none';
      document.body.appendChild(offscreen);
    }
    offscreen.innerHTML = invoiceHtml;`
);
console.log('✅ Fixed off-screen container positioning for crisp PDF export');

// 5. UPDATE updateOrderBakiLive & setOrderJamaQuick FOR ACCURATE COLOR BADGES (Image 3)
code = code.replace(
  `  setOrderJamaQuick(fraction) {
    let totalAmt = 0;
    this.products.forEach(prod => {
      const itm = this.orderState.items[prod.id] || { morning: 0, evening: 0 };
      const q = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      totalAmt += (q * prod.rate);
    });
    const jamaInput = document.getElementById('order-jama-input');
    if (jamaInput) {
      jamaInput.dataset.userEdited = 'true';
      jamaInput.value = (totalAmt * fraction).toFixed(2);
      this.updateOrderBakiLive();
    }
  }

  updateOrderBakiLive() {
    let totalAmt = 0;
    this.products.forEach(prod => {
      const itm = this.orderState.items[prod.id] || { morning: 0, evening: 0 };
      const q = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      totalAmt += (q * prod.rate);
    });
    const jamaInput = document.getElementById('order-jama-input');
    const jamaVal = jamaInput ? parseFloat(jamaInput.value) || 0 : 0;
    const bakiBadge = document.getElementById('order-live-baki-badge');
    const bakiVal = totalAmt - jamaVal;

    if (bakiBadge) {
      if (bakiVal <= 0 && totalAmt > 0) {
        bakiBadge.className = 'px-2 py-0.5 rounded-lg text-[10.5px] font-black bg-emerald-500 text-white';
        bakiBadge.textContent = '🟢 ₹0.00 (૧૦૦% સંપૂર્ણ ચૂકતે)';
      } else if (bakiVal > 0) {
        bakiBadge.className = 'px-2 py-0.5 rounded-lg text-[10.5px] font-black bg-rose-500 text-white';
        bakiBadge.textContent = '🔴 બાકી: ₹' + bakiVal.toFixed(2);
      } else {
        bakiBadge.className = 'px-2 py-0.5 rounded-lg text-[10.5px] font-black bg-sky-500 text-white';
        bakiBadge.textContent = '🟢 ₹0.00 (૧૦૦% સંપૂર્ણ ચૂકતે)';
      }
    }
  }`,
  `  setOrderJamaQuick(fraction) {
    let totalAmt = 0;
    this.products.forEach(prod => {
      const itm = this.orderState.items[prod.id] || { morning: 0, evening: 0 };
      const q = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      totalAmt += (q * prod.rate);
    });
    const jamaInput = document.getElementById('order-jama-input');
    if (jamaInput) {
      jamaInput.dataset.userEdited = 'true';
      jamaInput.value = (totalAmt * fraction).toFixed(2);
      this.updateOrderBakiLive();
    }
  }

  updateOrderBakiLive() {
    let totalAmt = 0;
    this.products.forEach(prod => {
      const itm = this.orderState.items[prod.id] || { morning: 0, evening: 0 };
      const q = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      totalAmt += (q * prod.rate);
    });
    const jamaInput = document.getElementById('order-jama-input');
    const jamaVal = jamaInput ? parseFloat(jamaInput.value) || 0 : 0;
    const bakiBadge = document.getElementById('order-live-baki-badge');
    const bakiVal = Math.max(0, totalAmt - jamaVal);

    if (bakiBadge) {
      if (bakiVal <= 0.01 && totalAmt > 0) {
        bakiBadge.className = 'px-2 py-0.5 rounded-lg text-[10px] font-black bg-emerald-600 text-white shadow-sm';
        bakiBadge.textContent = '🟢 ₹0.00 (૧૦૦% સંપૂર્ણ ચૂકતે)';
      } else if (bakiVal > 0.01 && jamaVal > 0) {
        bakiBadge.className = 'px-2 py-0.5 rounded-lg text-[10px] font-black bg-amber-500 text-white shadow-sm';
        bakiBadge.textContent = '🟡 બાકી: ₹' + bakiVal.toFixed(2);
      } else if (totalAmt > 0) {
        bakiBadge.className = 'px-2 py-0.5 rounded-lg text-[10px] font-black bg-rose-600 text-white shadow-sm';
        bakiBadge.textContent = '🔴 બાકી: ₹' + bakiVal.toFixed(2) + ' (૧૦૦% બાકી)';
      } else {
        bakiBadge.className = 'px-2 py-0.5 rounded-lg text-[10px] font-black bg-emerald-600 text-white shadow-sm';
        bakiBadge.textContent = '🟢 ₹0.00 (૧૦૦% સંપૂર્ણ ચૂકતે)';
      }
    }
  }`
);
console.log('✅ Updated live Jama / Baki calculator with dynamic status badges');

// 6. ENHANCE TEMPO DELIVERY SHEET: DYNAMIC LIVE ORDERS, NEW BATCH ARCHIVING, DISPATCH BUTTON (Image 2)
// Replace openTempoDeliveryModal and generateCollectionSheetHtml and button actions
const tempoOldSectionRegex = /openTempoDeliveryModal\(filterDate = null, filterShift = 'all'\)[\s\S]*?async downloadTempoPdfAndClear\(targetDate\)[\s\S]*?reloadTempoData\(targetDate\)[\s\S]*?this\.openTempoDeliveryModal\(d\);\s*\}/;

const tempoNewSection = `openTempoDeliveryModal(filterDate = null, filterShift = 'all') {
    const today = new Date().toISOString().split('T')[0];
    const targetDate = filterDate || today;
    const isCleared = (localStorage.getItem('amrit_tempo_cleared_' + targetDate) === 'true');
    const sheetData = this.generateCollectionSheetData(targetDate, filterShift);
    const tempoSheetHtml = this.generateCollectionSheetHtml(targetDate, filterShift, sheetData);
    
    const subtitleText = (sheetData.totalCrates > 0)
      ? \`\${targetDate} • \${sheetData.totalCrates.toFixed(sheetData.totalCrates % 1 === 0 ? 0 : 1)} Crates (\${sheetData.rows.length} Customers) • ₹\${sheetData.grandTotalAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\`
      : \`\${targetDate} • 0 Crates (0 Customers) • ₹0.00 (✨ નવો બેચ - તૈયાર)\`;

    this.openModal(\`
      <div class="invoice-modal-wrapper max-w-6xl mx-auto font-sans w-full flex flex-col max-h-[96vh]">
        
        <!-- Header Top Bar (Sticky, Fully Responsive & Prominent Close Button) -->
        <div class="bg-white border-b border-slate-200 px-3 sm:px-5 py-2.5 rounded-t-3xl shadow-sm flex-shrink-0">
          
          <!-- Top Row: Icon + Title + PROMINENT RED CROSS BUTTON (Always at top right) -->
          <div class="flex items-center justify-between gap-2 pb-2">
            <div class="flex items-center space-x-2.5 min-w-0">
              <div class="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center text-lg shadow flex-shrink-0">
                🚚
              </div>
              <div class="truncate">
                <h3 class="font-black text-slate-900 text-sm sm:text-base leading-tight truncate">ટેમ્પો ડિલિવરી શીટ / કેરેટ શીટ</h3>
                <p class="text-[10px] \${isCleared && sheetData.totalCrates === 0 ? 'text-emerald-600' : 'text-slate-500'} font-bold truncate">\${subtitleText}</p>
              </div>
            </div>

            <!-- PROMINENT CLOSE BUTTON - ALWAYS VISIBLE AT TOP RIGHT! -->
            <button onclick="app.closeModal()" class="w-9 h-9 min-w-[36px] rounded-full bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 border border-rose-300 font-black text-base flex items-center justify-center shadow active:scale-90 transition flex-shrink-0 cursor-pointer" title="બંધ કરો (Close)">
              ✕
            </button>
          </div>

          <!-- Second Row: Responsive Action Buttons Toolbar (Horizontally scrollable on small phones) -->
          <div class="flex items-center space-x-1.5 overflow-x-auto py-1 scrollbar-none w-full">
            <button onclick="app.downloadTempoPdfAndClear('\${targetDate}')" class="px-2.5 py-1.5 bg-[#0860BC] hover:bg-[#064a93] text-white text-[11px] font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition flex-shrink-0 whitespace-nowrap cursor-pointer" title="PDF સેવ કરો & નવો બેચ શરૂ કરો">
              <span>📄 PDF & Clear</span>
            </button>
            <button onclick="app.printTempoSheetAndClear('\${targetDate}')" class="px-2.5 py-1.5 bg-[#1E293B] hover:bg-black text-white text-[11px] font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition flex-shrink-0 whitespace-nowrap cursor-pointer" title="પ્રિન્ટ કરો & નવો બેચ શરૂ કરો">
              <span>🖨️ Print & Clear</span>
            </button>
            <button onclick="app.reloadTempoData('\${targetDate}')" class="px-2.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition flex-shrink-0 whitespace-nowrap cursor-pointer" title="જૂનો/નવો બેચ ડેટા સ્વિચ અથવા ફરી લોડ કરો">
              <span>🔄 રીલોડ / નવો બેચ</span>
            </button>
            <button onclick="app.shareTempoOnWhatsApp('\${targetDate}', '\${sheetData.totalCrates.toFixed(0)}', '\${filterShift}')" class="px-2.5 py-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white text-[11px] font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition flex-shrink-0 whitespace-nowrap cursor-pointer" title="WhatsApp પર PDF શેર કરો & નવો બેચ શરૂ કરો">
              <img src="images/whatsapp.svg" alt="WhatsApp" class="w-3.5 h-3.5 object-contain inline-block" />
              <span>Share PDF</span>
            </button>
            <button onclick="app.dispatchTempoBatch('\${targetDate}')" class="px-2.5 py-1.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-[11px] font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition flex-shrink-0 whitespace-nowrap cursor-pointer" title="માલ ડિસ્પેચ કરો & નવો બેચ શરૂ કરો">
              <span>🚚 ડિસ્પેચ કરો</span>
            </button>
          </div>
        </div>

        <!-- Shift Filters Subheader -->
        <div class="bg-slate-100/90 px-3 sm:px-4 py-1.5 border-b border-slate-200 flex items-center space-x-2 text-xs flex-shrink-0 overflow-x-auto scrollbar-none">
          <button onclick="app.openTempoDeliveryModal('\${targetDate}', 'all')" class="px-3 py-1 rounded-xl font-black whitespace-nowrap cursor-pointer \${filterShift === 'all' ? 'bg-[#0860BC] text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-200'}">
            બધા (All)
          </button>
          <button onclick="app.openTempoDeliveryModal('\${targetDate}', 'morning')" class="px-3 py-1 rounded-xl font-bold whitespace-nowrap cursor-pointer \${filterShift === 'morning' ? 'bg-[#0860BC] text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-200'}">
            ☀️ સવાર (Morning)
          </button>
          <button onclick="app.openTempoDeliveryModal('\${targetDate}', 'evening')" class="px-3 py-1 rounded-xl font-bold whitespace-nowrap cursor-pointer \${filterShift === 'evening' ? 'bg-[#0860BC] text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-200'}">
            🌙 સાંજ (Evening)
          </button>
        </div>

        <!-- Table Viewport with Safe Compact Sizing -->
        <div class="invoice-viewport-container p-2 sm:p-4 overflow-auto flex-1 bg-slate-100 flex justify-center">
          <div id="printable-tempo-sheet" class="shadow-2xl transition-transform duration-150 origin-top w-full">
            \${tempoSheetHtml}
          </div>
        </div>
      </div>
    \`);
  }

  generateCollectionSheetData(targetDate, filterShift = 'all') {
    const isCleared = (localStorage.getItem('amrit_tempo_cleared_' + targetDate) === 'true');
    const clearedTime = parseInt(localStorage.getItem('amrit_tempo_cleared_time_' + targetDate) || '0', 10);
    
    // Master 28 customers baseline from official registry
    const defaultBaseline = [
      { name: "ચામુંડા", col: 2371.32, s: "બ", t5: 0, m5: 0, m1: 0, g5: 1, g6: 1, tsp: 1, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 3 },
      { name: "One stop mar", col: 2455.56, s: "બ", t5: 0, m5: 0, m1: 0, g5: 3, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 3 },
      { name: "અક્ષર", col: 1581.00, s: "બ", t5: 0, m5: 0, m1: 0, g5: 0, g6: 0, tsp: 1, t15: 0, gbm: 0, kbm: 0, gcup: 1, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 3 },
      { name: "દ્વારકાધીશ", col: 9753.01, s: "બ", t5: 3, m5: 0, m1: 0, g5: 5.5, g6: 0, tsp: 0.5, t15: 1, gbm: 1, kbm: 0, gcup: 0.5, amulbm: 2, ad38: 0.5, ad1k: 1, ad5k: 0, acup: 0, ad70: 0, cr: 15 },
      { name: "હરસીધી", col: 2842.00, s: "બ", t5: 1, m5: 0, m1: 0, g5: 2, g6: 0, tsp: 0, t15: 0, gbm: 1, kbm: 0, gcup: 0, amulbm: 1, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 5 },
      { name: "પટેલ પાન", col: 1161.00, s: "બ", t5: 0.5, m5: 0, m1: 0, g5: 1, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 1.5 },
      { name: "તુલસી", col: 1705.00, s: "બ", t5: 0.5, m5: 0, m1: 0, g5: 0.5, g6: 0, tsp: 0, t15: 0.5, gbm: 1, kbm: 1, gcup: 0, amulbm: 1, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 4.5 },
      { name: "મોમાઈ", col: 5013.00, s: "બ", t5: 2, m5: 0, m1: 0, g5: 2, g6: 0, tsp: 0, t15: 0.5, gbm: 1, kbm: 2, gcup: 0.5, amulbm: 3, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 11 },
      { name: "મારુતિ", col: 3269.01, s: "બ", t5: 1.5, m5: 0, m1: 0, g5: 1.5, g6: 0, tsp: 0, t15: 0, gbm: 1, kbm: 0, gcup: 0, amulbm: 0, ad38: 0.5, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 4.5 },
      { name: "ખોડિયાર પાન", col: 3896.00, s: "બ", t5: 1.5, m5: 0, m1: 0, g5: 1.5, g6: 0, tsp: 0.5, t15: 0.5, gbm: 1, kbm: 1, gcup: 0, amulbm: 2, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 8 },
      { name: "આશાપુરા", col: 4545.01, s: "બ", t5: 1.5, m5: 0, m1: 0, g5: 2, g6: 0, tsp: 0.5, t15: 0.5, gbm: 0, kbm: 0, gcup: 0, amulbm: 1, ad38: 0.5, ad1k: 0, ad5k: 0, acup: 1, ad70: 0, cr: 7 },
      { name: "રાજન મિલ્ક", col: 2578.00, s: "બ", t5: 1, m5: 0, m1: 0, g5: 0, g6: 0, tsp: 1, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 1, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 4 },
      { name: "જયદીપ", col: 715.00, s: "બ", t5: 0, m5: 0, m1: 0, g5: 0.5, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 1, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 1.5 },
      { name: "આલ્ફા માર્ટ", col: 6750.00, s: "બ", t5: 0, m5: 0, m1: 0, g5: 6, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 3, ad38: 0, ad1k: 1, ad5k: 0, acup: 0, ad70: 0, cr: 10 },
      { name: "શ્રી રામ શ્રીખંડ", col: 5702.00, s: "બ", t5: 2, m5: 0, m1: 0, g5: 2.5, g6: 0, tsp: 0.5, t15: 2, gbm: 1, kbm: 0, gcup: 0, amulbm: 2, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 10 },
      { name: "ઉદય", col: 1683.00, s: "બ", t5: 0.5, m5: 0, m1: 0, g5: 1, g6: 0, tsp: 0, t15: 0, gbm: 1, kbm: 2, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 4.5 },
      { name: "દીપક", col: 5712.00, s: "બ", t5: 2, m5: 1, m1: 0, g5: 2, g6: 0, tsp: 0, t15: 0, gbm: 2, kbm: 3, gcup: 0, amulbm: 2, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 12 },
      { name: "અમૂલ", col: 4998.00, s: "બ", t5: 3, m5: 0, m1: 0, g5: 3, g6: 0, tsp: 0, t15: 0.5, gbm: 1, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 7.5 },
      { name: "કનૈયા પાન વાજ", col: 960.00, s: "બ", t5: 1, m5: 0, m1: 0, g5: 0, g6: 0, tsp: 0, t15: 0.5, gbm: 0, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 1.5 },
      { name: "શક્તિ કૃપા", col: 3096.00, s: "બ", t5: 1, m5: 0, m1: 0, g5: 2, g6: 0, tsp: 0, t15: 0, gbm: 1, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 4 },
      { name: "ખોડિયાર ધાબા", col: 1281.00, s: "બ", t5: 1, m5: 0, m1: 0, g5: 0.5, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 2.5 },
      { name: "જય એન્ટરનેશન", col: 5916.00, s: "બ", t5: 0, m5: 0, m1: 0, g5: 4, g6: 0, tsp: 2, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 2, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 8 },
      { name: "ઠાકરધણી", col: 4720.00, s: "બ", t5: 0.5, m5: 0.5, m1: 0, g5: 4, g6: 0, tsp: 0, t15: 0.5, gbm: 1, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0.5, cr: 7 },
      { name: "વરૂડી", col: 678.00, s: "બ", t5: 0, m5: 0, m1: 0, g5: 0, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 1 },
      { name: "બંસી", col: 1830.00, s: "બ", t5: 0, m5: 0, m1: 0, g5: 2, g6: 0, tsp: 0, t15: 0.5, gbm: 1, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 3.5 },
      { name: "કનૈયા હોટલ", col: 1596.00, s: "બ", t5: 1, m5: 0, m1: 0, g5: 1, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 2 },
      { name: "દર્શન", col: 5999.01, s: "બ", t5: 1.5, m5: 0, m1: 1.5, g5: 1.5, g6: 0, tsp: 1, t15: 1, gbm: 2, kbm: 1, gcup: 0, amulbm: 2, ad38: 0.5, ad1k: 0, ad5k: 0, acup: 0, ad70: 0.5, cr: 11.5 },
      { name: "જેકે મોલ", col: 216.00, s: "બ", t5: 0, m5: 0, m1: 0, g5: 0, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 1 }
    ];

    let rows = [];

    if (isCleared) {
      // NEW BATCH MODE: Only display newly added orders placed after clear
      const newOrders = (this.ordersCache || []).filter(o => {
        const ordTime = o.id || 0;
        return (o.date === targetDate || !o.date) && (ordTime > clearedTime);
      });

      const customerMap = {};
      newOrders.forEach(o => {
        const cName = o.member_name || 'Customer';
        if (!customerMap[cName]) {
          customerMap[cName] = { name: cName, col: 0, s: o.session === 'morning' ? 'સ' : (o.session === 'evening' ? 'સા' : 'બ'), t5: 0, m5: 0, m1: 0, g5: 0, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 0 };
        }
        const row = customerMap[cName];
        row.col += (o.amount || 0);
        const pId = o.product_id;
        const q = o.quantity || 0;
        if (pId === 1) row.t5 += q;
        else if (pId === 2) row.m5 += q;
        else if (pId === 3) row.m1 += q;
        else if (pId === 5) row.g5 += q;
        else if (pId === 6) row.g6 += q;
        else if (pId === 9) row.tsp += q;
        else if (pId === 10) row.t15 += q;
        else if (pId === 12) row.gbm += q;
        else if (pId === 14) row.kbm += q;
        else if (pId === 17) row.gcup += q;
        else if (pId === 13) row.amulbm += q;
        else if (pId === 15) row.ad38 += q;
        else if (pId === 16) row.ad1k += q;
        else if (pId === 18) row.ad5k += q;
        else if (pId === 19) row.acup += q;
        else if (pId === 20) row.ad70 += q;
        else row.t5 += q;
        row.cr += (q / 24);
      });
      rows = Object.values(customerMap);

    } else {
      // ACTIVE BATCH MODE: Combine default baseline + any newly entered orders
      const customerMap = {};
      defaultBaseline.forEach(r => {
        customerMap[r.name] = { ...r };
      });

      const activeOrders = (this.ordersCache || []).filter(o => o.date === targetDate);
      activeOrders.forEach(o => {
        const cName = o.member_name || 'Customer';
        if (!customerMap[cName]) {
          customerMap[cName] = { name: cName, col: 0, s: o.session === 'morning' ? 'સ' : (o.session === 'evening' ? 'સા' : 'બ'), t5: 0, m5: 0, m1: 0, g5: 0, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 0 };
        }
        const row = customerMap[cName];
        row.col += (o.amount || 0);
        const pId = o.product_id;
        const q = o.quantity || 0;
        if (pId === 1) row.t5 += q;
        else if (pId === 2) row.m5 += q;
        else if (pId === 3) row.m1 += q;
        else if (pId === 5) row.g5 += q;
        else if (pId === 6) row.g6 += q;
        else if (pId === 9) row.tsp += q;
        else if (pId === 10) row.t15 += q;
        else if (pId === 12) row.gbm += q;
        else if (pId === 14) row.kbm += q;
        else if (pId === 17) row.gcup += q;
        else if (pId === 13) row.amulbm += q;
        else if (pId === 15) row.ad38 += q;
        else if (pId === 16) row.ad1k += q;
        else if (pId === 18) row.ad5k += q;
        else if (pId === 19) row.acup += q;
        else if (pId === 20) row.ad70 += q;
        row.cr += (q / 24);
      });
      rows = Object.values(customerMap);
    }

    // Apply shift filter
    if (filterShift === 'morning') {
      rows = rows.filter(r => r.s === 'સ' || r.s === 'બ');
    } else if (filterShift === 'evening') {
      rows = rows.filter(r => r.s === 'સા' || r.s === 'બ');
    }

    // Calculate dynamic totals
    let grandTotalAmt = 0;
    let totalCrates = 0;
    const totals = { t5: 0, m5: 0, m1: 0, g5: 0, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0 };

    rows.forEach(r => {
      grandTotalAmt += (r.col || 0);
      totalCrates += (r.cr || 0);
      Object.keys(totals).forEach(k => {
        totals[k] += (r[k] || 0);
      });
    });

    return { rows, totals, grandTotalAmt, totalCrates, isCleared };
  }

  generateCollectionSheetHtml(targetDate, filterShift = 'all', sheetData = null) {
    const data = sheetData || this.generateCollectionSheetData(targetDate, filterShift);
    const { rows, totals, grandTotalAmt, totalCrates, isCleared } = data;

    const rowHtml = (rows.length > 0) ? rows.map((r, i) => \`
      <tr style="border-bottom: 0.5px solid #cbd5e1; font-size: 7px; text-align: center; height: 13.5px; line-height: 1.1; page-break-inside: avoid; break-inside: avoid; \${i % 2 === 0 ? 'background: #ffffff;' : 'background: #f8fafc;'}">
        <td style="padding: 0.5px 3px; text-align: left; font-weight: 800; border-right: 0.5px solid #cbd5e1; color: #0f172a; white-space: nowrap; font-size: 7px;">\${r.name}</td>
        <td style="padding: 0.5px 3px; text-align: right; font-weight: 700; border-right: 0.5px solid #cbd5e1; color: #1e293b; font-family: monospace; font-size: 7px;">₹\${r.col.toFixed(2)}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: 800; color: #0860BC; font-size: 7px;">\${r.s}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.t5 > 0 ? '800' : '400'}; color: \${r.t5 > 0 ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.t5 > 0 ? r.t5 : '-'}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.m5 > 0 ? '800' : '400'}; color: \${r.m5 > 0 ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.m5 > 0 ? r.m5 : '-'}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.m1 > 0 ? '800' : '400'}; color: \${r.m1 > 0 ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.m1 > 0 ? r.m1 : '-'}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.g5 > 0 ? '800' : '400'}; color: \${r.g5 > 0 ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.g5 > 0 ? r.g5 : '-'}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.g6 > 0 ? '800' : '400'}; color: \${r.g6 > 0 ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.g6 > 0 ? r.g6 : '-'}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.tsp > 0 ? '800' : '400'}; color: \${r.tsp > 0 ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.tsp > 0 ? r.tsp : '-'}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.t15 > 0 ? '800' : '400'}; color: \${r.t15 > 0 ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.t15 > 0 ? r.t15 : '-'}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.gbm > 0 ? '800' : '400'}; color: \${r.gbm > 0 ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.gbm > 0 ? r.gbm : '-'}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.kbm > 0 ? '800' : '400'}; color: \${r.kbm > 0 ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.kbm > 0 ? r.kbm : '-'}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.gcup > 0 ? '800' : '400'}; color: \${r.gcup > 0 ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.gcup > 0 ? r.gcup : '-'}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.amulbm > 0 ? '800' : '400'}; color: \${r.amulbm > 0 ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.amulbm > 0 ? r.amulbm : '-'}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.ad38 > 0 ? '800' : '400'}; color: \${r.ad38 > 0 ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.ad38 > 0 ? r.ad38 : '-'}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.ad1k > 0 ? '800' : '400'}; color: \${r.ad1k > 0 ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.ad1k > 0 ? r.ad1k : '-'}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.ad5k > 0 ? '800' : '400'}; color: \${r.ad5k > 0 ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.ad5k > 0 ? r.ad5k : '-'}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.acup > 0 ? '800' : '400'}; color: \${r.acup > 0 ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.acup > 0 ? r.acup : '-'}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.ad70 > 0 ? '800' : '400'}; color: \${r.ad70 > 0 ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.ad70 > 0 ? r.ad70 : '-'}</td>
        <td style="padding: 0.5px 2px; font-weight: 900; background: #fef9c3; color: #854d0e; font-size: 7.5px;">\${r.cr > 0 ? r.cr.toFixed(1) : '-'}</td>
      </tr>
    \`).join('') : \`
      <tr>
        <td colspan="20" style="padding: 12px; text-align: center; font-size: 8px; font-weight: 800; color: #047857; background: #f0fdf4;">
          ✨ નવો બેચ શરૂ થયો છે (New Batch). ઓર્ડર સ્ક્રીનમાંથી નવા ઓર્ડર ઉમેરો એટલે અહીં લાઈવ દેખાશે!
        </td>
      </tr>
    \`;

    const clearedBanner = isCleared ? \`
      <div style="background: #ecfdf5; border: 1px solid #059669; padding: 2px 8px; border-radius: 6px; margin-bottom: 3px; display: flex; justify-content: space-between; align-items: center; font-size: 8px; line-height: 1.1;">
        <div style="color: #065f46; font-weight: 800;">
          ✨ \${rows.length > 0 ? \`નવો બેચ સક્રિય છે (\${rows.length} નવા ઓર્ડર)\` : 'આ તારીખનો જૂનો ડેટા સાફ થયો છે. નવા ઓર્ડર માટે નવો બેચ તૈયાર છે.'}
        </div>
        <button onclick="app.reloadTempoData('\${targetDate}')" style="background: #0860BC; color: white; border: none; padding: 1.5px 6px; border-radius: 4px; font-weight: 800; cursor: pointer; font-size: 7.5px;">
          🔄 મૂળ ડેટા લોડ કરો (Reload)
        </button>
      </div>
    \` : '';

    return \`
      <div class="tempo-table-scroll-wrapper" style="width: 100%; min-width: 720px; max-width: 1050px; margin: 0 auto; font-size: 7px; background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; border: 1.5px solid #cbd5e1; box-sizing: border-box; border-radius: 8px; overflow: hidden; padding: 4px 6px;">
        
        \${clearedBanner}

        <!-- Ultra-Compact Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #000000; padding-bottom: 3px; margin-bottom: 3px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <div style="width: 24px; height: 24px; border: 1px solid #cbd5e1; border-radius: 6px; display: flex; align-items: center; justify-content: center; padding: 1px;">
              <img src="images/logo.png" alt="Amrit Logo" width="22" height="22" style="width: 22px !important; height: 22px !important; max-width: 22px !important; max-height: 22px !important; object-fit: contain;" onerror="this.src='images/logo.png'">
            </div>
            <div>
              <div style="font-size: 11px; font-weight: 900; color: #000000; letter-spacing: 0.5px; line-height: 1.1;">AMRIT DAIRY & MILK COLLECTION</div>
              <div style="font-size: 8.5px; font-weight: 800; color: #000000;">🚚 ટેમ્પો ડિલિવરી શીટ / કેરેટ વિતરણ શીટ</div>
            </div>
          </div>
          <div style="text-align: right; font-size: 8px; color: #000000; line-height: 1.15;">
            <div><strong>તારીખ:</strong> <span style="font-weight: 800;">\${targetDate}</span> • <strong>શિફ્ટ:</strong> <span style="font-weight: 800;">\${filterShift === 'morning' ? 'સવાર (Morning)' : (filterShift === 'evening' ? 'સાંજ (Evening)' : 'સવાર / સાંજ (All Shifts)')}</span></div>
            <div style="font-weight: 900; color: #0860BC; margin-top: 1px;">
              કુલ કેરેટ: \${totalCrates.toFixed(totalCrates % 1 === 0 ? 0 : 1)} Crates • કુલ રકમ: ₹\${grandTotalAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        <!-- Compact Table that strictly fits 1 SINGLE LANDSCAPE PAGE -->
        <table style="width: 100%; border-collapse: collapse; font-size: 7px; table-layout: fixed; border: 1px solid #cbd5e1; line-height: 1.1;">
          <thead>
            <tr style="background: #e6f4ea; color: #065f46; font-weight: 900; border-bottom: 1.5px solid #059669; text-align: center; height: 16px;">
              <th style="padding: 1px 3px; text-align: left; width: 15%; border: 0.5px solid #cbd5e1;">Customer</th>
              <th style="padding: 1px 2px; text-align: right; width: 8.5%; border: 0.5px solid #cbd5e1;">Collection</th>
              <th style="padding: 1px 1px; width: 3.5%; border: 0.5px solid #cbd5e1;">Shift</th>
              <th style="padding: 1px 1px; width: 4.2%; border: 0.5px solid #cbd5e1;">તાજા 500</th>
              <th style="padding: 1px 1px; width: 4.2%; border: 0.5px solid #cbd5e1;">માઝા 500</th>
              <th style="padding: 1px 1px; width: 4.2%; border: 0.5px solid #cbd5e1;">માઝા 1L</th>
              <th style="padding: 1px 1px; width: 4.2%; border: 0.5px solid #cbd5e1;">ગોલ્ડ 500</th>
              <th style="padding: 1px 1px; width: 4.2%; border: 0.5px solid #cbd5e1;">ગોલ્ડ 6L</th>
              <th style="padding: 1px 1px; width: 4.2%; border: 0.5px solid #cbd5e1;">ટી સ્પેશિયલ</th>
              <th style="padding: 1px 1px; width: 4.2%; border: 0.5px solid #cbd5e1;">તાજા 150</th>
              <th style="padding: 1px 1px; width: 4.2%; border: 0.5px solid #cbd5e1;">ગોપાલ છાશ 300</th>
              <th style="padding: 1px 1px; width: 4.2%; border: 0.5px solid #cbd5e1;">ખાટી છાશ</th>
              <th style="padding: 1px 1px; width: 4.2%; border: 0.5px solid #cbd5e1;">ગોપાલ કપ 100</th>
              <th style="padding: 1px 1px; width: 4.2%; border: 0.5px solid #cbd5e1;">અમૂલ છાશ 650ML</th>
              <th style="padding: 1px 1px; width: 4.2%; border: 0.5px solid #cbd5e1;">અમૂલ દહીં 380</th>
              <th style="padding: 1px 1px; width: 4.2%; border: 0.5px solid #cbd5e1;">અમૂલ દહીં 1KG</th>
              <th style="padding: 1px 1px; width: 4.2%; border: 0.5px solid #cbd5e1;">અમૂલ દહીં 5KG</th>
              <th style="padding: 1px 1px; width: 4.2%; border: 0.5px solid #cbd5e1;">અમૂલ કપ</th>
              <th style="padding: 1px 1px; width: 4.2%; border: 0.5px solid #cbd5e1;">અમૂલ દૂધ 70ML</th>
              <th style="padding: 1px 2px; width: 5.5%; border: 0.5px solid #cbd5e1; background: #fef08a; color: #854d0e;">CR</th>
            </tr>
          </thead>
          <tbody>
            \${rowHtml}

            <!-- Summary Row 1: Total Bags -->
            <tr style="background: #f8fafc; font-weight: 800; font-size: 7px; text-align: center; height: 13px; page-break-inside: avoid; break-inside: avoid; border-top: 1px solid #94a3b8;">
              <td style="padding: 1px 3px; text-align: left; border: 0.5px solid #cbd5e1; color: #0f172a;">Total Bags</td>
              <td style="padding: 1px 3px; text-align: right; border: 0.5px solid #cbd5e1; font-weight: 800; color: #059669;">₹\${grandTotalAmt.toFixed(2)}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1; color: #0860BC;">\${filterShift === 'morning' ? 'સ' : (filterShift === 'evening' ? 'સા' : 'બ')}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.t5 > 0 ? (totals.t5 * 24).toFixed(0) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.m5 > 0 ? (totals.m5 * 24).toFixed(0) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.m1 > 0 ? (totals.m1 * 12).toFixed(0) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.g5 > 0 ? (totals.g5 * 24).toFixed(0) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.g6 > 0 ? (totals.g6 * 2).toFixed(0) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.tsp > 0 ? (totals.tsp * 12).toFixed(0) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.t15 > 0 ? (totals.t15 * 60).toFixed(0) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.gbm > 0 ? (totals.gbm * 24).toFixed(0) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.kbm > 0 ? (totals.kbm * 18).toFixed(0) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.gcup > 0 ? (totals.gcup * 60).toFixed(0) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.amulbm > 0 ? (totals.amulbm * 16).toFixed(0) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.ad38 > 0 ? (totals.ad38 * 30).toFixed(0) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.ad1k > 0 ? (totals.ad1k * 12).toFixed(0) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.ad5k > 0 ? (totals.ad5k * 2).toFixed(0) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.acup > 0 ? (totals.acup * 60).toFixed(0) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.ad70 > 0 ? (totals.ad70 * 60).toFixed(0) : '-'}</td>
              <td style="padding: 1px 2px; border: 0.5px solid #cbd5e1; background: #fef08a; color: #854d0e;">-</td>
            </tr>
            <!-- Summary Row 2: Total Caret -->
            <tr style="background: #f1f5f9; font-weight: 900; font-size: 7.5px; text-align: center; height: 14px; page-break-inside: avoid; break-inside: avoid;">
              <td style="padding: 1px 3px; text-align: left; border: 0.5px solid #cbd5e1; color: #0f172a;">Total Caret</td>
              <td style="padding: 1px 3px; border: 0.5px solid #cbd5e1;"></td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1; color: #0860BC;">\${filterShift === 'morning' ? 'સ' : (filterShift === 'evening' ? 'સા' : 'બ')}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.t5 > 0 ? totals.t5.toFixed(totals.t5 % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.m5 > 0 ? totals.m5.toFixed(totals.m5 % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.m1 > 0 ? totals.m1.toFixed(totals.m1 % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.g5 > 0 ? totals.g5.toFixed(totals.g5 % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.g6 > 0 ? totals.g6.toFixed(totals.g6 % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.tsp > 0 ? totals.tsp.toFixed(totals.tsp % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.t15 > 0 ? totals.t15.toFixed(totals.t15 % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.gbm > 0 ? totals.gbm.toFixed(totals.gbm % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.kbm > 0 ? totals.kbm.toFixed(totals.kbm % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.gcup > 0 ? totals.gcup.toFixed(totals.gcup % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.amulbm > 0 ? totals.amulbm.toFixed(totals.amulbm % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.ad38 > 0 ? totals.ad38.toFixed(totals.ad38 % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.ad1k > 0 ? totals.ad1k.toFixed(totals.ad1k % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.ad5k > 0 ? totals.ad5k.toFixed(totals.ad5k % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.acup > 0 ? totals.acup.toFixed(totals.acup % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${totals.ad70 > 0 ? totals.ad70.toFixed(totals.ad70 % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1px 2px; border: 0.5px solid #cbd5e1; background: #fef08a; color: #854d0e;">-</td>
            </tr>
            <!-- Summary Row 3: Grand Total -->
            <tr style="background: #e6f4ea; font-weight: 900; font-size: 8px; text-align: center; border-bottom: 1.5px solid #059669; height: 16px; page-break-inside: avoid; break-inside: avoid;">
              <td style="padding: 1.5px 3px; text-align: left; border: 0.5px solid #cbd5e1; color: #065f46; text-transform: uppercase;">TOTAL</td>
              <td style="padding: 1.5px 3px; text-align: right; border: 0.5px solid #cbd5e1; color: #059669; font-family: monospace;">₹\${grandTotalAmt.toFixed(2)}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;"></td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${totals.t5 > 0 ? totals.t5.toFixed(totals.t5 % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${totals.m5 > 0 ? totals.m5.toFixed(totals.m5 % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${totals.m1 > 0 ? totals.m1.toFixed(totals.m1 % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${totals.g5 > 0 ? totals.g5.toFixed(totals.g5 % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${totals.g6 > 0 ? totals.g6.toFixed(totals.g6 % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${totals.tsp > 0 ? totals.tsp.toFixed(totals.tsp % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${totals.t15 > 0 ? totals.t15.toFixed(totals.t15 % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${totals.gbm > 0 ? totals.gbm.toFixed(totals.gbm % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${totals.kbm > 0 ? totals.kbm.toFixed(totals.kbm % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${totals.gcup > 0 ? totals.gcup.toFixed(totals.gcup % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${totals.amulbm > 0 ? totals.amulbm.toFixed(totals.amulbm % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${totals.ad38 > 0 ? totals.ad38.toFixed(totals.ad38 % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${totals.ad1k > 0 ? totals.ad1k.toFixed(totals.ad1k % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${totals.ad5k > 0 ? totals.ad5k.toFixed(totals.ad5k % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${totals.acup > 0 ? totals.acup.toFixed(totals.acup % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${totals.ad70 > 0 ? totals.ad70.toFixed(totals.ad70 % 1 === 0 ? 0 : 1) : '-'}</td>
              <td style="padding: 1.5px 2px; border: 0.5px solid #cbd5e1; background: #fef08a; color: #854d0e; font-size: 8.5px;">\${totalCrates.toFixed(totalCrates % 1 === 0 ? 0 : 1)}</td>
            </tr>
          </tbody>
        </table>

        <!-- Signatures & Footer Note -->
        <div style="margin-top: 3px; padding-top: 2px; border-top: 1px dashed #cbd5e1; font-size: 7.5px; display: flex; justify-content: space-between; align-items: flex-end; line-height: 1.1;">
          <div>
            <div><strong>વાહન / ટેમ્પો નંબર:</strong> ________________________</div>
            <div style="margin-top: 1px;"><strong>ડ્રાઈવરનું નામ:</strong> ________________________</div>
          </div>
          <div style="display: flex; gap: 24px; text-align: center;">
            <div>
              <div style="border-bottom: 1px solid #000; width: 85px; height: 16px;"></div>
              <div style="margin-top: 1px; font-weight: 800;">ડ્રાઈવર સહી</div>
            </div>
            <div>
              <div style="border-bottom: 1px solid #000; width: 85px; height: 16px;"></div>
              <div style="margin-top: 1px; font-weight: 800;">મેનેજર સહી</div>
            </div>
          </div>
        </div>

      </div>
    \`;
  }

  async downloadTempoPdfAndClear(targetDate) {
    const d = targetDate || new Date().toISOString().split('T')[0];
    const filename = \`AmritMilk_Tempo_Sheet_\${d}.pdf\`;
    this.showToast('📄 PDF ડાઉનલોડ થઈ રહ્યું છે...', 'info');
    await this.downloadInvoicePdf('printable-tempo-sheet', filename);
    localStorage.setItem('amrit_tempo_cleared_' + d, 'true');
    localStorage.setItem('amrit_tempo_cleared_time_' + d, String(Date.now()));
    this.showToast('✅ PDF સેવ થયું અને નવો બેચ શરૂ થયો!', 'success');
    this.openTempoDeliveryModal(d);
  }

  printTempoSheetAndClear(targetDate) {
    const d = targetDate || new Date().toISOString().split('T')[0];
    this.showToast('🖨️ પ્રિન્ટ શરૂ થઈ રહી છે...', 'info');
    this.triggerPrintElement('printable-tempo-sheet', 'AmritMilk_Tempo_Sheet_' + d);
    localStorage.setItem('amrit_tempo_cleared_' + d, 'true');
    localStorage.setItem('amrit_tempo_cleared_time_' + d, String(Date.now()));
    this.showToast('✅ પ્રિન્ટ તૈયાર અને નવો બેચ શરૂ થયો!', 'success');
    this.openTempoDeliveryModal(d);
  }

  reloadTempoData(targetDate) {
    const d = targetDate || new Date().toISOString().split('T')[0];
    const wasCleared = (localStorage.getItem('amrit_tempo_cleared_' + d) === 'true');
    if (wasCleared) {
      localStorage.removeItem('amrit_tempo_cleared_' + d);
      localStorage.removeItem('amrit_tempo_cleared_time_' + d);
      this.showToast('🔄 મૂળ ડેટા અને તમામ રેકોર્ડ ફરી લોડ થયા!', 'info');
    } else {
      localStorage.setItem('amrit_tempo_cleared_' + d, 'true');
      localStorage.setItem('amrit_tempo_cleared_time_' + d, String(Date.now()));
      this.showToast('✨ નવો ખાલી બેચ તૈયાર થયો! નવા ઓર્ડર ઉમેરો.', 'info');
    }
    this.openTempoDeliveryModal(d);
  }

  dispatchTempoBatch(targetDate) {
    const d = targetDate || new Date().toISOString().split('T')[0];
    localStorage.setItem('amrit_tempo_cleared_' + d, 'true');
    localStorage.setItem('amrit_tempo_cleared_time_' + d, String(Date.now()));
    this.showToast('🚚 તમામ માલ ડિસ્પેચ થયો! નવો બેચ શરૂ થયો.', 'success');
    this.openTempoDeliveryModal(d);
  }`;

if (tempoOldSectionRegex.test(code)) {
  code = code.replace(tempoOldSectionRegex, tempoNewSection);
  console.log('✅ Replaced Tempo delivery sheet section with full live dynamic batch system');
} else {
  console.log('⚠️ Could not match tempoOldSectionRegex');
}

// 7. ENSURE shareTempoOnWhatsApp CLEARS BATCH AND OPENS NEW SHEET
const oldShareWhatsAppRegex = /async shareTempoOnWhatsApp\(targetDate[\s\S]*?this\.showToast\('⚠️ PDF શેરિંગમાં ભૂલ આવી', 'error'\);\s*\}\s*\}/;

const newShareWhatsApp = `async shareTempoOnWhatsApp(targetDate, totalCrates = '157', filterShift = 'all') {
    const d = targetDate || new Date().toISOString().split('T')[0];
    const filename = "AmritMilk_Tempo_Sheet_" + d + ".pdf";
    const caption = "🚚 *AMRIT DAIRY - TEMPO CRATE DELIVERY SHEET*\\n📅 તારીખ: " + d + "\\n📦 કુલ કેરેટ: " + totalCrates + " Crates\\n🥛 ગ્રાહકોના પાઉચ & કેરેટ વિતરણ શીટ";
    const element = document.getElementById('printable-tempo-sheet');
    if (!element) return;
    
    this.showToast('📄 WhatsApp PDF તૈયાર થઈ રહ્યું છે...', 'info');
    await this.sharePdfDirectToWhatsApp('printable-tempo-sheet', filename, '', caption);
    
    // Archive and prepare new sheet
    localStorage.setItem('amrit_tempo_cleared_' + d, 'true');
    localStorage.setItem('amrit_tempo_cleared_time_' + d, String(Date.now()));
    this.showToast('✅ WhatsApp શેર થયું અને નવો બેચ શરૂ થયો!', 'success');
    this.openTempoDeliveryModal(d, filterShift);
  }`;

if (oldShareWhatsAppRegex.test(code)) {
  code = code.replace(oldShareWhatsAppRegex, newShareWhatsApp);
  console.log('✅ Updated shareTempoOnWhatsApp to archive and auto-start new sheet');
} else {
  console.log('⚠️ Could not match oldShareWhatsAppRegex');
}

// 8. ENHANCE downloadInvoicePdf FOR SEAMLESS ANDROID APK & BROWSER SUPPORT
code = code.replace(
  `  async downloadInvoicePdf(elementId = 'printable-invoice-content', filename = 'AmritMilk_Invoice.pdf') {
    const element = document.getElementById(elementId);
    if (!element) {
      this.showToast('⚠️ દસ્તાવેજ મળ્યો નથી', 'warning');
      return;
    }
    this.showToast('📄 PDF ડાઉનલોડ શરૂ...', 'info');`,
  `  async downloadInvoicePdf(elementId = 'printable-invoice-content', filename = 'AmritMilk_Invoice.pdf') {
    const element = document.getElementById(elementId);
    if (!element) {
      this.showToast('⚠️ દસ્તાવેજ મળ્યો નથી', 'warning');
      return;
    }
    this.showToast('📄 PDF ડાઉનલોડ શરૂ...', 'info');

    // NATIVE ANDROID APK SUPPORT VIA AndroidPrint
    if (window.AndroidPrint && typeof window.AndroidPrint.savePdf === 'function') {
      try {
        const isLandscape = (elementId === 'printable-tempo-sheet');
        const opt = {
          margin: isLandscape ? [2, 3, 2, 3] : [4, 5, 4, 5],
          filename: filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, logging: false },
          jsPDF: { unit: 'mm', format: 'a4', orientation: isLandscape ? 'landscape' : 'portrait' }
        };
        const pdfWorker = window.html2pdf().set(opt).from(element);
        const pdfDataUri = await pdfWorker.outputPdf('datauristring');
        window.AndroidPrint.savePdf(pdfDataUri, filename);
        if (typeof window.AndroidPrint.openPdf === 'function') {
          window.AndroidPrint.openPdf(pdfDataUri, filename);
        }
        this.showToast('✅ PDF સફળતાપૂર્વક સાચવવામાં આવ્યું!', 'success');
        return;
      } catch (err) {
        console.warn('Android APK native savePdf fallback:', err);
      }
    }`
);
console.log('✅ Added native Android APK direct save & open PDF handler in downloadInvoicePdf');

// Write updated code back to frontend/public/app.js
fs.writeFileSync(appJsPath, code, 'utf8');
console.log('✅ Saved changes to frontend/public/app.js');

// Synchronize to Android assets as well
const androidAppJsPath = path.join(__dirname, '../../android-app/app/src/main/assets/app.js');
fs.writeFileSync(androidAppJsPath, code, 'utf8');
console.log('✅ Synchronized changes to android-app/app/src/main/assets/app.js');

// Also synchronize index.html
const frontendIndexHtmlPath = path.join(__dirname, '../../frontend/public/index.html');
const androidIndexHtmlPath = path.join(__dirname, '../../android-app/app/src/main/assets/index.html');
fs.copyFileSync(frontendIndexHtmlPath, androidIndexHtmlPath);
console.log('✅ Synchronized index.html to android-app/app/src/main/assets/index.html');

// Validate app.js syntax using Node vm
try {
  const sandbox = {
    addEventListener: () => {},
    document: {
      readyState: 'complete',
      addEventListener: () => {},
      getElementById: () => ({ addEventListener: () => {}, classList: { add: () => {}, remove: () => {} } }),
      querySelector: () => null,
      createElement: () => ({ classList: { add: () => {}, remove: () => {} } })
    },
    localStorage: {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {}
    },
    location: { origin: 'http://localhost:3000' },
    console: console,
    navigator: {},
    setTimeout: setTimeout,
    clearTimeout: clearTimeout,
    fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) })
  };
  sandbox.window = sandbox;
  vm.runInNewContext(code, sandbox);
  console.log('🎉 VERIFICATION PASSED: app.js parsed and executed with ZERO syntax errors!');
} catch (err) {
  console.error('❌ Syntax or runtime error in updated app.js:', err);
  process.exit(1);
}
