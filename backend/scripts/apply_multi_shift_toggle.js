const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, '../../frontend/public/app.js');
let code = fs.readFileSync(appPath, 'utf8');

// 1. Update setCustomerModalShift with multi-select support (clicking S then B selects BOTH)
const oldModalShiftStart = code.indexOf('setCustomerModalShift(shift) {');
const oldModalShiftEnd = code.indexOf('toggleCustomerModalProduct(productId) {', oldModalShiftStart);

const newModalShift = `setCustomerModalShift(shift) {
    if (!this._editingCustomer) return;
    const curr = this._editingCustomer.shift || '';
    const hasM = (curr === 'સ' || curr === 'both');
    const hasE = (curr === 'બ' || curr === 'both');

    if (shift === 'both' || shift === 'સ+બ') {
      this._editingCustomer.shift = (curr === 'both') ? '' : 'both';
    } else if (shift === 'સ' || shift === 'morning') {
      if (hasE && !hasM) {
        // User had evening and clicked morning -> BOTH are selected!
        this._editingCustomer.shift = 'both';
      } else if (hasM && !hasE) {
        this._editingCustomer.shift = '';
      } else if (hasM && hasE) {
        this._editingCustomer.shift = 'બ';
      } else {
        this._editingCustomer.shift = 'સ';
      }
    } else if (shift === 'બ' || shift === 'evening') {
      if (hasM && !hasE) {
        // User had morning and clicked evening -> BOTH are selected!
        this._editingCustomer.shift = 'both';
      } else if (hasE && !hasM) {
        this._editingCustomer.shift = '';
      } else if (hasM && hasE) {
        this._editingCustomer.shift = 'સ';
      } else {
        this._editingCustomer.shift = 'બ';
      }
    }

    const currentShift = this._editingCustomer.shift;
    ['morning', 'evening', 'both'].forEach(s => {
      const btn = document.getElementById('cust-shift-btn-' + s);
      const tick = document.getElementById('cust-shift-tick-' + s);
      if (!btn) return;
      const isActive = (s === 'morning' && (currentShift === 'સ' || currentShift === 'both')) ||
                       (s === 'evening' && (currentShift === 'બ' || currentShift === 'both')) ||
                       (s === 'both' && currentShift === 'both');
      if (isActive) {
        if (s === 'morning') {
          btn.className = 'flex-1 py-3 px-2 rounded-2xl border-2 border-sky-500 bg-sky-50 ring-2 ring-sky-300 text-sky-950 font-black text-xs sm:text-sm flex flex-col items-center justify-center space-y-1 transition shadow-sm cursor-pointer';
        } else if (s === 'evening') {
          btn.className = 'flex-1 py-3 px-2 rounded-2xl border-2 border-emerald-500 bg-emerald-50 ring-2 ring-emerald-300 text-emerald-950 font-black text-xs sm:text-sm flex flex-col items-center justify-center space-y-1 transition shadow-sm cursor-pointer';
        } else {
          btn.className = 'flex-1 py-3 px-2 rounded-2xl border-2 border-indigo-500 bg-indigo-50 ring-2 ring-indigo-300 text-indigo-950 font-black text-xs sm:text-sm flex flex-col items-center justify-center space-y-1 transition shadow-sm cursor-pointer';
        }
        if (tick) tick.classList.remove('hidden');
      } else {
        btn.className = 'flex-1 py-3 px-2 rounded-2xl border-2 border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold text-xs sm:text-sm flex flex-col items-center justify-center space-y-1 transition cursor-pointer opacity-70';
        if (tick) tick.classList.add('hidden');
      }
    });
  }

  `;

code = code.substring(0, oldModalShiftStart) + newModalShift + code.substring(oldModalShiftEnd);
console.log('1. Updated setCustomerModalShift with multi-shift combination logic.');

// 2. Update setOrderDeliveryShift on New Order screen
const oldOrderShiftStart = code.indexOf('setOrderDeliveryShift(shift) {');
const oldOrderShiftEnd = code.indexOf('handleProductQtyChange(productId, val) {', oldOrderShiftStart);

const newOrderShift = `setOrderDeliveryShift(shift) {
    const memId = this.orderState && this.orderState.selectedMemberId;
    const member = memId ? (this.membersCache || []).find(m => String(m.id) === String(memId)) : null;
    const curr = (this._orderDeliveryShift) || (member && member.shift) || '';
    const hasM = (curr === 'morning' || curr === 'both' || curr === 'સ');
    const hasE = (curr === 'evening' || curr === 'both' || curr === 'બ');

    let target = null;
    if (shift === 'both' || shift === 'સ+બ') {
      target = (curr === 'both') ? null : 'both';
    } else if (shift === 'morning' || shift === 'સ') {
      if (hasE && !hasM) {
        // Had evening and now clicked morning -> BOTH are selected!
        target = 'both';
      } else if (hasM && !hasE) {
        target = null;
      } else if (hasM && hasE) {
        target = 'evening';
      } else {
        target = 'morning';
      }
    } else if (shift === 'evening' || shift === 'બ') {
      if (hasM && !hasE) {
        // Had morning and now clicked evening -> BOTH are selected!
        target = 'both';
      } else if (hasE && !hasM) {
        target = null;
      } else if (hasM && hasE) {
        target = 'morning';
      } else {
        target = 'evening';
      }
    } else {
      target = null;
    }

    this._orderDeliveryShift = target;
    this._preferredOrderShift = this._orderDeliveryShift;

    if (member) {
      if (this._orderDeliveryShift === 'morning') member.shift = 'સ';
      else if (this._orderDeliveryShift === 'evening') member.shift = 'બ';
      else if (this._orderDeliveryShift === 'both') member.shift = 'both';
      else member.shift = '';
      this.saveMembersToStorage();
    }
    this.render();
  }

  `;

code = code.substring(0, oldOrderShiftStart) + newOrderShift + code.substring(oldOrderShiftEnd);
console.log('2. Updated setOrderDeliveryShift with multi-shift combination logic.');

// 3. Update Order screen Shift buttons styling to highlight both when activeShift === 'both'
code = code.replace(
  /\$\{activeShift === 'morning' \? 'border-\[#06b6d4\] bg-\[#f0fdfa\] ring-2 ring-\[#06b6d4\]\/30 shadow-xs' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'\}/g,
  "${(activeShift === 'morning' || activeShift === 'both') ? 'border-[#06b6d4] bg-[#f0fdfa] ring-2 ring-[#06b6d4]/30 shadow-xs' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'}"
);

code = code.replace(
  /\$\{activeShift === 'evening' \? 'border-\[#06b6d4\] bg-\[#f0fdfa\] ring-2 ring-\[#06b6d4\]\/30 shadow-xs' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'\}/g,
  "${(activeShift === 'evening' || activeShift === 'both') ? 'border-[#06b6d4] bg-[#f0fdfa] ring-2 ring-[#06b6d4]/30 shadow-xs' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'}"
);

code = code.replace(
  /\$\{activeShift === 'morning' \? '<span class="text-\[11px\] font-black text-\[#0860BC\]">✓ Active<\/span>' : '<span class="text-\[11px\] font-bold text-slate-400 invisible">&nbsp;<\/span>'\}/g,
  "${(activeShift === 'morning' || activeShift === 'both') ? '<span class=\"text-[11px] font-black text-[#0860BC]\">✓ Active</span>' : '<span class=\"text-[11px] font-bold text-slate-400 invisible\">&nbsp;</span>'}"
);

code = code.replace(
  /\$\{activeShift === 'evening' \? '<span class="text-\[11px\] font-black text-\[#0860BC\]">✓ Active<\/span>' : '<span class="text-\[11px\] font-bold text-slate-400 invisible">&nbsp;<\/span>'\}/g,
  "${(activeShift === 'evening' || activeShift === 'both') ? '<span class=\"text-[11px] font-black text-[#0860BC]\">✓ Active</span>' : '<span class=\"text-[11px] font-bold text-slate-400 invisible\">&nbsp;</span>'}"
);

fs.writeFileSync(appPath, code, 'utf8');
console.log('Saved frontend/public/app.js.');
