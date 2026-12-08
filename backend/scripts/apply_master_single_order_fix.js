const fs = require('fs');

function applyMasterSingleOrderFix(filePath) {
  console.log(`\n======================================================`);
  console.log(`Applying Master Single Order Fix to: ${filePath}`);
  console.log(`======================================================`);

  let code = fs.readFileSync(filePath, 'utf8');
  const original = code;

  // 1. In initAppData(): normalize ordersCache
  if (!code.includes('this.normalizeOrdersCache')) {
    code = code.replace(
      /if\s*\(\s*loadedOrders\s*&&\s*Array\.isArray\(loadedOrders\)\s*\)\s*\{\s*this\.ordersCache\s*=\s*loadedOrders;\s*\}/,
      `if (loadedOrders && Array.isArray(loadedOrders)) {\n      this.ordersCache = this.normalizeOrdersCache(loadedOrders);\n      this.saveOrdersToStorage();\n    }`
    );
    console.log('✓ Hooked normalizeOrdersCache in initAppData');
  }

  // 2. Add normalizeOrdersCache, toggleOrderCardExpand, editOrderItemPrompt, deleteOrderItemPrompt, openOrderPaymentModal
  const helperFns = `
  normalizeOrdersCache(rawOrders) {
    if (!Array.isArray(rawOrders)) return [];

    const grouped = new Map();
    const alreadyStructured = [];

    rawOrders.forEach(o => {
      // If already has items array
      if (o.items && Array.isArray(o.items) && o.items.length > 0) {
        alreadyStructured.push(o);
        return;
      }

      // Determine batch key for legacy separate product items
      const orderNo = String(o.order_no || '');
      let batchKey = null;
      if (orderNo.startsWith('ORD-')) {
        const parts = orderNo.split('-');
        if (parts.length >= 3) {
          // e.g. ORD-951894-257 -> ORD-951894
          batchKey = parts.slice(0, 2).join('-') + '__' + (o.member_id || o.member_name) + '__' + (o.date || '');
        } else {
          batchKey = orderNo + '__' + (o.member_id || o.member_name) + '__' + (o.date || '');
        }
      } else {
        batchKey = 'ORD_' + (o.id || Math.random()) + '__' + (o.member_id || o.member_name) + '__' + (o.date || '');
      }

      if (!grouped.has(batchKey)) {
        grouped.set(batchKey, []);
      }
      grouped.get(batchKey).push(o);
    });

    const migratedOrders = [];

    grouped.forEach((records, batchKey) => {
      const primary = records[0];
      const cleanOrderNo = primary.order_no && primary.order_no.startsWith('ORD-') && primary.order_no.split('-').length >= 3
        ? primary.order_no.split('-').slice(0, 2).join('-')
        : (primary.order_no || ('ORD-' + primary.id));

      const items = records.map(r => ({
        productId: r.product_id || r.productId,
        productCode: r.product_code || '',
        productName: r.product_name,
        nameGu: r.product_name,
        nameEn: r.product_name,
        baseQuantity: r.baseQuantity || r.base_quantity || 1,
        orderMultiplier: r.orderMultiplier || r.order_multiplier || 1,
        quantity: r.finalQuantity || r.final_quantity || r.quantity || 1,
        unitPrice: parseFloat(r.rate || 0),
        rate: parseFloat(r.rate || 0),
        totalPrice: parseFloat(r.amount || 0),
        amount: parseFloat(r.amount || 0),
        session: r.session || r.shift || 'morning',
        fat: r.fat || 4.5,
        snf: r.snf || 8.5
      }));

      const grandTotal = items.reduce((sum, it) => sum + (parseFloat(it.totalPrice || it.amount) || 0), 0);
      const totalQty = items.reduce((sum, it) => sum + (parseFloat(it.quantity) || 0), 0);
      const paidAmt = parseFloat(primary.paidAmount || primary.paid_amount || 0);

      migratedOrders.push({
        id: primary.id,
        order_no: cleanOrderNo,
        orderId: cleanOrderNo,
        member_id: primary.member_id,
        customerId: primary.member_code || ('CUST-' + primary.member_id),
        member_code: primary.member_code,
        member_name: primary.member_name,
        customerName: primary.member_name,
        mobile: primary.mobile || '',
        village: primary.village || '',
        items: items,
        totalItems: items.length,
        totalQuantity: totalQty,
        grandTotal: grandTotal,
        amount: grandTotal,
        paidAmount: paidAmt,
        remainingBalance: Math.max(0, grandTotal - paidAmt),
        session: primary.session || primary.shift || 'morning',
        shift: primary.shift || primary.session || 'Morning',
        date: primary.date || primary.order_date || new Date().toISOString().split('T')[0],
        orderDate: primary.orderDate || primary.created_at || new Date().toISOString(),
        status: primary.status || 'pending',
        is_archived: !!primary.is_archived,
        created_at: primary.created_at || new Date().toISOString(),
        product_name: items.length === 1 ? items[0].productName : \`\${items.length} Products (\${items[0].productName} + \${items.length - 1} more)\`,
        quantity: totalQty,
        rate: totalQty > 0 ? (grandTotal / totalQty) : 0
      });
    });

    return [...alreadyStructured, ...migratedOrders];
  }

  toggleOrderCardExpand(orderId) {
    if (!this._expandedOrderCards) this._expandedOrderCards = {};
    this._expandedOrderCards[orderId] = !this._expandedOrderCards[orderId];
    this.filterOrdersList(this.ordersFilter.search || '');
  }

  editOrderItemPrompt(orderId, itemIndex) {
    const ord = (this.ordersCache || []).find(o => String(o.id) === String(orderId) || String(o.order_no) === String(orderId));
    if (!ord || !ord.items || !ord.items[itemIndex]) return;
    const it = ord.items[itemIndex];
    const currentQty = it.quantity || 1;
    const promptMsg = this.lang === 'en'
      ? \`Enter new quantity for "\${it.productName || it.nameGu}":\`
      : \`"\${it.productName || it.nameGu}" માટે નવો જથ્થો (Qty) દાખલ કરો:\`;
    const newQtyStr = prompt(promptMsg, currentQty);
    if (newQtyStr === null) return;
    const newQty = parseFloat(newQtyStr);
    if (isNaN(newQty) || newQty <= 0) {
      this.showToast(this.lang === 'en' ? 'Please enter a valid positive quantity.' : 'કૃપા કરીને માન્ય ધન જથ્થો દાખલ કરો.', 'error');
      return;
    }
    const unitPrice = parseFloat(it.unitPrice || it.rate || 0);
    const oldGrandTotal = parseFloat(ord.grandTotal || ord.amount || 0);

    it.quantity = newQty;
    it.finalQuantity = newQty;
    it.totalPrice = newQty * unitPrice;
    it.amount = it.totalPrice;

    // Recalculate order totals
    ord.grandTotal = ord.items.reduce((s, x) => s + (parseFloat(x.totalPrice || x.amount) || 0), 0);
    ord.amount = ord.grandTotal;
    ord.totalQuantity = ord.items.reduce((s, x) => s + (parseFloat(x.quantity) || 0), 0);
    ord.remainingBalance = Math.max(0, ord.grandTotal - (parseFloat(ord.paidAmount) || 0));

    // Adjust customer balance
    const diff = ord.grandTotal - oldGrandTotal;
    const member = (this.membersCache || []).find(m => String(m.id) === String(ord.member_id));
    if (member && diff !== 0) {
      member.balance = Math.max(0, (parseFloat(member.balance) || 0) + diff);
      this.saveMembersToStorage();
    }

    this.saveOrdersToStorage();
    this.render();
    this.showToast(this.lang === 'en' ? 'Order product quantity updated successfully!' : 'પ્રોડક્ટ જથ્થો અને ઓર્ડર રકમ સફળતાપૂર્વક સુધારી લેવાયા છે.', 'success');
  }

  deleteOrderItemPrompt(orderId, itemIndex) {
    const ord = (this.ordersCache || []).find(o => String(o.id) === String(orderId) || String(o.order_no) === String(orderId));
    if (!ord || !ord.items || !ord.items[itemIndex]) return;
    const it = ord.items[itemIndex];
    const confirmMsg = this.lang === 'en'
      ? \`Are you sure you want to delete "\${it.productName || it.nameGu}" from this order?\`
      : \`શું તમે આ ઓર્ડરમાંથી "\${it.productName || it.nameGu}" કાઢી નાખવા માંગો છો?\`;
    if (!confirm(confirmMsg)) return;

    const removedAmt = parseFloat(it.totalPrice || it.amount || 0);
    ord.items.splice(itemIndex, 1);
    ord.totalItems = ord.items.length;

    if (ord.items.length === 0) {
      // If all items removed, remove order
      this.ordersCache = (this.ordersCache || []).filter(o => o !== ord);
    } else {
      ord.grandTotal = ord.items.reduce((s, x) => s + (parseFloat(x.totalPrice || x.amount) || 0), 0);
      ord.amount = ord.grandTotal;
      ord.totalQuantity = ord.items.reduce((s, x) => s + (parseFloat(x.quantity) || 0), 0);
      ord.remainingBalance = Math.max(0, ord.grandTotal - (parseFloat(ord.paidAmount) || 0));
    }

    // Adjust customer balance
    const member = (this.membersCache || []).find(m => String(m.id) === String(ord.member_id));
    if (member && removedAmt > 0) {
      member.balance = Math.max(0, (parseFloat(member.balance) || 0) - removedAmt);
      this.saveMembersToStorage();
    }

    this.saveOrdersToStorage();
    this.render();
    this.showToast(this.lang === 'en' ? 'Product removed and order total recalculated.' : 'પ્રોડક્ટ દૂર કરી ઓર્ડર કુલ રકમ ફરીથી ગણી લેવાઈ છે.', 'info');
  }

  openOrderPaymentModal(orderId) {
    const ord = (this.ordersCache || []).find(o => String(o.id) === String(orderId) || String(o.order_no) === String(orderId));
    if (!ord) return;
    const member = (this.membersCache || []).find(m => String(m.id) === String(ord.member_id));
    if (member) {
      this.openPaymentModal(member.id, 'jama');
    }
  }
`;

  if (!code.includes('normalizeOrdersCache(rawOrders)')) {
    // Insert helper functions before saveOrdersToStorage
    code = code.replace(
      /saveOrdersToStorage\(\)\s*\{/,
      `${helperFns}\n  saveOrdersToStorage() {`
    );
    console.log('✓ Added order helpers (normalize, expand, edit, delete, payment)');
  }

  // 3. Replace saveCurrentOrderLocally(member) to create ONE SINGLE ORDER
  const oldSaveOrderRegex = /saveCurrentOrderLocally\(member\)\s*\{[\s\S]*?return createdOrders;\s*\}/;

  const newSaveOrderFn = `saveCurrentOrderLocally(member) {
    const today = this.getBusinessDate();
    let totalOrderAmt = 0;
    let totalOrderQty = 0;
    const selectedItems = [];

    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const mMult = parseFloat(itm.morning) || 0;
      const eMult = parseFloat(itm.evening) || 0;
      const mult = mMult + eMult;
      const baseQty = this.getProductBaseQty(p);

      if (mult > 0) {
        const finalQty = mult * baseQty;
        const unitPrice = parseFloat(p.rate || p.mrp || 0);
        const itemAmt = finalQty * unitPrice;
        totalOrderAmt += itemAmt;
        totalOrderQty += finalQty;

        selectedItems.push({
          productId: p.id,
          productCode: p.code || '',
          productName: p.nameGu,
          nameGu: p.nameGu,
          nameEn: p.nameEn || p.nameGu,
          baseQuantity: baseQty,
          orderMultiplier: mult,
          morningMultiplier: mMult,
          eveningMultiplier: eMult,
          quantity: finalQty,
          unitPrice: unitPrice,
          rate: unitPrice,
          totalPrice: itemAmt,
          amount: itemAmt,
          session: (mMult > 0 && eMult > 0) ? 'both' : (mMult > 0 ? 'morning' : 'evening'),
          fat: p.defaultFat || 4.5,
          snf: p.defaultSnf || 8.5
        });
      }
    });

    if (selectedItems.length === 0) {
      return [];
    }

    const hasMorning = selectedItems.some(it => it.morningMultiplier > 0);
    const hasEvening = selectedItems.some(it => it.eveningMultiplier > 0);
    const orderSession = (hasMorning && hasEvening) ? 'both' : (hasMorning ? 'morning' : 'evening');
    const orderShift = (hasMorning && hasEvening) ? 'All' : (hasMorning ? 'Morning' : 'Evening');

    const jamaInput = document.getElementById('order-jama-input');
    const customJama = jamaInput ? parseFloat(jamaInput.value) || 0 : 0;
    const bakiToAdd = Math.max(0, totalOrderAmt - customJama);

    const orderNo = 'ORD-' + Date.now().toString().slice(-6) + '-' + Math.floor(100 + Math.random() * 900);
    const orderId = Date.now();

    // SECTION 1 & 2 & 3: ONE CUSTOMER ORDER = ONE ORDER DOCUMENT = MULTIPLE PRODUCT ITEMS
    const singleOrder = {
      id: orderId,
      order_no: orderNo,
      orderId: orderNo,
      member_id: member.id,
      customerId: member.member_code,
      member_code: member.member_code,
      member_name: member.full_name,
      customerName: member.full_name,
      mobile: member.mobile || '',
      village: member.village || '',
      items: selectedItems,
      totalItems: selectedItems.length,
      totalQuantity: totalOrderQty,
      grandTotal: totalOrderAmt,
      amount: totalOrderAmt,
      paidAmount: customJama,
      remainingBalance: bakiToAdd,
      session: orderSession,
      shift: orderShift,
      date: today,
      orderDate: new Date().toISOString(),
      status: 'pending',
      is_archived: false,
      created_at: new Date().toISOString(),
      // Legacy single-product backward compatibility
      product_name: selectedItems.length === 1 ? selectedItems[0].productName : \`\${selectedItems.length} Products (\${selectedItems[0].productName} + \${selectedItems.length - 1} more)\`,
      quantity: totalOrderQty,
      rate: totalOrderQty > 0 ? (totalOrderAmt / totalOrderQty) : 0
    };

    // Save EXACTLY ONE order document
    this.ordersCache.unshift(singleOrder);
    this.saveOrdersToStorage();

    if (bakiToAdd > 0 && member) {
      member.balance = (parseFloat(member.balance) || 0) + bakiToAdd;
      this.saveMembersToStorage();

      fetch(\`\${this.apiBase}/members/\${member.id}\`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ balance: member.balance })
      }).catch(() => {});

      fetch(\`\${this.apiBase}/ledger/transaction\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member_id: member.id,
          type: 'baki',
          amount: bakiToAdd,
          description: \`ઓર્ડર બાકી (\${selectedItems.length} આઈટમ્સ - #\${orderNo})\`
        })
      }).catch(() => {});
    }

    if (customJama > 0 && member) {
      fetch(\`\${this.apiBase}/ledger/transaction\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member_id: member.id,
          type: 'jama',
          amount: customJama,
          description: \`ઓર્ડર રોકડ ચુકવણી (#\${orderNo})\`
        })
      }).catch(() => {});
    }

    // Sync ONE single order to backend
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(singleOrder)
    }).catch(err => console.warn('Background order sync:', err));

    return [singleOrder];
  }`;

  if (oldSaveOrderRegex.test(code)) {
    code = code.replace(oldSaveOrderRegex, newSaveOrderFn);
    console.log('✓ Replaced saveCurrentOrderLocally to create ONE single order document');
  } else {
    console.warn('⚠️ Could not match oldSaveOrderRegex');
  }

  // 4. Update renderViewOrders metrics calculation
  const oldActiveTotalsRegex = /\/\/\s*Calculate Active Totals[\s\S]*?const activeCratesFormatted =[\s\S]*?;/;
  const newActiveTotals = `// Calculate Active Totals (Formatted with 00 when 0)
    let activeQty = 0, activeAmt = 0, activeCrates = 0;
    activeList.forEach(o => {
      const items = (o.items && Array.isArray(o.items) && o.items.length > 0) ? o.items : [o];
      const q = items.reduce((s, it) => s + (parseFloat(it.quantity) || 0), 0);
      const amt = parseFloat(o.grandTotal || o.amount || 0);
      activeQty += q;
      activeAmt += amt;
      activeCrates += (parseFloat(o.crates) || (q / 24));
    });

    const activeCountFormatted = activeList.length === 0 ? '00' : (activeList.length < 10 ? '0' + activeList.length : String(activeList.length));
    const activeAmtFormatted = activeAmt === 0 ? '₹0.00' : ('₹' + activeAmt.toFixed(2));
    const activeCratesFormatted = activeCrates === 0 ? '0' : activeCrates.toFixed(1);`;

  if (oldActiveTotalsRegex.test(code)) {
    code = code.replace(oldActiveTotalsRegex, newActiveTotals);
    console.log('✓ Updated active totals in renderViewOrders');
  }

  // 5. Update filterOrdersList card rendering
  const oldCardMapRegex = /wrapper\.innerHTML = sourceList\.map\(ord => `[\s\S]*?`\)\.join\(''\);/;

  const newCardMap = `wrapper.innerHTML = sourceList.map(ord => {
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
      const isArchived = !!ord.is_archived;
      const isExpanded = !!(this._expandedOrderCards && this._expandedOrderCards[ord.id]);
      const totalQty = items.reduce((s, it) => s + (parseFloat(it.quantity) || 0), 0);

      return \`
        <div class="bg-white p-3.5 rounded-2xl border border-[#C6D6E4] shadow-sm hover:border-[#0860BC] transition space-y-2.5">
          <!-- Top Row: Customer Name, Badges & Quick Action Buttons -->
          <div class="flex items-center justify-between pb-2 border-b border-slate-100 gap-2">
            <div>
              <div class="flex items-center space-x-1.5 flex-wrap">
                <span class="font-black text-sm text-[#0860BC]">\${ord.member_code || ''} \${ord.member_name || ord.customerName}</span>
                \${isArchived 
                  ? \`<span class="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[9px] font-black">\${this.lang === 'en' ? 'Archived' : (this.lang === 'hi' ? 'सुरक्षित' : 'સંગ્રહિત')}</span>\` 
                  : \`<span class="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[9px] font-black">\${this.lang === 'en' ? 'Live' : (this.lang === 'hi' ? 'लाइव' : 'લાઈવ')}</span>\`
                }
              </div>
              <div class="flex items-center space-x-2 text-[10px] text-slate-500 font-semibold mt-0.5 flex-wrap">
                <span class="font-mono text-slate-700 font-black">#\${orderNo}</span>
                <span>•</span>
                <span>\${ord.session === 'morning' ? (this.lang === 'en' ? '☀️ Morning' : '☀️ સવાર') : (ord.session === 'evening' ? (this.lang === 'en' ? '🌙 Evening' : '🌙 સાંજ') : '☀️🌙 બન્ને')}</span>
                <span>•</span>
                <span>📅 \${ord.date || todayDate}</span>
              </div>
            </div>
            
            <div class="flex items-center space-x-1.5 flex-shrink-0">
              <button onclick="app.openThermalReceiptModal(\${ord.id})" class="p-2 bg-sky-50 hover:bg-sky-100 text-[#0860BC] rounded-xl text-xs font-bold transition cursor-pointer" title="Thermal Slip">🧾</button>
              <button onclick="app.shareOrderWhatsApp(\${ord.id})" class="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-xl text-xs font-bold flex items-center justify-center transition cursor-pointer" title="WhatsApp Share"><img src="images/whatsapp.svg" alt="WhatsApp" class="w-4 h-4 object-contain" /></button>
              <button onclick="app.renderViewInvoiceModal(\${ord.member_id}, '\${ord.id}')" class="px-2.5 py-1.5 bg-[#0860BC] hover:bg-[#064a93] text-white rounded-xl text-xs font-black transition cursor-pointer" title="Tax Invoice">\${this.lang === 'en' ? 'Bill' : 'બિલ'}</button>
            </div>
          </div>

          <!-- Product Count & Grand Total Banner -->
          <div class="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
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

          <!-- Items List (Shows first 2 or all if expanded) -->
          <div class="space-y-1.5 text-xs">
            \${(isExpanded ? items : items.slice(0, 2)).map((it, itemIdx) => \`
              <div class="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-100 hover:bg-slate-50/80">
                <div class="min-w-0 pr-2 flex-1">
                  <div class="font-black text-slate-800 text-xs truncate">\${it.productName || it.nameGu || 'Product'}</div>
                  <div class="text-[10.5px] text-slate-500 font-bold">
                    \${it.quantity} Qty × ₹\${parseFloat(it.unitPrice || it.rate || 0).toFixed(2)} = <span class="text-slate-900 font-black">₹\${parseFloat(it.totalPrice || it.amount || 0).toFixed(2)}</span>
                  </div>
                </div>
                <div class="flex items-center space-x-1.5 flex-shrink-0">
                  <button onclick="app.editOrderItemPrompt(\${ord.id}, \${itemIdx})" class="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg text-[10px] font-bold border border-amber-200 active:scale-95 transition" title="સુધારો (Edit)">✏️</button>
                  <button onclick="app.deleteOrderItemPrompt(\${ord.id}, \${itemIdx})" class="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-[10px] font-bold border border-rose-200 active:scale-95 transition" title="કાઢી નાખો (Delete)">🗑️</button>
                </div>
              </div>
            \`).join('')}

            \${items.length > 2 ? \`
              <div class="pt-0.5 text-center">
                <button onclick="app.toggleOrderCardExpand(\${ord.id})" class="text-[11px] font-black text-[#0860BC] hover:underline px-3 py-1 bg-sky-50 rounded-lg border border-sky-200 flex items-center justify-center mx-auto space-x-1 cursor-pointer active:scale-95 transition">
                  <span>\${isExpanded ? '▲ ' + (this.lang === 'en' ? 'Collapse Details' : 'ઓછી વિગત જુઓ') : '▼ ' + (this.lang === 'en' ? \`View All \${items.length} Products\` : \`બધી \${items.length} પ્રોડક્ટ્સ જુઓ (\${items.length - 2} વધુ)\`)}</span>
                </button>
              </div>
            \` : ''}
          </div>

          <!-- Bottom Financial Summary: Paid & Remaining Baki -->
          <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <div class="text-slate-600 font-bold">
              <span>\${this.lang === 'en' ? 'Paid: ' : 'જમા: '}</span>
              <span class="text-emerald-700 font-black">₹\${paidAmount.toFixed(2)}</span>
            </div>
            <div>
              <span class="text-slate-600 font-bold">\${this.lang === 'en' ? 'Remaining: ' : 'બાકી: '}</span>
              <span class="font-black \${remainingBalance > 0 ? 'text-rose-600' : 'text-emerald-600'}">
                \${remainingBalance > 0 ? '₹' + remainingBalance.toFixed(2) : '🟢 ચૂકતે (₹0)'}
              </span>
            </div>
            \${remainingBalance > 0 ? \`
              <button onclick="app.openOrderPaymentModal(\${ord.id})" class="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black rounded-xl shadow-xs active:scale-95 transition cursor-pointer">
                + \${this.lang === 'en' ? 'Pay' : 'જમા'}
              </button>
            \` : ''}
          </div>
        </div>
      \`;
    }).join('');`;

  if (oldCardMapRegex.test(code)) {
    code = code.replace(oldCardMapRegex, newCardMap);
    console.log('✓ Replaced filterOrdersList card rendering with multi-product card');
  } else {
    console.warn('⚠️ Could not match oldCardMapRegex');
  }

  // 6. Update openThermalReceiptModal to display all items
  const oldThermalSlipItemsRegex = /<div class="flex justify-between">\s*<strong>Milk Type \/ Item:<\/strong>[\s\S]*?<div class="flex justify-between">\s*<strong>Rate \/ Liter:<\/strong>[\s\S]*?<\/div>/;

  const newThermalSlipItems = `<div class="space-y-1.5 border-b border-dashed border-slate-300 pb-2">
            \${items.map(it => \`
              <div class="flex justify-between text-[11px] py-0.5">
                <div>
                  <div class="font-black text-slate-900">\${it.productName || it.nameGu}</div>
                  <div class="text-[10px] text-slate-500">\${it.quantity} Qty × ₹\${parseFloat(it.unitPrice || it.rate || 0).toFixed(2)}</div>
                </div>
                <div class="font-mono font-black text-slate-900 text-right">
                  ₹\${parseFloat(it.totalPrice || it.amount || 0).toFixed(2)}
                </div>
              </div>
            \`).join('')}
          </div>`;

  // Also in openThermalReceiptModal, ensure items array is extracted:
  if (code.includes('openThermalReceiptModal(orderId) {')) {
    code = code.replace(
      /openThermalReceiptModal\(orderId\)\s*\{\s*const col =/,
      `openThermalReceiptModal(orderId) {\n    const col =`
    );
    // Find where member is defined in openThermalReceiptModal and add items:
    const oldColFind = `const member = (col.member_id ? this.membersCache.find(m => String(m.id) === String(col.member_id)) : this.membersCache[0]) || this.membersCache[0] || { id: 1, member_code: 'MEM-001', full_name: 'Customer', mobile: '', balance: 0, village: 'Navagam' };`;
    const newColFind = `${oldColFind}\n    const items = (col.items && Array.isArray(col.items) && col.items.length > 0) ? col.items : [{\n      productName: col.product_name,\n      quantity: col.finalQuantity || col.quantity || 1,\n      unitPrice: col.rate || 0,\n      totalPrice: col.amount || 0\n    }];\n    const orderTotalAmt = parseFloat(col.grandTotal || col.amount || 0);`;
    if (code.includes(oldColFind) && !code.includes('const items = (col.items && Array.isArray(col.items)')) {
      code = code.replace(oldColFind, newColFind);
      console.log('✓ Added items extraction in openThermalReceiptModal');
    }

    if (oldThermalSlipItemsRegex.test(code)) {
      code = code.replace(oldThermalSlipItemsRegex, newThermalSlipItems);
      console.log('✓ Updated thermal receipt slip items rendering');
    }
  }

  // 7. Update renderViewInvoiceModal to support orderId
  const oldInvoiceDef = `renderViewInvoiceModal(memberId, customJama = null) {`;
  const newInvoiceDef = `renderViewInvoiceModal(memberId, orderId = null, customJama = null) {`;
  if (code.includes(oldInvoiceDef)) {
    code = code.replace(oldInvoiceDef, newInvoiceDef);
    console.log('✓ Updated renderViewInvoiceModal signature to accept orderId');
  }

  const oldMemberOrdersBlock = `const memberOrders = (this.ordersCache || []).filter(o => String(o.member_id) === String(member.id));
    
    let activeItems = [];
    if (memberOrders.length > 0) {
      activeItems = memberOrders.map(o => ({
        nameGu: o.product_name,
        nameEn: o.product_name,
        productId: o.product_id,
        baseQuantity: o.baseQuantity || o.base_quantity || 1,
        orderMultiplier: o.orderMultiplier || o.order_multiplier || 1,
        finalQuantity: o.finalQuantity || o.final_quantity || o.quantity,
        qty: o.finalQuantity || o.final_quantity || o.quantity,
        rate: o.rate,
        amount: o.amount,
        fat: o.fat || 4.5,
        snf: o.snf || 8.5,
        shiftNote: o.session === 'morning' ? 'Morning: 1L' : 'Evening: 1L'
      }));
    } else {`;

  const newMemberOrdersBlock = `let activeItems = [];
    if (orderId) {
      const specificOrd = (this.ordersCache || []).find(x => String(x.id) === String(orderId) || String(x.order_no) === String(orderId));
      if (specificOrd && specificOrd.items && specificOrd.items.length > 0) {
        activeItems = specificOrd.items.map(it => ({
          nameGu: it.productName || it.nameGu,
          nameEn: it.productName || it.nameGu,
          productId: it.productId,
          baseQuantity: it.baseQuantity || 1,
          orderMultiplier: it.orderMultiplier || 1,
          finalQuantity: it.quantity,
          qty: it.quantity,
          rate: it.unitPrice || it.rate,
          amount: it.totalPrice || it.amount,
          fat: it.fat || 4.5,
          snf: it.snf || 8.5
        }));
      }
    }
    if (activeItems.length === 0) {
      const memberOrders = (this.ordersCache || []).filter(o => String(o.member_id) === String(member.id));
      if (memberOrders.length > 0) {
        memberOrders.forEach(o => {
          if (o.items && o.items.length > 0) {
            o.items.forEach(it => {
              activeItems.push({
                nameGu: it.productName || it.nameGu,
                nameEn: it.productName || it.nameGu,
                productId: it.productId,
                baseQuantity: it.baseQuantity || 1,
                orderMultiplier: it.orderMultiplier || 1,
                finalQuantity: it.quantity,
                qty: it.quantity,
                rate: it.unitPrice || it.rate,
                amount: it.totalPrice || it.amount,
                fat: it.fat || 4.5,
                snf: it.snf || 8.5
              });
            });
          } else {
            activeItems.push({
              nameGu: o.product_name,
              nameEn: o.product_name,
              productId: o.product_id,
              baseQuantity: o.baseQuantity || o.base_quantity || 1,
              orderMultiplier: o.orderMultiplier || o.order_multiplier || 1,
              finalQuantity: o.finalQuantity || o.final_quantity || o.quantity,
              qty: o.finalQuantity || o.final_quantity || o.quantity,
              rate: o.rate,
              amount: o.amount,
              fat: o.fat || 4.5,
              snf: o.snf || 8.5,
              shiftNote: o.session === 'morning' ? 'Morning: 1L' : 'Evening: 1L'
            });
          }
        });
      }
    }
    if (activeItems.length === 0) {`;

  if (code.includes(oldMemberOrdersBlock)) {
    code = code.replace(oldMemberOrdersBlock, newMemberOrdersBlock);
    console.log('✓ Updated renderViewInvoiceModal to pull items from single order document');
  }

  if (code !== original) {
    fs.writeFileSync(filePath, code, 'utf8');
    console.log(`✅ Successfully saved changes to: ${filePath}`);
  } else {
    console.log(`File was unchanged: ${filePath}`);
  }
}

applyMasterSingleOrderFix('frontend/public/app.js');
applyMasterSingleOrderFix('android-app/app/src/main/assets/app.js');
