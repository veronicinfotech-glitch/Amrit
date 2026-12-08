const fs = require('fs');
const path = require('path');

const appPath = path.resolve('E:/Amrit/Amrit/frontend/public/app.js');
let content = fs.readFileSync(appPath, 'utf8');

console.log('Original content length:', content.length);

// 1. In resumeDistributorProvisioning: Ensure business_name and mobile are present in newProfile
const caseCTarget = `    // Case C: Auth exists but profile is missing
    if (!existingProfile) {
      console.log('[Recovery Case C] Auth exists but profile missing. Creating profile in provisioning status...');
      const newProfile = {
        uid: uid,
        email: authUser.email || '',
        username: (authUser.email || '').split('@')[0],
        full_name: authUser.displayName || 'ડિસ્ટ્રિબ્યુટર',
        role: 'distributor',
        distributor_id: expectedDistId,
        status: 'provisioning',
        provisioning_status: 'profile_recovered',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };`;

const caseCReplacement = `    // Case C: Auth exists but profile is missing
    if (!existingProfile) {
      console.log('[Recovery Case C] Auth exists but profile missing. Creating profile in provisioning status...');
      const newProfile = {
        uid: uid,
        email: authUser.email || '',
        username: (authUser.email || '').split('@')[0],
        full_name: authUser.displayName || 'ડિસ્ટ્રિબ્યુટર',
        business_name: authUser.displayName || 'ડિસ્ટ્રિબ્યુટર',
        mobile: authUser.phoneNumber || '',
        role: 'distributor',
        distributor_id: expectedDistId,
        status: 'provisioning',
        provisioning_status: 'profile_recovered',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };`;

if (!content.includes(caseCTarget)) {
  console.error('ERROR: caseCTarget not found');
} else {
  content = content.replace(caseCTarget, caseCReplacement);
  console.log('✓ Applied Case C newProfile patch in resumeDistributorProvisioning');
}

// 2. In handleLogin: Automatic profile recovery on login when Firestore profile is missing
const loginCaseCTarget = `      // Case C: Authenticated account exists in Firebase Auth but profile is missing in Firestore
      if (!uDoc || !uDoc.exists) {
        if (this.isSetupRecoveryMode) {
          console.log('[Login Case C] Recovery mode: Authenticated user without Firestore profile. Recovering for UID:', authUser.uid);
          this.showToast(this.lang === 'en' ? 'Setting up new distributor profile...' : 'નવી પ્રોફાઇલ સેટ થઈ રહી છે...', 'info', 2500);
          try {
            const recRes = await this.resumeDistributorProvisioning(authUser, null, db);
            uDoc = { exists: true, data: () => recRes.profile };
            this.isSetupRecoveryMode = false;
          } catch (recErr) {
            console.error('[Login Case C Recovery Error]', recErr);
            await window.firebase.auth().signOut();
            this.showToast('❌ એકાઉન્ટ સેટઅપ પુનઃપ્રાપ્તિ નિષ્ફળ થઈ. કૃપા કરીને સપોર્ટનો સંપર્ક કરો.', 'error');
            return;
          }
        } else {
          await window.firebase.auth().signOut();
          this.showToast('❌ અનધિકૃત ખાતું: વપરાશકર્તા પ્રોફાઇલ મળી નથી (Unauthorized User: Profile not found). Veronic એડમિનનો સંપર્ક કરો.', 'error');
          return;
        }
      }`;

const loginCaseCReplacement = `      // Case C: Authenticated account exists in Firebase Auth but profile is missing in Firestore
      if (!uDoc || !uDoc.exists) {
        console.log('[Login Case C] Authenticated user without Firestore profile. Recovering for UID:', authUser.uid);
        this.showToast(this.lang === 'en' ? 'Setting up distributor profile...' : 'નવી પ્રોફાઇલ સેટ થઈ રહી છે...', 'info', 2500);
        try {
          const recRes = await this.resumeDistributorProvisioning(authUser, null, db);
          uDoc = { exists: true, data: () => recRes.profile };
          this.isSetupRecoveryMode = false;
        } catch (recErr) {
          console.error('[Login Case C Recovery Error]', recErr);
          await window.firebase.auth().signOut();
          this.showToast('❌ એકાઉન્ટ સેટઅપ પુનઃપ્રાપ્તિ નિષ્ફળ થઈ. કૃપા કરીને સપોર્ટનો સંપર્ક કરો.', 'error');
          return;
        }
      }`;

if (!content.includes(loginCaseCTarget)) {
  console.error('ERROR: loginCaseCTarget not found');
} else {
  content = content.replace(loginCaseCTarget, loginCaseCReplacement);
  console.log('✓ Applied automatic Case C recovery in handleLogin');
}

// 3. Remove this.visitsCache initialization from constructor
content = content.replace(/this\.visitsCache\s*=\s*\[\];/g, '// visits functionality removed');

// 4. Remove visits loading & saving in syncCloudData
const syncVisitsRegex = /\/\/\s*Pull distributor_visits[\s\S]*?catch\s*\(e\)\s*\{\s*\}/;
if (syncVisitsRegex.test(content)) {
  content = content.replace(syncVisitsRegex, '// Pull distributor_visits removed per Phase 3');
  console.log('✓ Removed visits sync in syncCloudData');
} else {
  console.warn('WARN: syncVisitsRegex not found');
}

// 5. In syncPendingOfflineDrafts: remove `else if (d.type === 'visit') { ... }`
const visitDraftTarget = `            } else if (d.type === 'visit') {
              const p = d.payload || {};
              if (d.operation === 'delete' || p.status === 'cancelled') {
                batch.delete(db.collection('distributor_visits').doc(d.deterministic_doc_id));
              } else {
                batch.set(db.collection('distributor_visits').doc(d.deterministic_doc_id), {
                  distributor_id: currentDistId,
                  customer_id: String(d.customer_id),
                  business_date: p.business_date || todayStr,
                  shift: p.shift,
                  status: p.status || 'visited_no_order',
                  notes: p.notes || '',
                  created_at: firebase.firestore.FieldValue.serverTimestamp(),
                  updated_at: firebase.firestore.FieldValue.serverTimestamp()
                }, { merge: true });
              }
            }`;

if (content.includes(visitDraftTarget)) {
  content = content.replace(visitDraftTarget, '');
  console.log('✓ Removed visit draft syncing from syncPendingOfflineDrafts');
} else {
  console.warn('WARN: visitDraftTarget not found');
}

// 6. Remove all visit methods (getVisitsStorageKey down to renderOrderVisitActionBar)
const visitMethodsRegex = /\/\/\s*CUSTOMER LIST MORNING & EVENING INDEPENDENT ORDER & VISIT STATUS SYSTEM[\s\S]*?renderOrderVisitActionBar\([^)]*\)\s*\{[\s\S]*?\n  \}/;
if (visitMethodsRegex.test(content)) {
  content = content.replace(visitMethodsRegex, '// Visit methods removed per Phase 3');
  console.log('✓ Removed all visit methods');
} else {
  console.warn('WARN: visitMethodsRegex not found');
}

// 7. In getCustomerDailyOrderStatus: remove visit checks and return clean order status
const getStatusTargetRegex = /getCustomerDailyOrderStatus\(memberId,\s*targetDate\s*=\s*null\)\s*\{[\s\S]*?\n  normalizeWhatsAppNumber/;
const newGetStatus = `getCustomerDailyOrderStatus(memberId, targetDate = null) {
    const today = targetDate || this.getBusinessDate();
    const allOrders = this.ordersCache || [];

    const customerTodayOrders = allOrders.filter(o => {
      const isMemberMatch = (String(o.member_id) === String(memberId) ||
        String(o.customerId) === String(memberId) ||
        String(o.customer_id) === String(memberId) ||
        (o.member_code && this.membersCache && this.membersCache.some(m => String(m.id) === String(memberId) && m.member_code === o.member_code)) ||
        (o.customer_code && this.membersCache && this.membersCache.some(m => String(m.id) === String(memberId) && m.member_code === o.customer_code)));
      if (!isMemberMatch) return false;
      if (o.status === 'cancelled' || o.is_deleted === 1 || o.is_deleted === true) return false;

      const ordDate = this.getOrderBusinessDate(o);
      return ordDate === today;
    });

    let hasMorningOrder = false;
    let hasEveningOrder = false;
    let morningOrderId = null;
    let eveningOrderId = null;

    customerTodayOrders.forEach(ord => {
      const sess = (ord.session || ord.shift || '').toLowerCase();

      if (Array.isArray(ord.items) && ord.items.length > 0) {
        ord.items.forEach(it => {
          if ((parseFloat(it.morningMultiplier) || 0) > 0 || it.session === 'morning') {
            hasMorningOrder = true;
            morningOrderId = ord.order_no || ord.id;
          }
          if ((parseFloat(it.eveningMultiplier) || 0) > 0 || it.session === 'evening') {
            hasEveningOrder = true;
            eveningOrderId = ord.order_no || ord.id;
          }
        });
      }

      if (sess.includes('morning') || sess.includes('સવાર') || sess === 'સ' || ord.morningOrderStatus === 'completed') {
        hasMorningOrder = true;
        morningOrderId = ord.order_no || ord.id;
      }
      if (sess.includes('evening') || sess.includes('સાંજ') || sess === 'બ' || ord.eveningOrderStatus === 'completed') {
        hasEveningOrder = true;
        eveningOrderId = ord.order_no || ord.id;
      }
      if (sess.includes('both') || sess.includes('all') || sess.includes('સ+બ')) {
        hasMorningOrder = true;
        hasEveningOrder = true;
        morningOrderId = ord.order_no || ord.id;
        eveningOrderId = ord.order_no || ord.id;
      }
    });

    return {
      hasMorning: hasMorningOrder,
      hasEvening: hasEveningOrder,
      hasMorningOrder,
      hasEveningOrder,
      morningOrderId,
      eveningOrderId,
      morningOrderStatus: hasMorningOrder ? 'completed' : 'none',
      eveningOrderStatus: hasEveningOrder ? 'completed' : 'none',
      morningType: hasMorningOrder ? 'order' : 'none',
      eveningType: hasEveningOrder ? 'order' : 'none'
    };
  }

  normalizeWhatsAppNumber`;

if (getStatusTargetRegex.test(content)) {
  content = content.replace(getStatusTargetRegex, newGetStatus);
  console.log('✓ Cleaned getCustomerDailyOrderStatus');
} else {
  console.warn('WARN: getStatusTargetRegex not found');
}

// 8. In renderSingleHomeCustomerCardHtml: Remove small text labels under S/B badges
const cardHtmlRegex = /\/\/\s*Dynamic Daily Order Status for Home Page Indicators[\s\S]*?<!-- Right: Working Call Button & WhatsApp -->/;
const newCardHtmlMiddle = `// Dynamic Daily Order Status for Home Page Indicators
    const status = this.getCustomerDailyOrderStatus(m.id);

    // Morning Indicator:
    // - No morning order today: White background, dark text, subtle border
    // - Morning order exists today: Green background (#16A34A), white text
    const morningBtnClass = status.hasMorningOrder
      ? 'w-9 h-9 rounded-full bg-[#16A34A] text-white font-black text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition select-none'
      : 'w-9 h-9 rounded-full bg-white text-slate-700 font-bold border border-slate-300 hover:border-slate-400 text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition select-none';

    // Evening Indicator:
    // - No evening order today: White background, dark text, subtle border
    // - Evening order exists today: Blue background (#2563EB), white text
    const eveningBtnClass = status.hasEveningOrder
      ? 'w-9 h-9 rounded-full bg-[#2563EB] text-white font-black text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition select-none'
      : 'w-9 h-9 rounded-full bg-white text-slate-700 font-bold border border-slate-300 hover:border-slate-400 text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition select-none';

    return \`
      <div id="home-cust-card-\${m.id}" class="bg-white px-3 sm:px-4 py-2.5 sm:py-3 rounded-2xl border border-slate-200 shadow-xs hover:border-[#0860BC] hover:shadow-md transition cursor-pointer group" onclick="app.openCustomerOrder(\${m.id})">
        <div class="flex items-center justify-between gap-1.5 sm:gap-2">
          <!-- Left: Customer Name & Status (Click opens Order Entry Page) -->
          <div class="flex-1 min-w-0 pr-1" onclick="app.openCustomerOrder(\${m.id})">
            <span class="font-black text-slate-900 text-base sm:text-lg leading-snug truncate group-hover:text-[#0860BC] transition block">\${m.full_name}</span>
            \${balanceDisplay}
          </div>

          <!-- Middle: Clean Circular S/B Shift Badges (Without small text labels) -->
          \${(showMorning || showEvening) ? \`
          <div id="cust-shift-badges-\${m.id}" class="flex items-center space-x-1.5 flex-shrink-0">
            \${showMorning ? \`
              <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'morning')" class="\${morningBtnClass}" title="\${status.hasMorningOrder ? 'સવાર ઓર્ડર (પૂર્ણ)' : 'સવાર ઓર્ડર'}">સ</button>
            \` : ''}
            \${showEvening ? \`
              <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'evening')" class="\${eveningBtnClass}" title="\${status.hasEveningOrder ? 'સાંજ ઓર્ડર (પૂર્ણ)' : 'સાંજ ઓર્ડર'}">બ</button>
            \` : ''}
          </div>
          \` : ''}

          <!-- Right: Working Call Button & WhatsApp -->`;

if (cardHtmlRegex.test(content)) {
  content = content.replace(cardHtmlRegex, newCardHtmlMiddle);
  console.log('✓ Cleaned S/B buttons in renderSingleHomeCustomerCardHtml (removed small labels)');
} else {
  console.warn('WARN: cardHtmlRegex not found');
}

// 9. Remove ${this.renderCustomerModalVisitSection(m)} from renderCustomerModal
content = content.replace(/\$\{this\.renderCustomerModalVisitSection\(m\)\}/g, '');
console.log('✓ Removed renderCustomerModalVisitSection from modal');

// 10. Remove ${this.renderOrderVisitActionBar(selectedMember, activeShift)} from renderOrder
content = content.replace(/\$\{this\.renderOrderVisitActionBar\(selectedMember,\s*activeShift\)\}/g, '');
console.log('✓ Removed renderOrderVisitActionBar from order entry');

// 11. Refactor saveCurrentOrderLocallyAsync to Local-First / Offline-First (< 20 ms)
const saveOrderAsyncRegex = /async saveCurrentOrderLocallyAsync\(member\)\s*\{[\s\S]*?\n  prepareDirectInvoiceData\(shouldSave\s*=\s*false\)\s*\{/;
const newSaveOrderAsync = `async saveCurrentOrderLocallyAsync(member) {
    if (this.adminPreviewMode) {
      this.showToast('⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે. કોઈ ઓર્ડર સેવ કરી શકાશે નહીં.', 'warning');
      return { success: false, orders: [] };
    }
    const today = this.getBusinessDate();
    let totalOrderAmt = 0;
    let totalOrderQty = 0;
    const selectedItems = [];

    const activeShift = this.getOrderActiveShift(member);
    if (!activeShift) return { success: false, orders: [] };
    const orderSession = activeShift;
    const orderShift = activeShift === 'morning' ? 'Morning' : (activeShift === 'evening' ? 'Evening' : 'Both');

    const custPermanentShift = (member.shift || '').trim();
    if (custPermanentShift === 'સ' && orderSession === 'evening') {
      this.showToast('⚠️ આ ગ્રાહક ફક્ત સવારની શિફ્ટ માટે નોંધાયેલ છે!', 'warning');
      return { success: false, orders: [] };
    }
    if (custPermanentShift === 'બ' && orderSession === 'morning') {
      this.showToast('⚠️ આ ગ્રાહક ફક્ત સાંજના શિફ્ટ માટે નોંધાયેલ છે!', 'warning');
      return { success: false, orders: [] };
    }

    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const mMult = parseFloat(itm.morning) || 0;
      const eMult = parseFloat(itm.evening) || 0;
      const mult = activeShift === 'morning' ? (mMult > 0 ? mMult : eMult) : (eMult > 0 ? eMult : mMult);
      const packetSize = parseInt(p.packet_size || p.baseQuantity || this.getProductBaseQty(p), 10) || 24;

      if (mult > 0) {
        const finalQty = mult * packetSize;
        const purchasePrice = (p.purchase_price !== undefined && !isNaN(parseFloat(p.purchase_price)))
          ? Math.round(parseFloat(p.purchase_price) * 1000) / 1000
          : ((p.ada && packetSize > 0) ? Math.round((parseFloat(p.ada) / packetSize) * 1000) / 1000 : Math.round(parseFloat(p.rate || 0) * 1000) / 1000);
        const sellingPrice = (p.selling_price !== undefined && !isNaN(parseFloat(p.selling_price)))
          ? Math.round(parseFloat(p.selling_price) * 1000) / 1000
          : Math.round(parseFloat(p.rate || p.mrp || 0) * 1000) / 1000;

        const purchaseTotal = Math.round(finalQty * purchasePrice * 1000) / 1000;
        const sellingTotal = Math.round(finalQty * sellingPrice * 1000) / 1000;
        const grossProfit = Math.round((sellingTotal - purchaseTotal) * 1000) / 1000;

        totalOrderAmt += sellingTotal;
        totalOrderQty += finalQty;

        selectedItems.push({
          productId: p.id,
          productCode: p.code || '',
          productName: p.nameGu,
          nameGu: p.nameGu,
          nameEn: p.nameEn || p.nameGu,
          crate_quantity: mult,
          orderMultiplier: mult,
          packet_size_at_sale: packetSize,
          baseQuantity: packetSize,
          packet_quantity: finalQty,
          quantity: finalQty,
          qty: finalQty,
          purchase_price_at_sale: purchasePrice,
          selling_price_at_sale: sellingPrice,
          unitPrice: sellingPrice,
          rate: sellingPrice,
          purchase_total: purchaseTotal,
          selling_total: sellingTotal,
          totalPrice: sellingTotal,
          amount: sellingTotal,
          gross_profit: grossProfit,
          session: orderSession,
          shift: orderShift,
          morningMultiplier: activeShift === 'morning' ? mult : 0,
          eveningMultiplier: activeShift === 'evening' ? mult : 0,
          fat: p.defaultFat || 4.5,
          snf: p.defaultSnf || 8.5
        });
      }
    });

    if (selectedItems.length === 0) return { success: false, orders: [] };

    const grandAmt = totalOrderAmt;
    const bakiInput = document.getElementById('order-baki-input');
    const bakiVal = (bakiInput && bakiInput.value !== '' && !isNaN(parseFloat(bakiInput.value)))
      ? Math.max(0, Math.min(grandAmt, parseFloat(bakiInput.value) || 0))
      : (this.orderState.bakiFull ? grandAmt : Math.max(0, Math.min(grandAmt, parseFloat(this.orderState.baki) || 0)));
    const bakiToAdd = bakiVal;
    if (member && member.has_unresolved_financial_conflict && bakiToAdd > 0) {
      this.showToast('⚠️ આ ગ્રાહકનો હિસાબ ચકાસણી હેઠળ હોવાથી બાકી ઓર્ડર બ્લોક કરેલ છે.', 'error');
      return { success: false, orders: [] };
    }
    const finalJama = Math.max(0, grandAmt - bakiToAdd);

    const orderNo = 'ORD-' + Date.now().toString().slice(-6) + '-' + Math.floor(100 + Math.random() * 900);
    const orderId = Date.now();
    const distId = this.getDistributorId();

    const singleOrder = {
      id: orderId,
      order_no: orderNo,
      orderId: orderNo,
      distributor_id: distId,
      member_id: member.id,
      customerId: member.member_code,
      customer_id: member.id,
      member_code: member.member_code,
      member_name: member.full_name,
      customerName: member.full_name,
      customer_name: member.full_name,
      mobile: member.mobile || '',
      village: member.village || '',
      items: selectedItems,
      totalItems: selectedItems.length,
      total_items: selectedItems.length,
      totalQuantity: totalOrderQty,
      grandTotal: totalOrderAmt,
      grand_total: totalOrderAmt,
      amount: totalOrderAmt,
      total_amount: totalOrderAmt,
      paidAmount: finalJama,
      paid_amount: finalJama,
      remainingBalance: bakiToAdd,
      remaining_balance: bakiToAdd,
      session: orderSession,
      shift: orderShift,
      date: today,
      order_date: today,
      orderDate: new Date().toISOString(),
      status: 'completed',
      is_archived: 0,
      created_at: new Date().toISOString(),
      idempotency_key: \`\${distId}_\${member.id}_\${today}_\${orderSession}_\${orderId}\`,
      product_name: selectedItems.map(it => it.productName).join(', '),
      quantity: totalOrderQty,
      rate: totalOrderQty > 0 ? (totalOrderAmt / totalOrderQty) : 0,
      server_committed: false,
      is_pending_sync: true,
      sync_status: 'Sync pending'
    };

    const orderData = {
      order_no: orderNo,
      distributor_id: distId,
      customer_id: String(member.id),
      customer_code: member.member_code || ('CUST-' + member.id),
      customer_name: member.full_name,
      session: orderSession,
      order_date: today,
      items: selectedItems,
      total_amount: totalOrderAmt,
      grand_total: totalOrderAmt,
      paid_amount: finalJama,
      remaining_balance: bakiToAdd,
      total_items: selectedItems.length,
      status: 'completed',
      is_archived: 0,
      idempotency_key: singleOrder.idempotency_key,
      created_at: new Date().toISOString()
    };

    const assignmentId = \`\${distId}_\${member.id}\`;
    const bakiLedgerId = 'LED_B_' + orderNo;
    const bakiLedgerData = {
      distributor_id: distId,
      customer_id: String(member.id),
      customer_code: member.member_code || ('CUST-' + member.id),
      transaction_date: today,
      type: 'baki',
      amount: totalOrderAmt,
      reference_type: 'order',
      reference_no: orderNo,
      balance_after: (parseFloat(member.balance) || 0) + bakiToAdd,
      description: 'ઓર્ડર ગ્રોસ વેચાણ (' + selectedItems.length + ' આઈટમ્સ - #' + orderNo + ')',
      created_at: new Date().toISOString()
    };

    let paymentData = null;
    let jamaLedgerData = null;
    if (finalJama > 0) {
      const payDocId = 'PAY_ORD_' + orderNo;
      paymentData = {
        distributor_id: distId,
        customer_id: String(member.id),
        payment_date: today,
        amount: finalJama,
        payment_mode: 'cash',
        notes: 'ઓર્ડર રોકડ ચૂકવણી (#' + orderNo + ')',
        created_at: new Date().toISOString()
      };

      const jamaLedgerId = 'LED_J_' + orderNo;
      jamaLedgerData = {
        distributor_id: distId,
        customer_id: String(member.id),
        customer_code: member.member_code || ('CUST-' + member.id),
        transaction_date: today,
        type: 'jama',
        amount: finalJama,
        reference_type: 'order_payment',
        reference_no: orderNo,
        balance_after: (parseFloat(member.balance) || 0) + bakiToAdd,
        description: 'ઓર્ડર રોકડ ચૂકવણી (#' + orderNo + ')',
        created_at: new Date().toISOString()
      };
    }

    // 1. Immediate Local Financial Persistence & Invariant Enforcement:
    // current_balance = opening_balance + total_baki - total_jama
    if (member) {
      const addedBaki = totalOrderAmt;
      const addedJama = finalJama;
      member.total_baki = (parseFloat(member.total_baki) || 0) + addedBaki;
      member.total_jama = (parseFloat(member.total_jama) || 0) + addedJama;
      const openBal = parseFloat(member.opening_balance) || 0;
      member.current_balance = openBal + member.total_baki - member.total_jama;
      member.balance = member.current_balance;

      const mIdx = (this.membersCache || []).findIndex(m => String(m.id) === String(member.id));
      if (mIdx !== -1) {
        this.membersCache[mIdx] = { ...this.membersCache[mIdx], ...member };
      }
      this.saveMembersToStorage();
    }

    // 2. Immediate Local Order Cache
    this.ordersCache.unshift(singleOrder);
    this.saveOrdersToStorage();

    // 3. Queue into OfflineDraftStore for guaranteed durability
    if (this.offlineStore) {
      try {
        await this.offlineStore.createDraft({
          type: 'order',
          customerId: String(member.id),
          deterministicId: orderNo,
          payload: { orderData, totalOrderAmt, bakiToAdd, finalJama, assignmentId, bakiLedgerData, paymentData, jamaLedgerData }
        });
      } catch (storeErr) {
        console.warn('[OfflineStore Draft Error]', storeErr);
      }
    }

    // 4. Update UI immediately (< 20 ms)
    if (member && member.id) {
      this.updateHomeCustomerCardDom(member.id);
    }

    // 5. Asynchronous Background Synchronization (Non-blocking)
    const runBackgroundSync = async () => {
      if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && distId) {
        try {
          const db = window.firebase.firestore();
          const fb = (typeof firebase !== 'undefined' ? firebase : window.firebase);
          const FieldValue = (fb && fb.firestore && fb.firestore.FieldValue) ? fb.firestore.FieldValue : (window.firebase && window.firebase.firestore && window.firebase.firestore.FieldValue ? window.firebase.firestore.FieldValue : null);
          const serverTs = () => ((FieldValue && typeof FieldValue.serverTimestamp === 'function') ? FieldValue.serverTimestamp() : new Date().toISOString());
          const inc = (val) => ((FieldValue && typeof FieldValue.increment === 'function') ? FieldValue.increment(val) : val);

          const batch = db.batch();
          batch.set(db.collection('orders').doc(orderNo), {
            ...orderData,
            created_at: serverTs()
          });
          batch.set(db.collection('customer_ledger').doc(bakiLedgerId), {
            ...bakiLedgerData,
            created_at: serverTs()
          });

          if (finalJama > 0 && paymentData && jamaLedgerData) {
            const payDocId = 'PAY_ORD_' + orderNo;
            const jamaLedgerId = 'LED_J_' + orderNo;
            batch.set(db.collection('payments').doc(payDocId), {
              ...paymentData,
              created_at: serverTs()
            });
            batch.set(db.collection('customer_ledger').doc(jamaLedgerId), {
              ...jamaLedgerData,
              created_at: serverTs()
            });
            batch.update(db.collection('distributor_customers').doc(assignmentId), {
              last_ledger_id: jamaLedgerId,
              total_baki: inc(totalOrderAmt),
              total_jama: inc(finalJama),
              current_balance: inc(bakiToAdd),
              updated_at: serverTs()
            });
          } else {
            batch.update(db.collection('distributor_customers').doc(assignmentId), {
              last_ledger_id: bakiLedgerId,
              total_baki: inc(totalOrderAmt),
              current_balance: inc(totalOrderAmt),
              updated_at: serverTs()
            });
          }

          await batch.commit();
          singleOrder.server_committed = true;
          singleOrder.is_pending_sync = false;
          singleOrder.sync_status = 'synced';
          this.saveOrdersToStorage();
          if (this.offlineStore) {
            try {
              await this.offlineStore.markDraftSynced(orderNo);
            } catch (e) { }
          }
        } catch (bgErr) {
          console.warn('[Background Order Sync Warning - Queued in OfflineDraftStore]', bgErr);
        }
      }
    };

    singleOrder._syncPromise = runBackgroundSync();

    return {
      success: true,
      committed: true,
      offline: false,
      orders: [singleOrder]
    };
  }

  prepareDirectInvoiceData(shouldSave = false) {`;

if (saveOrderAsyncRegex.test(content)) {
  content = content.replace(saveOrderAsyncRegex, newSaveOrderAsync);
  console.log('✓ Refactored saveCurrentOrderLocallyAsync to local-first / offline-first (< 20 ms)');
} else {
  console.warn('WARN: saveOrderAsyncRegex not found');
}

// 12. In navigate(screenId): Default reportsFilter to today on navigation to reports
const navigateReportsRegex = /if \(screenId === 'report'\) screenId = 'reports';/;
const newNavigateReports = `if (screenId === 'report') screenId = 'reports';
    if (screenId === 'reports') {
      const today = this.getBusinessDate();
      this.reportsFilter = { startDate: today, endDate: today, shift: 'all', search: '' };
    }`;

if (navigateReportsRegex.test(content)) {
  content = content.replace(navigateReportsRegex, newNavigateReports);
  console.log('✓ Added reportsFilter today default in navigate()');
} else {
  console.warn('WARN: navigateReportsRegex not found');
}

// 13. In renderReports: Default startDate and endDate to today (IST) and filter with getOrderBusinessDate
const reportsFilterTargetRegex = /if \(!this\.reportsFilter\) \{\s*this\.reportsFilter\s*=\s*\{\s*startDate:\s*'',\s*endDate:\s*'',\s*shift:\s*'all',\s*search:\s*''\s*\};\s*\}\s*const allOrders = this\.ordersCache \|\| \[\];\s*let filteredOrders = allOrders\.slice\(\);\s*\/\/ 1\. Date Range Filter[\s\S]*?\/\/ 2\. Shift Filter/;
const newReportsFilter = `const today = this.getBusinessDate();
    if (!this.reportsFilter || !this.reportsFilter.startDate) {
      this.reportsFilter = { startDate: today, endDate: today, shift: 'all', search: '' };
    }

    const allOrders = this.ordersCache || [];
    let filteredOrders = allOrders.slice();

    // 1. Date Range Filter using canonical getOrderBusinessDate
    if (this.reportsFilter.startDate) {
      filteredOrders = filteredOrders.filter(o => this.getOrderBusinessDate(o) >= this.reportsFilter.startDate);
    }
    if (this.reportsFilter.endDate) {
      filteredOrders = filteredOrders.filter(o => this.getOrderBusinessDate(o) <= this.reportsFilter.endDate);
    }

    // 2. Shift Filter`;

if (reportsFilterTargetRegex.test(content)) {
  content = content.replace(reportsFilterTargetRegex, newReportsFilter);
  console.log('✓ Refactored renderReports date filter to default to today IST and use canonical getOrderBusinessDate');
} else {
  console.warn('WARN: reportsFilterTargetRegex not found');
}

// 14. In renderReports: Reset button resets to today
content = content.replace(/app\.reportsFilter\s*=\s*\{\s*startDate:\s*'',\s*endDate:\s*'',\s*shift:\s*'all',\s*search:\s*''\s*\}/g,
  "app.reportsFilter = { startDate: app.getBusinessDate(), endDate: app.getBusinessDate(), shift: 'all', search: '' }");
console.log('✓ Updated reports Reset button to reset to today');

fs.writeFileSync(appPath, content, 'utf8');
console.log('Updated app.js written successfully! New length:', content.length);
