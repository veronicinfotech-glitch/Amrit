const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
const androidAppJsPath = path.join(__dirname, '../../android-app/app/src/main/assets/app.js');

let content = fs.readFileSync(appJsPath, 'utf8');

// =========================================================================
// 1. REMOVE GREEN BUTTON FROM CUSTOMER HEADER (Image 1)
// =========================================================================
const oldCustHeaderBtnRegex = /<button onclick="app\.openAddMemberModal\(\)" title="Add Customer" class="px-2\.5 py-1\.5 rounded-full bg-emerald-500 hover:bg-emerald-600 border border-emerald-300 text-white text-xs font-bold flex items-center space-x-1 shadow transition active:scale-95">\s*<span>\+ \$\{this\.getT\('addCustomer'\) \|\| \(this\.lang === 'en' \? 'New Customer' : \(this\.lang === 'hi' \? 'नया ग्राहक' : 'નવો કસ્ટમર'\)\)\}<\/span>\s*<\/button>/;

if (oldCustHeaderBtnRegex.test(content)) {
  content = content.replace(oldCustHeaderBtnRegex, '');
  console.log('✓ 1. Removed green button from Customer page header');
} else {
  console.log('Notice: Customer header button already removed or different');
}

// =========================================================================
// 2. ORDER CARDS: DROPDOWN ON CUSTOMER CLICK + MATCH IMAGE 2 + ALL BUTTONS WORKING (Image 2 & 3)
// =========================================================================
const oldOrdersCardRegex = /wrapper\.innerHTML = sourceList\.map\(ord => \{[\s\S]*?<!-- Bottom Financial Summary: Paid & Remaining Baki -->[\s\S]*?<\/div>\s*<\/div>\s*`;\s*\}\)\.join\(''\);/;

const newOrdersCard = `wrapper.innerHTML = sourceList.map(ord => {
      const orderNo = ord.order_no || ord.orderId || ('ORD-' + ord.id);
      const items = (ord.items && Array.isArray(ord.items) && ord.items.length > 0)
        ? ord.items
        : [{
            productId: ord.product_id,
            productCode: '',
            productName: ord.product_name,
            quantity: ord.final_quantity || ord.quantity || 1,
            unitPrice: ord.rate || 0,
            totalPrice: ord.amount || 0
          }];
      const itemCount = items.length;
      const grandTotal = parseFloat(ord.grandTotal || ord.amount || 0);
      const paidAmount = parseFloat(ord.paidAmount || 0);
      const remainingBalance = parseFloat(ord.remainingBalance !== null && ord.remainingBalance !== undefined ? ord.remainingBalance : (grandTotal - paidAmount));
      const isExpanded = !!(this._expandedOrderCards && this._expandedOrderCards[ord.id]);
      const totalQty = items.reduce((s, it) => s + (parseFloat(it.quantity) || 0), 0);

      return \`
        <div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs hover:border-[#0860BC] transition space-y-2.5">
          <!-- Top Row: Customer Name & Single Bill Action Button (Clickable to toggle product dropdown) -->
          <div class="flex items-center justify-between pb-2 border-b border-slate-100 gap-2">
            <div class="min-w-0 flex-1 cursor-pointer group" onclick="app.toggleOrderCardExpand(\${ord.id})" title="\${this.lang === 'en' ? 'Click to show/hide products' : 'પ્રોડક્ટ્સ જોવા/છુપાવવા માટે ક્લિક કરો'}">
              <div class="flex items-center space-x-1.5 flex-wrap">
                <span class="font-black text-sm sm:text-base text-slate-900 group-hover:text-[#0860BC] transition truncate">\${ord.member_code ? (ord.member_code + ' ') : ''}\${ord.member_name || ord.customerName}</span>
              </div>
              <div class="flex items-center space-x-2 text-[10.5px] text-slate-500 font-semibold mt-0.5 flex-wrap">
                <span class="font-mono text-slate-700 font-bold">#\${orderNo}</span>
                <span>•</span>
                <span>\${ord.session === 'morning' ? (this.lang === 'en' ? 'Morning' : 'સવાર') : (ord.session === 'evening' ? (this.lang === 'en' ? 'Evening' : 'સાંજ') : (this.lang === 'en' ? 'Both' : 'બન્ને'))}</span>
                <span>•</span>
                <span>📅 \${ord.date || todayDate}</span>
              </div>
            </div>
            
            <!-- Bill Button -->
            <div class="flex items-center flex-shrink-0">
              <button onclick="app.renderViewInvoiceModal(\${ord.member_id}, '\${ord.id}')" class="px-3.5 py-1.5 bg-[#0860BC] hover:bg-[#064a93] text-white rounded-xl text-xs font-black shadow-xs active:scale-95 transition cursor-pointer flex items-center space-x-1.5" title="\${this.lang === 'en' ? 'View Bill' : 'બિલ જુઓ'}">
                <svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                <span>\${this.lang === 'en' ? 'Bill' : 'બિલ'}</span>
              </button>
            </div>
          </div>

          <!-- Product Count & Grand Total Banner (Clickable to toggle product dropdown) -->
          <div onclick="app.toggleOrderCardExpand(\${ord.id})" class="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100 transition">
            <div class="font-black text-slate-700 flex items-center space-x-1.5">
              <span>📦</span>
              <span>\${itemCount} \${this.lang === 'en' ? 'Products' : 'પ્રોડક્ટ્સ'}</span>
              <span class="text-slate-400 font-medium">(\${totalQty} Qty)</span>
            </div>
            <div class="text-right">
              <span class="text-[10px] text-slate-500 font-bold block">\${this.lang === 'en' ? 'Order Total' : 'કુલ ઓર્ડર રકમ'}</span>
              <span class="font-black text-sm text-[#0860BC]">₹\${grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <!-- Items List: Shows first 2 products or all when expanded -->
          <div class="space-y-1.5 text-xs">
            \${(isExpanded ? items : items.slice(0, 2)).map((it, itemIdx) => \`
              <div class="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-100 hover:bg-slate-50/80">
                <div class="min-w-0 pr-2 flex-1">
                  <div class="font-black text-slate-900 text-sm sm:text-base leading-snug truncate">\${it.productName || it.nameGu || 'Product'}</div>
                  <div class="text-xs text-slate-600 font-bold mt-0.5">
                    \${it.quantity} Qty × ₹\${parseFloat(it.unitPrice || it.rate || 0).toFixed(2)} = <span class="text-slate-900 font-black">₹\${parseFloat(it.totalPrice || it.amount || 0).toFixed(2)}</span>
                  </div>
                </div>
                <div class="flex items-center space-x-1.5 flex-shrink-0">
                  <button onclick="app.editOrderItemPrompt(\${ord.id}, \${itemIdx})" class="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg text-xs font-bold border border-amber-200 active:scale-95 transition" title="સુધારો (Edit)">✏️</button>
                  <button onclick="app.deleteOrderItemPrompt(\${ord.id}, \${itemIdx})" class="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-bold border border-rose-200 active:scale-95 transition" title="કાઢી નાખો (Delete)">🗑️</button>
                </div>
              </div>
            \`).join('')}

            \${items.length > 2 ? \`
              <div class="pt-0.5 text-center">
                <button type="button" onclick="event.stopPropagation(); app.toggleOrderCardExpand(\${ord.id})" class="text-[11.5px] font-black text-[#0860BC] hover:bg-sky-100 px-3.5 py-1.5 bg-sky-50 rounded-xl border border-sky-200 flex items-center justify-center mx-auto space-x-1 cursor-pointer active:scale-95 transition shadow-2xs">
                  <span>\${isExpanded ? '▲ ' + (this.lang === 'en' ? 'Collapse Details' : 'ઓછી પ્રોડક્ટ્સ જુઓ') : '▼ ' + (this.lang === 'en' ? \`View All \${items.length} Products\` : \`બધી \${items.length} પ્રોડક્ટ્સ જુઓ (\${items.length - 2} વધુ)\`)}</span>
                </button>
              </div>
            \` : ''}
          </div>

          <!-- Bottom Financial Summary: Paid, Remaining Baki & + જમા Button (Matching Image 2 Exactly) -->
          <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <div class="flex items-center space-x-3 text-xs font-bold">
              <span class="text-slate-700">\${this.lang === 'en' ? 'Paid: ' : 'જમા: '}<span class="text-emerald-700 font-black">₹\${paidAmount.toFixed(2)}</span></span>
              <span class="text-slate-700">\${this.lang === 'en' ? 'Remaining: ' : 'બાકી: '}<span class="font-black \${remainingBalance > 0 ? 'text-rose-600' : 'text-emerald-700'}">₹\${remainingBalance.toFixed(2)}</span></span>
            </div>
            <div class="flex items-center">
              <button onclick="app.openOrderPaymentModal(\${ord.id})" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-black rounded-xl shadow-xs transition cursor-pointer">
                + \${this.lang === 'en' ? 'Pay' : 'જમા'}
              </button>
            </div>
          </div>
        </div>
      \`;
    }).join('');`;

if (oldOrdersCardRegex.test(content)) {
  content = content.replace(oldOrdersCardRegex, newOrdersCard);
  console.log('✓ 2. Order card updated: click customer/summary to show dropdown, + જમા button on bottom, perfect match to Image 2');
} else {
  console.error('Error: oldOrdersCardRegex not matched');
  process.exit(1);
}

// =========================================================================
// 3. PRODUCT MANAGEMENT CARD: REMOVE LINE (IMAGE 5), LIGHT BLUE BUTTON, NO EXTRA SPACE (IMAGE 4 & 5)
// =========================================================================
const oldProdLayoutRegex = /<!-- Compact Top Row: Product Image, Code, Title & Active Toggle Switch -->[\s\S]*?<!-- Product Pricing Text Layout \(Exact 2nd Image Layout - No Boxes\) -->[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*`;\s*\}\)\.join\(''\);/;

const newProdLayout = `<!-- Compact Product Card (No horizontal lines, no extra space, light blue button) -->
          <div class="flex items-center justify-between gap-2.5">
            <div class="flex items-center space-x-2.5 min-w-0">
              <div class="w-11 h-11 rounded-xl bg-white border border-slate-200 p-0.5 flex items-center justify-center flex-shrink-0 shadow-2xs overflow-hidden">
                <img src="\${p.image || 'images/pro1.jpeg'}" alt="\${p.nameGu}" class="w-full h-full object-contain pointer-events-none" onerror="this.src='images/logo.png'">
              </div>
              <div class="min-w-0">
                <div class="flex items-center space-x-1.5 flex-wrap">
                  <span class="px-2 py-0.5 rounded-md bg-slate-900 text-white font-mono text-[12px] font-semibold tracking-wide inline-flex items-center">
                    #\${p.id} \${p.code}
                  </span>
                </div>
                <h4 class="font-black text-slate-900 text-xs sm:text-sm mt-0.5 leading-tight truncate">
                  \${this.getProductName(p)}
                </h4>
              </div>
            </div>

            <!-- Compact Product Active Toggle Switch (ON / OFF) -->
            <div class="flex flex-col items-end flex-shrink-0 space-y-0.5">
              <button type="button" role="switch" aria-checked="\${p.is_active !== false}" onclick="event.stopPropagation(); app.toggleGlobalProductActive(\${p.id})" class="relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none \${p.is_active !== false ? 'bg-emerald-500' : 'bg-slate-300'}" title="\${p.is_active !== false ? 'Product ON' : 'Product OFF'}">
                <span class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out \${p.is_active !== false ? 'translate-x-4' : 'translate-x-0'} flex items-center justify-center text-[8px] font-black \${p.is_active !== false ? 'text-emerald-600' : 'text-slate-400'}">
                  \${p.is_active !== false ? '✓' : '✕'}
                </span>
              </button>
              <span class="text-[9px] font-black \${p.is_active !== false ? 'text-emerald-600' : 'text-slate-400'}">\${p.is_active !== false ? 'ON' : 'OFF'}</span>
            </div>
          </div>

          <!-- Product Pricing Layout: Qty, MRP, ADA, Retailer (Line removed, extra space removed, light blue button) -->
          <div class="mt-2 flex items-center justify-between gap-2 text-xs">
            <div class="space-y-0.5 flex-1 min-w-0">
              <div class="flex items-center space-x-3.5">
                <span class="text-[#E11D48] font-bold text-xs tracking-wide">Qty :\${p.qty || p.baseQuantity || 24}</span>
                <span class="text-slate-800 font-bold text-xs">₹ \${Number(p.mrp || p.rate || 0).toFixed(Number(p.mrp || p.rate || 0) % 1 === 0 ? 0 : 2)} (MRP)</span>
              </div>
              <div class="flex items-center space-x-3.5 text-slate-600 font-medium text-[11px]">
                <span>₹ \${Number(p.ada || 0).toFixed(2)} (ADA)</span>
                <span>₹ \${Number(p.retailer || 0).toFixed(2)} (Retailer)</span>
              </div>
            </div>

            <!-- Light Blue Button (No dark solid background, royal/light blue styling) -->
            <div class="flex-shrink-0">
              <button onclick="app.openEditProductModal(\${p.id})" class="px-3 py-1 bg-sky-50 hover:bg-sky-100 active:scale-95 text-[#0860BC] border border-sky-200 rounded-xl text-xs font-bold shadow-2xs transition flex items-center space-x-1 cursor-pointer" title="\${this.lang === 'en' ? 'Edit' : 'સુધારો'}">
                <svg class="w-3.5 h-3.5 text-[#0860BC]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                <span>\${this.lang === 'en' ? 'Edit' : 'સુધારો'}</span>
              </button>
            </div>
          </div>

        </div>
      \`;
    }).join('');`;

if (oldProdLayoutRegex.test(content)) {
  content = content.replace(oldProdLayoutRegex, newProdLayout);
  console.log('✓ 3. Product card updated: line removed (Image 5), extra space removed, light blue button with royal blue icon');
} else {
  console.error('Error: oldProdLayoutRegex not matched');
  process.exit(1);
}

// Save to both files
fs.writeFileSync(appJsPath, content, 'utf8');
fs.writeFileSync(androidAppJsPath, content, 'utf8');
console.log('✓ All changes saved and synchronized to frontend and android app.js!');
