const fs = require('fs');
const path = require('path');

const appPath = path.resolve('E:/Amrit/Amrit/frontend/public/app.js');
let content = fs.readFileSync(appPath, 'utf8');

console.log('Original app.js size:', content.length);

// 1. Add this.visitsCache = []; in constructor
if (!content.includes('this.visitsCache = [];')) {
  const target = "this.lang = localStorage.getItem('amrit_milk_lang') || localStorage.getItem('swat_milk_lang') || localStorage.getItem('preferred_language') || 'gu';";
  if (!content.includes(target)) {
    throw new Error('Target 1 (lang init) not found!');
  }
  content = content.replace(target, target + "\n    this.visitsCache = [];");
  console.log('✓ Added this.visitsCache = [];');
}

// 2. Add this.loadVisitsFromStorage(); in constructor startup sequence
const startupTarget = `    // Step 2: Initialize offline storage (OfflineDraftStore) immediately so offline drafts are ready
    this.initOfflineStore();

    // Step 3: Run startup business-date transition check and scheduler ONLY after local state is fully loaded`;

if (content.includes(startupTarget)) {
  const replacement = `    // Step 2: Initialize offline storage (OfflineDraftStore) immediately so offline drafts are ready
    this.initOfflineStore();

    // Step 2B: Load persisted visit records
    this.loadVisitsFromStorage();

    // Step 3: Run startup business-date transition check and scheduler ONLY after local state is fully loaded`;
  content = content.replace(startupTarget, replacement);
  console.log('✓ Added this.loadVisitsFromStorage() in constructor startup sequence');
} else {
  console.log('Notice: Startup sequence already patched or target differs');
}

// 3. Add this.loadVisitsFromStorage(); in initUserScopedData
const initScopedTarget = `  initUserScopedData(isRefresh = false) {
    const distId = this.getDistributorId();`;

if (content.includes(initScopedTarget)) {
  content = content.replace(initScopedTarget, `${initScopedTarget}\n    this.loadVisitsFromStorage();`);
  console.log('✓ Added this.loadVisitsFromStorage() in initUserScopedData');
}

// 4. Update getCustomerDailyOrderStatus to support visits and return explicit status/types, plus visit helper methods
const oldStatusFn = `  // CUSTOMER LIST MORNING & EVENING INDEPENDENT ORDER STATUS SYSTEM
  getCustomerDailyOrderStatus(memberId, targetDate = null) {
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

    let hasMorning = false;
    let hasEvening = false;
    let morningOrderId = null;
    let eveningOrderId = null;

    customerTodayOrders.forEach(ord => {
      const sess = (ord.session || ord.shift || '').toLowerCase();

      if (Array.isArray(ord.items) && ord.items.length > 0) {
        ord.items.forEach(it => {
          if ((parseFloat(it.morningMultiplier) || 0) > 0 || it.session === 'morning') {
            hasMorning = true;
            morningOrderId = ord.order_no || ord.id;
          }
          if ((parseFloat(it.eveningMultiplier) || 0) > 0 || it.session === 'evening') {
            hasEvening = true;
            eveningOrderId = ord.order_no || ord.id;
          }
        });
      }

      if (sess.includes('morning') || sess.includes('સવાર') || sess === 'સ' || ord.morningOrderStatus === 'completed') {
        hasMorning = true;
        morningOrderId = ord.order_no || ord.id;
      }
      if (sess.includes('evening') || sess.includes('સાંજ') || sess === 'બ' || ord.eveningOrderStatus === 'completed') {
        hasEvening = true;
        eveningOrderId = ord.order_no || ord.id;
      }
      if (sess.includes('both') || sess.includes('all') || sess.includes('સ+બ')) {
        hasMorning = true;
        hasEvening = true;
        morningOrderId = ord.order_no || ord.id;
        eveningOrderId = ord.order_no || ord.id;
      }
    });

    return {
      hasMorning,
      hasEvening,
      morningOrderId,
      eveningOrderId,
      morningOrderStatus: hasMorning ? 'completed' : 'none',
      eveningOrderStatus: hasEvening ? 'completed' : 'none'
    };
  }`;

const newStatusFn = `  // CUSTOMER LIST MORNING & EVENING INDEPENDENT ORDER & VISIT STATUS SYSTEM
  getVisitsStorageKey() {
    const distId = this.getDistributorId() || 'default';
    return \`amrit_visits_\${distId}\`;
  }

  loadVisitsFromStorage() {
    try {
      const raw = localStorage.getItem(this.getVisitsStorageKey());
      this.visitsCache = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(this.visitsCache)) this.visitsCache = [];
    } catch (e) {
      console.warn('[loadVisitsFromStorage error]', e);
      this.visitsCache = [];
    }
    return this.visitsCache;
  }

  saveVisitsToStorage() {
    try {
      localStorage.setItem(this.getVisitsStorageKey(), JSON.stringify(this.visitsCache || []));
    } catch (e) {
      console.warn('[saveVisitsToStorage error]', e);
    }
  }

  getCustomerVisitStatus(customerId, shift, targetDate = null) {
    const date = targetDate || this.getBusinessDate();
    const normShift = (shift === 'morning' || shift === 'morning_shift' || shift === 'સ') ? 'morning' : 'evening';
    const cId = String(customerId);
    const visits = this.visitsCache || [];
    return visits.find(v =>
      String(v.customer_id) === cId &&
      v.business_date === date &&
      v.shift === normShift &&
      v.status === 'visited_no_order'
    ) || null;
  }

  async recordCustomerVisit(customerId, shift, notes = '') {
    if (this.adminPreviewMode) {
      this.showToast('⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે.', 'warning');
      return false;
    }
    const distId = this.getDistributorId();
    if (!distId) {
      this.showToast('⚠️ ડિસ્ટ્રિબ્યુટર એકાઉન્ટ ઓળખાયું નથી.', 'error');
      return false;
    }
    const date = this.getBusinessDate();
    const normShift = (shift === 'morning' || shift === 'morning_shift' || shift === 'સ') ? 'morning' : 'evening';
    const visitKey = \`\${distId}_\${customerId}_\${date}_\${normShift}\`;
    const now = new Date().toISOString();

    const visitRecord = {
      id: visitKey,
      visit_id: visitKey,
      distributor_id: distId,
      customer_id: String(customerId),
      business_date: date,
      shift: normShift,
      status: 'visited_no_order',
      notes: notes || '',
      created_at: now,
      updated_at: now
    };

    // 1. Update in-memory cache and localStorage immediately (Offline-First)
    if (!Array.isArray(this.visitsCache)) this.visitsCache = [];
    const idx = this.visitsCache.findIndex(v => v.id === visitKey || (String(v.customer_id) === String(customerId) && v.business_date === date && v.shift === normShift));
    if (idx >= 0) {
      this.visitsCache[idx] = visitRecord;
    } else {
      this.visitsCache.push(visitRecord);
    }
    this.saveVisitsToStorage();

    // 2. Queue in OfflineDraftStore for durable offline resilience
    if (this.offlineStore && typeof this.offlineStore.createDraft === 'function') {
      try {
        await this.offlineStore.createDraft('visit', visitRecord, {
          operation: 'create',
          idempotency_key: visitKey
        });
      } catch (e) {
        console.warn('[OfflineDraftStore visit draft]', e);
      }
    }

    // 3. Online sync to backend API & Firestore
    if (navigator.onLine) {
      this.syncVisitToApi(visitRecord).catch(() => {});
      this.syncVisitToFirestore(visitRecord).catch(() => {});
    }

    // 4. Update UI
    this.updateCustomerStatusInDom(customerId);
    const shiftName = normShift === 'morning' ? (this.lang === 'en' ? 'Morning' : 'સવાર') : (this.lang === 'en' ? 'Evening' : 'સાંજ');
    this.showToast(this.lang === 'en' ? \`✓ Visit recorded (\${shiftName}) - No Order\` : \`✓ મુલાકાત નોંધાઈ (\${shiftName}) - ઓર્ડર નથી\`, 'success');
    return true;
  }

  async undoCustomerVisit(customerId, shift) {
    if (this.adminPreviewMode) {
      this.showToast('⚠️ એડમિન નિરીક્ષણ મોડ ફક્ત વાંચવા (Read-Only) માટે છે.', 'warning');
      return false;
    }
    const distId = this.getDistributorId();
    const date = this.getBusinessDate();
    const normShift = (shift === 'morning' || shift === 'morning_shift' || shift === 'સ') ? 'morning' : 'evening';
    const visitKey = \`\${distId}_\${customerId}_\${date}_\${normShift}\`;

    // 1. Remove from in-memory cache and localStorage
    this.visitsCache = (this.visitsCache || []).filter(v => !(v.id === visitKey || (String(v.customer_id) === String(customerId) && v.business_date === date && v.shift === normShift)));
    this.saveVisitsToStorage();

    // 2. Online delete from backend API and Firestore or queue
    if (navigator.onLine) {
      this.deleteVisitFromApi(visitKey).catch(() => {});
      this.deleteVisitFromFirestore(visitKey).catch(() => {});
    } else if (this.offlineStore && typeof this.offlineStore.createDraft === 'function') {
      try {
        await this.offlineStore.createDraft('visit', { id: visitKey, distributor_id: distId, status: 'cancelled' }, {
          operation: 'delete',
          idempotency_key: \`del_\${visitKey}\`
        });
      } catch (e) {}
    }

    // 3. Update UI
    this.updateCustomerStatusInDom(customerId);
    const shiftName = normShift === 'morning' ? (this.lang === 'en' ? 'Morning' : 'સવાર') : (this.lang === 'en' ? 'Evening' : 'સાંજ');
    this.showToast(this.lang === 'en' ? \`Visit undone (\${shiftName})\` : \`મુલાકાત રદ કરી (\${shiftName})\`, 'info');
    return true;
  }

  async syncVisitToApi(visitRecord) {
    try {
      await fetch(this.apiBase + '/visits', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + this.token,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(visitRecord)
      });
    } catch (e) {}
  }

  async deleteVisitFromApi(visitId) {
    try {
      await fetch(this.apiBase + '/visits/' + encodeURIComponent(visitId), {
        method: 'DELETE',
        headers: {
          'Authorization': 'Bearer ' + this.token
        }
      });
    } catch (e) {}
  }

  async syncVisitToFirestore(visitRecord) {
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        await db.collection('distributor_visits').doc(visitRecord.id).set({
          ...visitRecord,
          updated_at: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      } catch (e) {}
    }
  }

  async deleteVisitFromFirestore(visitId) {
    if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore) {
      try {
        const db = window.firebase.firestore();
        await db.collection('distributor_visits').doc(visitId).delete();
      } catch (e) {}
    }
  }

  updateCustomerStatusInDom(customerId) {
    this.updateHomeCustomerCardDom(customerId);
    if (document.getElementById('customers-list-wrapper')) {
      this.filterCustomers();
    }
  }

  renderCustomerModalVisitSection(m) {
    if (!m) return '';
    const custShift = this.getCustomerShift(m);
    if (!custShift) return '';
    const status = this.getCustomerDailyOrderStatus(m.id);
    const showMorning = (custShift === 'both' || custShift === 'સ');
    const showEvening = (custShift === 'both' || custShift === 'બ');

    return \`
      <div class="bg-slate-50 p-3.5 rounded-2xl border-2 border-slate-200 space-y-2.5">
        <div class="flex items-center justify-between">
          <div class="text-xs font-black text-slate-800 uppercase tracking-wide flex items-center space-x-1.5">
            <span>🚶</span>
            <span>\${this.lang === 'en' ? "Today's Visit / Shift Status" : "આજની સ્થિતિ / મુલાકાત નોંધણી"}</span>
          </div>
          <span class="text-[10px] font-bold text-slate-500">\${this.getBusinessDate()}</span>
        </div>

        <div class="space-y-2">
          \${showMorning ? \`
            <div class="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200">
              <div class="flex items-center space-x-2">
                <span class="w-6 h-6 rounded-full bg-sky-100 text-sky-800 font-black text-xs flex items-center justify-center">સ</span>
                <div>
                  <span class="text-xs font-black text-slate-800 block">\${this.lang === 'en' ? 'Morning Shift' : 'સવાર શિફ્ટ'}</span>
                  <span class="text-[10.5px] font-bold \${status.hasMorning ? 'text-emerald-700' : 'text-slate-500'}">
                    \${status.hasMorning ? (status.morningType === 'order' ? '✅ ' + (this.lang === 'en' ? 'Order Placed' : 'ઓર્ડર નોંધાયેલ છે') : '🚶 ' + (this.lang === 'en' ? 'Visited — No Order' : 'મુલાકાત - ઓર્ડર નથી')) : '⚪ ' + (this.lang === 'en' ? 'Pending / Unvisited' : 'બાકી / કોઈ એન્ટ્રી નથી')}
                  </span>
                </div>
              </div>
              <div>
                \${status.hasMorningOrder ? \`
                  <button type="button" onclick="app.closeCustomerModal(); app.openCustomerOrder(\${m.id}, 'morning');" class="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-black transition cursor-pointer">
                    \${this.lang === 'en' ? 'View Order' : 'ઓર્ડર જુઓ'}
                  </button>
                \` : (status.hasMorningVisit ? \`
                  <button type="button" onclick="app.undoCustomerVisit(\${m.id}, 'morning'); app.openCustomerModal(\${m.id});" class="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 rounded-lg text-xs font-black transition cursor-pointer active:scale-95" title="Undo Visit">
                    ↩️ \${this.lang === 'en' ? 'Undo Visit' : 'રદ કરો'}
                  </button>
                \` : \`
                  <button type="button" onclick="app.recordCustomerVisit(\${m.id}, 'morning'); app.openCustomerModal(\${m.id});" class="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-black transition cursor-pointer active:scale-95 shadow-xs" title="Mark Visited - No Order">
                    🚶 \${this.lang === 'en' ? 'Mark Visited' : 'મુલાકાત નોંધો'}
                  </button>
                \`)}
              </div>
            </div>
          \` : ''}

          \${showEvening ? \`
            <div class="flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200">
              <div class="flex items-center space-x-2">
                <span class="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-black text-xs flex items-center justify-center">બ</span>
                <div>
                  <span class="text-xs font-black text-slate-800 block">\${this.lang === 'en' ? 'Evening Shift' : 'સાંજ શિફ્ટ'}</span>
                  <span class="text-[10.5px] font-bold \${status.hasEvening ? 'text-blue-700' : 'text-slate-500'}">
                    \${status.hasEvening ? (status.eveningType === 'order' ? '✅ ' + (this.lang === 'en' ? 'Order Placed' : 'ઓર્ડર નોંધાયેલ છે') : '🚶 ' + (this.lang === 'en' ? 'Visited — No Order' : 'મુલાકાત - ઓર્ડર નથી')) : '⚪ ' + (this.lang === 'en' ? 'Pending / Unvisited' : 'બાકી / કોઈ એન્ટ્રી નથી')}
                  </span>
                </div>
              </div>
              <div>
                \${status.hasEveningOrder ? \`
                  <button type="button" onclick="app.closeCustomerModal(); app.openCustomerOrder(\${m.id}, 'evening');" class="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-300 rounded-lg text-xs font-black transition cursor-pointer">
                    \${this.lang === 'en' ? 'View Order' : 'ઓર્ડર જુઓ'}
                  </button>
                \` : (status.hasEveningVisit ? \`
                  <button type="button" onclick="app.undoCustomerVisit(\${m.id}, 'evening'); app.openCustomerModal(\${m.id});" class="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 rounded-lg text-xs font-black transition cursor-pointer active:scale-95" title="Undo Visit">
                    ↩️ \${this.lang === 'en' ? 'Undo Visit' : 'રદ કરો'}
                  </button>
                \` : \`
                  <button type="button" onclick="app.recordCustomerVisit(\${m.id}, 'evening'); app.openCustomerModal(\${m.id});" class="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-black transition cursor-pointer active:scale-95 shadow-xs" title="Mark Visited - No Order">
                    🚶 \${this.lang === 'en' ? 'Mark Visited' : 'મુલાકાત નોંધો'}
                  </button>
                \`)}
              </div>
            </div>
          \` : ''}
        </div>
      </div>
    \`;
  }

  renderOrderVisitActionBar(member, activeShift) {
    if (!member || !activeShift) return '';
    const status = this.getCustomerDailyOrderStatus(member.id);
    const hasOrder = (activeShift === 'morning' || activeShift === 'સ') ? status.hasMorningOrder : status.hasEveningOrder;
    const hasVisit = (activeShift === 'morning' || activeShift === 'સ') ? status.hasMorningVisit : status.hasEveningVisit;
    const normShift = (activeShift === 'morning' || activeShift === 'સ') ? 'morning' : 'evening';

    if (hasOrder) {
      return \`
        <div class="p-2.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <span class="text-base">✅</span>
            <span class="text-xs font-black text-emerald-950">\${this.lang === 'en' ? 'Order already recorded for this shift' : 'આ શિફ્ટ માટે ઓર્ડર પહેલેથી નોંધાયેલ છે'}</span>
          </div>
        </div>
      \`;
    }

    if (hasVisit) {
      return \`
        <div class="p-2.5 bg-amber-50 border border-amber-300 rounded-2xl flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <span class="text-base">🚶</span>
            <div>
              <span class="text-xs font-black text-amber-950 block">\${this.lang === 'en' ? 'Visited — No Order recorded' : 'મુલાકાત - ઓર્ડર નથી નોંધાયેલ છે'}</span>
              <span class="text-[10px] text-amber-800 font-bold block">\${this.lang === 'en' ? 'If customer orders now, saving order will supersede this visit.' : 'જો ગ્રાહક હવે ઓર્ડર આપે, તો નવો ઓર્ડર સેવ કરવાથી આ વિઝિટ આપમેળે અપડેટ થઈ જશે.'}</span>
            </div>
          </div>
          <button type="button" onclick="app.undoCustomerVisit('\${member.id}', '\${normShift}'); app.renderOrder(document.getElementById('screen-container'));" class="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 rounded-xl text-xs font-black transition cursor-pointer active:scale-95 shadow-xs">
            ↩️ \${this.lang === 'en' ? 'Undo Visit' : 'રદ કરો'}
          </button>
        </div>
      \`;
    }

    return \`
      <div class="p-2.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
        <div class="flex items-center space-x-2">
          <span class="text-base">ℹ️</span>
          <span class="text-xs font-black text-slate-700">\${this.lang === 'en' ? 'No order taken during this visit?' : 'આ મુલાકાતમાં કોઈ ઓર્ડર નથી મળ્યો?'}</span>
        </div>
        <button type="button" onclick="app.recordCustomerVisit('\${member.id}', '\${normShift}'); app.renderOrder(document.getElementById('screen-container'));" class="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-xl text-xs font-black transition cursor-pointer active:scale-95 shadow-xs flex items-center space-x-1">
          <span>🚶</span>
          <span>\${this.lang === 'en' ? 'Visited — No Order' : 'મુલાકાત - ઓર્ડર નથી'}</span>
        </button>
      </div>
    \`;
  }

  getCustomerDailyOrderStatus(memberId, targetDate = null) {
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

    // Check visit status (Visited But No Order)
    const morningVisit = (!hasMorningOrder) ? this.getCustomerVisitStatus(memberId, 'morning', today) : null;
    const eveningVisit = (!hasEveningOrder) ? this.getCustomerVisitStatus(memberId, 'evening', today) : null;

    const morningType = hasMorningOrder ? 'order' : (morningVisit ? 'visit' : 'none');
    const eveningType = hasEveningOrder ? 'order' : (eveningVisit ? 'visit' : 'none');

    const hasMorning = hasMorningOrder || Boolean(morningVisit);
    const hasEvening = hasEveningOrder || Boolean(eveningVisit);

    return {
      hasMorning,
      hasEvening,
      hasMorningOrder,
      hasEveningOrder,
      hasMorningVisit: Boolean(morningVisit),
      hasEveningVisit: Boolean(eveningVisit),
      morningOrderId,
      eveningOrderId,
      morningOrderStatus: hasMorningOrder ? 'completed' : (morningVisit ? 'visited_no_order' : 'none'),
      eveningOrderStatus: hasEveningOrder ? 'completed' : (eveningVisit ? 'visited_no_order' : 'none'),
      morningType,
      eveningType
    };
  }`;

if (content.includes(oldStatusFn)) {
  content = content.replace(oldStatusFn, newStatusFn);
  console.log('✓ Replaced getCustomerDailyOrderStatus and added Visit methods');
} else {
  throw new Error('Target 4 (oldStatusFn) not found!');
}

// 5. Update Home Customer Card rendering in renderSingleHomeCustomerCardHtml
const oldShiftBadgesHome = `          <!-- Middle: Saved Delivery Shift Badges (Shown ONLY when a shift is explicitly selected) -->
          \${(showMorning || showEvening) ? \`
          <div id="cust-shift-badges-\${m.id}" class="flex items-center space-x-1 sm:space-x-1.5 flex-shrink-0">
            \${showMorning ? \`
              <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'morning')" class="\${morningBtnClass}" title="\${status.hasMorning ? 'સવાર ઓર્ડર (પૂર્ણ)' : 'સવાર ઓર્ડર'}">સ</button>
            \` : ''}
            \${showEvening ? \`
              <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'evening')" class="\${eveningBtnClass}" title="\${status.hasEvening ? 'સાંજ ઓર્ડર (પૂર્ણ)' : 'સાંજ ઓર્ડર'}">બ</button>
            \` : ''}
          </div>
          \` : ''}`;

const newShiftBadgesHome = `          <!-- Middle: Saved Delivery Shift Badges with Explicit Status Labels -->
          \${(showMorning || showEvening) ? \`
          <div id="cust-shift-badges-\${m.id}" class="flex items-center space-x-1 sm:space-x-1.5 flex-shrink-0">
            \${showMorning ? \`
              <div class="flex flex-col items-center">
                <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'morning')" class="\${morningBtnClass}" title="\${status.hasMorning ? (status.morningType === 'visit' ? 'મુલાકાત - ઓર્ડર નથી (સવાર)' : 'સવાર ઓર્ડર (પૂર્ણ)') : 'સવાર ઓર્ડર'}">સ</button>
                <span class="text-[8.5px] font-black leading-tight mt-0.5 \${status.hasMorning ? 'text-emerald-700' : 'text-slate-400'}">\${status.hasMorning ? (status.morningType === 'visit' ? (this.lang === 'en' ? 'Visit' : 'મુલાકાત') : (this.lang === 'en' ? 'Order' : 'ઓર્ડર')) : (this.lang === 'en' ? 'Pending' : 'બાકી')}</span>
              </div>
            \` : ''}
            \${showEvening ? \`
              <div class="flex flex-col items-center">
                <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(\${m.id}, 'evening')" class="\${eveningBtnClass}" title="\${status.hasEvening ? (status.eveningType === 'visit' ? 'મુલાકાત - ઓર્ડર નથી (સાંજ)' : 'સાંજ ઓર્ડર (પૂર્ણ)') : 'સાંજ ઓર્ડર'}">બ</button>
                <span class="text-[8.5px] font-black leading-tight mt-0.5 \${status.hasEvening ? 'text-blue-700' : 'text-slate-400'}">\${status.hasEvening ? (status.eveningType === 'visit' ? (this.lang === 'en' ? 'Visit' : 'મુલાકાત') : (this.lang === 'en' ? 'Order' : 'ઓર્ડર')) : (this.lang === 'en' ? 'Pending' : 'બાકી')}</span>
              </div>
            \` : ''}
          </div>
          \` : ''}`;

if (content.includes(oldShiftBadgesHome)) {
  content = content.replace(oldShiftBadgesHome, newShiftBadgesHome);
  console.log('✓ Updated Home Customer Card shift badges with explicit status labels');
} else {
  throw new Error('Target 5 (oldShiftBadgesHome) not found!');
}

// 6. Insert \${this.renderCustomerModalVisitSection(m)} into openCustomerModal
const modalSection2Target = `          <!-- Section 2: Shift / Timing (Morning, Evening, or Both) -->
          <div class="bg-white p-3.5 rounded-2xl border-2 border-slate-200 space-y-2">`;

if (content.includes(modalSection2Target)) {
  content = content.replace(modalSection2Target, `          \${this.renderCustomerModalVisitSection(m)}\n\n${modalSection2Target}`);
  console.log('✓ Added renderCustomerModalVisitSection call to Customer Modal');
} else {
  throw new Error('Target 6 (modalSection2Target) not found!');
}

// 7. Insert \${this.renderOrderVisitActionBar(selectedMember, activeShift)} into renderOrder
const orderShiftSectionTarget = `<div id="order-shift-selection-section" class="pt-3 border-t border-slate-100 space-y-2">`;
if (content.includes(orderShiftSectionTarget)) {
  content = content.replace(orderShiftSectionTarget, `\${this.renderOrderVisitActionBar(selectedMember, activeShift)}\n          ${orderShiftSectionTarget}`);
  console.log('✓ Added renderOrderVisitActionBar call to Order Screen');
} else {
  throw new Error('Target 7 (orderShiftSectionTarget) not found!');
}

// 8. Add supersede logic in saveCurrentOrderLocallyAsync
const saveLocallyTarget = `    const orderNo = 'ORD-' + Date.now().toString().slice(-6) + '-' + Math.floor(100 + Math.random() * 900);
    const orderId = Date.now();
    const distId = this.getDistributorId();`;

const supersedeSnippet = `    // Requirement: Placing an actual order automatically supersedes any existing visit record
    const normShift = (orderSession === 'morning' || orderSession === 'સ') ? 'morning' : 'evening';
    this.visitsCache = (this.visitsCache || []).filter(v => !(
      String(v.customer_id) === String(member.id) &&
      v.business_date === today &&
      v.shift === normShift
    ));
    this.saveVisitsToStorage();
    const supVisitKey = \`\${distId}_\${member.id}_\${today}_\${normShift}\`;
    if (navigator.onLine) {
      this.deleteVisitFromApi(supVisitKey).catch(() => {});
      this.deleteVisitFromFirestore(supVisitKey).catch(() => {});
    }
`;

if (content.includes(saveLocallyTarget)) {
  content = content.replace(saveLocallyTarget, `${saveLocallyTarget}\n${supersedeSnippet}`);
  console.log('✓ Added visit superseding logic in saveCurrentOrderLocallyAsync');
} else {
  throw new Error('Target 8 (saveLocallyTarget) not found!');
}

// 9. Add d.type === 'visit' handling in syncPendingOfflineDrafts
const draftReversalTarget = `            } else if (d.type === 'reversal') {`;
const draftVisitSnippet = `            } else if (d.type === 'visit') {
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
`;

if (content.includes(draftReversalTarget)) {
  content = content.replace(draftReversalTarget, `${draftVisitSnippet}${draftReversalTarget}`);
  console.log('✓ Added visit draft synchronization in syncPendingOfflineDrafts');
} else {
  throw new Error('Target 9 (draftReversalTarget) not found!');
}

// 10. Add distributor_visits sync in syncCloudData('pull')
const cloudOrdersTarget = `              console.log(\`[Cloud Sync] Merged \${cloudOrders.length} orders for distributor \${distId}\`);
            }
          }`;

const cloudVisitsSnippet = `              console.log(\`[Cloud Sync] Merged \${cloudOrders.length} orders for distributor \${distId}\`);
            }
          }

          // Pull distributor_visits
          try {
            const visitSnap = await db.collection('distributor_visits').where('distributor_id', '==', distId).get();
            if (visitSnap && !visitSnap.empty) {
              const cloudVisits = [];
              visitSnap.forEach(doc => {
                const vd = doc.data();
                if (vd) cloudVisits.push({ id: doc.id, ...vd });
              });
              if (cloudVisits.length > 0) {
                const visitMap = new Map();
                (this.visitsCache || []).forEach(lv => {
                  if (lv.id) visitMap.set(String(lv.id), lv);
                });
                cloudVisits.forEach(cv => {
                  if (cv.id && !visitMap.has(String(cv.id))) {
                    visitMap.set(String(cv.id), cv);
                  }
                });
                this.visitsCache = Array.from(visitMap.values());
                this.saveVisitsToStorage();
              }
            }
          } catch (e) {}`;

if (content.includes(cloudOrdersTarget)) {
  content = content.replace(cloudOrdersTarget, cloudVisitsSnippet);
  console.log('✓ Added distributor_visits pull in syncCloudData');
} else {
  throw new Error('Target 10 (cloudOrdersTarget) not found!');
}

fs.writeFileSync(appPath, content, 'utf8');
console.log('Updated app.js successfully! New size:', content.length);
