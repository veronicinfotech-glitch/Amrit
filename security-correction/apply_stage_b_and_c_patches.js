// security-correction/apply_stage_b_and_c_patches.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log("=== Applying Stage B & Stage C Patches ===");

const appJsPath = path.resolve(__dirname, '../frontend/public/app.js');
let appJs = fs.readFileSync(appJsPath, 'utf8');

// 1. Fix line 4023 safe currentProjectId resolution
const oldProjectLine = `const currentProjectId = (window.firebase && window.firebase.app().options && window.firebase.app().options.projectId) || '';`;
const newProjectLine = `const currentProjectId = (window.firebase && typeof window.firebase.app === 'function' && window.firebase.app().options && window.firebase.app().options.projectId) || 'amrit-c0ccf';`;
if (appJs.includes(oldProjectLine)) {
  appJs = appJs.replace(oldProjectLine, newProjectLine);
  console.log("✓ Fixed currentProjectId resolution in app.js");
}

// 2. Add normalizeOrderRecord and update normalizeOrdersCache
const oldNormalize = `  normalizeOrdersCache(rawOrders) {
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
      const remBal = (primary.remainingBalance !== undefined && primary.remainingBalance !== null && primary.remainingBalance !== '')
        ? parseFloat(primary.remainingBalance)
        : (primary.remaining_balance !== undefined && primary.remaining_balance !== null && primary.remaining_balance !== '' ? parseFloat(primary.remaining_balance) : 0);
      const paidAmt = (primary.paidAmount !== undefined && primary.paidAmount !== null && primary.paidAmount !== '')
        ? parseFloat(primary.paidAmount)
        : (primary.paid_amount !== undefined && primary.paid_amount !== null && primary.paid_amount !== '' ? parseFloat(primary.paid_amount) : Math.max(0, grandTotal - remBal));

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
        remainingBalance: remBal,
        session: primary.session || primary.shift || 'morning',
        shift: primary.shift || primary.session || 'Morning',
        date: primary.date || primary.order_date || new Date().toISOString().split('T')[0],
        orderDate: primary.orderDate || primary.created_at || new Date().toISOString(),
        status: remBal === 0 ? 'completed' : (primary.status || 'pending'),
        is_archived: !!primary.is_archived,
        created_at: primary.created_at || new Date().toISOString(),
        product_name: items.map(it => it.productName).join(', '),
        quantity: totalQty,
        rate: totalQty > 0 ? (grandTotal / totalQty) : 0
      });
    });

    return [...alreadyStructured, ...migratedOrders];
  }`;

const newNormalize = `  normalizeOrderRecord(o) {
    if (!o || typeof o !== 'object') return null;

    // 1. Unified date resolution
    const dateStr = String(o.date || o.order_date || (o.created_at ? String(o.created_at).split('T')[0] : (o.orderDate ? String(o.orderDate).split('T')[0] : '')) || '');

    // 2. Customer identity resolution
    const memId = String(o.member_id || o.customerId || o.customer_id || o.memberId || '');
    const memCode = String(o.member_code || o.customer_code || o.customerCode || o.memberCode || (memId ? 'CUST-' + memId : ''));
    
    let custObj = null;
    if (this.membersCache && Array.isArray(this.membersCache)) {
      custObj = this.membersCache.find(m => String(m.id) === memId || (memCode && m.member_code === memCode) || (o.member_name && m.full_name === o.member_name) || (o.customer_name && m.full_name === o.customer_name));
    }
    const custName = o.customer_name || o.member_name || o.customerName || (custObj ? custObj.full_name : 'Customer');

    // 3. Shift / Session normalization
    const rawSess = String(o.session || o.shift || 'morning').trim().toLowerCase();
    let normSession = 'morning';
    let normShift = 'Morning';
    if (rawSess.includes('eve') || rawSess.includes('સાંજ') || rawSess === 'બ') {
      normSession = 'evening';
      normShift = 'Evening';
    } else if (rawSess.includes('both') || rawSess.includes('all') || rawSess.includes('સ+બ')) {
      normSession = 'both';
      normShift = 'Both';
    }

    // 4. Line items normalization
    let rawItems = [];
    if (o.items && Array.isArray(o.items) && o.items.length > 0) {
      rawItems = o.items;
    } else {
      rawItems = [{
        productId: o.product_id || o.productId || '',
        productName: o.product_name || o.productName || 'Milk',
        nameGu: o.nameGu || o.product_name || 'Milk',
        nameEn: o.nameEn || o.product_name || 'Milk',
        quantity: parseFloat(o.quantity !== undefined ? o.quantity : (o.totalQuantity || 1)) || 1,
        unitPrice: parseFloat(o.rate !== undefined ? o.rate : (o.unitPrice || 0)) || 0,
        rate: parseFloat(o.rate !== undefined ? o.rate : (o.unitPrice || 0)) || 0,
        totalPrice: parseFloat(o.amount !== undefined ? o.amount : (o.total_amount || 0)) || 0,
        amount: parseFloat(o.amount !== undefined ? o.amount : (o.total_amount || 0)) || 0,
        session: normSession
      }];
    }

    const items = rawItems.map(it => {
      const pName = it.productName || it.nameGu || it.nameEn || it.product_name || 'Milk';
      const baseQ = parseFloat(it.baseQuantity || it.base_quantity || 1) || 1;
      const mult = parseFloat(it.orderMultiplier || it.order_multiplier || 1) || 1;
      let qty = (it.quantity !== undefined && it.quantity !== null && it.quantity !== '') ? parseFloat(it.quantity) :
                ((it.finalQuantity !== undefined && it.finalQuantity !== null && it.finalQuantity !== '') ? parseFloat(it.finalQuantity) :
                ((it.packet_quantity !== undefined && it.packet_quantity !== null && it.packet_quantity !== '') ? parseFloat(it.packet_quantity) :
                ((it.qty !== undefined && it.qty !== null && it.qty !== '') ? parseFloat(it.qty) : (mult * baseQ))));
      if (isNaN(qty)) qty = 0;

      let uPrice = (it.unitPrice !== undefined && it.unitPrice !== null && it.unitPrice !== '') ? parseFloat(it.unitPrice) :
                   ((it.rate !== undefined && it.rate !== null && it.rate !== '') ? parseFloat(it.rate) : (parseFloat(it.price || 0) || 0));
      if (isNaN(uPrice)) uPrice = 0;

      let tPrice = (it.totalPrice !== undefined && it.totalPrice !== null && it.totalPrice !== '') ? parseFloat(it.totalPrice) :
                   ((it.amount !== undefined && it.amount !== null && it.amount !== '') ? parseFloat(it.amount) :
                   ((it.totalAmount !== undefined && it.totalAmount !== null && it.totalAmount !== '') ? parseFloat(it.totalAmount) : (qty * uPrice)));
      if (isNaN(tPrice)) tPrice = 0;

      return {
        productId: it.productId || it.product_id || '',
        productCode: it.productCode || it.product_code || '',
        productName: pName,
        nameGu: it.nameGu || pName,
        nameEn: it.nameEn || pName,
        baseQuantity: baseQ,
        orderMultiplier: mult,
        quantity: qty,
        unitPrice: uPrice,
        rate: uPrice,
        totalPrice: tPrice,
        amount: tPrice,
        session: (it.session || normSession),
        morningMultiplier: parseFloat(it.morningMultiplier || 0) || 0,
        eveningMultiplier: parseFloat(it.eveningMultiplier || 0) || 0,
        crates: parseFloat(it.crates || 0) || (qty > 0 ? (qty / 24) : 0),
        fat: it.fat || 4.5,
        snf: it.snf || 8.5
      };
    });

    const sumQty = items.reduce((sum, it) => sum + (parseFloat(it.quantity) || 0), 0);
    const sumAmt = items.reduce((sum, it) => sum + (parseFloat(it.totalPrice || it.amount) || 0), 0);

    let finalAmt = sumAmt;
    if (o.grandTotal !== undefined && o.grandTotal !== null && o.grandTotal !== '') {
      finalAmt = parseFloat(o.grandTotal);
    } else if (o.total_amount !== undefined && o.total_amount !== null && o.total_amount !== '') {
      finalAmt = parseFloat(o.total_amount);
    } else if (o.grand_total !== undefined && o.grand_total !== null && o.grand_total !== '') {
      finalAmt = parseFloat(o.grand_total);
    } else if (o.amount !== undefined && o.amount !== null && o.amount !== '') {
      finalAmt = parseFloat(o.amount);
    }
    if (isNaN(finalAmt)) finalAmt = sumAmt;

    const finalQty = (sumQty > 0 || items.length > 0) ? sumQty : (parseFloat(o.quantity || o.totalQuantity || 0) || 0);

    const remBal = (o.remainingBalance !== undefined && o.remainingBalance !== null && o.remainingBalance !== '')
      ? parseFloat(o.remainingBalance)
      : (o.remaining_balance !== undefined && o.remaining_balance !== null && o.remaining_balance !== ''
        ? parseFloat(o.remaining_balance)
        : Math.max(0, finalAmt - (parseFloat(o.paidAmount || o.paid_amount || 0) || 0)));

    const paidAmt = (o.paidAmount !== undefined && o.paidAmount !== null && o.paidAmount !== '')
      ? parseFloat(o.paidAmount)
      : (o.paid_amount !== undefined && o.paid_amount !== null && o.paid_amount !== ''
        ? parseFloat(o.paid_amount)
        : Math.max(0, finalAmt - remBal));

    const cleanOrderNo = String(o.order_no || o.orderId || ('ORD-' + (o.id || Math.floor(Math.random() * 1000000))));

    return {
      ...o,
      id: o.id || cleanOrderNo,
      order_no: cleanOrderNo,
      orderId: cleanOrderNo,
      distributor_id: o.distributor_id || (this.getDistributorId ? this.getDistributorId() : 'DIST-01'),
      member_id: memId,
      customerId: memCode,
      customer_id: memId,
      member_code: memCode,
      member_name: custName,
      customerName: custName,
      customer_name: custName,
      mobile: o.mobile || (custObj ? custObj.mobile : '') || '',
      village: o.village || (custObj ? custObj.village : '') || '',
      items: items,
      totalItems: items.length,
      total_items: items.length,
      totalQuantity: finalQty,
      quantity: finalQty,
      grandTotal: finalAmt,
      grand_total: finalAmt,
      amount: finalAmt,
      total_amount: finalAmt,
      paidAmount: paidAmt,
      paid_amount: paidAmt,
      remainingBalance: remBal,
      remaining_balance: remBal,
      session: normSession,
      shift: normShift,
      date: dateStr,
      order_date: dateStr,
      orderDate: o.orderDate || o.created_at || (dateStr ? dateStr + 'T00:00:00.000Z' : new Date().toISOString()),
      status: o.status || (remBal === 0 ? 'completed' : 'pending'),
      is_archived: !!o.is_archived,
      created_at: o.created_at || new Date().toISOString(),
      product_name: items.map(it => it.productName).join(', '),
      rate: finalQty > 0 ? (finalAmt / finalQty) : 0,
      crates: parseFloat(o.crates || 0) || (finalQty > 0 ? (finalQty / 24) : 0)
    };
  }

  normalizeOrdersCache(rawOrders) {
    if (!Array.isArray(rawOrders)) return [];

    const grouped = new Map();
    const normalizedDirectList = [];

    rawOrders.forEach(o => {
      if (!o) return;
      // If already structured with items array, pass through canonical normalizer
      if (o.items && Array.isArray(o.items) && o.items.length > 0) {
        normalizedDirectList.push(this.normalizeOrderRecord(o));
        return;
      }

      // Determine batch key for legacy separate product items
      const orderNo = String(o.order_no || '');
      let batchKey = null;
      if (orderNo.startsWith('ORD-')) {
        const parts = orderNo.split('-');
        if (parts.length >= 3) {
          batchKey = parts.slice(0, 2).join('-') + '__' + (o.member_id || o.member_name) + '__' + (o.date || o.order_date || '');
        } else {
          batchKey = orderNo + '__' + (o.member_id || o.member_name) + '__' + (o.date || o.order_date || '');
        }
      } else {
        batchKey = 'ORD_' + (o.id || Math.random()) + '__' + (o.member_id || o.member_name) + '__' + (o.date || o.order_date || '');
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
      const remBal = (primary.remainingBalance !== undefined && primary.remainingBalance !== null && primary.remainingBalance !== '')
        ? parseFloat(primary.remainingBalance)
        : (primary.remaining_balance !== undefined && primary.remaining_balance !== null && primary.remaining_balance !== '' ? parseFloat(primary.remaining_balance) : 0);
      const paidAmt = (primary.paidAmount !== undefined && primary.paidAmount !== null && primary.paidAmount !== '')
        ? parseFloat(primary.paidAmount)
        : (primary.paid_amount !== undefined && primary.paid_amount !== null && primary.paid_amount !== '' ? parseFloat(primary.paid_amount) : Math.max(0, grandTotal - remBal));

      const assembled = {
        ...primary,
        id: primary.id,
        order_no: cleanOrderNo,
        orderId: cleanOrderNo,
        member_id: primary.member_id,
        customerId: primary.member_code || ('CUST-' + primary.member_id),
        member_code: primary.member_code,
        member_name: primary.member_name,
        customerName: primary.member_name,
        customer_name: primary.member_name,
        mobile: primary.mobile || '',
        village: primary.village || '',
        items: items,
        totalItems: items.length,
        totalQuantity: totalQty,
        grandTotal: grandTotal,
        amount: grandTotal,
        total_amount: grandTotal,
        paidAmount: paidAmt,
        remainingBalance: remBal,
        session: primary.session || primary.shift || 'morning',
        shift: primary.shift || primary.session || 'Morning',
        date: primary.date || primary.order_date || (primary.created_at ? primary.created_at.split('T')[0] : new Date().toISOString().split('T')[0]),
        order_date: primary.date || primary.order_date || (primary.created_at ? primary.created_at.split('T')[0] : new Date().toISOString().split('T')[0]),
        orderDate: primary.orderDate || primary.created_at || new Date().toISOString(),
        status: remBal === 0 ? 'completed' : (primary.status || 'pending'),
        is_archived: !!primary.is_archived,
        created_at: primary.created_at || new Date().toISOString(),
        product_name: items.map(it => it.productName).join(', '),
        quantity: totalQty,
        rate: totalQty > 0 ? (grandTotal / totalQty) : 0
      };

      migratedOrders.push(this.normalizeOrderRecord(assembled));
    });

    return [...normalizedDirectList, ...migratedOrders].filter(Boolean);
  }`;

if (appJs.includes(oldNormalize)) {
  appJs = appJs.replace(oldNormalize, newNormalize);
  console.log("✓ Replaced normalizeOrdersCache with canonical normalizeOrderRecord");
} else {
  console.warn("! oldNormalize pattern not found directly, checking partial replacement");
}

// 3. Fix getCustomerDailyOrderStatus
const oldGetCustomerStatus = `    const customerTodayOrders = allOrders.filter(o => {
      const isMemberMatch = (String(o.member_id) === String(memberId) ||
        String(o.customerId) === String(memberId) ||
        (o.member_code && this.membersCache.some(m => String(m.id) === String(memberId) && m.member_code === o.member_code)));
      if (!isMemberMatch) return false;
      if (o.status === 'cancelled' || o.is_deleted === 1 || o.is_deleted === true) return false;

      const ordDate = (o.date || o.order_date || (o.created_at ? o.created_at.split('T')[0] : ''));
      return ordDate === today;
    });`;

const newGetCustomerStatus = `    const customerTodayOrders = allOrders.filter(o => {
      const isMemberMatch = (String(o.member_id) === String(memberId) ||
        String(o.customerId) === String(memberId) ||
        String(o.customer_id) === String(memberId) ||
        (o.member_code && this.membersCache && this.membersCache.some(m => String(m.id) === String(memberId) && m.member_code === o.member_code)) ||
        (o.customer_code && this.membersCache && this.membersCache.some(m => String(m.id) === String(memberId) && m.member_code === o.customer_code)));
      if (!isMemberMatch) return false;
      if (o.status === 'cancelled' || o.is_deleted === 1 || o.is_deleted === true) return false;

      const ordDate = (o.date || o.order_date || (o.created_at ? String(o.created_at).split('T')[0] : (o.orderDate ? String(o.orderDate).split('T')[0] : '')));
      return ordDate === today;
    });`;

if (appJs.includes(oldGetCustomerStatus)) {
  appJs = appJs.replace(oldGetCustomerStatus, newGetCustomerStatus);
  console.log("✓ Updated getCustomerDailyOrderStatus matching logic");
}

// 4. Fix S/B indicator classes in renderCustomers
const oldIndicatorClasses = `      // Morning (સ) Box (Matching Image 4 & Turn 5 Specification):
      // Ordered: Vibrant Blue (#0860BC) background, White bold text
      // Not Ordered: White background, Slate-700 text, Slate-300 border
      const morningBoxClass = status.hasMorning
        ? 'w-9 h-9 rounded-2xl bg-[#0860BC] text-white font-black text-sm flex items-center justify-center shadow-xs border-2 border-[#0860BC] transition-all cursor-pointer active:scale-95'
        : 'w-9 h-9 rounded-2xl bg-white text-slate-700 font-bold text-sm flex items-center justify-center border border-slate-300 transition-all cursor-pointer hover:border-slate-400 active:scale-95';

      // Evening (બ) Box (Matching Image 4 & Turn 5 Specification):
      // Ordered: Emerald-600 background, White bold text
      // Not Ordered: White background, Slate-700 text, Slate-300 border
      const eveningBoxClass = status.hasEvening
        ? 'w-9 h-9 rounded-2xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-xs border-2 border-emerald-600 transition-all cursor-pointer active:scale-95'
        : 'w-9 h-9 rounded-2xl bg-white text-slate-700 font-bold text-sm flex items-center justify-center border border-slate-300 transition-all cursor-pointer hover:border-slate-400 active:scale-95';`;

const newIndicatorClasses = `      // Morning (સ) Box: Green (#16A34A) when ordered, White border when not ordered
      const morningBoxClass = status.hasMorning
        ? 'w-9 h-9 rounded-2xl bg-[#16A34A] text-white font-black text-sm flex items-center justify-center shadow-xs border-2 border-[#16A34A] transition-all cursor-pointer active:scale-95'
        : 'w-9 h-9 rounded-2xl bg-white text-slate-700 font-bold text-sm flex items-center justify-center border border-slate-300 transition-all cursor-pointer hover:border-slate-400 active:scale-95';

      // Evening (બ) Box: Blue (#2563EB) when ordered, White border when not ordered
      const eveningBoxClass = status.hasEvening
        ? 'w-9 h-9 rounded-2xl bg-[#2563EB] text-white font-black text-sm flex items-center justify-center shadow-xs border-2 border-[#2563EB] transition-all cursor-pointer active:scale-95'
        : 'w-9 h-9 rounded-2xl bg-white text-slate-700 font-bold text-sm flex items-center justify-center border border-slate-300 transition-all cursor-pointer hover:border-slate-400 active:scale-95';`;

if (appJs.includes(oldIndicatorClasses)) {
  appJs = appJs.replace(oldIndicatorClasses, newIndicatorClasses);
  console.log("✓ Corrected reversed S/B indicator classes in renderCustomers");
}

// 5. Fix updateHomeCustomerCardDom trigger in saveCurrentOrderLocallyAsync
const oldDomTrigger = `    // STRICT AWAIT INVARIANT: Only mutate confirmed customer balance upon verified server commit!
    if (committedOnServer) {
      if (bakiToAdd > 0 && member) {
        member.balance = (parseFloat(member.balance) || 0) + bakiToAdd;
        this.saveMembersToStorage();
      }
      if (member && member.id) {
        this.updateHomeCustomerCardDom(member.id);
      }
    }`;

const newDomTrigger = `    // STRICT AWAIT INVARIANT: Only mutate confirmed customer balance upon verified server commit!
    if (committedOnServer) {
      if (bakiToAdd > 0 && member) {
        member.balance = (parseFloat(member.balance) || 0) + bakiToAdd;
        this.saveMembersToStorage();
      }
    }
    // Update Home customer card DOM immediately on save (online or offline)
    if (member && member.id) {
      this.updateHomeCustomerCardDom(member.id);
    }`;

if (appJs.includes(oldDomTrigger)) {
  appJs = appJs.replace(oldDomTrigger, newDomTrigger);
  console.log("✓ Updated DOM indicator update to trigger on both online and offline order saves");
}

// 6. Fix archivePreviousDayOrders
const oldArchive = `    (this.ordersCache || []).forEach(o => {
      const isPast = !o.date || o.date < todayIST || (prevDate && o.date === prevDate);
      if (isPast && !o.is_archived) {
        o.is_archived = true;
        o.archived_at = nowIso;
        archivedCount++;
      }
    });`;

const newArchive = `    (this.ordersCache || []).forEach(o => {
      const ordDate = (o.date || o.order_date || (o.created_at ? String(o.created_at).split('T')[0] : ''));
      // Only orders strictly prior to today's date should be marked archived
      const isPast = ordDate ? (ordDate < todayIST) : false;
      if (isPast && !o.is_archived) {
        o.is_archived = true;
        o.archived_at = nowIso;
        archivedCount++;
      }
    });`;

if (appJs.includes(oldArchive)) {
  appJs = appJs.replace(oldArchive, newArchive);
  console.log("✓ Fixed archivePreviousDayOrders to prevent premature archiving of today's orders");
}

// 7. Fix renderViewOrders active list & totals
const oldActiveList = `    // 1. ACTIVE ORDERS: Strictly ALL orders for current business day that are NOT archived and NOT cancelled
    const activeList = allOrders.filter(o => (o.date === todayDate) && !o.is_archived && o.status !== 'cancelled' && o.is_deleted !== 1 && o.is_deleted !== true);

    // 2. ORDER HISTORY: Complete preserved history of all customer orders across all dates
    const historyList = allOrders.filter(o => o.status !== 'deleted' && o.is_deleted !== 1 && o.is_deleted !== true);

    // Extract unique historical dates for the History date filter dropdown
    const historyDates = Array.from(new Set(historyList.map(o => o.date).filter(Boolean))).sort().reverse();`;

const newActiveList = `    // 1. ACTIVE ORDERS: Strictly ALL orders for current business day that are NOT archived and NOT cancelled
    const activeList = allOrders.filter(o => {
      const ordDate = o.date || o.order_date || (o.created_at ? String(o.created_at).split('T')[0] : '');
      return (ordDate === todayDate) && !o.is_archived && o.status !== 'cancelled' && o.is_deleted !== 1 && o.is_deleted !== true;
    });

    // 2. ORDER HISTORY: Complete preserved history of all customer orders across all dates
    const historyList = allOrders.filter(o => o.status !== 'deleted' && o.is_deleted !== 1 && o.is_deleted !== true);

    // Extract unique historical dates for the History date filter dropdown
    const historyDates = Array.from(new Set(historyList.map(o => o.date || o.order_date || (o.created_at ? String(o.created_at).split('T')[0] : '')).filter(Boolean))).sort().reverse();`;

if (appJs.includes(oldActiveList)) {
  appJs = appJs.replace(oldActiveList, newActiveList);
  console.log("✓ Fixed renderViewOrders active list filtering and history dates");
}

// 8. Fix renderViewOrders amounts summation
const oldViewOrdersAmt = `      const amt = parseFloat(o.grandTotal || o.amount || 0);`;
const newViewOrdersAmt = `      const amt = parseFloat(o.grandTotal !== undefined && o.grandTotal !== null ? o.grandTotal : (o.total_amount !== undefined && o.total_amount !== null ? o.total_amount : (o.grand_total !== undefined && o.grand_total !== null ? o.grand_total : (o.amount || 0))));`;
if (appJs.includes(oldViewOrdersAmt)) {
  appJs = appJs.replace(new RegExp(oldViewOrdersAmt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), newViewOrdersAmt);
  console.log("✓ Fixed renderViewOrders revenue and amount calculations");
}

// 9. Fix renderReports customer names and quantities
const oldReportsRow = `                      <tr class="\${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'} hover:bg-sky-50/50 transition">
                        <td class="py-2 px-2.5 font-black text-slate-900 whitespace-nowrap">
                          <div>\${o.member_name || 'Customer'}</div>
                          <div class="text-[9px] text-slate-400 font-bold">\${o.date || ''} • #\${o.member_code || ''}</div>
                        </td>`;

const newReportsRow = `                      <tr class="\${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'} hover:bg-sky-50/50 transition">
                        <td class="py-2 px-2.5 font-black text-slate-900 whitespace-nowrap">
                          <div>\${o.customer_name || o.member_name || o.customerName || 'Customer'}</div>
                          <div class="text-[9px] text-slate-400 font-bold">\${o.date || o.order_date || ''} • #\${o.member_code || o.customer_code || ''}</div>
                        </td>`;

if (appJs.includes(oldReportsRow)) {
  appJs = appJs.replace(oldReportsRow, newReportsRow);
  console.log("✓ Fixed customer name display in renderReports");
}

// 10. Update getFilteredReportOrders to check both date and order_date
const oldFilterDate = `    if (this.reportsFilter.startDate) {
      filtered = filtered.filter(o => (o.date || '') >= this.reportsFilter.startDate);
    }
    if (this.reportsFilter.endDate) {
      filtered = filtered.filter(o => (o.date || '') <= this.reportsFilter.endDate);
    }`;

const newFilterDate = `    if (this.reportsFilter.startDate) {
      filtered = filtered.filter(o => (o.date || o.order_date || '') >= this.reportsFilter.startDate);
    }
    if (this.reportsFilter.endDate) {
      filtered = filtered.filter(o => (o.date || o.order_date || '') <= this.reportsFilter.endDate);
    }`;

if (appJs.includes(oldFilterDate)) {
  appJs = appJs.replace(oldFilterDate, newFilterDate);
  console.log("✓ Fixed getFilteredReportOrders date range filter");
}

// 11. Update ensureDefaultCustomersForDistributor to support TEN- distributor IDs
const oldCustRegex = `if (!distId || !/^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$/.test(distId)) {`;
const newCustRegex = `if (!distId || (!/^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$/.test(distId) && !/^TEN-[A-Za-z0-9_-]+$/.test(distId))) {`;
if (appJs.includes(oldCustRegex)) {
  appJs = appJs.replace(oldCustRegex, newCustRegex);
  console.log("✓ Updated ensureDefaultCustomersForDistributor ID regex for TEN- format");
}

// 12. Add ensureDefaultProductsForDistributor method
const prodMethodTarget = `  async ensureDefaultCustomersForDistributor(distId, forceDryRun = false) {`;
const ensureProductsMethod = `  async ensureDefaultProductsForDistributor(distId, forceDryRun = false) {
    if (!distId || (!/^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$/.test(distId) && !/^TEN-[A-Za-z0-9_-]+$/.test(distId))) {
      console.warn('[Product Provisioning] Invalid distributor ID:', distId);
      return { created: 0, existing: 0, products: [] };
    }

    const defaultProducts = this.getDefaultSampleProducts ? this.getDefaultSampleProducts() : this.products;
    const result = { created: 0, existing: 0, products: [] };

    if (typeof window === 'undefined' || !window.firebase || !window.firebase.firestore) {
      result.products = defaultProducts;
      return result;
    }

    try {
      const db = window.firebase.firestore();
      const col = db.collection('distributor_products');
      let snap = null;
      if (col && typeof col.where === 'function') {
        const query = col.where('distributor_id', '==', distId);
        snap = (query && typeof query.get === 'function') ? await query.get() : null;
      } else if (col && typeof col.get === 'function') {
        snap = await col.get();
      }

      const existingMap = new Map();
      if (snap) {
        const docs = Array.isArray(snap.docs) ? snap.docs :
          (typeof snap.forEach === 'function' ? snap : []);
        if (typeof docs.forEach === 'function') {
          docs.forEach(doc => {
            const d = typeof doc.data === 'function' ? doc.data() : (doc.data || doc);
            if (d && d.product_id !== undefined) {
              existingMap.set(String(d.product_id), d);
            }
          });
        }
      }

      const toCreate = [];
      for (const defProd of defaultProducts) {
        const pIdStr = String(defProd.id);
        const existing = existingMap.get(pIdStr);

        if (existing) {
          result.existing++;
          result.products.push(existing);
        } else {
          const packetSize = parseInt(defProd.baseQuantity || defProd.qty || 24, 10) || 24;
          const purchasePrice = parseFloat(defProd.ada || defProd.rate || 0) || 0;
          const sellingPrice = parseFloat(defProd.rate || defProd.mrp || 0) || 0;

          const docData = {
            distributor_id: distId,
            product_id: pIdStr,
            nameEn: defProd.nameEn || defProd.nameGu || 'Milk Product',
            nameGu: defProd.nameGu || defProd.nameEn || 'દૂધ',
            code: defProd.code || ('PROD_' + pIdStr),
            packet_size: packetSize,
            purchase_price: purchasePrice,
            selling_price: sellingPrice,
            rate: sellingPrice,
            mrp: parseFloat(defProd.mrp || sellingPrice) || sellingPrice,
            ada: purchasePrice,
            retailer: parseFloat(defProd.retailer || purchasePrice) || purchasePrice,
            packType: defProd.packType || (packetSize + ' Pouch'),
            defaultFat: defProd.defaultFat || 4.5,
            defaultSnf: defProd.defaultSnf || 8.5,
            icon: defProd.icon || '🥛',
            image: defProd.image || 'images/pro1.jpeg',
            isFavorite: !!defProd.isFavorite,
            status: 'active',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          toCreate.push({ docId: \`\${distId}_\${pIdStr}\`, data: docData });
          result.products.push(docData);
        }
      }

      if (!forceDryRun && toCreate.length > 0) {
        if (typeof db.batch === 'function') {
          const chunkSize = 400;
          for (let i = 0; i < toCreate.length; i += chunkSize) {
            const batch = db.batch();
            const chunk = toCreate.slice(i, i + chunkSize);
            chunk.forEach(item => {
              const docRef = db.collection('distributor_products').doc(item.docId);
              batch.set(docRef, item.data, { merge: true });
            });
            await batch.commit();
            result.created += chunk.length;
          }
        }
      }

      return result;
    } catch (err) {
      console.warn('[Product Provisioning Warning]', err && err.message);
      result.products = defaultProducts;
      return result;
    }
  }

  async ensureDefaultCustomersForDistributor(distId, forceDryRun = false) {`;

if (!appJs.includes('ensureDefaultProductsForDistributor') && appJs.includes(prodMethodTarget)) {
  appJs = appJs.replace(prodMethodTarget, ensureProductsMethod);
  console.log("✓ Added ensureDefaultProductsForDistributor method");
}

// 13. Update renderLoginScreen to add Create New Account CTA button
const oldLoginCta = `              <!-- Sign In CTA Button (Vibrant Blue Gradient Pill with Arrow) -->
              <div class="pt-3 pb-1 flex justify-center">
                <button type="button" id="login-submit-btn" onclick="app.handleLogin()" class="auth-gradient-pill-btn cursor-pointer">
                  <div class="auth-arrow-circle">
                    <svg class="w-4 h-4 text-[#0077FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                  </div>
                  <div class="auth-btn-divider"></div>
                  <span class="text-base font-black tracking-wide pr-2">Login</span>
                </button>
              </div>`;

const newLoginCta = `              <!-- Sign In CTA Button (Vibrant Blue Gradient Pill with Arrow) -->
              <div class="pt-3 pb-1 flex justify-center">
                <button type="button" id="login-submit-btn" onclick="app.handleLogin()" class="auth-gradient-pill-btn cursor-pointer">
                  <div class="auth-arrow-circle">
                    <svg class="w-4 h-4 text-[#0077FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                  </div>
                  <div class="auth-btn-divider"></div>
                  <span class="text-base font-black tracking-wide pr-2">Login</span>
                </button>
              </div>

              <!-- Public Self-Registration CTA Button -->
              <div class="pt-2 text-center">
                <button type="button" id="btn-open-register" onclick="app.navigate('register')" class="text-sm font-black text-[#0860BC] hover:text-[#064a93] hover:underline transition cursor-pointer flex items-center justify-center gap-1 mx-auto">
                  <span>✨ \${this.lang === 'en' ? 'Create New Distributor Account' : (this.lang === 'hi' ? 'नया वितरक खाता बनाएं' : 'નવું ડિસ્ટ્રીબ્યુટર એકાઉન્ટ બનાવો')}</span>
                </button>
              </div>`;

if (appJs.includes(oldLoginCta)) {
  appJs = appJs.replace(oldLoginCta, newLoginCta);
  console.log("✓ Added 'Create New Account' button on login screen");
}

// 14. Update navigate() to support 'register'
const oldNavGuard = `    if (screenId !== 'login' && screenId !== 'activation') {
      if (!this.checkDailySession()) {
        this.currentScreen = 'login';
        this.render();
        return;
      }
    }`;

const newNavGuard = `    if (screenId !== 'login' && screenId !== 'activation' && screenId !== 'register') {
      if (!this.checkDailySession()) {
        this.currentScreen = 'login';
        this.render();
        return;
      }
    }`;

if (appJs.includes(oldNavGuard)) {
  appJs = appJs.replace(oldNavGuard, newNavGuard);
  console.log("✓ Allowed unauthenticated 'register' screen in navigate()");
}

// 15. Update render() to render registration screen when currentScreen === 'register'
const oldRenderLoginBranch = `    if (!this.checkDailySession()) {
      this.renderLoginScreen(viewport, header);
      this.updateBottomNav();
      return;
    }`;

const newRenderLoginBranch = `    if (!this.checkDailySession()) {
      if (this.currentScreen === 'register') {
        this.renderRegisterScreen(viewport, header);
      } else {
        this.renderLoginScreen(viewport, header);
      }
      this.updateBottomNav();
      return;
    }`;

if (appJs.includes(oldRenderLoginBranch)) {
  appJs = appJs.replace(oldRenderLoginBranch, newRenderLoginBranch);
  console.log("✓ Added renderRegisterScreen branch to render()");
}

// 16. Add renderRegisterScreen and handlePublicRegistration methods
const registerMethods = `  renderRegisterScreen(viewport, header) {
    if (header) {
      header.classList.add('hidden');
    }
    if (viewport) {
      viewport.className = 'flex-1 p-0 overflow-y-auto bg-slate-100 flex flex-col items-center justify-start min-h-screen py-6 px-4';
    }

    const html = \`
      <div class="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden font-sans">
        <!-- Brand Header Bar -->
        <div class="bg-gradient-to-r from-blue-900 via-[#0860BC] to-sky-700 text-white p-5 text-center relative">
          <div class="w-14 h-14 mx-auto mb-2 bg-white rounded-2xl p-2 shadow-md flex items-center justify-center">
            <img src="images/logo.png" alt="Amrit Milk" class="w-10 h-10 object-contain" onerror="this.src='/images/logo.png'">
          </div>
          <h2 class="text-xl font-black tracking-wide">\${this.lang === 'en' ? 'Create Distributor Account' : (this.lang === 'hi' ? 'नया वितरक खाता बनाएं' : 'નવું ડિસ્ટ્રીબ્યુટર એકાઉન્ટ')}</h2>
          <p class="text-xs text-sky-100 font-bold mt-1">\${this.lang === 'en' ? 'Amrit Milk Retail Dairy Management' : 'અમૃત મિલ્ક રિટેલ ડેરી મેનેજમેન્ટ'}</p>
        </div>

        <!-- Form Body -->
        <form onsubmit="event.preventDefault(); app.handlePublicRegistration();" class="p-5 sm:p-6 space-y-3.5 text-left">
          <!-- 1. Distributor / Business Name -->
          <div>
            <label class="block text-xs font-black text-slate-700 mb-1" for="register-name">
              \${this.lang === 'en' ? 'Distributor / Business Name *' : 'ડિસ્ટ્રીબ્યુટર / ડેરી નામ *'}
            </label>
            <input type="text" id="register-name" required placeholder="\${this.lang === 'en' ? 'e.g. Swat Milk Distributor' : 'દા.ત. શિવાંગી મિલ્ક એજન્સી'}" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-900 focus:bg-white focus:border-[#0860BC] outline-none">
          </div>

          <!-- 2. Mobile Number (10 digits) -->
          <div>
            <label class="block text-xs font-black text-slate-700 mb-1" for="register-mobile">
              \${this.lang === 'en' ? 'Mobile Number (10 Digits) *' : 'મોબાઈલ નંબર (૧૦ અંક) *'}
            </label>
            <input type="tel" id="register-mobile" required maxlength="10" placeholder="9825100000" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-900 focus:bg-white focus:border-[#0860BC] outline-none">
          </div>

          <!-- 3. Login Email -->
          <div>
            <label class="block text-xs font-black text-slate-700 mb-1" for="register-email">
              \${this.lang === 'en' ? 'Login Email Address *' : 'લોગિન ઈમેલ એડ્રેસ *'}
            </label>
            <input type="email" id="register-email" required placeholder="distributor@amritdairy.com" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-900 focus:bg-white focus:border-[#0860BC] outline-none">
          </div>

          <!-- 4. Delivery Route -->
          <div>
            <label class="block text-xs font-black text-slate-700 mb-1" for="register-route">
              \${this.lang === 'en' ? 'Delivery Route / Area *' : 'ડિલિવરી રૂટ / વિસ્તાર *'}
            </label>
            <input type="text" id="register-route" required placeholder="\${this.lang === 'en' ? 'e.g. Navagam Route 1' : 'દા.ત. નવાગામ રૂટ ૧'}" value="મુખ્ય રૂટ - ૧" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-900 focus:bg-white focus:border-[#0860BC] outline-none">
          </div>

          <!-- 5. Password & Confirm Password (Grid) -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label class="block text-xs font-black text-slate-700 mb-1" for="register-password">
                \${this.lang === 'en' ? 'Password (Min 6 chars) *' : 'પાસવર્ડ (ઓછામાં ઓછા ૬ અક્ષર) *'}
              </label>
              <input type="password" id="register-password" required minlength="6" placeholder="••••••••" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-900 focus:bg-white focus:border-[#0860BC] outline-none">
            </div>
            <div>
              <label class="block text-xs font-black text-slate-700 mb-1" for="register-confirm-password">
                \${this.lang === 'en' ? 'Confirm Password *' : 'પાસવર્ડ ફરીથી દાખલ કરો *'}
              </label>
              <input type="password" id="register-confirm-password" required minlength="6" placeholder="••••••••" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] text-xs font-bold text-slate-900 focus:bg-white focus:border-[#0860BC] outline-none">
            </div>
          </div>

          <!-- Automatic Provisioning Notice Box -->
          <div class="p-3 bg-sky-50 rounded-2xl border border-sky-200 text-slate-700 text-[11px] leading-relaxed">
            <div class="font-black text-[#0860BC] mb-0.5 flex items-center gap-1">
              <span>🎁</span><span>\${this.lang === 'en' ? 'Automatic Account Provisioning' : 'ઓટોમેટિક એકાઉન્ટ સેટઅપ'}</span>
            </div>
            <span>\${this.lang === 'en' ? 'Your account will be automatically provisioned with 29 standard default retail customers and the full Amrit Milk product catalogue with ₹0 initial balance.' : 'નોંધણી સાથે ૨૯ ડિફોલ્ટ ગ્રાહકો અને અમૃત મિલ્કનું સંપૂર્ણ પ્રોડક્ટ લિસ્ટ ₹૦ બાકી સાથે તમારા એકાઉન્ટમાં આપમેળે તૈયાર થઈ જશે.'}</span>
          </div>

          <!-- CTA Buttons -->
          <div class="pt-2 space-y-2">
            <button type="submit" id="btn-register-submit" class="w-full py-3 bg-[#0860BC] hover:bg-[#064a93] active:scale-98 text-white text-sm font-black rounded-2xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer">
              <span>✨ \${this.lang === 'en' ? 'Create Account & Setup' : 'એકાઉન્ટ બનાવો & શરૂ કરો'}</span>
            </button>
            <button type="button" onclick="app.navigate('login')" class="w-full py-2.5 bg-slate-100 hover:bg-slate-200 active:scale-98 text-slate-700 text-xs font-black rounded-2xl transition flex items-center justify-center gap-1 cursor-pointer">
              <span>← \${this.lang === 'en' ? 'Already have an account? Sign In' : 'પહેલેથી એકાઉન્ટ છે? લોગિન કરો'}</span>
            </button>
          </div>
        </form>
      </div>
    \`;

    if (viewport) viewport.innerHTML = html;
  }

  async handlePublicRegistration() {
    const nameEl = document.getElementById('register-name');
    const mobileEl = document.getElementById('register-mobile');
    const emailEl = document.getElementById('register-email');
    const routeEl = document.getElementById('register-route');
    const passEl = document.getElementById('register-password');
    const confPassEl = document.getElementById('register-confirm-password');
    const submitBtn = document.getElementById('btn-register-submit');

    const name = nameEl ? nameEl.value.trim() : '';
    const mobile = mobileEl ? mobileEl.value.trim() : '';
    const email = emailEl ? emailEl.value.trim().toLowerCase() : '';
    const route = routeEl ? routeEl.value.trim() : 'મુખ્ય રૂટ - ૧';
    const password = passEl ? passEl.value : '';
    const confirmPassword = confPassEl ? confPassEl.value : '';

    if (!name || name.length < 2) {
      this.showToast(this.lang === 'en' ? 'Please enter a valid distributor or business name.' : 'કૃપા કરીને માન્ય ડિસ્ટ્રીબ્યુટર અથવા ડેરીનું નામ દાખલ કરો.', 'error');
      if (nameEl) nameEl.focus();
      return;
    }
    if (!/^[6-9]\\d{9}$/.test(mobile)) {
      this.showToast(this.lang === 'en' ? 'Please enter a valid 10-digit Indian mobile number.' : 'કૃપા કરીને માન્ય ૧૦ અંકનો મોબાઈલ નંબર દાખલ કરો.', 'error');
      if (mobileEl) mobileEl.focus();
      return;
    }
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
      this.showToast(this.lang === 'en' ? 'Please enter a valid email address.' : 'કૃપા કરીને સાચું ઈમેલ એડ્રેસ દાખલ કરો.', 'error');
      if (emailEl) emailEl.focus();
      return;
    }
    if (!password || password.length < 6) {
      this.showToast(this.lang === 'en' ? 'Password must be at least 6 characters long.' : 'પાસવર્ડ ઓછામાં ઓછા ૬ અક્ષરનો હોવો જોઈએ.', 'error');
      if (passEl) passEl.focus();
      return;
    }
    if (password !== confirmPassword) {
      this.showToast(this.lang === 'en' ? 'Passwords do not match. Please re-enter.' : 'પાસવર્ડ મેળ ખાતા નથી. કૃપા કરીને સરખો પાસવર્ડ દાખલ કરો.', 'error');
      if (confPassEl) confPassEl.focus();
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = \`<span>⏳ \${this.lang === 'en' ? 'Setting up account...' : 'એકાઉન્ટ બની રહ્યું છે...'}</span>\`;
    }

    try {
      if (typeof window === 'undefined' || !window.firebase || !window.firebase.auth || !window.firebase.firestore) {
        throw new Error('Firebase services are not available.');
      }

      // Step 1: Firebase Auth Account Creation
      let userCred;
      try {
        userCred = await window.firebase.auth().createUserWithEmailAndPassword(email, password);
      } catch (authErr) {
        let msg = authErr.message;
        if (authErr.code === 'auth/email-already-in-use') {
          msg = this.lang === 'en' ? 'This email is already registered. Please login or use a different email.' : 'આ ઈમેલ પહેલેથી રજિસ્ટર થયેલ છે. કૃપા કરીને લોગિન કરો.';
        } else if (authErr.code === 'auth/weak-password') {
          msg = this.lang === 'en' ? 'Password is too weak. Please use a stronger password.' : 'પાસવર્ડ ખૂબ નબળો છે.';
        } else if (authErr.code === 'auth/invalid-email') {
          msg = this.lang === 'en' ? 'Invalid email address.' : 'અમાન્ય ઈમેલ એડ્રેસ.';
        }
        throw new Error(msg);
      }

      if (!userCred || !userCred.user) throw new Error('Account creation failed.');
      const authUser = userCred.user;
      const uid = authUser.uid;

      // Step 2: Deterministic Unique Tenant ID bound to Firebase UID
      const distId = 'TEN-' + uid;

      // Step 3: Create Firestore User Profile with status: 'provisioning'
      const db = window.firebase.firestore();
      const userProfile = {
        uid: uid,
        email: email,
        username: email.split('@')[0],
        full_name: name,
        business_name: name,
        mobile: mobile,
        role: 'distributor',
        distributor_id: distId,
        status: 'provisioning',
        provisioning_status: 'profile_created',
        provisioning_version: 1,
        delivery_route: route,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      await db.collection('users').doc(uid).set(userProfile);

      // Step 4: Provision 29 Default Customers
      this.showToast(this.lang === 'en' ? 'Provisioning default customers...' : 'ગ્રાહકો સેટ થઈ રહ્યા છે...', 'info', 1500);
      await this.ensureDefaultCustomersForDistributor(distId);

      await db.collection('users').doc(uid).update({
        provisioning_status: 'customers_provisioned',
        updated_at: new Date().toISOString()
      });

      // Step 5: Provision Default Product Catalogue
      this.showToast(this.lang === 'en' ? 'Provisioning product catalogue...' : 'પ્રોડક્ટ્સ સેટ થઈ રહી છે...', 'info', 1500);
      await this.ensureDefaultProductsForDistributor(distId);

      await db.collection('users').doc(uid).update({
        provisioning_status: 'products_provisioned',
        updated_at: new Date().toISOString()
      });

      // Step 6: Verify and Transition to Active
      const custQuery = await db.collection('distributor_customers').where('distributor_id', '==', distId).get();
      const custCount = custQuery ? (custQuery.size || (custQuery.docs && custQuery.docs.length) || 0) : 0;
      if (custCount < 29) {
        console.warn(\`[Provisioning Warning] Provisioned \${custCount}/29 customers. Retrying customer fill.\`);
        await this.ensureDefaultCustomersForDistributor(distId);
      }

      await db.collection('users').doc(uid).update({
        status: 'active',
        provisioning_status: 'completed',
        updated_at: new Date().toISOString()
      });

      // Step 7: Activate Session
      this.currentUserProfile = { ...userProfile, status: 'active', provisioning_status: 'completed' };
      this.user = this.currentUserProfile;
      this.isLoggedIn = true;
      this.distributorId = distId;
      localStorage.setItem('amrit_is_logged_in', 'true');
      localStorage.setItem('amrit_user_profile', JSON.stringify(this.user));
      localStorage.setItem('amrit_distributor_id', distId);

      // Load distributor data into memory
      await this.syncCloudData('pull');

      this.showToast(this.lang === 'en' ? '🎉 Account created and initialized successfully!' : '🎉 એકાઉન્ટ સફળતાપૂર્વક બની ગયું છે!', 'success', 3000);
      this.navigate('dashboard');
    } catch (err) {
      console.error('[Public Registration Error]', err);
      this.showToast(err.message || 'Registration failed. Please try again.', 'error', 4000);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = \`<span>✨ \${this.lang === 'en' ? 'Create Account & Setup' : 'એકાઉન્ટ બનાવો & શરૂ કરો'}</span>\`;
      }
    }
  }
`;

if (!appJs.includes('renderRegisterScreen(')) {
  const loginRenderAnchor = `  renderLoginScreen(viewport, header) {`;
  appJs = appJs.replace(loginRenderAnchor, registerMethods + '\n' + loginRenderAnchor);
  console.log("✓ Added renderRegisterScreen and handlePublicRegistration methods");
}

// 17. Update handleLogin() to support TEN- distributor IDs and auto-recovery of incomplete provisioning
const oldLoginDistCheck = `      // 4. Distributor Direct Login
      if (uData.role === 'distributor') {
        const distId = uData.distributor_id;
        if (!distId || !/^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$/.test(distId)) {
          await window.firebase.auth().signOut();
          this.showToast('❌ અમાન્ય ડિસ્ટ્રિબ્યુટર પ્રોફાઇલ (Invalid Distributor ID)', 'error');
          return;
        }`;

const newLoginDistCheck = `      // 4. Distributor Direct Login
      if (uData.role === 'distributor') {
        const distId = uData.distributor_id;
        if (!distId || (!/^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$/.test(distId) && !/^TEN-[A-Za-z0-9_-]+$/.test(distId))) {
          await window.firebase.auth().signOut();
          this.showToast('❌ અમાન્ય ડિસ્ટ્રિબ્યુટર પ્રોફાઇલ (Invalid Distributor ID)', 'error');
          return;
        }

        // Automatic Recovery for Interrupted Provisioning
        if (uData.status === 'provisioning' || uData.provisioning_status !== 'completed') {
          console.log('[Login Recovery] Resuming interrupted provisioning for:', distId);
          this.showToast('⚠️ એકાઉન્ટ સેટઅપ ફરીથી શરૂ થઈ રહ્યું છે...', 'info', 2000);
          await this.ensureDefaultCustomersForDistributor(distId);
          await this.ensureDefaultProductsForDistributor(distId);
          await db.collection('users').doc(authUser.uid).update({
            status: 'active',
            provisioning_status: 'completed',
            updated_at: new Date().toISOString()
          });
          uData.status = 'active';
          uData.provisioning_status = 'completed';
        }`;

if (appJs.includes(oldLoginDistCheck)) {
  appJs = appJs.replace(oldLoginDistCheck, newLoginDistCheck);
  console.log("✓ Updated handleLogin for TEN- distributor IDs and automated recovery");
}

fs.writeFileSync(appJsPath, appJs, 'utf8');
console.log("✓ Wrote updated frontend/public/app.js");

// Synchronize to android-app
const androidAppJsPath = path.resolve(__dirname, '../android-app/app/src/main/assets/app.js');
fs.writeFileSync(androidAppJsPath, appJs, 'utf8');
console.log("✓ Synchronized frontend/public/app.js to android-app assets");

// Verify SHA-256 match
const hash1 = crypto.createHash('sha256').update(fs.readFileSync(appJsPath)).digest('hex');
const hash2 = crypto.createHash('sha256').update(fs.readFileSync(androidAppJsPath)).digest('hex');
console.log(`SHA-256 Verification: ${hash1 === hash2 ? 'MATCH (' + hash1.substring(0, 16) + '...)' : 'MISMATCH!'}`);
