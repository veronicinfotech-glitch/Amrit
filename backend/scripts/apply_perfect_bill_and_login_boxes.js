const fs = require('fs');

const appFile = 'frontend/public/app.js';
let code = fs.readFileSync(appFile, 'utf8');

// 1. UPDATE openElementPdfModal - Clean Header & Auto-Scaling for Mobile (Image 1 fix)
const oldModalHeader = `        <!-- STICKY TOP ACTION TOOLBAR (MATCHING REFERENCE IMAGE 2 EXACTLY) -->
        <div class="bg-white border-b border-slate-200 px-3 sm:px-5 py-3 rounded-t-3xl flex items-center justify-between gap-3 shadow-xs flex-shrink-0 z-50">
          
          <!-- Left: Blue Document Icon + Title + InvNum/Customer -->
          <div class="flex items-center space-x-2.5 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-[#0860BC] text-white flex items-center justify-center font-bold text-base shadow-xs flex-shrink-0">
              🧾
            </div>
            <div class="truncate">
              <h3 class="font-black text-slate-900 text-xs sm:text-sm leading-tight truncate">ટેક્સ ઇન્વોઇસ પ્રિન્ટ / સેવ</h3>
              <p class="text-[10.5px] text-slate-500 font-bold truncate">\${invNum} • \${member.full_name}</p>
            </div>
          </div>

          <!-- Middle: Zoom Controls for Mobile / Desktop -->
          <div class="hidden md:flex items-center space-x-1 bg-slate-100 rounded-xl p-1 border border-slate-200">
            <button type="button" onclick="app.zoomInvoicePreview(-0.1)" class="w-7 h-7 bg-white hover:bg-slate-200 rounded-lg text-slate-700 font-black text-sm flex items-center justify-center cursor-pointer shadow-xs" title="Zoom Out">−</button>
            <span id="invoice-zoom-level" class="text-[11px] font-mono font-bold text-slate-700 px-2 select-none">100%</span>
            <button type="button" onclick="app.zoomInvoicePreview(0.1)" class="w-7 h-7 bg-white hover:bg-slate-200 rounded-lg text-slate-700 font-black text-sm flex items-center justify-center cursor-pointer shadow-xs" title="Zoom In">+</button>
            <button type="button" onclick="app.resetInvoiceZoom()" class="px-2 py-1 bg-white hover:bg-slate-200 rounded-lg text-slate-600 font-bold text-[10px] cursor-pointer shadow-xs" title="Fit">Fit</button>
          </div>

          <!-- Right: Action Buttons (1. SAVE, 2. DOWNLOAD PDF, 3. SHARE PDF, 4. CLOSE) - Single Row Fully Responsive -->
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
          </div>
        </div>`;

const newModalHeader = `        <!-- STICKY TOP ACTION TOOLBAR (PERFECT CLEAN LAYOUT - NO OVERLAPPING ICONS) -->
        <div class="bg-white border-b border-slate-200 px-2 sm:px-4 py-2.5 rounded-t-3xl flex items-center justify-between gap-1 shadow-xs flex-shrink-0 z-50 w-full">
          <!-- 3 ACTION BUTTONS IN ONE CLEAN HORIZONTAL ROW -->
          <div class="flex items-center gap-1.5 flex-1 min-w-0" style="display:flex !important; flex-wrap:nowrap !important; white-space:nowrap !important;">
            <!-- 1. SAVE BUTTON -->
            <button id="btn-modal-save" onclick="app.saveCurrentInvoiceDoc('\${invNum}', \${member.id})" class="flex-1 min-w-[70px] py-2 px-1 bg-[#0860BC] hover:bg-[#064a93] text-white text-[11px] sm:text-xs font-black rounded-xl flex items-center justify-center space-x-1 shadow-xs active:scale-95 transition cursor-pointer whitespace-nowrap flex-shrink-0" style="white-space:nowrap !important; flex-shrink:0 !important;" title="Save Bill">
              <span>💾 SAVE</span>
            </button>
            
            <!-- 2. DOWNLOAD PDF BUTTON -->
            <button id="btn-modal-download" onclick="app.downloadInvoicePdf('printable-invoice-content', '\${pdfFilename}')" class="flex-1 min-w-[110px] py-2 px-1 bg-[#10B981] hover:bg-[#059669] text-white text-[11px] sm:text-xs font-black rounded-xl flex items-center justify-center space-x-1 shadow-xs active:scale-95 transition cursor-pointer whitespace-nowrap flex-shrink-0" style="white-space:nowrap !important; flex-shrink:0 !important;" title="Download PDF">
              <span class="inline-flex items-center mr-0.5">\${this.getIconSvg('download', 14, '#ffffff')}</span>
              <span>DOWNLOAD PDF</span>
            </button>
            
            <!-- 3. SHARE PDF BUTTON -->
            <button id="btn-modal-share" onclick="app.shareElementPdf('printable-invoice-content', '\${pdfFilename}', '🥛 ટેક્સ ઇન્વોઇસ - \${member.full_name}')" class="flex-1 min-w-[95px] py-2 px-1 bg-[#22C55E] hover:bg-[#16a34a] text-white text-[11px] sm:text-xs font-black rounded-xl flex items-center justify-center space-x-1 shadow-xs active:scale-95 transition cursor-pointer whitespace-nowrap flex-shrink-0" style="white-space:nowrap !important; flex-shrink:0 !important;" title="Share PDF">
              <span class="inline-flex items-center mr-0.5">\${this.getIconSvg('share', 14, '#ffffff')}</span>
              <span>SHARE PDF</span>
            </button>
          </div>

          <!-- 4. CLOSE BUTTON -->
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-rose-500 hover:text-white text-slate-700 font-black text-sm flex items-center justify-center transition cursor-pointer flex-shrink-0 ml-1" title="Close">
            ✕
          </button>
        </div>`;

if (code.includes(oldModalHeader)) {
  code = code.replace(oldModalHeader, newModalHeader);
  console.log('1. Cleaned invoice modal header toolbar (removed overlapping icon)');
} else {
  // Regex replacement
  code = code.replace(/<!-- STICKY TOP ACTION TOOLBAR[\s\S]*?<!-- 4\. CLOSE BUTTON -->\s*<button onclick="app\.closeModal\(\)"[\s\S]*?<\/button>\s*<\/div>/, newModalHeader);
  console.log('1. Cleaned invoice modal header toolbar via regex');
}

// 2. ADD autoFitInvoiceToScreen METHOD
const autoFitMethod = `
  autoFitInvoiceToScreen() {
    setTimeout(() => {
      const container = document.querySelector('.invoice-viewport-container');
      const target = document.getElementById('printable-invoice-content');
      if (container && target) {
        const availWidth = container.clientWidth - 16;
        if (availWidth < 794 && availWidth > 0) {
          const scale = Math.max(0.35, availWidth / 794);
          target.style.transform = \`scale(\${scale})\`;
          target.style.transformOrigin = 'top center';
          target.style.marginBottom = \`-\${Math.round((1 - scale) * (target.offsetHeight || 1122))}px\`;
        } else {
          target.style.transform = 'none';
          target.style.marginBottom = '0px';
        }
      }
    }, 50);
  }
`;

if (!code.includes('autoFitInvoiceToScreen()')) {
  code = code.replace('openElementPdfModal(', autoFitMethod + '\n  openElementPdfModal(');
}

// Ensure autoFitInvoiceToScreen is called right after openModal in openElementPdfModal
code = code.replace(
  '${invoiceHtml}\n          </div>\n        </div>\n      </div>\n    `);',
  '${invoiceHtml}\n          </div>\n        </div>\n      </div>\n    `);\n    this.autoFitInvoiceToScreen();'
);

// 3. REVISE LOGIN SCREEN: 2 NUMBERS IN PROPER BOXES + ZERO SCROLL (Image 2 fix)
const oldLoginHelpline = `            <!-- Compact Single-Line Helpline (Zero Scrolling, Real SVG Icons) -->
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

const newProperTwoNumberBoxes = `            <!-- Support & Helpline Card with 2 Numbers (Image 2 Style - No Scrolling) -->
            <div class="auth-trial-card mt-2 mb-2 flex-shrink-0 text-left">
              <div class="flex items-center justify-between pb-1.5 border-b border-white/20">
                <h3 class="text-xs sm:text-sm font-black text-white tracking-wide flex items-center space-x-1">
                  <span>⚡</span>
                  <span>\${this.lang === 'en' ? '2 Days Free Trial' : (this.lang === 'hi' ? '2 दिन फ्री ट्रायल' : '2 દિવસ ફ્રી ટ્રાયલ સુવિધા')}</span>
                </h3>
                <button type="button" onclick="app.openPackagesModal()" class="px-2 py-0.5 bg-white/20 hover:bg-white/30 active:scale-95 border border-white/35 rounded-xl text-[10px] font-black text-white flex items-center space-x-1 transition shadow-xs cursor-pointer" title="View Plans">
                  <span>👑</span>
                  <span>\${this.lang === 'en' ? 'View Plans' : (this.lang === 'hi' ? 'પ્લાન જુઓ' : 'પ્લાન જુઓ')}</span>
                </button>
              </div>

              <!-- Two Numbers in Proper Boxes Side-by-Side (Image 2 Exact Replica) -->
              <div class="grid grid-cols-2 gap-2 pt-2 pb-0.5">
                <!-- Box 1: +91 95104 69165 -->
                <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-1.5 flex flex-col items-center justify-center text-center shadow-xs">
                  <span class="text-[10.5px] font-black text-white block mb-1 tracking-wide">+91 95104 69165</span>
                  <div class="flex items-center justify-center space-x-2">
                    <a href="tel:+919510469165" class="auth-round-action-btn bg-white text-[#0060E0] hover:scale-105 active:scale-95 transition" title="Call">
                      <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.24 1.02l-2.21 2.2z"/></svg>
                    </a>
                    <a href="https://wa.me/919510469165?text=Hello%20Amrit%20Dairy" target="_blank" class="auth-round-action-btn bg-[#25D366] text-white hover:scale-105 active:scale-95 transition" title="WhatsApp">
                      \${this.getIconSvg('whatsapp', 18, '#ffffff')}
                    </a>
                  </div>
                </div>

                <!-- Box 2: +91 63527 90142 -->
                <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-1.5 flex flex-col items-center justify-center text-center shadow-xs">
                  <span class="text-[10.5px] font-black text-white block mb-1 tracking-wide">+91 63527 90142</span>
                  <div class="flex items-center justify-center space-x-2">
                    <a href="tel:+916352790142" class="auth-round-action-btn bg-white text-[#0060E0] hover:scale-105 active:scale-95 transition" title="Call">
                      <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.24 1.02l-2.21 2.2z"/></svg>
                    </a>
                    <a href="https://wa.me/916352790142?text=Hello%20Amrit%20Dairy" target="_blank" class="auth-round-action-btn bg-[#25D366] text-white hover:scale-105 active:scale-95 transition" title="WhatsApp">
                      \${this.getIconSvg('whatsapp', 18, '#ffffff')}
                    </a>
                  </div>
                </div>
              </div>
            </div>`;

if (code.includes(oldLoginHelpline)) {
  code = code.replace(oldLoginHelpline, newProperTwoNumberBoxes);
  console.log('2. Added proper two numbers box to Login screen');
} else {
  console.log('2. Old helpline string not exact match, checking pattern');
}

// 4. REMOVE EXTRA BOTTOM WAVED FOOTER FROM LOGIN TO PREVENT ANY SCROLLING
const oldBottomWavedFooter = `          <!-- Bottom Waved Footer Decoration -->
          <div class="w-full relative overflow-hidden pointer-events-none mt-4 pb-6">
            <svg viewBox="0 0 500 80" preserveAspectRatio="none" class="w-full h-12 block">
              <path d="M0.00,49.98 C150.00,10.00 350.00,80.00 500.00,30.00 L500.00,80.00 L0.00,80.00 Z" style="stroke: none; fill: #E1EEFC;"></path>
            </svg>
          </div>`;

if (code.includes(oldBottomWavedFooter)) {
  code = code.replace(oldBottomWavedFooter, '');
  console.log('3. Removed bottom waved footer decoration from Login for zero scroll');
}

fs.writeFileSync(appFile, code, 'utf8');
console.log('Successfully updated frontend/public/app.js!');
