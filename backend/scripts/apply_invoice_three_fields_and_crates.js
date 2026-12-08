const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
let code = fs.readFileSync(appJsPath, 'utf8');

// Normalize line endings to LF
code = code.replace(/\r\n/g, '\n');

// =========================================================================
// 1. UPDATE updateOrderItemQty TO ACCURATELY COUNT CRATES & UPDATE LIVE
// =========================================================================

const oldUpdateQtyRegex = /updateOrderItemQty\(productId, shift, val\) \{[\s\S]*?if \(amtEl\) amtEl\.textContent = '₹' \+ grandAmt\.toFixed\(2\);\s*\}/;

const newUpdateQty = `updateOrderItemQty(productId, shift, val) {
    if (!this.orderState.items[productId]) {
      this.orderState.items[productId] = { morning: 0, evening: 0 };
    }
    const num = parseFloat(val) || 0;
    this.orderState.items[productId][shift] = num;

    const m = parseFloat(this.orderState.items[productId].morning) || 0;
    const e = parseFloat(this.orderState.items[productId].evening) || 0;
    const p = this.products.find(x => x.id === productId);
    const lineEl = document.getElementById('order-line-total-' + productId);
    const crateEl = document.getElementById('order-line-crates-' + productId);
    const perCrate = (p && p.qty) ? parseFloat(p.qty) : 24;
    const totalLineQty = m + e;
    const totalLineCrates = (totalLineQty / perCrate);

    if (lineEl && p) {
      lineEl.textContent = '₹' + (totalLineQty * p.rate).toFixed(2);
    }
    if (crateEl) {
      crateEl.textContent = totalLineCrates > 0 ? '(' + totalLineCrates.toFixed(1) + ' કેરેટ)' : '';
    }

    let grandAmt = 0, grandQty = 0, grandCrates = 0;
    this.products.forEach(prod => {
      const itm = this.orderState.items[prod.id] || { morning: 0, evening: 0 };
      const q = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      const cCap = parseFloat(prod.qty) || 24;
      grandQty += q;
      grandAmt += (q * prod.rate);
      grandCrates += (q / cCap);
    });

    const amtEl = document.getElementById('order-grand-total-amt');
    const qtyEl = document.getElementById('order-grand-total-qty');
    if (amtEl) amtEl.textContent = '₹' + grandAmt.toFixed(2);
    if (qtyEl) {
      qtyEl.innerHTML = grandQty.toFixed(1) + ' Litres • <strong>' + grandCrates.toFixed(1) + ' Crates (કેરેટ)</strong>';
    }
  }`;

if (oldUpdateQtyRegex.test(code)) {
  code = code.replace(oldUpdateQtyRegex, newUpdateQty);
  console.log('✅ updateOrderItemQty updated with live crate counting');
} else {
  console.log('⚠️ oldUpdateQtyRegex did not match');
}

// =========================================================================
// 2. UPDATE renderOrder GRAND TOTAL BAR & PRODUCTS LIST (SHOW CRATES PER LINE & IN TOTAL)
// =========================================================================

// Calculate grandTotalCrates in renderOrder
const oldRenderOrderInit = `    const selectedMember = this.membersCache.find(m => String(m.id) === String(this.orderState.selectedMemberId)) || this.membersCache[0];
    let grandTotalAmt = 0, grandTotalQty = 0;

    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const q = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      grandTotalQty += q;
      grandTotalAmt += (q * p.rate);
    });`;

const newRenderOrderInit = `    const selectedMember = this.membersCache.find(m => String(m.id) === String(this.orderState.selectedMemberId)) || this.membersCache[0];
    let grandTotalAmt = 0, grandTotalQty = 0, grandTotalCrates = 0;

    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const q = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      const cCap = parseFloat(p.qty) || 24;
      grandTotalQty += q;
      grandTotalAmt += (q * p.rate);
      grandTotalCrates += (q / cCap);
    });`;

if (code.includes(oldRenderOrderInit)) {
  code = code.replace(oldRenderOrderInit, newRenderOrderInit);
  console.log('✅ renderOrder grandTotalCrates initialization added');
}

// Update line item crate display in renderOrder
const oldOrderLineTotal = `<span id="order-line-total-\${p.id}" class="text-[#0860BC] font-black">₹\${lineTotal.toFixed(2)}</span>`;
const newOrderLineTotal = `<span id="order-line-total-\${p.id}" class="text-[#0860BC] font-black">₹\${lineTotal.toFixed(2)}</span>
                      <span id="order-line-crates-\${p.id}" class="text-amber-800 font-bold text-[10.5px]">\${(mQty + eQty) > 0 ? '(' + ((mQty + eQty) / (p.qty || 24)).toFixed(1) + ' કેરેટ)' : ''}</span>`;

if (code.includes(oldOrderLineTotal)) {
  code = code.replace(oldOrderLineTotal, newOrderLineTotal);
  console.log('✅ Added crate count to each product row in order screen');
}

// Update Grand Total Bar in renderOrder with exact IDs and Crates display
const oldGrandTotalBar = `        <!-- Grand Total Bar (After Products List - Clean Natural Flow) -->
        <div class="mt-6 mb-12 p-4 rounded-3xl shadow-xl flex items-center justify-between text-white" style="background: linear-gradient(135deg, #0860BC, #0070EB);">
          <div>
            <div class="text-[11px] font-bold text-sky-200 uppercase tracking-wider">કુલ ઓર્ડર રકમ (GRAND TOTAL)</div>
            <div class="text-2xl sm:text-3xl font-black text-white leading-tight">₹\${grandTotalAmt.toFixed(2)}</div>
            <div class="text-[10px] text-sky-100 font-bold mt-0.5">\${grandTotalQty.toFixed(1)} Litres Total</div>
          </div>
          <button onclick="app.handleSaveOrderAndGenerateInvoice()" class="px-5 py-3 bg-white text-[#0070EB] hover:bg-sky-50 font-black rounded-2xl shadow-lg active:scale-95 transition flex items-center space-x-1.5 text-xs sm:text-sm">
            <span>📄 સેવ & બિલ બનાવો</span>
          </button>
        </div>`;

const newGrandTotalBar = `        <!-- Grand Total Bar (Image 1 Style with Live Crate Counting) -->
        <div class="mt-6 mb-12 p-4 rounded-3xl shadow-xl flex items-center justify-between text-white" style="background: linear-gradient(135deg, #0860BC, #0070EB);">
          <div>
            <div class="text-[11px] font-bold text-sky-200 uppercase tracking-wider">કુલ ઓર્ડર રકમ (GRAND TOTAL)</div>
            <div id="order-grand-total-amt" class="text-2xl sm:text-3xl font-black text-white leading-tight">₹\${grandTotalAmt.toFixed(2)}</div>
            <div id="order-grand-total-qty" class="text-[11px] text-sky-100 font-bold mt-0.5">
              \${grandTotalQty.toFixed(1)} Litres • <strong>\${grandTotalCrates.toFixed(1)} Crates (કેરેટ)</strong>
            </div>
          </div>
          <button onclick="app.handleSaveOrderAndGenerateInvoice()" class="px-5 py-3 bg-white text-[#0070EB] hover:bg-sky-50 font-black rounded-2xl shadow-lg active:scale-95 transition flex items-center space-x-1.5 text-xs sm:text-sm">
            <span>📄 સેવ & બિલ બનાવો</span>
          </button>
        </div>`;

if (code.includes(oldGrandTotalBar)) {
  code = code.replace(oldGrandTotalBar, newGrandTotalBar);
  console.log('✅ Grand Total Bar updated with Crate counting and live element IDs');
}

// =========================================================================
// 3. TAX INVOICE: THREE FIELDS (TOTAL, JAMA, BAKI) + 100% PAYMENT CLEAR
// =========================================================================

// Replace the 4-cell summary table with the EXACT 3-FIELD TABLE requested by user
const oldInvoiceTableRegex = /<!-- JAMA \/ BAKI PAYMENT SUMMARY TABLE -->[\s\S]*?<\/table>/;

const newInvoiceThreeFieldsTable = `<!-- EXACT 3 FIELDS: TOTAL, JAMA, BAKI (IMAGE 2 ENHANCEMENT) -->
        <table style="width: 100%; border-collapse: collapse; font-size: 11px; border-bottom: 1.5px solid #000000; background: #ffffff; position: relative; z-index: 1;">
          <thead>
            <tr style="background: #f8fafc; border-bottom: 1.5px solid #000000; font-weight: 900; text-align: center; font-size: 11px;">
              <th style="padding: 9px 10px; width: 33.33%; border-right: 1.5px solid #000000; color: #0860BC;">૧. કુલ રકમ (TOTAL AMOUNT)</th>
              <th style="padding: 9px 10px; width: 33.33%; border-right: 1.5px solid #000000; color: #16a34a;">૨. જમા રકમ (JAMA / PAID)</th>
              <th style="padding: 9px 10px; width: 33.33%; color: \${netBaki > 0 ? '#dc2626' : '#16a34a'};">૩. બાકી રકમ (BAKI / NET DUE)</th>
            </tr>
          </thead>
          <tbody>
            <tr style="text-align: center; font-weight: 900;">
              <td style="padding: 12px 10px; border-right: 1.5px solid #000000; font-size: 15px; color: #0860BC; background: #f0f9ff;">
                ₹\${totalPayable.toFixed(2)}
                <div style="font-size: 9.5px; font-weight: 700; color: #64748b; margin-top: 3px;">
                  આજનું બિલ: ₹\${todayBill.toFixed(2)}\${prevBal > 0 ? ' + અગાઉ: ₹' + prevBal.toFixed(2) : ''}
                </div>
              </td>
              <td style="padding: 12px 10px; border-right: 1.5px solid #000000; font-size: 15px; color: #16a34a; background: #f0fdf4;">
                ₹\${jamaAmt.toFixed(2)}
                <div style="font-size: 9.5px; font-weight: 800; color: #15803d; margin-top: 3px;">
                  \${jamaAmt >= totalPayable && totalPayable > 0 ? '✓ ૧૦૦% ચૂકવેલ' : (jamaAmt > 0 ? 'અંશતઃ જમા' : 'જમા: ₹0.00')}
                </div>
              </td>
              <td style="padding: 12px 10px; font-size: 15px; color: \${netBaki > 0 ? '#dc2626' : '#16a34a'}; background: \${netBaki > 0 ? '#fef2f2' : '#ecfdf5'};">
                ₹\${netBaki > 0 ? netBaki.toFixed(2) : '0.00'}
                <div style="font-size: 9.5px; font-weight: 900; color: \${netBaki > 0 ? '#b91c1c' : '#15803d'}; margin-top: 3px;">
                  \${netBaki <= 0 ? '🟢 ૧૦૦% સંપૂર્ણ ચૂકતે (CLEAR)' : '🔴 બાકી રકમ'}
                </div>
              </td>
            </tr>
          </tbody>
        </table>`;

if (oldInvoiceTableRegex.test(code)) {
  code = code.replace(oldInvoiceTableRegex, newInvoiceThreeFieldsTable);
  console.log('✅ Replaced 4-cell invoice table with exact 3 fields (Total, Jama, Baki)');
} else {
  console.log('⚠️ oldInvoiceTableRegex did not match');
}

// Update renderViewInvoiceModal to calculate jamaAmount and prevBalance accurately
const oldRenderInvoiceModalRegex = /renderViewInvoiceModal\(memberId = null\) \{[\s\S]*?const invoiceHtml = this\.generateA4InvoiceHtml\(member, activeItems, totalAmt, totalQty, invNum\);/;

const newRenderInvoiceModal = `renderViewInvoiceModal(memberId = null, customJama = null) {
    const member = (memberId ? this.membersCache.find(m => String(m.id) === String(memberId)) : this.membersCache[0]) || {
      id: 1,
      member_code: 'MEM-001',
      full_name: 'Customer',
      mobile: '',
      balance: 0,
      village: 'Navagam'
    };
    const memberOrders = (this.ordersCache || []).filter(o => String(o.member_id) === String(member.id));
    
    let activeItems = [];
    if (memberOrders.length > 0) {
      activeItems = memberOrders.map(o => ({
        nameGu: o.product_name,
        nameEn: o.product_name,
        qty: o.quantity,
        rate: o.rate,
        amount: o.amount,
        fat: o.fat || 4.5,
        snf: o.snf || 8.5,
        shiftNote: o.session === 'morning' ? 'Morning: 1L' : 'Evening: 1L'
      }));
    } else {
      activeItems = [
        { nameGu: 'TAAZA 500X24 ML', nameEn: 'Taaza 500ml', qty: 4.0, rate: 29.0, amount: 116.0, fat: 4.0, snf: 8.5, shiftNote: 'Morning: 1L' },
        { nameGu: 'GOLD 500X24 ML', nameEn: 'Gold 500ml', qty: 24.0, rate: 35.0, amount: 840.0, fat: 6.5, snf: 9.0, shiftNote: 'Morning: 1L' }
      ];
    }

    let totalAmt = 0, totalQty = 0;
    activeItems.forEach(it => { totalAmt += it.amount; totalQty += it.qty; });

    const invNum = "INV-" + Math.floor(100 + Math.random() * 900);

    // Auto-calculate Jama and Baki dynamically
    const memBal = parseFloat(member.balance || 0);
    let prevBal = 0;
    let jamaAmt = 0;

    if (customJama !== null) {
      jamaAmt = parseFloat(customJama) || 0;
      prevBal = Math.max(0, memBal);
    } else if (memBal <= 0) {
      // Customer has paid in full or has advance!
      jamaAmt = totalAmt + Math.abs(memBal);
      prevBal = 0;
    } else if (memBal < totalAmt) {
      // Partial payment has been made
      jamaAmt = totalAmt - memBal;
      prevBal = 0;
    } else {
      // Balance is greater or equal
      prevBal = memBal - totalAmt;
      if (prevBal < 0) prevBal = 0;
      jamaAmt = parseFloat(member.last_jama || 0);
    }

    const invoiceHtml = this.generateA4InvoiceHtml(member, activeItems, totalAmt, totalQty, invNum, null, prevBal, jamaAmt);`;

if (oldRenderInvoiceModalRegex.test(code)) {
  code = code.replace(oldRenderInvoiceModalRegex, newRenderInvoiceModal);
  console.log('✅ renderViewInvoiceModal updated to compute Jama and Baki dynamically');
} else {
  console.log('⚠️ oldRenderInvoiceModalRegex did not match');
}

// Add direct payment button to Invoice modal toolbar
const oldInvoiceToolbarButtons = `<div class="flex items-center space-x-1.5">
            <button onclick="app.downloadInvoicePdf('printable-invoice-content', '\${invNum}_\${member.full_name}.pdf')" class="px-3 py-1.5 bg-[#0860BC] hover:bg-[#064a93] text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition">
              <span>📄 PDF</span>
            </button>`;

const newInvoiceToolbarButtons = `<div class="flex items-center space-x-1.5">
            <button onclick="app.openPaymentModal(\${member.id})" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition" title="ચુકવણી જમા કરો (Add Money / Pay)">
              <span>💰 ચુકવણી / જમા</span>
            </button>
            <button onclick="app.downloadInvoicePdf('printable-invoice-content', '\${invNum}_\${member.full_name}.pdf')" class="px-3 py-1.5 bg-[#0860BC] hover:bg-[#064a93] text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition">
              <span>📄 PDF</span>
            </button>`;

if (code.includes(oldInvoiceToolbarButtons)) {
  code = code.replace(oldInvoiceToolbarButtons, newInvoiceToolbarButtons);
  console.log('✅ Added direct Payment/Jama button to Tax Invoice modal toolbar');
}

// Store last_jama on payment submit
const oldPaymentSaveLine = `m.balance = prevBal - val;
    this.saveMembersToStorage();`;
const newPaymentSaveLine = `m.balance = prevBal - val;
    m.last_jama = val;
    this.saveMembersToStorage();`;

if (code.includes(oldPaymentSaveLine)) {
  code = code.replace(oldPaymentSaveLine, newPaymentSaveLine);
  console.log('✅ Stored last_jama on member on payment submit');
}

fs.writeFileSync(appJsPath, code, 'utf8');
console.log('Frontend code updated successfully.');
