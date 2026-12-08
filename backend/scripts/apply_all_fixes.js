const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

console.log('Original code length:', code.length);

// 1. BILLS & PAYMENTS: Show only Baki in red, never show Jama in cards, never show hisab sarbhar (0)
const oldBillsCard = `                    <div class="mt-1.5 flex items-center flex-wrap gap-1.5">
                      \${hasBaki ? \`
                        <span class="px-2.5 py-1 rounded-lg text-[14px] sm:text-[15px] font-black bg-rose-100 text-rose-700 border border-rose-300">
                          🔴 બાકી: ₹\${finalBaki.toFixed(2)}
                        </span>
                        \${finalJama > 0 ? \`
                          <span class="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            જમા: ₹\${finalJama.toFixed(2)}
                          </span>
                        \` : ''}
                      \` : (custTotalBill > 0 ? \`
                        <span class="px-2.5 py-1 rounded-lg text-[14px] sm:text-[15px] font-black bg-emerald-50 text-emerald-800 border border-emerald-300">
                          🟢 જમા: ₹\${(finalJama > 0 ? finalJama : custTotalBill).toFixed(2)}
                        </span>
                      \` : \`
                        <span class="px-2.5 py-1 rounded-lg text-[14px] sm:text-[15px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                          🟢 હિસાબ સરભર (₹0)
                        </span>
                      \`)}
                    </div>`;

const newBillsCard = `                    \${hasBaki ? \`
                      <div class="mt-1.5 flex items-center flex-wrap gap-1.5">
                        <span class="px-2.5 py-1 rounded-lg text-[14px] sm:text-[15px] font-black bg-rose-100 text-rose-700 border border-rose-300">
                          🔴 બાકી: ₹\${finalBaki.toFixed(2)}
                        </span>
                      </div>
                    \` : ''}`;

if (code.includes(oldBillsCard)) {
  code = code.replace(oldBillsCard, newBillsCard);
  console.log('✓ Replaced Bills & Payments customer card to show only Baki');
} else {
  console.warn('✗ oldBillsCard not found');
}

// 2. HOME SCREEN S & B BUTTONS: Filter by customer shift
const oldHomeCenterBoxes = `            <!-- Center: Independent Morning (S) and Evening (B) Status Boxes -->
            <div class="flex items-center space-x-1.5 px-1 flex-shrink-0">
              <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'morning')" class="\${morningBoxClass}" title="\${status.hasMorning ? 'સવાર ઓર્ડર બુક થયેલ છે (Morning Ordered - Blue)' : 'સવાર ઓર્ડર બાકી (Morning Not Ordered - White)'}">
                સ
              </button>
              <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'evening')" class="\${eveningBoxClass}" title="\${status.hasEvening ? 'સાંજ ઓર્ડર બુક થયેલ છે (Evening Ordered - Green)' : 'સાંજ ઓર્ડર બાકી (Evening Not Ordered - White)'}">
                બ
              </button>
            </div>`;

const newHomeCenterBoxes = `            <!-- Center: Morning (S) and Evening (B) Status Boxes (Strictly Filtered by Customer Shift) -->
            <div class="flex items-center space-x-1.5 px-1 flex-shrink-0">
              \${(this.getCustomerShift(m) === 'સ' || this.getCustomerShift(m) === 'both') ? \`
                <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'morning')" class="\${morningBoxClass}" title="\${status.hasMorning ? 'સવાર ઓર્ડર બુક થયેલ છે (Morning Ordered - Blue)' : 'સવાર ઓર્ડર બાકી (Morning Not Ordered - White)'}">
                  સ
                </button>
              \` : ''}
              \${(this.getCustomerShift(m) === 'બ' || this.getCustomerShift(m) === 'both') ? \`
                <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'evening')" class="\${eveningBoxClass}" title="\${status.hasEvening ? 'સાંજ ઓર્ડર બુક થયેલ છે (Evening Ordered - Green)' : 'સાંજ ઓર્ડર બાકી (Evening Not Ordered - White)'}">
                  બ
                </button>
              \` : ''}
            </div>`;

if (code.includes(oldHomeCenterBoxes)) {
  code = code.replace(oldHomeCenterBoxes, newHomeCenterBoxes);
  console.log('✓ Replaced Home Screen S & B boxes with shift filtering');
} else {
  console.warn('✗ oldHomeCenterBoxes not found');
}

// 3. ORDER SCREEN BUTTONS & AUTO-HOME NAVIGATION
const oldDirectSave = `    this.resetOrderInputsInPlace();
    this.showToast('✅ બિલ અને ઓર્ડર સફળતાપૂર્વક સાચવવામાં આવ્યો (Saved Successfully)!', 'success');

    if (document.getElementById('home-customers-list-wrapper')) {
      this.filterHomeCustomers();
    }
    if (document.getElementById('customers-list-wrapper')) {
      this.filterCustomers();
    }`;

const newDirectSave = `    this.resetOrderInputsInPlace();
    this.showToast('✅ બિલ અને ઓર્ડર સફળતાપૂર્વક સાચવવામાં આવ્યો (Saved Successfully)!', 'success');

    if (document.getElementById('home-customers-list-wrapper')) {
      this.filterHomeCustomers();
    }
    if (document.getElementById('customers-list-wrapper')) {
      this.filterCustomers();
    }

    // Automatically navigate back to Home Screen
    this.navigate('dashboard');`;

if (code.includes(oldDirectSave)) {
  code = code.replace(oldDirectSave, newDirectSave);
  console.log('✓ Added navigate to dashboard on direct save');
} else {
  console.warn('✗ oldDirectSave not found');
}

// 4. ORDER SCREEN BUTTONS: Horizontal grid matching Screenshot 3
const oldOrderButtons = `            <div class="flex items-center space-x-2 flex-wrap">
              <button type="button" onclick="app.handleDirectSaveOrder()" class="px-3.5 py-2.5 bg-[#0860BC] hover:bg-[#064a93] text-white font-black rounded-xl shadow-md active:scale-95 transition flex items-center space-x-1 text-xs sm:text-sm cursor-pointer" title="Save Bill into Database & Firebase">
                <span>💾</span><span>SAVE</span>
              </button>
              <button type="button" onclick="app.handleDirectDownloadPdf()" class="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl shadow-md active:scale-95 transition flex items-center space-x-1 text-xs sm:text-sm cursor-pointer" title="Download Order Invoice PDF">
                <span class="inline-flex items-center mr-0.5 text-[#93C5FD]">\${this.getIconSvg('download', 18, 'currentColor')}</span><span>DOWNLOAD PDF</span>
              </button>
              <button type="button" onclick="app.handleDirectSharePdf()" class="px-3.5 py-2.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-black rounded-xl shadow-md active:scale-95 transition flex items-center space-x-1 text-xs sm:text-sm cursor-pointer" title="Share Order Invoice PDF">
                <span class="inline-flex items-center mr-0.5 text-[#93C5FD]">\${this.getIconSvg('share', 18, 'currentColor')}</span><span>SHARE</span>
              </button>
            </div>`;

const newOrderButtons = `            <div class="grid grid-cols-3 gap-2 w-full mt-1">
              <button type="button" onclick="app.handleDirectSaveOrder()" class="py-3 px-2 bg-[#0860BC] hover:bg-[#064a93] text-white font-black rounded-xl shadow-md active:scale-95 transition flex items-center justify-center space-x-1 text-xs sm:text-sm cursor-pointer" title="Save Bill into Database & Firebase">
                <span>💾</span><span>SAVE</span>
              </button>
              <button type="button" onclick="app.handleDirectDownloadPdf()" class="py-3 px-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl shadow-md active:scale-95 transition flex items-center justify-center space-x-1 text-xs sm:text-sm cursor-pointer" title="Download Order Invoice PDF">
                <span class="inline-flex items-center mr-1">\${this.getIconSvg('download', 17, '#ffffff')}</span><span>DOWNLOAD PDF</span>
              </button>
              <button type="button" onclick="app.handleDirectSharePdf()" class="py-3 px-2 bg-[#22C55E] hover:bg-[#16a34a] text-white font-black rounded-xl shadow-md active:scale-95 transition flex items-center justify-center space-x-1 text-xs sm:text-sm cursor-pointer" title="Share Order Invoice PDF">
                <span class="inline-flex items-center mr-1">\${this.getIconSvg('share', 17, '#ffffff')}</span><span>SHARE</span>
              </button>
            </div>`;

if (code.includes(oldOrderButtons)) {
  code = code.replace(oldOrderButtons, newOrderButtons);
  console.log('✓ Updated Order screen buttons to 3-column horizontal grid');
} else {
  console.warn('✗ oldOrderButtons not found');
}

// 5. ORDERS PAGE LIVE ORDER COUNT (Fix active list filter)
const oldOrdersFilter = `    // 1. ACTIVE ORDERS: Strictly ONLY current business day orders that are NOT archived and NOT completed
    const activeList = allOrders.filter(o => (o.date === todayDate) && !o.is_archived && o.status !== 'completed' && o.status !== 'cancelled');

    // 2. ORDER HISTORY: All previous-day orders, archived orders, and completed orders permanently preserved
    const historyList = allOrders.filter(o => o.is_archived || (o.date && o.date < todayDate) || o.status === 'completed' || o.status === 'cancelled');`;

const newOrdersFilter = `    // 1. ACTIVE ORDERS: Strictly ALL orders for current business day that are NOT archived and NOT cancelled
    const activeList = allOrders.filter(o => (o.date === todayDate) && !o.is_archived && o.status !== 'cancelled' && o.is_deleted !== 1 && o.is_deleted !== true);

    // 2. ORDER HISTORY: All previous-day orders, archived orders, and cancelled orders permanently preserved
    const historyList = allOrders.filter(o => o.is_archived || (o.date && o.date < todayDate) || o.status === 'cancelled');`;

if (code.includes(oldOrdersFilter)) {
  code = code.replace(oldOrdersFilter, newOrdersFilter);
  console.log('✓ Updated Orders Page activeList filter to include completed orders of today');
} else {
  console.warn('✗ oldOrdersFilter not found');
}

// 6. PDF REPORT GENERATOR: Expand all products and add original Amrit Logo
const oldReportHeader = `            <div style="width: 48px; height: 48px; border-radius: 12px; background: #0860BC; display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 2px 6px rgba(8,96,188,0.25);">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 2h8"/>
                <path d="M9 2v3h6V2"/>
                <path d="M7 8l1.5-3h7L17 8"/>
                <rect x="5" y="8" width="14" height="13" rx="2"/>
                <path d="M12 11v6"/>
                <path d="M9 14h6"/>
              </svg>
            </div>`;

const newReportHeader = `            <div style="width: 48px; height: 48px; border-radius: 12px; background: #ffffff; border: 1.5px solid #0860BC; display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 2px 6px rgba(8,96,188,0.25); overflow: hidden; padding: 2px;">
              <img src="images/logo.png" alt="Amrit Logo" width="44" height="44" style="width: 44px !important; height: 44px !important; max-width: 44px !important; max-height: 44px !important; object-fit: contain;" onerror="this.src='/images/logo.png'">
            </div>`;

if (code.includes(oldReportHeader)) {
  code = code.replace(oldReportHeader, newReportHeader);
  console.log('✓ Added original AMRIT brand logo to PDF report header');
} else {
  console.warn('✗ oldReportHeader not found');
}

// 7. EXPAND ALL PRODUCTS IN OFFICIAL REPORT
const oldReportLoop = `    let rowsHtml = '';
    orders.forEach((o, idx) => {
      const p = (this.products || []).find(x => x.id === o.product_id || x.nameGu === o.product_name) || {};
      const baseQty = parseFloat(o.baseQuantity || o.base_quantity || this.getProductBaseQty(p) || 1);
      const mult = parseFloat(o.orderMultiplier || o.order_multiplier || 1);
      const finalQty = parseFloat(o.finalQuantity || o.final_quantity || o.quantity || (mult * baseQty));
      const rate = parseFloat(o.rate || p.rate || 0);
      const amt = parseFloat(o.amount || (finalQty * rate));

      totalQty += finalQty;
      totalAmt += amt;

      const custMem = (this.membersCache || []).find(m => m.full_name === o.member_name || m.nameGu === o.member_name || String(m.id) === String(o.member_id));
      const memShift = this.getCustomerShift(custMem);
      let shiftText = '';
      if (o.session === 'morning' || memShift === 'સ') {
        shiftText = '☀️ સવાર';
      } else if (o.session === 'evening' || memShift === 'બ') {
        shiftText = '🌙 સાંજ';
      } else {
        shiftText = '☀️🌙 સ+બ';
      }

      const bg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
      const orderNo = o.order_no || ('ORD-' + String(o.id).slice(-6));

      rowsHtml += \`
        <tr style="background: \${bg}; border-bottom: 1px solid #cbd5e1; page-break-inside: avoid; break-inside: avoid;">
          <td style="padding: 7px 4px; text-align: center; border-right: 1px solid #cbd5e1; font-weight: 700; font-size: 9.5px; color: #475569;">\${idx + 1}</td>
          <td style="padding: 7px 6px; border-right: 1px solid #cbd5e1; font-size: 9.5px; font-weight: 700; color: #0860BC; text-align: center;">\${orderNo}</td>
          <td style="padding: 7px 8px; border-right: 1px solid #cbd5e1;">
            <div style="font-weight: 800; font-size: 10.5px; color: #0f172a;">\${o.member_name || 'Customer'}</div>
            <div style="font-size: 8.5px; font-weight: 700; color: #64748b;">\${o.member_code ? '#' + o.member_code : ''}</div>
          </td>
          <td style="padding: 7px 6px; text-align: center; border-right: 1px solid #cbd5e1; font-size: 9.5px; font-weight: 700; color: #334155;">\${o.date || today}</td>
          <td style="padding: 7px 8px; border-right: 1px solid #cbd5e1; font-weight: 800; font-size: 10px; color: #0f172a;">\${o.product_name || 'Milk Product'}</td>
          <td style="padding: 7px 6px; text-align: center; border-right: 1px solid #cbd5e1; font-weight: 800; font-size: 10px; color: #475569;">\${baseQty}</td>
          <td style="padding: 7px 6px; text-align: center; border-right: 1px solid #cbd5e1; font-weight: 900; font-size: 10px; color: #0284c7;">\${mult}</td>
          <td style="padding: 7px 6px; text-align: center; border-right: 1px solid #cbd5e1; font-weight: 900; font-size: 10.5px; color: #0860BC;">\${finalQty} Qty</td>
          <td style="padding: 7px 6px; text-align: right; border-right: 1px solid #cbd5e1; font-size: 10px; font-weight: 700; color: #334155;">₹\${rate.toFixed(2)}</td>
          <td style="padding: 7px 8px; text-align: right; border-right: 1px solid #cbd5e1; font-weight: 900; font-size: 10.5px; color: #15803d;">₹\${amt.toFixed(2)}</td>
          <td style="padding: 7px 6px; text-align: center; border-right: 1px solid #cbd5e1; font-size: 9px; font-weight: 700; color: #334155;">\${shiftText}</td>
          <td style="padding: 7px 6px; text-align: center; font-size: 9px; font-weight: 800; color: #166534;">\${o.status === 'active' ? 'સક્રિય' : (o.status || 'પૂર્ણ')}</td>
        </tr>
      \`;
    });`;

const newReportLoop = `    let rowsHtml = '';
    let rowNum = 1;
    orders.forEach((o) => {
      const items = (o.items && Array.isArray(o.items) && o.items.length > 0) ? o.items : [o];

      const custMem = (this.membersCache || []).find(m => m.full_name === o.member_name || m.nameGu === o.member_name || String(m.id) === String(o.member_id));
      const memShift = this.getCustomerShift(custMem);
      let shiftText = '';
      if (o.session === 'morning' || memShift === 'સ') {
        shiftText = '☀️ સવાર';
      } else if (o.session === 'evening' || memShift === 'બ') {
        shiftText = '🌙 સાંજ';
      } else {
        shiftText = '☀️🌙 સ+બ';
      }
      const orderNo = o.order_no || ('ORD-' + String(o.id).slice(-6));

      items.forEach((item) => {
        const p = (this.products || []).find(x => x.id === (item.productId || item.product_id) || x.nameGu === (item.productName || item.product_name)) || {};
        const baseQty = parseFloat(item.baseQuantity || item.base_quantity || this.getProductBaseQty(p) || 24);
        const mult = parseFloat(item.orderMultiplier || item.multiplier || item.order_multiplier || 1);
        const finalQty = parseFloat(item.finalQuantity || item.quantity || item.qty || (mult * baseQty));
        const rate = parseFloat(item.rate || item.unitPrice || p.rate || 0);
        const amt = parseFloat(item.amount || item.totalAmount || (finalQty * rate));
        const prodName = item.productName || item.nameGu || item.product_name || p.nameGu || 'Milk Product';

        totalQty += finalQty;
        totalAmt += amt;

        const bg = (rowNum % 2 === 0) ? '#ffffff' : '#f8fafc';

        rowsHtml += \`
          <tr style="background: \${bg}; border-bottom: 1px solid #cbd5e1; page-break-inside: avoid; break-inside: avoid;">
            <td style="padding: 7px 4px; text-align: center; border-right: 1px solid #cbd5e1; font-weight: 700; font-size: 9.5px; color: #475569;">\${rowNum++}</td>
            <td style="padding: 7px 6px; border-right: 1px solid #cbd5e1; font-size: 9.5px; font-weight: 700; color: #0860BC; text-align: center;">\${orderNo}</td>
            <td style="padding: 7px 8px; border-right: 1px solid #cbd5e1;">
              <div style="font-weight: 800; font-size: 10.5px; color: #0f172a;">\${o.member_name || 'Customer'}</div>
              <div style="font-size: 8.5px; font-weight: 700; color: #64748b;">\${o.member_code ? '#' + o.member_code : ''}</div>
            </td>
            <td style="padding: 7px 6px; text-align: center; border-right: 1px solid #cbd5e1; font-size: 9.5px; font-weight: 700; color: #334155;">\${o.date || today}</td>
            <td style="padding: 7px 8px; border-right: 1px solid #cbd5e1; font-weight: 800; font-size: 10px; color: #0f172a;">\${prodName}</td>
            <td style="padding: 7px 6px; text-align: center; border-right: 1px solid #cbd5e1; font-weight: 800; font-size: 10px; color: #475569;">\${baseQty}</td>
            <td style="padding: 7px 6px; text-align: center; border-right: 1px solid #cbd5e1; font-weight: 900; font-size: 10px; color: #0284c7;">\${mult}</td>
            <td style="padding: 7px 6px; text-align: center; border-right: 1px solid #cbd5e1; font-weight: 900; font-size: 10.5px; color: #0860BC;">\${finalQty} Qty</td>
            <td style="padding: 7px 6px; text-align: right; border-right: 1px solid #cbd5e1; font-size: 10px; font-weight: 700; color: #334155;">₹\${rate.toFixed(2)}</td>
            <td style="padding: 7px 8px; text-align: right; border-right: 1px solid #cbd5e1; font-weight: 900; font-size: 10.5px; color: #15803d;">₹\${amt.toFixed(2)}</td>
            <td style="padding: 7px 6px; text-align: center; border-right: 1px solid #cbd5e1; font-size: 9px; font-weight: 700; color: #334155;">\${shiftText}</td>
            <td style="padding: 7px 6px; text-align: center; font-size: 9px; font-weight: 800; color: #166534;">\${o.status === 'active' ? 'સક્રિય' : (o.status || 'પૂર્ણ')}</td>
          </tr>
        \`;
      });
    });`;

if (code.includes(oldReportLoop)) {
  code = code.replace(oldReportLoop, newReportLoop);
  console.log('✓ Expanded all order items in generateOfficialReportHtml');
} else {
  console.warn('✗ oldReportLoop not found');
}

// 8. UPDATE PRODUCT NAME STRINGS TO NEVER SHOW '+ more'
const oldProdStr1 = `product_name: items.length === 1 ? items[0].productName : \`\${items.length} Products (\${items[0].productName} + \${items.length - 1} more)\`,`;
const newProdStr1 = `product_name: items.map(it => it.productName).join(', '),`;

const oldProdStr2 = `product_name: selectedItems.length === 1 ? selectedItems[0].productName : \`\${selectedItems.length} Products (\${selectedItems[0].productName} + \${selectedItems.length - 1} more)\`,`;
const newProdStr2 = `product_name: selectedItems.map(it => it.productName).join(', '),`;

if (code.includes(oldProdStr1)) {
  code = code.replace(oldProdStr1, newProdStr1);
  console.log('✓ Replaced oldProdStr1');
}
if (code.includes(oldProdStr2)) {
  code = code.replace(oldProdStr2, newProdStr2);
  console.log('✓ Replaced oldProdStr2');
}

fs.writeFileSync('frontend/public/app.js', code, 'utf8');
console.log('Successfully wrote updated frontend/public/app.js');
