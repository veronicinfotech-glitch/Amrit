const fs = require('fs');
const path = require('path');

// 1. UPDATE styles.css
const stylesPath = path.join(__dirname, '../../frontend/public/styles.css');
let styles = fs.readFileSync(stylesPath, 'utf8');
styles = styles.replace(
  /margin:\s*0\s*14px\s*8px\s*14px;/g,
  'margin: 0 14px 16px 14px;'
);
fs.writeFileSync(stylesPath, styles, 'utf8');
console.log('styles.css updated.');

// 2. UPDATE app.js
const appPath = path.join(__dirname, '../../frontend/public/app.js');
let app = fs.readFileSync(appPath, 'utf8');

// A. Fix login viewport class to start from top and have bottom padding
app = app.replace(
  "viewport.className = 'flex-1 p-0 overflow-y-auto bg-slate-100 flex flex-col items-center justify-center min-h-screen';",
  "viewport.className = 'flex-1 p-0 overflow-y-auto bg-slate-100 flex flex-col items-center justify-start min-h-screen pb-16';"
);

// B. Fix auth-page-wrapper to have pb-8 and bottom wave clearance
app = app.replace(
  '<div class="auth-page-wrapper w-full max-w-md mx-auto min-h-screen shadow-2xl flex flex-col justify-between font-sans select-none bg-white">',
  '<div class="auth-page-wrapper w-full max-w-md mx-auto min-h-screen shadow-2xl flex flex-col justify-between font-sans select-none bg-white pb-8">'
);

// C. Swap Contact 1 (+91 63527 90142) and Contact 2 (+91 95104 69165) on Login screen
const oldLoginContacts = `              <div class="grid grid-cols-2 gap-2.5 pt-3">
                <!-- Contact 1 -->
                <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-2.5 flex flex-col items-center justify-center text-center">
                  <span class="text-[11px] font-black text-white block mb-2 tracking-wide">+91 63527 90142</span>
                  <div class="flex items-center justify-center space-x-2.5">
                    <a href="tel:+916352790142" class="auth-round-action-btn bg-white text-[#0060E0] hover:scale-105 active:scale-95 transition" title="Call">
                      <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.24 1.02l-2.21 2.2z"/></svg>
                    </a>
                    <a href="https://wa.me/916352790142?text=Hello%20Admin,%20Please%20give%20me%20Amrit%20Dairy%20Activation%20Code" target="_blank" class="auth-round-action-btn bg-[#25D366] text-white hover:scale-105 active:scale-95 transition" title="WhatsApp">
                      <img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain" onerror="this.src='/images/whatsapp.svg'">
                    </a>
                  </div>
                </div>

                <!-- Contact 2 -->
                <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-2.5 flex flex-col items-center justify-center text-center">
                  <span class="text-[11px] font-black text-white block mb-2 tracking-wide">+91 95104 69165</span>
                  <div class="flex items-center justify-center space-x-2.5">
                    <a href="tel:+919510469165" class="auth-round-action-btn bg-white text-[#0060E0] hover:scale-105 active:scale-95 transition" title="Call">
                      <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.24 1.02l-2.21 2.2z"/></svg>
                    </a>
                    <a href="https://wa.me/919510469165?text=Hello%20Admin,%20Please%20give%20me%20Amrit%20Dairy%20Activation%20Code" target="_blank" class="auth-round-action-btn bg-[#25D366] text-white hover:scale-105 active:scale-95 transition" title="WhatsApp">
                      <img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain" onerror="this.src='/images/whatsapp.svg'">
                    </a>
                  </div>
                </div>
              </div>`;

const newLoginContacts = `              <div class="grid grid-cols-2 gap-2.5 pt-3 pb-2">
                <!-- Contact 1: +91 95104 69165 (Swapped to #1) -->
                <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-2.5 flex flex-col items-center justify-center text-center shadow-xs">
                  <span class="text-[11px] font-black text-white block mb-2 tracking-wide">+91 95104 69165</span>
                  <div class="flex items-center justify-center space-x-2.5">
                    <a href="tel:+919510469165" class="auth-round-action-btn bg-white text-[#0060E0] hover:scale-105 active:scale-95 transition" title="Call">
                      <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.24 1.02l-2.21 2.2z"/></svg>
                    </a>
                    <a href="https://wa.me/919510469165?text=Hello%20Admin,%20Please%20give%20me%20Amrit%20Dairy%20Activation%20Code" target="_blank" class="auth-round-action-btn bg-[#25D366] text-white hover:scale-105 active:scale-95 transition" title="WhatsApp">
                      <img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain" onerror="this.src='/images/whatsapp.svg'">
                    </a>
                  </div>
                </div>

                <!-- Contact 2: +91 63527 90142 (Swapped to #2) -->
                <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-2.5 flex flex-col items-center justify-center text-center shadow-xs">
                  <span class="text-[11px] font-black text-white block mb-2 tracking-wide">+91 63527 90142</span>
                  <div class="flex items-center justify-center space-x-2.5">
                    <a href="tel:+916352790142" class="auth-round-action-btn bg-white text-[#0060E0] hover:scale-105 active:scale-95 transition" title="Call">
                      <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.24 1.02l-2.21 2.2z"/></svg>
                    </a>
                    <a href="https://wa.me/916352790142?text=Hello%20Admin,%20Please%20give%20me%20Amrit%20Dairy%20Activation%20Code" target="_blank" class="auth-round-action-btn bg-[#25D366] text-white hover:scale-105 active:scale-95 transition" title="WhatsApp">
                      <img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain" onerror="this.src='/images/whatsapp.svg'">
                    </a>
                  </div>
                </div>
              </div>`;

if (app.includes(oldLoginContacts)) {
  app = app.replace(oldLoginContacts, newLoginContacts);
  console.log('Login contacts swapped successfully.');
} else {
  console.log('Warning: oldLoginContacts not found verbatim, checking sub-parts');
}

// D. Swap numbers in Packages modal
const oldPkgContacts = `          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <!-- Contact 1: +91 63527 90142 -->
            <div class="bg-white border-2 border-blue-100 rounded-2xl p-2.5 flex items-center justify-between shadow-2xs">
              <div>
                <span class="text-[10px] font-bold text-slate-400 block">સપોર્ટ નંબર ૧</span>
                <span class="font-black text-xs text-slate-800 tracking-wider">+91 63527 90142</span>
              </div>
              <div class="flex space-x-1.5">
                <a href="tel:+916352790142" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-xs flex items-center space-x-1">
                  <span>📞 કૉલ</span>
                </a>
                <a href="https://wa.me/916352790142?text=Hello%20Admin,%20Please%20give%20me%20Amrit%20Dairy%20Activation%20Code" target="_blank" class="px-3 py-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-xl font-black text-xs flex items-center space-x-1 shadow-sm active:scale-95 transition">
                  <img src="images/whatsapp.svg" alt="WA" class="w-4 h-4 object-contain inline-block" />
                  <span>WA</span>
                </a>
              </div>
            </div>

            <!-- Contact 2: +91 95104 69165 -->
            <div class="bg-white border-2 border-blue-100 rounded-2xl p-2.5 flex items-center justify-between shadow-2xs">
              <div>
                <span class="text-[10px] font-bold text-slate-400 block">સપોર્ટ નંબર ૨</span>
                <span class="font-black text-xs text-slate-800 tracking-wider">+91 95104 69165</span>
              </div>
              <div class="flex space-x-1.5">
                <a href="tel:+919510469165" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-xs flex items-center space-x-1">
                  <span>📞 કૉલ</span>
                </a>
                <a href="https://wa.me/919510469165?text=Hello%20Admin,%20Please%20give%20me%20Amrit%20Dairy%20Activation%20Code" target="_blank" class="px-3 py-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-xl font-black text-xs flex items-center space-x-1 shadow-sm active:scale-95 transition">
                  <img src="images/whatsapp.svg" alt="WA" class="w-4 h-4 object-contain inline-block" />
                  <span>WA</span>
                </a>
              </div>
            </div>
          </div>`;

const newPkgContacts = `          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <!-- Contact 1: +91 95104 69165 (Swapped) -->
            <div class="bg-white border-2 border-blue-100 rounded-2xl p-2.5 flex items-center justify-between shadow-2xs">
              <div>
                <span class="text-[10px] font-bold text-slate-400 block">સપોર્ટ નંબર ૧</span>
                <span class="font-black text-xs text-slate-800 tracking-wider">+91 95104 69165</span>
              </div>
              <div class="flex space-x-1.5">
                <a href="tel:+919510469165" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-xs flex items-center space-x-1">
                  <span>📞 કૉલ</span>
                </a>
                <a href="https://wa.me/919510469165?text=Hello%20Admin,%20Please%20give%20me%20Amrit%20Dairy%20Activation%20Code" target="_blank" class="px-3 py-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-xl font-black text-xs flex items-center space-x-1 shadow-sm active:scale-95 transition">
                  <img src="images/whatsapp.svg" alt="WA" class="w-4 h-4 object-contain inline-block" />
                  <span>WA</span>
                </a>
              </div>
            </div>

            <!-- Contact 2: +91 63527 90142 (Swapped) -->
            <div class="bg-white border-2 border-blue-100 rounded-2xl p-2.5 flex items-center justify-between shadow-2xs">
              <div>
                <span class="text-[10px] font-bold text-slate-400 block">સપોર્ટ નંબર ૨</span>
                <span class="font-black text-xs text-slate-800 tracking-wider">+91 63527 90142</span>
              </div>
              <div class="flex space-x-1.5">
                <a href="tel:+916352790142" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-xs flex items-center space-x-1">
                  <span>📞 કૉલ</span>
                </a>
                <a href="https://wa.me/916352790142?text=Hello%20Admin,%20Please%20give%20me%20Amrit%20Dairy%20Activation%20Code" target="_blank" class="px-3 py-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-xl font-black text-xs flex items-center space-x-1 shadow-sm active:scale-95 transition">
                  <img src="images/whatsapp.svg" alt="WA" class="w-4 h-4 object-contain inline-block" />
                  <span>WA</span>
                </a>
              </div>
            </div>
          </div>`;

if (app.includes(oldPkgContacts)) {
  app = app.replace(oldPkgContacts, newPkgContacts);
  console.log('Package modal contacts swapped.');
}

// E. Add Toggle Switch in Customer Page Cards (`filterCustomers`)
const oldCustomerCardRight = `            \${mobile ? \`
            <a href="tel:\${mobile}" onclick="event.stopPropagation()" class="w-9 h-9 rounded-full border border-slate-200 bg-white text-slate-500 flex items-center justify-center shadow-xs hover:border-blue-400 hover:text-blue-600 active:scale-90 transition cursor-pointer" title="\${mobile}">
              \${this.getIconSvg('phone', 16, 'currentColor')}
            </a>
            <a href="https://wa.me/91\${mobile.replace(/[^0-9]/g,'')}" onclick="event.stopPropagation()" target="_blank" class="w-9 h-9 rounded-full border border-slate-200 bg-white flex items-center justify-center shadow-xs hover:border-green-400 active:scale-90 transition cursor-pointer" title="WhatsApp \${mobile}">
              \${whatsappSvg}
            </a>
            \` : \`
            <div class="w-9 h-9 rounded-full border border-slate-100 bg-slate-50 text-slate-300 flex items-center justify-center">
              \${this.getIconSvg('phone', 16, 'currentColor')}
            </div>
            <div class="w-9 h-9 rounded-full border border-slate-100 bg-slate-50 flex items-center justify-center opacity-30">
              \${whatsappSvg}
            </div>
            \`}
          </div>`;

const newCustomerCardRight = `            \${mobile ? \`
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

            <!-- Image 4: Customer Active / Home Visibility Toggle Switch (ON / OFF) -->
            <div class="flex flex-col items-center flex-shrink-0 space-y-0.5 ml-1" onclick="event.stopPropagation()">
              <button type="button" role="switch" aria-checked="\${isHomeActive}" onclick="event.stopPropagation(); app.toggleCustomerHomeVisibility(\${m.id})" class="relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none \${isHomeActive ? 'bg-emerald-500' : 'bg-slate-300'}" title="\${isHomeActive ? 'હોમ પેજ પર ચાલુ (ON)' : 'હોમ પેજ પર બંધ (OFF)'}">
                <span class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out \${isHomeActive ? 'translate-x-4' : 'translate-x-0'} flex items-center justify-center text-[8px] font-black \${isHomeActive ? 'text-emerald-600' : 'text-slate-400'}">
                  \${isHomeActive ? '✓' : '✕'}
                </span>
              </button>
              <span class="text-[9px] font-black \${isHomeActive ? 'text-emerald-600' : 'text-slate-400'}">\${isHomeActive ? 'ON' : 'OFF'}</span>
            </div>
          </div>`;

if (app.includes(oldCustomerCardRight)) {
  app = app.replace(oldCustomerCardRight, newCustomerCardRight);
  console.log('Customer page card toggle switch added.');
} else {
  console.log('Customer card right not matched directly');
}

// F. Add Toggle Switch in Home Page Cards (`renderHomeCustomerCardsHtml`)
const oldHomeCardRight = `            <!-- Right: Working Call Button & WhatsApp with Light Blue Theme -->
            <div class="flex items-center space-x-1.5 flex-shrink-0">
              <a href="tel:\${m.mobile || '9825100001'}" class="w-8 h-8 rounded-full bg-[#EFF6FF] hover:bg-blue-600 hover:text-white text-[#2563EB] border border-[#BFDBFE] flex items-center justify-center shadow-xs active:scale-95 transition cursor-pointer" title="Call \${m.full_name}">
                \${this.getIconSvg('phone', 15, 'currentColor')}
              </a>
              <button onclick="app.openCustomerWhatsApp('\${m.mobile}', '\${m.full_name}')" class="w-8 h-8 rounded-full bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-600 border border-emerald-200 flex items-center justify-center text-xs shadow-xs active:scale-95 transition cursor-pointer" title="WhatsApp">
                <img src="images/whatsapp.svg" alt="WA" class="w-4 h-4 object-contain inline-block pointer-events-none" />
              </button>
            </div>`;

const newHomeCardRight = `            <!-- Right: Working Call Button, WhatsApp & Image 4 ON/OFF Toggle -->
            <div class="flex items-center space-x-1.5 flex-shrink-0">
              <a href="tel:\${m.mobile || '9825100001'}" class="w-8 h-8 rounded-full bg-[#EFF6FF] hover:bg-blue-600 hover:text-white text-[#2563EB] border border-[#BFDBFE] flex items-center justify-center shadow-xs active:scale-95 transition cursor-pointer" title="Call \${m.full_name}">
                \${this.getIconSvg('phone', 15, 'currentColor')}
              </a>
              <button onclick="app.openCustomerWhatsApp('\${m.mobile}', '\${m.full_name}')" class="w-8 h-8 rounded-full bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-600 border border-emerald-200 flex items-center justify-center text-xs shadow-xs active:scale-95 transition cursor-pointer" title="WhatsApp">
                <img src="images/whatsapp.svg" alt="WA" class="w-4 h-4 object-contain inline-block pointer-events-none" />
              </button>

              <!-- Image 4: Home Visibility Toggle Switch (ON / OFF) -->
              <div class="flex flex-col items-center flex-shrink-0 space-y-0.5 ml-1" onclick="event.stopPropagation()">
                <button type="button" role="switch" aria-checked="true" onclick="event.stopPropagation(); app.toggleCustomerHomeVisibility(\${m.id})" class="relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none bg-emerald-500" title="હોમ પેજ પરથી હટાવવા માટે ક્લિક કરો (Click to Turn OFF)">
                  <span class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out translate-x-4 flex items-center justify-center text-[8px] font-black text-emerald-600">
                    ✓
                  </span>
                </button>
                <span class="text-[9px] font-black text-emerald-600">ON</span>
              </div>
            </div>`;

if (app.includes(oldHomeCardRight)) {
  app = app.replace(oldHomeCardRight, newHomeCardRight);
  console.log('Home page card toggle switch added.');
} else {
  console.log('Home card right not matched directly');
}

// G. Ensure toggleCustomerHomeVisibility also updates dedicated localStorage key
const oldToggleFn = `  toggleCustomerHomeVisibility(memberId) {
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;
    m.show_in_home = (m.show_in_home === false) ? true : false;
    this.saveMembersToStorage();
    this.filterCustomers();
    if (document.getElementById('home-customers-list-wrapper')) {
      this.filterHomeCustomers();
    }
    if (document.getElementById('customers-list-wrapper')) {
      this.filterCustomers();
    }
    const stateText = m.show_in_home 
      ? (this.lang === 'en' ? 'shown in Home Section' : 'હોમ સેક્શનમાં દેખાશે') 
      : (this.lang === 'en' ? 'hidden from Home Section' : 'હોમ સેક્શનમાંથી હટાવવામાં આવ્યા');
    this.showToast(\`\${m.full_name}: \${stateText}\`, m.show_in_home ? 'success' : 'info');
  }`;

const newToggleFn = `  toggleCustomerHomeVisibility(memberId) {
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;
    m.show_in_home = (m.show_in_home === false) ? true : false;
    
    // Save to dedicated localStorage map for 100% permanence
    try {
      const visMap = JSON.parse(localStorage.getItem('amrit_customer_home_visibility') || '{}');
      visMap[m.id] = m.show_in_home;
      localStorage.setItem('amrit_customer_home_visibility', JSON.stringify(visMap));
    } catch(e) {}

    this.saveMembersToStorage();
    if (document.getElementById('customers-list-wrapper')) {
      this.filterCustomers();
    }
    if (document.getElementById('home-customers-list-wrapper')) {
      this.filterHomeCustomers();
    }
    const stateText = m.show_in_home 
      ? (this.lang === 'en' ? 'Customer turned ON (Shown on Home)' : 'ગ્રાહક ચાલુ કર્યો (હોમ પેજ પર દેખાશે - ON)') 
      : (this.lang === 'en' ? 'Customer turned OFF (Hidden from Home)' : 'ગ્રાહક બંધ કર્યો (હોમ પેજ પરથી હટાવેલ - OFF)');
    this.showToast(\`\${m.full_name}: \${stateText}\`, m.show_in_home ? 'success' : 'info');
  }`;

if (app.includes(oldToggleFn)) {
  app = app.replace(oldToggleFn, newToggleFn);
  console.log('toggleCustomerHomeVisibility updated.');
}

// H. In initUserScopedData or members load, apply saved visibility map
const oldMemLoad = `    } else {
      this.membersCache = this.getDefaultSampleMembers();
      this.saveMembersToStorage();
    }`;

const newMemLoad = `    } else {
      this.membersCache = this.getDefaultSampleMembers();
      this.saveMembersToStorage();
    }

    // Apply permanent visibility map from localStorage
    try {
      const visMap = JSON.parse(localStorage.getItem('amrit_customer_home_visibility') || '{}');
      (this.membersCache || []).forEach(m => {
        if (visMap[m.id] !== undefined) {
          m.show_in_home = visMap[m.id];
        } else if (m.show_in_home === undefined) {
          m.show_in_home = true;
        }
      });
    } catch(e) {}`;

if (app.includes(oldMemLoad)) {
  app = app.replace(oldMemLoad, newMemLoad);
  console.log('initUserScopedData visibility map loader added.');
}

fs.writeFileSync(appPath, app, 'utf8');
console.log('app.js saved successfully.');
