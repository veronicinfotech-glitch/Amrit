const fs = require('fs');

const appFile = 'frontend/public/app.js';
let code = fs.readFileSync(appFile, 'utf8');

// 1. REMOVE "• ⚡ Live Auto-Refresh" VISUAL BADGE (Image 2)
// User: "2nd image to not a show text working but not a show text and icons"
const oldAutoRefreshBadge = `<span class="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10.5px] font-bold shadow-2xs">
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>⚡ Live Auto-Refresh</span>
            </span>`;

if (code.includes(oldAutoRefreshBadge)) {
  code = code.replace(oldAutoRefreshBadge, '');
  console.log('1. Removed Live Auto-Refresh badge from UI (background auto-refresh remains active)');
} else {
  // Regex fallback
  code = code.replace(/<span class="inline-flex items-center space-x-1 px-2\.5 py-0\.5 rounded-full bg-emerald-50[\s\S]*?<\/span>\s*<\/span>/, '');
  console.log('1. Removed Live Auto-Refresh badge via regex');
}

// 2. REMOVE KEY ICON BUTTON FROM LOGIN SCREEN (Image 4)
// User: "login to key icon remove without code to enter to show popo in code input only login"
const oldKeyButton = `              <!-- Admin Activation Key Button (Image 2 & Image 3 Reference) -->
              <div class="flex justify-end pr-1 -mt-1 -mb-1">
                <button type="button" onclick="app.openLoginActivationModal()" class="text-[#0070EB] hover:text-[#0055D4] p-1 transition cursor-pointer hover:scale-110 active:scale-95" title="એડમિન કોડ દાખલ કરો (Admin Activation Code)">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                </button>
              </div>`;

if (code.includes(oldKeyButton)) {
  code = code.replace(oldKeyButton, '');
  console.log('2. Removed Key icon button from Login screen');
} else {
  code = code.replace(/<!-- Admin Activation Key Button[\s\S]*?<\/button>\s*<\/div>/, '');
  console.log('2. Removed Key icon button via regex');
}

// 3. REMOVE 5TH IMAGE TRIAL CARD & REPLACE WITH COMPACT HELPLINE (Image 4 & 5)
// User: "4th image to remoev 5th image releted and proper show and proper responshive and mobile to proper show all reayl icons using in whatsapp and all things to releted login... to show small text using and proper without scrolling"
const oldTrialCardBlock = `            <!-- Support & Helpline Card (2 Days Free Trial) -->
            <div class="auth-trial-card">
              <div class="flex items-center justify-between">
                <h3 class="text-sm sm:text-base font-black text-white tracking-wide">\${this.lang === 'en' ? '2 Days Free Trial Available' : (this.lang === 'hi' ? '2 दिन फ्री ट्रायल सुविधा' : '2 દિવસ ફ્રી ટ્રાયલ સુવિધા')}</h3>
                <button type="button" onclick="app.openPackagesModal()" class="px-2.5 py-1 bg-white/20 hover:bg-white/30 active:scale-95 border border-white/35 rounded-xl text-[10px] font-black text-white flex items-center space-x-1 transition shadow-xs cursor-pointer" title="View all subscription plans">
                  <span>👑</span>
                  <span>\${this.lang === 'en' ? 'View Plans' : (this.lang === 'hi' ? 'प्लान देखें' : 'પ્લાન જુઓ')}</span>
                </button>
              </div>
              <div class="w-full border-b border-white/20 my-2"></div>
              <p onclick="app.openPackagesModal()" class="text-[11.5px] leading-relaxed text-sky-100 font-medium cursor-pointer hover:text-white transition">
                \${this.lang === 'en' ? '2 days free trial available for new users. Contact the numbers below or tap here to view all premium plans and features.' : (this.lang === 'hi' ? 'नए यूजर्स के लिए 2 दिन का फ्री ट्रायल उपलब्ध है। सभी प्रीमियम प्लान और फीचर देखने के लिए नीचे दिए गए नंबर पर संपर्क करें।' : 'નવા યુઝર્સ માટે 2 દિવસની ફ્રી ટ્રાયલ ઉપલબ્ધ છે. બધા પ્રીમિયમ પ્લાન અને ફીચર જોવા માટે નીચે આપેલા નંબરનો સંપર્ક કરો.')}
              </p>

              <div class="grid grid-cols-2 gap-2.5 pt-2 pb-2">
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
              </div>
            </div>`;

const newCompactSupportRow = `            <!-- Compact Single-Line Helpline (Zero Scrolling, Real SVG Icons) -->
            <div class="pt-2 pb-1 text-center space-y-1">
              <div class="flex items-center justify-center gap-2 text-slate-600 text-xs font-bold">
                <span class="text-slate-400 font-medium">સંપર્ક:</span>
                <a href="tel:+916352790142" class="inline-flex items-center gap-1 text-[#0070EB] font-black hover:underline" title="Call">
                  \${this.getIconSvg('phone', 13, '#0070EB')} <span>+91 63527 90142</span>
                </a>
                <span class="text-slate-300">•</span>
                <a href="https://wa.me/916352790142?text=Hello%20Amrit%20Dairy" target="_blank" class="inline-flex items-center gap-1 text-[#25D366] font-black hover:underline" title="WhatsApp">
                  \${this.getIconSvg('whatsapp', 15, '#25D366')} <span>WhatsApp</span>
                </a>
              </div>
              <p class="text-[10.5px] text-slate-400 font-medium">
                \${this.lang === 'en' ? 'Amrit Digital Dairy Management System' : 'અમૃત ડિજિટલ ડેરી મેનેજમેન્ટ સિસ્ટમ'}
              </p>
            </div>`;

if (code.includes(oldTrialCardBlock)) {
  code = code.replace(oldTrialCardBlock, newCompactSupportRow);
  console.log('3. Replaced 5th image trial card with compact scroll-free helpline row');
} else {
  code = code.replace(/<!-- Support & Helpline Card[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/, newCompactSupportRow);
  console.log('3. Replaced trial card via regex');
}

// 4. CLEAN INITIAL SHIFTS ON RUN & INSTALL (Image 1)
// User: "aama to me select pan nathi kariyu toy aave che ae na aavu joye jyare hu run karu to dekay and install karu toy na batavu joye jyare select kare tyrej batava joye"
code = code.replace('amrit_clean_home_shifts_v6', 'amrit_clean_home_shifts_v7');
code = code.replace(
  `    const cleanShiftsDone = localStorage.getItem('amrit_clean_home_shifts_v7');
    if (!cleanShiftsDone) {
      (this.membersCache || []).forEach(m => {
        m.shift = '';
        m.balance = 0;
      });
      this.saveMembersToStorage();
      localStorage.setItem('amrit_clean_home_shifts_v7', 'true');
    }`,
  `    // STRICT: Initial Home Screen must NEVER show 's' or 'b' on ANY customer card until explicitly selected!
    const cleanShiftsDone = localStorage.getItem('amrit_clean_home_shifts_v7');
    if (!cleanShiftsDone) {
      (this.membersCache || []).forEach(m => {
        m.shift = '';
        m.balance = 0;
      });
      this.saveMembersToStorage();
      localStorage.setItem('amrit_clean_home_shifts_v7', 'true');
    }`
);

// In syncCloudData, ensure pulled members without explicit shifts don't inherit 'both'
code = code.replace(
  `shift: local.shift || dbMem.shift || '',`,
  `shift: (local && local.shift) ? local.shift : (dbMem.shift || ''),`
);

// 5. INVOICE MODAL HEADER BUTTONS FULLY RESPONSIVE (Image 3)
// User: "3rd image to proper show in fully responshive and all buttons parfeclly show proper show in mobile to proper show in 3rd image"
const oldInvoiceButtons = `          <!-- Right: Action Buttons (1. SAVE, 2. DOWNLOAD PDF, 3. SHARE PDF, 4. CLOSE) -->
          <div class="flex items-center space-x-2 flex-shrink-0 overflow-x-auto scrollbar-none py-0.5">
            <!-- 1. SAVE BUTTON -->
            <button id="btn-modal-save" onclick="app.saveCurrentInvoiceDoc('\${invNum}', \${member.id})" class="px-3.5 py-2 bg-[#0860BC] hover:bg-[#064a93] text-white text-xs font-black rounded-xl flex items-center space-x-1.5 shadow-xs active:scale-95 transition cursor-pointer whitespace-nowrap" title="Save Bill to Database">
              <span>💾 SAVE</span>
            </button>
            
            <!-- 2. DOWNLOAD PDF BUTTON -->
            <button id="btn-modal-download" onclick="app.downloadInvoicePdf('printable-invoice-content', '\${pdfFilename}')" class="px-3.5 py-2 bg-[#10B981] hover:bg-[#059669] text-white text-xs font-black rounded-xl flex items-center space-x-1.5 shadow-xs active:scale-95 transition cursor-pointer whitespace-nowrap" title="Download Invoice PDF">
              <span class="inline-flex items-center mr-0.5">\${this.getIconSvg('download', 16, '#ffffff')}</span>
              <span>DOWNLOAD PDF</span>
            </button>
            
            <!-- 3. SHARE PDF BUTTON -->
            <button id="btn-modal-share" onclick="app.shareElementPdf('printable-invoice-content', '\${pdfFilename}', '🥛 ટેક્સ ઇન્વોઇસ - \${member.full_name}')" class="px-3.5 py-2 bg-[#22C55E] hover:bg-[#16a34a] text-white text-xs font-black rounded-xl flex items-center space-x-1.5 shadow-xs active:scale-95 transition cursor-pointer whitespace-nowrap" title="Share Invoice PDF">
              <span class="inline-flex items-center mr-0.5">\${this.getIconSvg('share', 16, '#ffffff')}</span>
              <span>SHARE PDF</span>
            </button>

            <!-- 4. CLOSE BUTTON -->
            <button onclick="app.closeModal()" class="w-9 h-9 min-w-[36px] rounded-full bg-slate-100 hover:bg-rose-500 hover:text-white text-slate-700 font-black text-sm flex items-center justify-center transition cursor-pointer flex-shrink-0" title="Close">
              ✕
            </button>
          </div>`;

const newInvoiceButtons = `          <!-- Right: Action Buttons (1. SAVE, 2. DOWNLOAD PDF, 3. SHARE PDF, 4. CLOSE) - Single Row Fully Responsive -->
          <div class="flex items-center space-x-1 sm:space-x-2 flex-shrink-0 overflow-x-auto scrollbar-none py-0.5" style="display:flex !important; flex-wrap:nowrap !important; white-space:nowrap !important;">
            <!-- 1. SAVE BUTTON -->
            <button id="btn-modal-save" onclick="app.saveCurrentInvoiceDoc('\${invNum}', \${member.id})" class="px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-[#0860BC] hover:bg-[#064a93] text-white text-[10.5px] sm:text-xs font-black rounded-xl flex items-center space-x-1 shadow-xs active:scale-95 transition cursor-pointer whitespace-nowrap flex-shrink-0" style="white-space:nowrap !important; flex-shrink:0 !important;" title="Save Bill to Database">
              <span>💾 SAVE</span>
            </button>
            
            <!-- 2. DOWNLOAD PDF BUTTON -->
            <button id="btn-modal-download" onclick="app.downloadInvoicePdf('printable-invoice-content', '\${pdfFilename}')" class="px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-[#10B981] hover:bg-[#059669] text-white text-[10.5px] sm:text-xs font-black rounded-xl flex items-center space-x-1 shadow-xs active:scale-95 transition cursor-pointer whitespace-nowrap flex-shrink-0" style="white-space:nowrap !important; flex-shrink:0 !important;" title="Download Invoice PDF">
              <span class="inline-flex items-center mr-0.5">\${this.getIconSvg('download', 14, '#ffffff')}</span>
              <span>DOWNLOAD PDF</span>
            </button>
            
            <!-- 3. SHARE PDF BUTTON -->
            <button id="btn-modal-share" onclick="app.shareElementPdf('printable-invoice-content', '\${pdfFilename}', '🥛 ટેક્સ ઇન્વોઇસ - \${member.full_name}')" class="px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-[#22C55E] hover:bg-[#16a34a] text-white text-[10.5px] sm:text-xs font-black rounded-xl flex items-center space-x-1 shadow-xs active:scale-95 transition cursor-pointer whitespace-nowrap flex-shrink-0" style="white-space:nowrap !important; flex-shrink:0 !important;" title="Share Invoice PDF">
              <span class="inline-flex items-center mr-0.5">\${this.getIconSvg('share', 14, '#ffffff')}</span>
              <span>SHARE PDF</span>
            </button>

            <!-- 4. CLOSE BUTTON -->
            <button onclick="app.closeModal()" class="w-8 h-8 sm:w-9 sm:h-9 min-w-[32px] sm:min-w-[36px] rounded-full bg-slate-100 hover:bg-rose-500 hover:text-white text-slate-700 font-black text-sm flex items-center justify-center transition cursor-pointer flex-shrink-0" title="Close">
              ✕
            </button>
          </div>`;

if (code.includes(oldInvoiceButtons)) {
  code = code.replace(oldInvoiceButtons, newInvoiceButtons);
  console.log('5. Made invoice modal action buttons single-row fully responsive');
} else {
  console.log('5. Invoice buttons already updated or matched differently');
}

fs.writeFileSync(appFile, code, 'utf8');
console.log('Successfully applied all latest user refinements to frontend/public/app.js!');
