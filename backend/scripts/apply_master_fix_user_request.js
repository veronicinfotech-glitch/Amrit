const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

// 1. Update Home Screen customer cards so clicking ANY customer opens the Order Page (Image 2)
const oldCardHtml = `<div class="bg-white px-3.5 py-3 rounded-2xl border border-slate-200 shadow-xs hover:border-[#0860BC] hover:shadow-md transition cursor-pointer group" onclick="app.openCustomerModal(\${m.id})">
          <div class="flex items-center justify-between gap-2">
            <!-- Left: Customer Name & Status (Click opens Edit Modal) -->
            <div class="flex-1 min-w-0">
              <span class="font-black text-slate-900 text-[17px] sm:text-[19px] leading-tight truncate group-hover:text-[#0860BC] transition block">\${m.full_name}</span>
              \${balanceDisplay}
            </div>

            <!-- Middle: Saved Delivery Shift Badges (Strict: Chamunda Morning -> only સ, One stop mart Evening -> only બ, Akshar Both -> સ + બ, None -> nothing) -->
            <div class="flex items-center space-x-1.5 flex-shrink-0" onclick="event.stopPropagation(); app.openCustomerModal(\${m.id});">
              \${showMorning ? \`
                <span class="w-9 h-9 rounded-full bg-[#0860BC] text-white font-black text-sm flex items-center justify-center shadow-xs select-none pointer-events-none">સ</span>
              \` : ''}
              \${showEvening ? \`
                <span class="w-9 h-9 rounded-full bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-xs select-none pointer-events-none">બ</span>
              \` : ''}
            </div>`;

const newCardHtml = `<div class="bg-white px-3.5 py-3 rounded-2xl border border-slate-200 shadow-xs hover:border-[#0860BC] hover:shadow-md transition cursor-pointer group" onclick="app.openCustomerOrder(\${m.id})">
          <div class="flex items-center justify-between gap-2">
            <!-- Left: Customer Name & Status (Click opens Order Entry Page - Image 2) -->
            <div class="flex-1 min-w-0" onclick="app.openCustomerOrder(\${m.id})">
              <span class="font-black text-slate-900 text-[17px] sm:text-[19px] leading-tight truncate group-hover:text-[#0860BC] transition block">\${m.full_name}</span>
              \${balanceDisplay}
            </div>

            <!-- Middle: Saved Delivery Shift Badges (Clicking opens Order Page with that shift) -->
            <div class="flex items-center space-x-1.5 flex-shrink-0">
              \${showMorning ? \`
                <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'morning')" class="w-9 h-9 rounded-full bg-[#0860BC] text-white font-black text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition" title="સવાર ઓર્ડર">સ</button>
              \` : ''}
              \${showEvening ? \`
                <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'evening')" class="w-9 h-9 rounded-full bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition" title="સાંજ ઓર્ડર">બ</button>
              \` : ''}
            </div>`;

if (code.includes(oldCardHtml)) {
  code = code.replace(oldCardHtml, newCardHtml);
  console.log('1. Updated Home Screen cards: clicking customer opens Order Page (Image 2)');
} else {
  console.log('WARNING: oldCardHtml not found directly');
}

// 2. Update SAVE, DOWNLOAD PDF, and SHARE button handlers
// STRICT USER RULE:
// If NO shift is selected:
// - Do not display Morning, Evening, or Both
// - Do not open shift popup
// - Do not save / download / share
// - Show message: "કૃપા કરીને પહેલા ડિલિવરી શિફ્ટ પસંદ કરો."
// If shift IS already selected:
// - Execute directly for that shift without asking again!

const newButtonHandlers = `
  // BUTTON ACTION HANDLERS (STRICT USER SPECIFICATION)
  async handleDirectSaveOrder() {
    const memId = this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
    const activeShift = this.getOrderActiveShift(member);

    // 1. Shift validation
    if (!activeShift) {
      this.showToast('કૃપા કરીને પહેલા ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
      const shiftSection = document.getElementById('order-shift-selection-section');
      if (shiftSection) {
        shiftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // 2. Items validation
    let hasItems = false;
    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const genInput = document.querySelector(\`input[name="order-qty-\${p.id}"]\`);
      const genVal = genInput ? (parseFloat(genInput.value) || 0) : 0;
      if (genVal > 0 || (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0) > 0) hasItems = true;
    });

    if (!hasItems) {
      this.showToast('⚠️ કૃપા કરીને ઓછામાં ઓછી એક પ્રોડક્ટનો ઓર્ડર દાખલ કરો.', 'warning');
      return;
    }

    // 3. Shift already selected -> Execute directly for this shift!
    await this.executeDirectSaveOrder();
  }

  async handleDirectDownloadPdf() {
    const memId = this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
    const activeShift = this.getOrderActiveShift(member);

    // 1. Shift validation
    if (!activeShift) {
      this.showToast('કૃપા કરીને પહેલા ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
      const shiftSection = document.getElementById('order-shift-selection-section');
      if (shiftSection) {
        shiftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // 2. Items validation
    let hasItems = false;
    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const genInput = document.querySelector(\`input[name="order-qty-\${p.id}"]\`);
      const genVal = genInput ? (parseFloat(genInput.value) || 0) : 0;
      if (genVal > 0 || (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0) > 0) hasItems = true;
    });

    if (!hasItems) {
      this.showToast('⚠️ PDF બનાવવા માટે ઓછામાં ઓછી એક પ્રોડક્ટ પસંદ કરો.', 'warning');
      return;
    }

    // 3. Shift already selected -> Execute directly for this shift!
    await this.executeDirectDownloadPdf();
  }

  async handleDirectSharePdf() {
    const memId = this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
    const activeShift = this.getOrderActiveShift(member);

    // 1. Shift validation
    if (!activeShift) {
      this.showToast('કૃપા કરીને પહેલા ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
      const shiftSection = document.getElementById('order-shift-selection-section');
      if (shiftSection) {
        shiftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // 2. Items validation
    let hasItems = false;
    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const genInput = document.querySelector(\`input[name="order-qty-\${p.id}"]\`);
      const genVal = genInput ? (parseFloat(genInput.value) || 0) : 0;
      if (genVal > 0 || (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0) > 0) hasItems = true;
    });

    if (!hasItems) {
      this.showToast('⚠️ શેર કરવા માટે ઓછામાં ઓછી એક પ્રોડક્ટ પસંદ કરો.', 'warning');
      return;
    }

    // 3. Shift already selected -> Execute directly for this shift!
    await this.executeDirectSharePdf();
  }
`;

// Replace previous handleDirectSaveOrder, handleDirectDownloadPdf, handleDirectSharePdf block
const oldBtnHandlersRegex = /handleDirectSaveOrder\(\)[\s\S]*?handleDirectSharePdf\(\)[\s\S]*?\}\s*\n/;
if (oldBtnHandlersRegex.test(code)) {
  code = code.replace(oldBtnHandlersRegex, newButtonHandlers + '\n');
  console.log('2. Updated handleDirectSaveOrder, handleDirectDownloadPdf, handleDirectSharePdf to direct execution + strict validation');
} else {
  console.log('WARNING: oldBtnHandlersRegex did not match');
}

// 3. Update Section 2 in Order Page: If no shift selected, do NOT display any active shift or badge
const oldShiftBadge = `\${activeShift === 'morning' ? '<span class="text-xs font-black text-[#0860BC] flex items-center space-x-1"><span>☀️</span><span>સવાર (સ) Active</span></span>' : (activeShift === 'evening' ? '<span class="text-xs font-black text-emerald-700 flex items-center space-x-1"><span>🌙</span><span>સાંજ (બ) Active</span></span>' : (activeShift === 'both' ? '<span class="text-xs font-black text-indigo-700 flex items-center space-x-1"><span>☀️🌙</span><span>બંને (સ+બ) Active</span></span>' : '<span class="text-[11px] font-bold text-amber-600">⚠️ શિફ્ટ પસંદ કરો</span>'))}`;

const newShiftBadge = `\${activeShift === 'morning' ? '<span class="text-xs font-black text-[#0860BC] flex items-center space-x-1"><span>☀️</span><span>સવાર (સ) Active</span></span>' : (activeShift === 'evening' ? '<span class="text-xs font-black text-emerald-700 flex items-center space-x-1"><span>🌙</span><span>સાંજ (બ) Active</span></span>' : (activeShift === 'both' ? '<span class="text-xs font-black text-indigo-700 flex items-center space-x-1"><span>☀️🌙</span><span>બંને (સ+બ) Active</span></span>' : ''))}`;

if (code.includes(oldShiftBadge)) {
  code = code.replace(oldShiftBadge, newShiftBadge);
  console.log('3. Updated Section 2 shift badge (blank when no shift selected)');
} else {
  console.log('WARNING: oldShiftBadge not found directly');
}

// 4. Update Product input card top-right label: If no shift selected, do NOT display any shift label
const oldProdShiftLabel = `\${activeShift === 'morning' ? \`<label class="text-[9.5px] font-bold text-sky-700 font-black block text-center mb-0.5 pointer-events-none">☀️ \${this.lang === 'en' ? 'Mon' : (this.lang === 'hi' ? 'सुबह (Mon)' : 'સવાર (Mon)')}</label>\` : (activeShift === 'evening' ? \`<label class="text-[9.5px] font-bold text-emerald-700 font-black block text-center mb-0.5 pointer-events-none">🌙 \${this.lang === 'en' ? 'Eve' : (this.lang === 'hi' ? 'शाम (Eve)' : 'સાંજ (Eve)')}</label>\` : (activeShift === 'both' ? \`<label class="text-[9.5px] font-bold text-indigo-700 font-black block text-center mb-0.5 pointer-events-none">☀️🌙 \${this.lang === 'en' ? 'Both' : (this.lang === 'hi' ? 'दोनों (સ+બ)' : 'બંને (સ+બ)')}</label>\` : \`<label class="text-[9.5px] font-bold text-rose-600 font-black block text-center mb-0.5 pointer-events-none">⚠️ શિફ્ટ પસંદ કરો</label>\`))}`;

const newProdShiftLabel = `\${activeShift === 'morning' ? \`<label class="text-[9.5px] font-bold text-sky-700 font-black block text-center mb-0.5 pointer-events-none">☀️ \${this.lang === 'en' ? 'Mon' : (this.lang === 'hi' ? 'सुबह (Mon)' : 'સવાર (Mon)')}</label>\` : (activeShift === 'evening' ? \`<label class="text-[9.5px] font-bold text-emerald-700 font-black block text-center mb-0.5 pointer-events-none">🌙 \${this.lang === 'en' ? 'Eve' : (this.lang === 'hi' ? 'शામ (Eve)' : 'સાંજ (Eve)')}</label>\` : (activeShift === 'both' ? \`<label class="text-[9.5px] font-bold text-indigo-700 font-black block text-center mb-0.5 pointer-events-none">☀️🌙 \${this.lang === 'en' ? 'Both' : (this.lang === 'hi' ? 'दोनों (સ+બ)' : 'બંને (સ+બ)')}</label>\` : '')}`;

if (code.includes(oldProdShiftLabel)) {
  code = code.replace(oldProdShiftLabel, newProdShiftLabel);
  console.log('4. Updated Product card top-right label (blank when no shift selected)');
} else {
  console.log('WARNING: oldProdShiftLabel not found directly');
}

fs.writeFileSync('frontend/public/app.js', code, 'utf8');
console.log('Saved updated frontend/public/app.js');
