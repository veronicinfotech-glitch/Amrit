const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

// 1. Update Home Screen customer card so when no shift is selected, the shift area is 100% hidden
const oldMiddleDiv = `<!-- Middle: Saved Delivery Shift Badges (Clicking opens Order Page with that shift) -->
            <div class="flex items-center space-x-1.5 flex-shrink-0">
              \${showMorning ? \`
                <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'morning')" class="w-9 h-9 rounded-full bg-[#0860BC] text-white font-black text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition" title="સવાર ઓર્ડર">સ</button>
              \` : ''}
              \${showEvening ? \`
                <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'evening')" class="w-9 h-9 rounded-full bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition" title="સાંજ ઓર્ડર">બ</button>
              \` : ''}
            </div>`;

const newMiddleDiv = `<!-- Middle: Saved Delivery Shift Badges (Shown ONLY when a shift is explicitly selected) -->
            \${(showMorning || showEvening) ? \`
            <div class="flex items-center space-x-1.5 flex-shrink-0">
              \${showMorning ? \`
                <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'morning')" class="w-9 h-9 rounded-full bg-[#0860BC] text-white font-black text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition select-none" title="સવાર ઓર્ડર">સ</button>
              \` : ''}
              \${showEvening ? \`
                <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'evening')" class="w-9 h-9 rounded-full bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition select-none" title="સાંજ ઓર્ડર">બ</button>
              \` : ''}
            </div>
            \` : ''}`;

if (code.includes(oldMiddleDiv)) {
  code = code.replace(oldMiddleDiv, newMiddleDiv);
  console.log('1. Updated Home Screen shift area: 100% hidden when no shift selected');
} else {
  console.log('WARNING: oldMiddleDiv not found directly');
}

// 2. Update setCustomerModalShift to allow toggling off (removing shift)
const oldSetModalShift = `  setCustomerModalShift(shift) {
    if (!this._editingCustomer) return;
    this._editingCustomer.shift = shift;
    ['morning', 'evening', 'both'].forEach(s => {
      const btn = document.getElementById('cust-shift-btn-' + s);
      const tick = document.getElementById('cust-shift-tick-' + s);
      if (!btn) return;
      const isActive = (s === 'morning' && shift === 'સ') || (s === 'evening' && shift === 'બ') || (s === 'both' && shift === 'both');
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
  }`;

const newSetModalShift = `  setCustomerModalShift(shift) {
    if (!this._editingCustomer) return;
    // Allow toggle off if clicking the already selected shift
    if (this._editingCustomer.shift === shift) {
      this._editingCustomer.shift = '';
    } else {
      this._editingCustomer.shift = shift;
    }
    const currentShift = this._editingCustomer.shift;
    ['morning', 'evening', 'both'].forEach(s => {
      const btn = document.getElementById('cust-shift-btn-' + s);
      const tick = document.getElementById('cust-shift-tick-' + s);
      if (!btn) return;
      const isActive = (s === 'morning' && currentShift === 'સ') || (s === 'evening' && currentShift === 'બ') || (s === 'both' && currentShift === 'both');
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
  }`;

if (code.includes(oldSetModalShift)) {
  code = code.replace(oldSetModalShift, newSetModalShift);
  console.log('2. Updated setCustomerModalShift to support unselecting/clearing shift');
} else {
  console.log('WARNING: oldSetModalShift not found directly');
}

// 3. Make sure getCustomerShift strictly returns '' for null/undefined/empty string/none
const oldGetCustomerShift = `  getCustomerShift(m) {
    if (!m || !m.shift) return '';
    const s = String(m.shift || '').trim().toLowerCase();
    if (s === 'both' || s === 'સ+બ' || s === 'both_shifts' || s === 'all' || s === 'બંને' || s === 'સ/બ') {
      return 'both';
    }
    if (s === 'સ' || s === 'morning' || s === 'morn' || s === 'સવાર') {
      return 'સ';
    }
    if (s === 'બ' || s === 'evening' || s === 'eve' || s === 'સાંજ') {
      return 'બ';
    }
    return '';
  }`;

const newGetCustomerShift = `  getCustomerShift(m) {
    if (!m || !m.shift) return '';
    const s = String(m.shift || '').trim().toLowerCase();
    if (!s || s === 'none' || s === 'null' || s === 'undefined' || s === '-' || s === '—') {
      return '';
    }
    if (s === 'both' || s === 'both_shifts' || s === 'સ+બ' || s === 'all' || s === 'બંને' || s === 'સ/બ' || s === 'સ બ') {
      return 'both';
    }
    if (s === 'સ' || s === 'morning' || s === 'morn' || s === 'સવાર') {
      return 'સ';
    }
    if (s === 'બ' || s === 'evening' || s === 'eve' || s === 'સાંજ') {
      return 'બ';
    }
    return '';
  }`;

if (code.includes(oldGetCustomerShift)) {
  code = code.replace(oldGetCustomerShift, newGetCustomerShift);
  console.log('3. Updated getCustomerShift to strictly handle all values');
} else {
  console.log('WARNING: oldGetCustomerShift not found directly');
}

fs.writeFileSync('frontend/public/app.js', code, 'utf8');
console.log('Saved updated frontend/public/app.js');
