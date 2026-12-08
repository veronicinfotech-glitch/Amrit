const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

// 1. Update getOrderActiveShift
const oldGetOrderActiveShift = `  getOrderActiveShift(member) {
    const custShift = this.getCustomerShift(member);
    if (custShift === 'સ') return 'morning';
    if (custShift === 'બ') return 'evening';
    if (this._orderDeliveryShift) return this._orderDeliveryShift;
    if (this._preferredOrderShift === 'evening') return 'evening';
    return 'morning';
  }`;

const newGetOrderActiveShift = `  getOrderActiveShift(member) {
    if (this._orderDeliveryShift) return this._orderDeliveryShift;
    const custShift = this.getCustomerShift(member);
    if (custShift === 'સ') return 'morning';
    if (custShift === 'બ') return 'evening';
    if (custShift === 'both') return 'both';
    return null;
  }`;

if (code.includes(oldGetOrderActiveShift)) {
  code = code.replace(oldGetOrderActiveShift, newGetOrderActiveShift);
  console.log('1. Updated getOrderActiveShift');
} else {
  console.log('WARNING: oldGetOrderActiveShift not found directly');
}

// 2. Update setOrderDeliveryShift & add handleProductQtyChange
const oldSetOrderDeliveryShift = `  setOrderDeliveryShift(shift) {
    this._orderDeliveryShift = (shift === 'evening' || shift === 'બ') ? 'evening' : 'morning';
    this._preferredOrderShift = this._orderDeliveryShift;
    this.render();
  }`;

const newSetOrderDeliveryShift = `  setOrderDeliveryShift(shift) {
    if (shift === 'morning' || shift === 'સ') {
      this._orderDeliveryShift = 'morning';
    } else if (shift === 'evening' || shift === 'બ') {
      this._orderDeliveryShift = 'evening';
    } else if (shift === 'both' || shift === 'સ+બ') {
      this._orderDeliveryShift = 'both';
    } else {
      this._orderDeliveryShift = null;
    }
    this._preferredOrderShift = this._orderDeliveryShift;
    
    const memId = this.orderState && this.orderState.selectedMemberId;
    if (memId) {
      const member = (this.membersCache || []).find(m => String(m.id) === String(memId));
      if (member) {
        if (this._orderDeliveryShift === 'morning') member.shift = 'સ';
        else if (this._orderDeliveryShift === 'evening') member.shift = 'બ';
        else if (this._orderDeliveryShift === 'both') member.shift = 'both';
      }
    }
    this.render();
  }

  handleProductQtyChange(productId, val) {
    const memId = this.orderState.selectedMemberId;
    const member = (this.membersCache || []).find(m => String(m.id) === String(memId));
    const activeShift = this.getOrderActiveShift(member);
    if (!activeShift) {
      this.showToast('કૃપા કરીને ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
      const shiftSection = document.getElementById('order-shift-selection-section');
      if (shiftSection) {
        shiftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    const targetShift = (activeShift === 'evening') ? 'evening' : 'morning';
    this.updateOrderItemQty(productId, targetShift, val);
  }`;

if (code.includes(oldSetOrderDeliveryShift)) {
  code = code.replace(oldSetOrderDeliveryShift, newSetOrderDeliveryShift);
  console.log('2. Updated setOrderDeliveryShift & added handleProductQtyChange');
} else {
  console.log('WARNING: oldSetOrderDeliveryShift not found directly');
}

// 3. Update openCustomerOrder
const oldOpenCustomerOrder = `    const pref = preferredShift ? preferredShift.toLowerCase() : null;
    const cShift = this.getCustomerShift ? this.getCustomerShift(mem) : null;
    let targetShift = 'morning';
    if (cShift === 'સ') {
      targetShift = 'morning';
    } else if (cShift === 'બ') {
      targetShift = 'evening';
    } else if (cShift === 'both') {
      targetShift = (pref === 'evening' || pref === 'સાંજ' || pref === 'બ') ? 'evening' : 'morning';
    } else {
      targetShift = 'morning';
    }`;

const newOpenCustomerOrder = `    const pref = preferredShift ? preferredShift.toLowerCase() : null;
    const cShift = this.getCustomerShift ? this.getCustomerShift(mem) : null;
    let targetShift = null;
    if (pref === 'morning' || pref === 'સ') {
      targetShift = 'morning';
    } else if (pref === 'evening' || pref === 'સાંજ' || pref === 'બ') {
      targetShift = 'evening';
    } else if (pref === 'both' || pref === 'સ+બ') {
      targetShift = 'both';
    } else if (cShift === 'સ') {
      targetShift = 'morning';
    } else if (cShift === 'બ') {
      targetShift = 'evening';
    } else if (cShift === 'both') {
      targetShift = 'both';
    } else {
      targetShift = null;
    }`;

if (code.includes(oldOpenCustomerOrder)) {
  code = code.replace(oldOpenCustomerOrder, newOpenCustomerOrder);
  console.log('3. Updated openCustomerOrder targetShift calculation');
} else {
  console.log('WARNING: oldOpenCustomerOrder not found directly');
}

// 4. Update order page dropdown onchange
const oldOrderSelect = `<select onchange="app.orderState.selectedMemberId = this.value; const selMem = app.membersCache.find(x => String(x.id) === String(this.value)); const cs = app.getCustomerShift(selMem); app._preferredOrderShift = (cs === 'both') ? 'both' : (cs === 'સ' ? 'morning' : (cs === 'બ' ? 'evening' : 'morning')); app.initOrderItems(true); app.render();"`;

const newOrderSelect = `<select onchange="app.orderState.selectedMemberId = this.value; const selMem = app.membersCache.find(x => String(x.id) === String(this.value)); const cs = app.getCustomerShift(selMem); app._orderDeliveryShift = (cs === 'both') ? 'both' : (cs === 'સ' ? 'morning' : (cs === 'બ' ? 'evening' : null)); app._preferredOrderShift = app._orderDeliveryShift; app.initOrderItems(true); app.render();"`;

if (code.includes(oldOrderSelect)) {
  code = code.replace(oldOrderSelect, newOrderSelect);
  console.log('4. Updated order page dropdown onchange');
} else {
  console.log('WARNING: oldOrderSelect not found directly');
}

// 5. Update dropdown option text so if mShift is empty, it does not display —
const oldOptionText = `\${m.member_code} - \${m.full_name} (\${mShift === 'both' ? '☀️🌙 સ+બ' : (mShift === 'સ' ? '☀️ સ' : (mShift === 'બ' ? '🌙 બ' : '—'))})\${m.village ? ' - ' + m.village : ''}`;
const newOptionText = `\${m.member_code} - \${m.full_name}\${mShift === 'both' ? ' ( ☀️🌙 સ+બ)' : (mShift === 'સ' ? ' ( ☀️ સ)' : (mShift === 'બ' ? ' ( 🌙 બ)' : ''))}\${m.village ? ' - ' + m.village : ''}`;

if (code.includes(oldOptionText)) {
  code = code.replace(oldOptionText, newOptionText);
  console.log('5. Updated dropdown option text');
} else {
  console.log('WARNING: oldOptionText not found directly');
}

// 6. Update Section 2 Shift Selection Options
const oldShiftSectionStart = code.indexOf('<!-- Shift Selection Options (Matching User Requirements) -->');
const oldShiftSectionEnd = code.indexOf('<!-- Products Matrix Input List Header -->');

if (oldShiftSectionStart !== -1 && oldShiftSectionEnd !== -1) {
  const newShiftSection = `<!-- Shift Selection Options (Matching User Screenshot media_1793978649148_d7e7604a.jpg) -->
          <div id="order-shift-selection-section" class="pt-3 border-t border-slate-100 space-y-2.5">
            <div class="flex items-center justify-between">
              <div class="text-xs font-black text-slate-800">
                ૨. ડિલિવરી સમય / શિફ્ટ (કોઈપણ ૧ પસંદ કરો):
              </div>
              <div id="order-active-shift-badge">
                \${activeShift === 'morning' ? '<span class=\"text-xs font-black text-[#0860BC] flex items-center space-x-1\"><span>☀️</span><span>સવાર (સ) Active</span></span>' : (activeShift === 'evening' ? '<span class=\"text-xs font-black text-emerald-700 flex items-center space-x-1\"><span>🌙</span><span>સાંજ (બ) Active</span></span>' : (activeShift === 'both' ? '<span class=\"text-xs font-black text-indigo-700 flex items-center space-x-1\"><span>☀️🌙</span><span>બંને (સ+બ) Active</span></span>' : '<span class=\"text-[11px] font-bold text-amber-600\">⚠️ શિફ્ટ પસંદ કરો</span>'))}
              </div>
            </div>

            <div class="grid grid-cols-3 gap-2.5">
              <!-- Morning Option Card -->
              <button type="button"
                      onclick="app.setOrderDeliveryShift('morning')"
                      class="py-3 px-2 rounded-2xl border-2 transition-all flex flex-col items-center justify-center space-y-1 cursor-pointer active:scale-95 \${activeShift === 'morning' ? 'border-[#06b6d4] bg-[#f0fdfa] ring-2 ring-[#06b6d4]/30 shadow-xs' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'}">
                <span class="text-2xl">☀️</span>
                <span class="text-xs sm:text-sm font-black text-slate-800 leading-tight">સવાર (સ)</span>
                \${activeShift === 'morning' ? '<span class=\"text-[11px] font-black text-[#0860BC]\">✓ Active</span>' : '<span class=\"text-[11px] font-bold text-slate-400 invisible\">&nbsp;</span>'}
              </button>

              <!-- Evening Option Card -->
              <button type="button"
                      onclick="app.setOrderDeliveryShift('evening')"
                      class="py-3 px-2 rounded-2xl border-2 transition-all flex flex-col items-center justify-center space-y-1 cursor-pointer active:scale-95 \${activeShift === 'evening' ? 'border-[#06b6d4] bg-[#f0fdfa] ring-2 ring-[#06b6d4]/30 shadow-xs' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'}">
                <span class="text-2xl">🌙</span>
                <span class="text-xs sm:text-sm font-black text-slate-800 leading-tight">સાંજ (બ)</span>
                \${activeShift === 'evening' ? '<span class=\"text-[11px] font-black text-[#0860BC]\">✓ Active</span>' : '<span class=\"text-[11px] font-bold text-slate-400 invisible\">&nbsp;</span>'}
              </button>

              <!-- Both Option Card -->
              <button type="button"
                      onclick="app.setOrderDeliveryShift('both')"
                      class="py-3 px-2 rounded-2xl border-2 transition-all flex flex-col items-center justify-center space-y-1 cursor-pointer active:scale-95 \${activeShift === 'both' ? 'border-[#06b6d4] bg-[#f0fdfa] ring-2 ring-[#06b6d4]/30 shadow-xs' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'}">
                <div class="flex items-center space-x-0.5 text-2xl">
                  <span>☀️</span><span>🌙</span>
                </div>
                <span class="text-xs sm:text-sm font-black text-slate-800 leading-tight">બંને (સ+બ)</span>
                \${activeShift === 'both' ? '<span class=\"text-[11px] font-black text-[#0860BC]\">✓ Active</span>' : '<span class=\"text-[11px] font-bold text-slate-400 invisible\">&nbsp;</span>'}
              </button>
            </div>
          </div>
        </div>

        \${existingShiftOrder ? \`
        <div class="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-300 rounded-2xl text-xs font-black text-emerald-900 shadow-2xs">
          <div class="flex items-center space-x-2">
            <span>📦</span>
            <span>\${this.lang === 'en' ? 'Order Details' : 'ઓર્ડર વિગતો'}: <strong class="text-[#0860BC]">\${existingShiftOrder.order_no || existingShiftOrder.id}</strong> (\${activeShift === 'morning' ? 'સવાર શિફ્ટ' : (activeShift === 'evening' ? 'સાંજ શિફ્ટ' : 'સવાર + સાંજ શિફ્ટ')})</span>
          </div>
          <span class="px-2 py-0.5 bg-emerald-600 text-white text-[10.5px] rounded-lg">✓ બુક થયેલ છે</span>
        </div>
        \` : ''}

        `;
  code = code.substring(0, oldShiftSectionStart) + newShiftSection + code.substring(oldShiftSectionEnd);
  console.log('6. Updated Section 2 Shift Selection Options');
} else {
  console.log('WARNING: Shift section markers not found');
}

// 7. Update activeShift and existingShiftOrder in renderOrderPage
const oldActiveShiftLine = `    const activeShift = this._preferredOrderShift || (this.getCustomerShift(selectedMember) === 'both' ? 'both' : (this.getCustomerShift(selectedMember) === 'સ' ? 'morning' : 'evening'));`;
const newActiveShiftLine = `    const activeShift = this.getOrderActiveShift(selectedMember);`;

if (code.includes(oldActiveShiftLine)) {
  code = code.replace(oldActiveShiftLine, newActiveShiftLine);
  console.log('7. Updated activeShift in renderOrderPage');
} else {
  console.log('WARNING: oldActiveShiftLine not found directly');
}

// 8. Update Product Input Card column in displayList.map
const targetProdInputStart = code.indexOf('${showMorningCol ? `\n                    <div class="text-center">');
const targetProdInputEnd = code.indexOf('</div>\n                </div>\n              `;\n            }).join(\'\');', targetProdInputStart);

if (targetProdInputStart !== -1 && targetProdInputEnd !== -1) {
  const newProductInputs = `<div class="text-center">
                      \${activeShift === 'morning' ? \`<label class="text-[9.5px] font-bold text-sky-700 font-black block text-center mb-0.5 pointer-events-none">☀️ \${this.lang === 'en' ? 'Mon' : (this.lang === 'hi' ? 'सुबह (Mon)' : 'સવાર (Mon)')}</label>\` : (activeShift === 'evening' ? \`<label class="text-[9.5px] font-bold text-emerald-700 font-black block text-center mb-0.5 pointer-events-none">🌙 \${this.lang === 'en' ? 'Eve' : (this.lang === 'hi' ? 'शाम (Eve)' : 'સાંજ (Eve)')}</label>\` : (activeShift === 'both' ? \`<label class="text-[9.5px] font-bold text-indigo-700 font-black block text-center mb-0.5 pointer-events-none">☀️🌙 \${this.lang === 'en' ? 'Both' : (this.lang === 'hi' ? 'दोनों (સ+બ)' : 'બંને (સ+બ)')}</label>\` : \`<label class="text-[9.5px] font-bold text-rose-600 font-black block text-center mb-0.5 pointer-events-none">⚠️ શિફ્ટ પસંદ કરો</label>\`))}
                      <input type="number"
                             step="any"
                             min="0"
                             name="order-qty-\${p.id}"
                             value="\${(activeShift === 'evening' ? (eQty > 0 ? eQty : '') : (mQty > 0 ? mQty : (eQty > 0 ? eQty : '')))}"
                             placeholder="0"
                             autocomplete="off"
                             oninput="app.handleProductQtyChange(\${p.id}, this.value)"
                             onchange="app.handleProductQtyChange(\${p.id}, this.value)"
                             style="width: 90px; height: 42px; font-size: 17px; font-weight: 900; text-align: center; border-radius: 16px; appearance: none; -webkit-appearance: none; -moz-appearance: textfield; cursor: text; box-sizing: border-box;"
                             class="order-quantity-input border-2 border-[#06b6d4] bg-[#f0fdfa] text-[#0f172a] focus:bg-white focus:border-[#0891b2] focus:ring-2 focus:ring-[#06b6d4]/40 shadow-2xs transition-all outline-none"
                             \${pIdx === 0 ? 'id=\"first-shift-input\"' : ''}>
                    </div>\n                  `;
  code = code.substring(0, targetProdInputStart) + newProductInputs + code.substring(targetProdInputEnd);
  console.log('8. Updated Product Inputs in order page');
} else {
  console.log('WARNING: targetProdInput markers not found:', targetProdInputStart, targetProdInputEnd);
}

// 9. Add validation to handleDirectSaveOrder
const oldHandleDirectSaveCheck = `    const memId = this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
    
    let hasItems = false;`;

const newHandleDirectSaveCheck = `    const memId = this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
    
    // Shift Validation: Must select shift
    const activeShift = this.getOrderActiveShift(member);
    if (!activeShift) {
      this.showToast('કૃપા કરીને ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
      const shiftSection = document.getElementById('order-shift-selection-section');
      if (shiftSection) {
        shiftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    let hasItems = false;`;

if (code.includes(oldHandleDirectSaveCheck)) {
  code = code.replace(oldHandleDirectSaveCheck, newHandleDirectSaveCheck);
  console.log('9. Updated handleDirectSaveOrder shift validation');
} else {
  console.log('WARNING: oldHandleDirectSaveCheck not found directly');
}

// 10. Update saveCurrentOrderLocally session and shift
const oldSaveLocallyShifts = `    const activeShift = this.getOrderActiveShift(member);
    const orderSession = activeShift; // 'morning' or 'evening'
    const orderShift = activeShift === 'morning' ? 'Morning' : 'Evening';`;

const newSaveLocallyShifts = `    const activeShift = this.getOrderActiveShift(member);
    if (!activeShift) return [];
    const orderSession = activeShift; // 'morning', 'evening', or 'both'
    const orderShift = activeShift === 'morning' ? 'Morning' : (activeShift === 'evening' ? 'Evening' : 'Both');`;

if (code.includes(oldSaveLocallyShifts)) {
  code = code.replace(oldSaveLocallyShifts, newSaveLocallyShifts);
  console.log('10. Updated saveCurrentOrderLocally shift assignment');
} else {
  console.log('WARNING: oldSaveLocallyShifts not found directly');
}

fs.writeFileSync('frontend/public/app.js', code, 'utf8');
console.log('Finished writing updated frontend/public/app.js');
