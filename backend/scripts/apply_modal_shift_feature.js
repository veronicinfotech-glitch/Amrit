const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

// 1. Add modal methods to SwatMilkApp
const modalMethods = `
  // SHIFT SELECTION POPUP SYSTEM (Master Prompt Requirement)
  openOrderShiftModal(action) {
    let hasItems = false;
    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const genInput = document.querySelector(\`input[name="order-qty-\${p.id}"]\`);
      const genVal = genInput ? (parseFloat(genInput.value) || 0) : 0;
      if (genVal > 0 || (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0) > 0) hasItems = true;
    });

    if (!hasItems) {
      if (action === 'save') {
        this.showToast('⚠️ કૃપા કરીને ઓછામાં ઓછી એક પ્રોડક્ટનો ઓર્ડર દાખલ કરો.', 'warning');
      } else if (action === 'download') {
        this.showToast('⚠️ PDF બનાવવા માટે ઓછામાં ઓછી એક પ્રોડક્ટ પસંદ કરો.', 'warning');
      } else {
        this.showToast('⚠️ શેર કરવા માટે ઓછામાં ઓછી એક પ્રોડક્ટ પસંદ કરો.', 'warning');
      }
      return;
    }

    this._pendingOrderAction = action; // 'save' | 'download' | 'share'
    this._modalSelectedShift = null;   // STRICT: Do not automatically select a shift!
    this.renderOrderShiftModal();
  }

  selectOrderModalShift(shift) {
    this._modalSelectedShift = shift; // 'morning' | 'evening' | 'both'
    this.renderOrderShiftModal();
  }

  closeOrderShiftModal() {
    this._pendingOrderAction = null;
    this._modalSelectedShift = null;
    const container = document.getElementById('order-shift-modal-container');
    if (container) {
      container.remove();
    }
  }

  async confirmOrderShiftModal() {
    if (!this._modalSelectedShift) {
      this.showToast('કૃપા કરીને ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
      return;
    }

    const chosenShift = this._modalSelectedShift;
    const actionToRun = this._pendingOrderAction;

    // Apply selected shift to order delivery shift & customer preference
    this.setOrderDeliveryShift(chosenShift);

    // Cleanly close modal before executing action
    this.closeOrderShiftModal();

    // STRICT: Execute only the originally clicked button's action
    if (actionToRun === 'save') {
      await this.executeDirectSaveOrder();
    } else if (actionToRun === 'download') {
      await this.executeDirectDownloadPdf();
    } else if (actionToRun === 'share') {
      await this.executeDirectSharePdf();
    }
  }

  renderOrderShiftModal() {
    let container = document.getElementById('order-shift-modal-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'order-shift-modal-container';
      document.body.appendChild(container);
    }

    const action = this._pendingOrderAction || 'save';
    const actionTitle = action === 'save' 
      ? '💾 ઓર્ડર સેવ કરો' 
      : (action === 'download' ? '📥 બિલ PDF ડાઉનલોડ' : '📤 બિલ PDF શેર કરો');

    const sel = this._modalSelectedShift; // null | 'morning' | 'evening' | 'both'

    container.innerHTML = \`
      <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 transition-opacity">
        <div class="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 space-y-4">
          
          <!-- Modal Header -->
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 class="text-base sm:text-lg font-black text-slate-900">\${actionTitle}</h3>
              <p class="text-xs font-bold text-slate-500 mt-0.5">ડિલિવરી સમય / શિફ્ટ પસંદ કરો (કોઈપણ ૧)</p>
            </div>
            <button type="button" onclick="app.closeOrderShiftModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-sm font-black transition cursor-pointer">
              ✕
            </button>
          </div>

          <!-- 3 Shift Options -->
          <div class="space-y-2.5">
            <!-- Morning Option -->
            <button type="button" onclick="app.selectOrderModalShift('morning')" class="w-full p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between cursor-pointer active:scale-98 \${sel === 'morning' ? 'border-[#00bcd4] bg-[#f0fdfa] ring-2 ring-[#00bcd4]/30 shadow-xs' : 'border-slate-200 bg-white hover:bg-slate-50'}">
              <div class="flex items-center space-x-3">
                <span class="text-2xl">☀️</span>
                <div class="text-left">
                  <div class="text-sm font-black text-slate-900">સવાર (સ) – Morning</div>
                  <div class="text-[11px] font-bold text-slate-500">સવારની ડિલિવરી માટે</div>
                </div>
              </div>
              <span class="text-sm font-black text-[#0860BC] \${sel === 'morning' ? '' : 'invisible'}">✓ Active</span>
            </button>

            <!-- Evening Option -->
            <button type="button" onclick="app.selectOrderModalShift('evening')" class="w-full p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between cursor-pointer active:scale-98 \${sel === 'evening' ? 'border-[#00bcd4] bg-[#f0fdfa] ring-2 ring-[#00bcd4]/30 shadow-xs' : 'border-slate-200 bg-white hover:bg-slate-50'}">
              <div class="flex items-center space-x-3">
                <span class="text-2xl">🌙</span>
                <div class="text-left">
                  <div class="text-sm font-black text-slate-900">સાંજ (બ) – Evening</div>
                  <div class="text-[11px] font-bold text-slate-500">સાંજની ડિલિવરી માટે</div>
                </div>
              </div>
              <span class="text-sm font-black text-[#0860BC] \${sel === 'evening' ? '' : 'invisible'}">✓ Active</span>
            </button>

            <!-- Both Option -->
            <button type="button" onclick="app.selectOrderModalShift('both')" class="w-full p-3.5 rounded-2xl border-2 transition-all flex items-center justify-between cursor-pointer active:scale-98 \${sel === 'both' ? 'border-[#00bcd4] bg-[#f0fdfa] ring-2 ring-[#00bcd4]/30 shadow-xs' : 'border-slate-200 bg-white hover:bg-slate-50'}">
              <div class="flex items-center space-x-3">
                <div class="flex items-center space-x-0.5 text-2xl"><span>☀️</span><span>🌙</span></div>
                <div class="text-left">
                  <div class="text-sm font-black text-slate-900">બંને (સ+બ) – Both Shifts</div>
                  <div class="text-[11px] font-bold text-slate-500">સવાર અને સાંજ બંને માટે</div>
                </div>
              </div>
              <span class="text-sm font-black text-[#0860BC] \${sel === 'both' ? '' : 'invisible'}">✓ Active</span>
            </button>
          </div>

          <!-- Modal Action Buttons -->
          <div class="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
            <button type="button" onclick="app.closeOrderShiftModal()" class="w-full py-3 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black rounded-xl text-xs sm:text-sm active:scale-95 transition cursor-pointer text-center">
              રદ કરો (Cancel)
            </button>
            <button type="button" onclick="app.confirmOrderShiftModal()" class="w-full py-3 px-3 bg-[#0860BC] hover:bg-[#064a93] text-white font-black rounded-xl text-xs sm:text-sm active:scale-95 transition shadow-md cursor-pointer text-center">
              આગળ વધો (Confirm)
            </button>
          </div>

        </div>
      </div>
    \`;
  }
`;

// Insert modal methods right before handleDirectSaveOrder
const saveMarker = '  // 1. SAVE ACTION WITH FIREBASE SYNC';
if (code.includes(saveMarker)) {
  code = code.replace(saveMarker, modalMethods + '\n' + saveMarker);
  console.log('Added modal shift methods');
} else {
  console.log('WARNING: saveMarker not found');
}

// 2. Redirect handleDirectSaveOrder, handleDirectDownloadPdf, and handleDirectSharePdf to open popup
// Rename current ones to executeDirectSaveOrder, executeDirectDownloadPdf, executeDirectSharePdf
code = code.replace('async handleDirectSaveOrder() {', 'async executeDirectSaveOrder() {');
code = code.replace('handleDirectSaveOrder() {', 'executeDirectSaveOrder() {');

code = code.replace('async handleDirectDownloadPdf() {', 'async executeDirectDownloadPdf() {');
code = code.replace('handleDirectDownloadPdf() {', 'executeDirectDownloadPdf() {');

code = code.replace('async handleDirectSharePdf() {', 'async executeDirectSharePdf() {');
code = code.replace('handleDirectSharePdf() {', 'executeDirectSharePdf() {');

const buttonEntryPoints = `
  handleDirectSaveOrder() {
    this.openOrderShiftModal('save');
  }

  handleDirectDownloadPdf() {
    this.openOrderShiftModal('download');
  }

  handleDirectSharePdf() {
    this.openOrderShiftModal('share');
  }
`;

code = code.replace(saveMarker, buttonEntryPoints + '\n' + saveMarker);
console.log('Connected 3 button entry points to openOrderShiftModal');

fs.writeFileSync('frontend/public/app.js', code, 'utf8');
console.log('Saved updated frontend/public/app.js');
