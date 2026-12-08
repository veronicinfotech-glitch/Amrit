const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, '../../frontend/public/app.js');
let app = fs.readFileSync(appPath, 'utf8');

// ============================================================
// 1. REMOVE THE BLUE KEY ICON FROM LOGIN PAGE (IMAGE 1)
// ============================================================
const oldForgotKey = `              <!-- Forgot Password Link -->
              <div class="flex justify-end pt-0.5">
                <button type="button" onclick="app.openForgotPasswordModal()" class="text-[#0070EB] hover:text-[#0055D4] text-xs font-semibold flex items-center gap-1 transition cursor-pointer">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/></svg>
                  <span>\\</span>
                </button>
              </div>`;

if (app.includes(oldForgotKey)) {
  app = app.replace(oldForgotKey, '');
  console.log('1. Removed blue key icon from login screen.');
} else {
  const regex = /<!-- Forgot Password Link -->[\s\S]*?<\/div>/;
  if (regex.test(app)) {
    app = app.replace(regex, '');
    console.log('1. Removed blue key icon via regex.');
  } else {
    console.warn('1. Warning: Forgot Password key section not found.');
  }
}

// ============================================================
// 2. PERFECT LOGIN PAGE BOTTOM VISIBILITY (IMAGE 2)
// ============================================================
app = app.replace(
  "viewport.className = 'flex-1 p-0 overflow-y-auto bg-slate-100 flex flex-col items-center justify-start min-h-screen pb-16';",
  "viewport.className = 'flex-1 p-0 overflow-y-auto bg-slate-100 flex flex-col items-center justify-start min-h-screen pb-24';"
);

app = app.replace(
  '<div class="auth-page-wrapper w-full max-w-md mx-auto min-h-screen shadow-2xl flex flex-col justify-between font-sans select-none bg-white pb-8">',
  '<div class="auth-page-wrapper w-full max-w-md mx-auto min-h-screen shadow-2xl flex flex-col justify-start font-sans select-none bg-white pb-24">'
);

const oldContactGrid = `<div class="grid grid-cols-2 gap-2.5 pt-3 pb-2">`;
const newContactGrid = `<div class="grid grid-cols-2 gap-2.5 pt-2 pb-2">`;
if (app.includes(oldContactGrid)) {
  app = app.replace(oldContactGrid, newContactGrid);
  console.log('2. Refined contact grid padding in auth-trial-card.');
}

const oldBottomWave = `          <!-- Bottom Waved Footer Decoration -->
          <div class="w-full relative overflow-hidden pointer-events-none mt-auto">`;
const newBottomWave = `          <!-- Bottom Waved Footer Decoration -->
          <div class="w-full relative overflow-hidden pointer-events-none mt-4 pb-6">`;
if (app.includes(oldBottomWave)) {
  app = app.replace(oldBottomWave, newBottomWave);
  console.log('2. Bottom wave spacing adjusted.');
}

// ============================================================
// 3. HOME PAGE: REMOVE TOGGLE SWITCH (EXACTLY MATCHES IMAGE 3)
// ============================================================
const oldHomeCardRight = `            <!-- Right: Working Call Button, WhatsApp & Image 4 ON/OFF Toggle -->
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

const newHomeCardRight = `            <!-- Right: Working Call Button & WhatsApp with Light Blue Theme (Matches Image 3) -->
            <div class="flex items-center space-x-1.5 flex-shrink-0">
              <a href="tel:\${m.mobile || '9825100001'}" class="w-8 h-8 rounded-full bg-[#EFF6FF] hover:bg-blue-600 hover:text-white text-[#2563EB] border border-[#BFDBFE] flex items-center justify-center shadow-xs active:scale-95 transition cursor-pointer" title="Call \${m.full_name}">
                \${this.getIconSvg('phone', 15, 'currentColor')}
              </a>
              <button onclick="app.openCustomerWhatsApp('\${m.mobile}', '\${m.full_name}')" class="w-8 h-8 rounded-full bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-600 border border-emerald-200 flex items-center justify-center text-xs shadow-xs active:scale-95 transition cursor-pointer" title="WhatsApp">
                <img src="images/whatsapp.svg" alt="WA" class="w-4 h-4 object-contain inline-block pointer-events-none" />
              </button>
            </div>`;

if (app.includes(oldHomeCardRight)) {
  app = app.replace(oldHomeCardRight, newHomeCardRight);
  console.log('3. Home page customer card restored to exact Image 3 design (No toggle switch).');
} else {
  console.warn('3. Warning: oldHomeCardRight not matched verbatim.');
}

// ============================================================
// 4. CUSTOMER PAGE: REMOVE 'S' AND 'B' (EXACTLY MATCHES IMAGE 4)
// ============================================================
const oldCustomerCardShiftAndButtons = `          <!-- Right: Action Buttons (સ morning order, બ evening order, phone, WhatsApp) -->
          <div class="flex items-center space-x-1.5 flex-shrink-0">
            \${(shiftVal === 'સ' || shiftVal === 'both') ? \`
            <button onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'morning')" class="\${morningBoxClass}" title="\${status.hasMorning ? 'સવાર ઓર્ડર વિગતો (Morning Ordered - Blue)' : 'સવાર ઓર્ડર બનાવો (Morning Not Ordered - White)'}">સ</button>
            \` : ''}
            \${(shiftVal === 'બ' || shiftVal === 'both') ? \`
            <button onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'evening')" class="\${eveningBoxClass}" title="\${status.hasEvening ? 'સાંજ ઓર્ડર વિગતો (Evening Ordered - Green)' : 'સાંજ ઓર્ડર બનાવો (Evening Not Ordered - White)'}">બ</button>
            \` : ''}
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

const newCustomerCardShiftAndButtons = `          <!-- Right: Action Buttons (Phone, WhatsApp & Image 4 ON/OFF Toggle - NO S/B Buttons) -->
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

if (app.includes(oldCustomerCardShiftAndButtons)) {
  app = app.replace(oldCustomerCardShiftAndButtons, newCustomerCardShiftAndButtons);
  console.log('4. Customer page updated to exact Image 4 design (S and B removed, only Phone, WA, and Toggle switch).');
} else {
  console.warn('4. Warning: oldCustomerCardShiftAndButtons not matched verbatim.');
}

fs.writeFileSync(appPath, app, 'utf8');
console.log('Finished updating app.js');
