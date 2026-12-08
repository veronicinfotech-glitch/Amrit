const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, '../../frontend/public/app.js');
let app = fs.readFileSync(appPath, 'utf8');

// 1. In openCustomerModal:
const oldEditing = `    this._editingCustomer = {
      id: m.id,
      member_code: m.member_code,
      full_name: m.full_name || '',
      mobile: m.mobile || '',
      village: m.village || '',
      shift: this.getCustomerShift(m),
      selected_products: new Set(m.selected_products.map(Number))
    };`;

const newEditing = `    this._editingCustomer = {
      id: m.id,
      member_code: m.member_code,
      full_name: m.full_name || '',
      mobile: m.mobile || '',
      village: m.village || '',
      shift: this.getCustomerShift(m),
      show_in_home: (m.show_in_home !== false),
      selected_products: new Set(m.selected_products.map(Number))
    };`;

if (app.includes(oldEditing)) {
  app = app.replace(oldEditing, newEditing);
  console.log('Added show_in_home to _editingCustomer');
}

// 2. In renderCustomerModal body, right before Section 2 (Shift/Timing):
const targetPos = `          <!-- Section 2: Shift / Timing (Morning, Evening, or Both) -->`;
const modalToggleHtml = `          <!-- Home Screen Visibility Switch (Image 4 Design) -->
          <div class="bg-blue-50/70 p-3.5 rounded-2xl border border-blue-200 flex items-center justify-between">
            <div>
              <span class="text-xs font-black text-slate-800 block">${'${this.lang === "en" ? "Show Customer on Home Screen" : "હોમ સ્ક્રીન પર ગ્રાહક બતાવો"}'}</span>
              <span class="text-[10px] text-slate-500 font-bold block">${'${this.lang === "en" ? "Turn OFF to hide this customer from Home order list" : "હોમ પેજ પરથી આ ગ્રાહકને હટાવવા OFF કરો"}'}</span>
            </div>
            <div class="flex flex-col items-center flex-shrink-0 space-y-0.5" onclick="event.stopPropagation()">
              <button type="button" role="switch" aria-checked="${'${ec.show_in_home !== false}'}" onclick="event.stopPropagation(); app.toggleCustomerHomeVisibility(${'${ec.id}'}); app.openCustomerModal(${'${ec.id}'});" class="relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${'${ec.show_in_home !== false ? "bg-emerald-500" : "bg-slate-300"}'}" title="${'${ec.show_in_home !== false ? "ON" : "OFF"}'}">
                <span class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${'${ec.show_in_home !== false ? "translate-x-4" : "translate-x-0"}'} flex items-center justify-center text-[8px] font-black ${'${ec.show_in_home !== false ? "text-emerald-600" : "text-slate-400"}'}">
                  ${'${ec.show_in_home !== false ? "✓" : "✕"}'}
                </span>
              </button>
              <span class="text-[9px] font-black ${'${ec.show_in_home !== false ? "text-emerald-600" : "text-slate-400"}'}">${'${ec.show_in_home !== false ? "ON" : "OFF"}'}</span>
            </div>
          </div>\n\n          <!-- Section 2: Shift / Timing (Morning, Evening, or Both) -->`;

if (app.includes(targetPos)) {
  app = app.replace(targetPos, modalToggleHtml);
  console.log('Added modal toggle switch before Section 2');
}

fs.writeFileSync(appPath, app, 'utf8');
console.log('app.js updated successfully.');
