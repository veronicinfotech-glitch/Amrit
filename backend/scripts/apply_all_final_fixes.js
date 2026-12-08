const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

// 1. UPDATE HOME SCREEN CUSTOMER CARDS (Image 1 -> Image 2 on customer click)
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

// 2. UPDATE BUTTON HANDLERS (SAVE, DOWNLOAD PDF, SHARE)
const modalBlockStart = code.indexOf('// SHIFT SELECTION POPUP SYSTEM (Master Prompt Requirement)');
const modalBlockEnd = code.indexOf('// 1. SAVE ACTION', modalBlockStart);

const newActionHandlers = `// BUTTON ACTION HANDLERS (STRICT USER SPECIFICATION)
  // When clicking SAVE, DOWNLOAD PDF, or SHARE:
  // 1. If NO shift is selected:
  //    - Do not display Morning, Evening, or Both
  //    - Do not automatically select any shift
  //    - Do not open the shift selection popup
  //    - Do not save the order
  //    - Do not download any PDF
  //    - Do not share any PDF
  //    - Show: "કૃપા કરીને પહેલા ડિલિવરી શિફ્ટ પસંદ કરો."
  // 2. If shift IS already selected:
  //    - Execute directly for that shift without asking again!
  async handleDirectSaveOrder() {
    const memId = this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
    const activeShift = this.getOrderActiveShift(member);

    if (!activeShift) {
      this.showToast('કૃપા કરીને પહેલા ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
      const shiftSection = document.getElementById('order-shift-selection-section');
      if (shiftSection) {
        shiftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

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

    await this.executeDirectSaveOrder();
  }

  async handleDirectDownloadPdf() {
    const memId = this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
    const activeShift = this.getOrderActiveShift(member);

    if (!activeShift) {
      this.showToast('કૃપા કરીને પહેલા ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
      const shiftSection = document.getElementById('order-shift-selection-section');
      if (shiftSection) {
        shiftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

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

    await this.executeDirectDownloadPdf();
  }

  async handleDirectSharePdf() {
    const memId = this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
    const activeShift = this.getOrderActiveShift(member);

    if (!activeShift) {
      this.showToast('કૃપા કરીને પહેલા ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
      const shiftSection = document.getElementById('order-shift-selection-section');
      if (shiftSection) {
        shiftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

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

    await this.executeDirectSharePdf();
  }

  `;

if (modalBlockStart !== -1 && modalBlockEnd !== -1) {
  code = code.substring(0, modalBlockStart) + newActionHandlers + code.substring(modalBlockEnd);
  console.log('2. Replaced modal methods with direct button action handlers');
} else {
  console.log('WARNING: modalBlock markers not found');
}

// 3. Section 2 Header right badge: blank if no shift
const oldSection2Badge = `\${activeShift === 'morning' ? '<span class="text-xs font-black text-[#0860BC] flex items-center space-x-1"><span>☀️</span><span>સવાર (સ) Active</span></span>' : (activeShift === 'evening' ? '<span class="text-xs font-black text-emerald-700 flex items-center space-x-1"><span>🌙</span><span>સાંજ (બ) Active</span></span>' : (activeShift === 'both' ? '<span class="text-xs font-black text-indigo-700 flex items-center space-x-1"><span>☀️🌙</span><span>બંને (સ+બ) Active</span></span>' : '<span class="text-[11px] font-bold text-amber-600">⚠️ શિફ્ટ પસંદ કરો</span>'))}`;
const newSection2Badge = `\${activeShift === 'morning' ? '<span class="text-xs font-black text-[#0860BC] flex items-center space-x-1"><span>☀️</span><span>સવાર (સ) Active</span></span>' : (activeShift === 'evening' ? '<span class="text-xs font-black text-emerald-700 flex items-center space-x-1"><span>🌙</span><span>સાંજ (બ) Active</span></span>' : (activeShift === 'both' ? '<span class="text-xs font-black text-indigo-700 flex items-center space-x-1"><span>☀️🌙</span><span>બંને (સ+બ) Active</span></span>' : ''))}`;

if (code.includes(oldSection2Badge)) {
  code = code.replace(oldSection2Badge, newSection2Badge);
  console.log('3. Updated Section 2 header right badge');
}

// 4. Product top right label: blank if no shift
// In displayList.map:
const targetProdLine = `                      \${activeShift === 'morning' ? '<label class="text-[9.5px] font-bold text-sky-700 font-black block text-center mb-0.5 pointer-events-none">☀️ ' + (this.lang === 'en' ? 'Mon' : (this.lang === 'hi' ? 'सुबह (Mon)' : 'સવાર (Mon)')) + '</label>' : (activeShift === 'evening' ? '<label class="text-[9.5px] font-bold text-emerald-700 font-black block text-center mb-0.5 pointer-events-none">🌙 ' + (this.lang === 'en' ? 'Eve' : (this.lang === 'hi' ? 'शામ (Eve)' : 'સાંજ (Eve)')) + '</label>' : (activeShift === 'both' ? '<label class="text-[9.5px] font-bold text-indigo-700 font-black block text-center mb-0.5 pointer-events-none">☀️🌙 ' + (this.lang === 'en' ? 'Both' : (this.lang === 'hi' ? 'दोनों (સ+બ)' : 'બંને (સ+બ)')) + '</label>' : '<label class="text-[9.5px] font-bold text-rose-600 font-black block text-center mb-0.5 pointer-events-none">⚠️ શિફ્ટ પસંદ કરો</label>'))}`;

const newProdLine = `                      \${activeShift === 'morning' ? '<label class="text-[9.5px] font-bold text-sky-700 font-black block text-center mb-0.5 pointer-events-none">☀️ ' + (this.lang === 'en' ? 'Mon' : (this.lang === 'hi' ? 'सुबह (Mon)' : 'સવાર (Mon)')) + '</label>' : (activeShift === 'evening' ? '<label class="text-[9.5px] font-bold text-emerald-700 font-black block text-center mb-0.5 pointer-events-none">🌙 ' + (this.lang === 'en' ? 'Eve' : (this.lang === 'hi' ? 'शામ (Eve)' : 'સાંજ (Eve)')) + '</label>' : (activeShift === 'both' ? '<label class="text-[9.5px] font-bold text-indigo-700 font-black block text-center mb-0.5 pointer-events-none">☀️🌙 ' + (this.lang === 'en' ? 'Both' : (this.lang === 'hi' ? 'दोनों (સ+બ)' : 'બંને (સ+બ)')) + '</label>' : ''))}`;

if (code.includes(targetProdLine)) {
  code = code.replace(targetProdLine, newProdLine);
  console.log('4. Updated product card top right label');
}

fs.writeFileSync('frontend/public/app.js', code, 'utf8');
console.log('Saved updated frontend/public/app.js');
