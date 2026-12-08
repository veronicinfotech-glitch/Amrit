const fs = require('fs');
const path = require('path');
const vm = require('vm');

const srcPath = path.resolve(__dirname, '..', 'backup_daily_reset_and_registration', 'app.js');
let code = fs.readFileSync(srcPath, 'utf8');

console.log('Original backup size:', code.length, 'bytes');

// 1. Fix listener ternaries (missing : null;)
code = code.replace(
  `            }, err => console.warn('[Firestore Customers Listener Notice]', err.message));`,
  `            }, err => console.warn('[Firestore Customers Listener Notice]', err.message))\n            : null;`
);

code = code.replace(
  `            }, err => console.warn('[Firestore Orders Listener Notice]', err.message));`,
  `            }, err => console.warn('[Firestore Orders Listener Notice]', err.message))\n            : null;`
);

// 2. Normalizer in normalizeOrderRecord
code = code.replace(
  `    // 1. Unified date resolution\n    const dateStr = String(o.date || o.order_date || (o.created_at ? String(o.created_at).split('T')[0] : (o.orderDate ? String(o.orderDate).split('T')[0] : '')) || '');`,
  `    // 1. Unified date resolution\n    const dateStr = this.getOrderBusinessDate(o);`
);

// 3. Replace scheduler block with new_scheduler.js
const origScheduler = `  // Indian Standard Time (Asia/Kolkata) Business Date Helper
  getBusinessDate() {
    try {
      return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    } catch (e) {
      return new Date().toISOString().split('T')[0];
    }
  }

  // Automatic Midnight 12:00 AM IST Scheduler
  setupMidnightScheduler() {
    if (this._midnightTimerInitialized) return;
    this._midnightTimerInitialized = true;

    const scheduleNext = () => {
      try {
        const now = new Date();
        const istString = now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
        const istDate = new Date(istString);
        const nextMidnight = new Date(istDate);
        nextMidnight.setHours(24, 0, 0, 0); // Next 00:00:00 IST
        const diff = Math.max(1000, nextMidnight.getTime() - istDate.getTime());

        setTimeout(() => {
          this.checkAndPerformMidnightReset(true);
          scheduleNext();
        }, diff);
      } catch (e) {
        console.warn('Midnight scheduler setup error:', e);
      }
    };
    scheduleNext();

    // Check periodically (every 30s) and on app visibility in case device was sleeping
    setInterval(() => this.checkAndPerformMidnightReset(false), 30000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.checkAndPerformMidnightReset(false);
      }
    });
  }

  // Midnight Transition Check & Daily Order Reset
  checkAndPerformMidnightReset(forceNotify = false) {
    const todayIST = this.getBusinessDate();
    const storedDate = localStorage.getItem('amrit_current_business_date');

    if (!storedDate) {
      localStorage.setItem('amrit_current_business_date', todayIST);
      return;
    }

    if (storedDate !== todayIST) {
      console.log(\`[Midnight Reset Triggered] Advancing business date from \${storedDate} to \${todayIST}\`);
      const count = this.archivePreviousDayOrders(storedDate);
      localStorage.setItem('amrit_current_business_date', todayIST);

      if (forceNotify || count > 0) {
        this.showToast(\`🌙 મધ્યરાત્રિ 12:00 AM: ગત દિવસના \${count} ઓર્ડર્સ ઈતિહાસમાં સુરક્ષિત સેવ થયા. આજનો નવો દિવસ શરૂ થયો (00 Orders)!\`, 'info');
      }

      // Live update if currently viewing orders or dashboard
      if (['view-orders', 'orders', 'dashboard', 'order'].includes(this.currentScreen)) {
        this.render();
      }
    }
  }

  // Archive past orders into permanent history
  archivePreviousDayOrders(prevDate) {
    const todayIST = this.getBusinessDate();
    let archivedCount = 0;
    const nowIso = new Date().toISOString();

    (this.ordersCache || []).forEach(o => {
      const ordDate = (o.date || o.order_date || (o.created_at ? String(o.created_at).split('T')[0] : ''));
      // Only orders strictly prior to today's date should be marked archived
      const isPast = ordDate ? (ordDate < todayIST) : false;
      if (isPast && !o.is_archived) {
        o.is_archived = true;
        o.archived_at = nowIso;
        archivedCount++;
      }
    });

    if (archivedCount > 0) {
      this.saveOrdersToStorage();
      fetch('/api/orders/midnight-archive', { method: 'POST' }).catch(() => { });
    }
    return archivedCount;
  }`;

const newScheduler = fs.readFileSync(path.resolve(__dirname, 'patches', 'new_scheduler.js'), 'utf8');

if (!code.includes(origScheduler)) {
  console.error('Failed to locate origScheduler in backup app.js');
  process.exit(1);
}
code = code.replace(origScheduler, newScheduler);

// 4. Update initOrderItems to reset baki on forceReset
code = code.replace(
  `  initOrderItems(forceReset = false) {
    if (!this.orderState.items || forceReset) {
      this.orderState.items = {};
    }
    this.products.forEach(p => {`,
  `  initOrderItems(forceReset = false) {
    if (!this.orderState.items || forceReset) {
      this.orderState.items = {};
    }
    if (forceReset) {
      this.orderState.baki = 0;
      this.orderState.bakiFull = false;
      this.orderState.bakiUserEdited = false;
    }
    this.products.forEach(p => {`
);

// 5. getCustomerDailyOrderStatus
const origCustDailyStatus = `  // CUSTOMER LIST MORNING & EVENING INDEPENDENT ORDER STATUS SYSTEM
  getCustomerDailyOrderStatus(memberId) {
    const today = this.getBusinessDate();
    const allOrders = this.ordersCache || [];

    const customerTodayOrders = allOrders.filter(o => {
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

const newCustDailyStatus = `  // CUSTOMER LIST MORNING & EVENING INDEPENDENT ORDER STATUS SYSTEM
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
    });`;

if (!code.includes(origCustDailyStatus)) {
  console.error('Failed to locate origCustDailyStatus in backup app.js');
  process.exit(1);
}
code = code.replace(origCustDailyStatus, newCustDailyStatus);

// 6. openOrderModal & openEditOrderModal today checks
code = code.replaceAll(
  `      if (!isMatch || o.status === 'cancelled' || o.is_deleted === 1 || o.is_deleted === true) return false;\n      const d = (o.date || o.order_date || (o.created_at ? o.created_at.split('T')[0] : ''));\n      if (d !== today) return false;`,
  `      if (!isMatch || o.status === 'cancelled' || o.is_deleted === 1 || o.is_deleted === true) return false;\n      const d = this.getOrderBusinessDate(o);\n      if (d !== today) return false;`
);

// 7. Orders active tab and history tab filtering
code = code.replace(
  `    // 1. ACTIVE ORDERS: Strictly ALL orders for current business day that are NOT archived and NOT cancelled
    const activeList = allOrders.filter(o => {
      const ordDate = o.date || o.order_date || (o.created_at ? String(o.created_at).split('T')[0] : '');
      return (ordDate === todayDate) && !o.is_archived && o.status !== 'cancelled' && o.is_deleted !== 1 && o.is_deleted !== true;
    });

    // 2. ORDER HISTORY: Complete preserved history of all customer orders across all dates
    const historyList = allOrders.filter(o => o.status !== 'deleted' && o.is_deleted !== 1 && o.is_deleted !== true);

    // Extract unique historical dates for the History date filter dropdown
    const historyDates = Array.from(new Set(historyList.map(o => o.date || o.order_date || (o.created_at ? String(o.created_at).split('T')[0] : '')).filter(Boolean))).sort().reverse();

    // Source list based on current active tab
    let sourceList = (activeTab === 'active') ? activeList : historyList;

    if (activeTab === 'history') {
      if (historyDateFilter !== 'all') {
        sourceList = sourceList.filter(o => o.date === historyDateFilter);
      }
      if (this.ordersFilter.startDate) {
        sourceList = sourceList.filter(o => o.date >= this.ordersFilter.startDate);
      }
      if (this.ordersFilter.endDate) {
        sourceList = sourceList.filter(o => o.date <= this.ordersFilter.endDate);
      }
    }`,
  `    // 1. ACTIVE ORDERS: Strictly ALL orders for current business day that are NOT archived and NOT cancelled
    const activeList = allOrders.filter(o => {
      const ordDate = this.getOrderBusinessDate(o);
      return (ordDate === todayDate) && !o.is_archived && o.status !== 'cancelled' && o.is_deleted !== 1 && o.is_deleted !== true;
    });

    // 2. ORDER HISTORY: Complete preserved history of all customer orders across all dates
    const historyList = allOrders.filter(o => o.status !== 'deleted' && o.is_deleted !== 1 && o.is_deleted !== true);

    // Extract unique historical dates for the History date filter dropdown
    const historyDates = Array.from(new Set(historyList.map(o => this.getOrderBusinessDate(o)).filter(Boolean))).sort().reverse();

    // Source list based on current active tab
    let sourceList = (activeTab === 'active') ? activeList : historyList;

    if (activeTab === 'history') {
      if (historyDateFilter !== 'all') {
        sourceList = sourceList.filter(o => this.getOrderBusinessDate(o) === historyDateFilter);
      }
      if (this.ordersFilter.startDate) {
        sourceList = sourceList.filter(o => this.getOrderBusinessDate(o) >= this.ordersFilter.startDate);
      }
      if (this.ordersFilter.endDate) {
        sourceList = sourceList.filter(o => this.getOrderBusinessDate(o) <= this.ordersFilter.endDate);
      }
    }`
);

code = code.replace(
  `<option value="\${d}" \${historyDateFilter === d ? 'selected' : ''} class="text-slate-900">📅 \${d} (\${historyList.filter(o => o.date === d).length} \${this.lang === 'en' ? 'Orders' : (this.lang === 'hi' ? 'ऑर्डर' : 'ઓર્ડર્સ')})</option>`,
  `<option value="\${d}" \${historyDateFilter === d ? 'selected' : ''} class="text-slate-900">📅 \${d} (\${historyList.filter(o => this.getOrderBusinessDate(o) === d).length} \${this.lang === 'en' ? 'Orders' : (this.lang === 'hi' ? 'ऑर्डर' : 'ઓર્ડર્સ')})</option>`
);

code = code.replace(
  `    let sourceList = [];
    if (activeTab === 'active') {
      sourceList = allOrders.filter(o => (o.date === todayDate) && !o.is_archived && o.status !== 'cancelled' && o.is_deleted !== 1 && o.is_deleted !== true);
    } else {
      // ORDER HISTORY: Show ALL recorded customer orders properly without missing any!
      sourceList = allOrders.filter(o => o.status !== 'deleted' && o.is_deleted !== 1 && o.is_deleted !== true);
      if (historyDateFilter !== 'all') {
        sourceList = sourceList.filter(o => o.date === historyDateFilter);
      }
    }

    if (activeTab === 'history') {
      if (this.ordersFilter.startDate) {
        sourceList = sourceList.filter(o => o.date >= this.ordersFilter.startDate);
      }
      if (this.ordersFilter.endDate) {
        sourceList = sourceList.filter(o => o.date <= this.ordersFilter.endDate);
      }
    }`,
  `    let sourceList = [];
    if (activeTab === 'active') {
      sourceList = allOrders.filter(o => (this.getOrderBusinessDate(o) === todayDate) && !o.is_archived && o.status !== 'cancelled' && o.is_deleted !== 1 && o.is_deleted !== true);
    } else {
      // ORDER HISTORY: Show ALL recorded customer orders properly without missing any!
      sourceList = allOrders.filter(o => o.status !== 'deleted' && o.is_deleted !== 1 && o.is_deleted !== true);
      if (historyDateFilter !== 'all') {
        sourceList = sourceList.filter(o => this.getOrderBusinessDate(o) === historyDateFilter);
      }
    }

    if (activeTab === 'history') {
      if (this.ordersFilter.startDate) {
        sourceList = sourceList.filter(o => this.getOrderBusinessDate(o) >= this.ordersFilter.startDate);
      }
      if (this.ordersFilter.endDate) {
        sourceList = sourceList.filter(o => this.getOrderBusinessDate(o) <= this.ordersFilter.endDate);
      }
    }`
);

// 8. renderReports date range filters
code = code.replace(
  `    // 1. Date Range Filter ("date" to "date") with unified date normalization
    if (this.reportsFilter.startDate) {
      filteredOrders = filteredOrders.filter(o => {
        const ordDate = String(o.date || o.order_date || (o.created_at ? String(o.created_at).split('T')[0] : (o.orderDate ? String(o.orderDate).split('T')[0] : '')) || '');
        return ordDate >= this.reportsFilter.startDate;
      });
    }
    if (this.reportsFilter.endDate) {
      filteredOrders = filteredOrders.filter(o => {
        const ordDate = String(o.date || o.order_date || (o.created_at ? String(o.created_at).split('T')[0] : (o.orderDate ? String(o.orderDate).split('T')[0] : '')) || '');
        return ordDate <= this.reportsFilter.endDate;
      });
    }`,
  `    // 1. Date Range Filter ("date" to "date") with unified date normalization
    if (this.reportsFilter.startDate) {
      filteredOrders = filteredOrders.filter(o => {
        const ordDate = this.getOrderBusinessDate(o);
        return ordDate >= this.reportsFilter.startDate;
      });
    }
    if (this.reportsFilter.endDate) {
      filteredOrders = filteredOrders.filter(o => {
        const ordDate = this.getOrderBusinessDate(o);
        return ordDate <= this.reportsFilter.endDate;
      });
    }`
);

// 9. renderPassbookModal: remove slice(0, 10) fallback and use getOrderBusinessDate
code = code.replace(
  `    let memberOrders = allOrders.filter(o => {
      const isMatch = (String(o.member_id) === String(member.id) ||
        String(o.customerId) === String(member.id) ||
        (o.member_name && o.member_name === member.full_name) ||
        (o.member_code && o.member_code === member.member_code));
      if (!isMatch) return false;
      if (o.status === 'cancelled' || o.is_deleted === 1 || o.is_deleted === true) return false;
      const d = o.date || today;
      return (d >= start && d <= end);
    });

    if (memberOrders.length === 0) {
      memberOrders = allOrders.filter(o => {
        return (String(o.member_id) === String(member.id) ||
          String(o.customerId) === String(member.id) ||
          (o.member_name && o.member_name === member.full_name) ||
          (o.member_code && o.member_code === member.member_code)) &&
          o.status !== 'cancelled' && o.is_deleted !== 1;
      }).slice(0, 10);
    }`,
  `    let memberOrders = allOrders.filter(o => {
      const isMatch = (String(o.member_id) === String(member.id) ||
        String(o.customerId) === String(member.id) ||
        (o.member_name && o.member_name === member.full_name) ||
        (o.member_code && o.member_code === member.member_code));
      if (!isMatch) return false;
      if (o.status === 'cancelled' || o.is_deleted === 1 || o.is_deleted === true) return false;
      const d = this.getOrderBusinessDate(o) || today;
      return (d >= start && d <= end);
    });`
);

code = code.replace(
  `        passbookRows.push({\n          date: o.date || today,`,
  `        passbookRows.push({\n          date: this.getOrderBusinessDate(o) || today,`
);

// 10. generateCollectionSheetData
code = code.replace(
  `    // STRICTLY BLANK UNTIL NEW ORDERS ARE BOOKED: Load only actual orders from ordersCache for targetDate
    const activeOrders = (this.ordersCache || []).filter(o => {
      const ordDate = o.date || today;`,
  `    // STRICTLY BLANK UNTIL NEW ORDERS ARE BOOKED: Load only actual orders from ordersCache for targetDate
    const activeOrders = (this.ordersCache || []).filter(o => {
      const ordDate = this.getOrderBusinessDate(o) || today;`
);

// 11. openAllOrdersReportModal: replace with new_modal.js
const origModal = `  openAllOrdersReportModal(filterDate = null, filterShift = 'all') {
    const today = this.getBusinessDate();
    const targetDate = filterDate || today;
    const allOrders = this.ordersCache || [];

    let filteredOrders = allOrders.filter(o => {
      if (targetDate && o.date && o.date !== targetDate) return false;
      if (filterShift && filterShift !== 'all' && o.session !== filterShift) return false;
      return true;
    });

    if (filteredOrders.length === 0) {
      filteredOrders = allOrders.slice(0, 15);
    }

    const modalMetrics = this.calculateDailyReportMetrics(filteredOrders);
    let totalQty = modalMetrics.totals.total_packets;
    let totalAmt = modalMetrics.totals.total_selling_amt;
    let rowsHtml = '';

    filteredOrders.forEach((o, idx) => {
      const q = parseFloat(o.quantity) || 1;
      const r = parseFloat(o.rate) || 30;
      const amt = parseFloat(o.amount) || (q * r);

      rowsHtml += \`
        <tr style="border-bottom: 1px solid #cbd5e1; vertical-align: middle; page-break-inside: avoid; break-inside: avoid;">
          <td style="padding: 3px 4px; text-align: center; border-right: 1px solid #000000; font-size: 9.5px; font-weight: 700;">\${idx + 1}</td>
          <td style="padding: 3px 6px; border-right: 1px solid #000000; font-weight: 800; font-size: 10px; color: #000000;">
            <div>\${o.member_name || o.customer_name || 'Customer'}</div>
            <div style="font-size: 8.5px; color: #444; font-weight: 600;">\${o.member_code || ''}</div>
          </td>
          <td style="padding: 3px 6px; border-right: 1px solid #000000; font-weight: 700; font-size: 10px; color: #000000;">
            \${o.product_name || 'Milk'}
          </td>
          <td style="padding: 3px 4px; text-align: center; border-right: 1px solid #000000; font-size: 9px; font-weight: 700;">
            \${o.session === 'morning' ? '☀️ સવાર' : '🌙 સાંજ'}
          </td>
          <td style="padding: 3px 5px; text-align: right; border-right: 1px solid #000000; font-weight: 800; font-size: 10px;">
            \${q.toFixed(1)}
          </td>
          <td style="padding: 3px 5px; text-align: right; border-right: 1px solid #000000; font-size: 9.5px;">
            ₹\${r.toFixed(2)}
          </td>
          <td style="padding: 3px 6px; text-align: right; font-weight: 900; font-size: 10.5px; color: #000000;">
            ₹\${amt.toFixed(2)}
          </td>
        </tr>
      \`;
    });`;

const newModal = fs.readFileSync(path.resolve(__dirname, 'patches', 'new_modal.js'), 'utf8');

if (!code.includes(origModal)) {
  console.error('Failed to locate origModal in backup app.js');
  process.exit(1);
}
code = code.replace(origModal, newModal);

// 12. getFilteredReportOrders
code = code.replace(
  `    // 1. Date Range Filter ("date" to "date")
    if (this.reportsFilter.startDate) {
      filtered = filtered.filter(o => (o.date || o.order_date || '') >= this.reportsFilter.startDate);
    }
    if (this.reportsFilter.endDate) {
      filtered = filtered.filter(o => (o.date || o.order_date || '') <= this.reportsFilter.endDate);
    }`,
  `    // 1. Date Range Filter ("date" to "date")
    if (this.reportsFilter.startDate) {
      filtered = filtered.filter(o => {
        const oDate = this.getOrderBusinessDate(o);
        return oDate && oDate >= this.reportsFilter.startDate;
      });
    }
    if (this.reportsFilter.endDate) {
      filtered = filtered.filter(o => {
        const oDate = this.getOrderBusinessDate(o);
        return oDate && oDate <= this.reportsFilter.endDate;
      });
    }`
);

// 13. generateOfficialReportHtml
code = code.replace(
  "          memberCode: o.member_code || '',\n          date: o.date || today,",
  "          memberCode: o.member_code || '',\n          date: this.getOrderBusinessDate(o) || today,"
);


// 14. Constructor sequence reordering for startup rollover
const oldConstructorTarget = [
  "    this.ordersFilter = { session: 'all', search: '', date: '', tab: 'active', historyDate: 'all' };",
  "    this.setupMidnightScheduler();",
  "    this.checkAndPerformMidnightReset(false);",
  "    this.invoiceCounter = parseInt(localStorage.getItem('amrit_invoice_counter') || '1', 10);",
  "    this.membersCache = [];",
  "    this.ordersCache = [];",
  "",
  "    this.loadProductsFromStorage();",
  "    this.initUserScopedData();",
  "    if (this.isLoggedIn) {",
  "      setTimeout(() => {",
  "        this.syncCloudData('pull').catch(() => { });",
  "        this.setupFirestoreListeners();",
  "        this.initOfflineStore();",
  "      }, 500);",
  "    }",
  "    if (typeof window !== 'undefined') {",
  "      window.addEventListener('online', () => {",
  "        console.log('[Network Online] Syncing pending offline drafts...');",
  "        this.syncPendingOfflineDrafts().catch(() => { });",
  "      });",
  "    }"
].join('\n');

const newConstructor = [
  "    this.ordersFilter = { session: 'all', search: '', date: '', tab: 'active', historyDate: 'all' };",
  "    this.invoiceCounter = parseInt(localStorage.getItem('amrit_invoice_counter') || '1', 10);",
  "    this.membersCache = [];",
  "    this.ordersCache = [];",
  "",
  "    // Step 1: Initialize tenant context and load persisted local products, members, and orders",
  "    this.loadProductsFromStorage();",
  "    this.initUserScopedData();",
  "",
  "    // Step 2: Initialize offline storage (OfflineDraftStore) immediately so offline drafts are ready",
  "    this.initOfflineStore();",
  "",
  "    // Step 3: Run startup business-date transition check and scheduler ONLY after local state is fully loaded",
  "    this.setupMidnightScheduler();",
  "    this.checkAndPerformMidnightReset(false);",
  "",
  "    // Step 4: Background cloud sync and event listeners",
  "    if (this.isLoggedIn) {",
  "      setTimeout(() => {",
  "        this.syncCloudData('pull').catch(() => { });",
  "        this.setupFirestoreListeners();",
  "      }, 500);",
  "    }",
  "    if (typeof window !== 'undefined') {",
  "      window.addEventListener('online', () => {",
  "        console.log('[Network Online] Syncing pending offline drafts and verifying archival...');",
  "        this.syncPendingOfflineDrafts().catch(() => { });",
  "        this.archivePreviousDayOrders();",
  "      });",
  "    }"
].join('\n');

if (!code.includes(oldConstructorTarget)) {
  console.error('Failed to locate oldConstructorTarget in code');
  process.exit(1);
}
code = code.replace(oldConstructorTarget, newConstructor);

// 15. initOfflineStore DraftStore lookup support
const oldInitOffline = [
  "  initOfflineStore() {",
  "    if (typeof window !== 'undefined' && window.OfflineDraftStore) {",
  "      try {",
  "        const distId = this.getDistributorId();",
  "        const authUid = (this.user && this.user.uid) || (window.firebase && window.firebase.auth && window.firebase.auth().currentUser ? window.firebase.auth().currentUser.uid : null);",
  "        if (distId) {",
  "          this.offlineStore = new window.OfflineDraftStore(distId, authUid);",
  "          setTimeout(() => {",
  "            this.syncPendingOfflineDrafts().catch(() => { });",
  "          }, 1000);",
  "        }",
  "      } catch (e) {",
  "        console.warn('[OfflineDraftStore Init]', e);",
  "      }",
  "    }",
  "  }"
].join('\n');

const newInitOffline = [
  "  initOfflineStore() {",
  "    const DraftStore = (typeof window !== 'undefined' && window.OfflineDraftStore) ? window.OfflineDraftStore : (typeof global !== 'undefined' ? global.OfflineDraftStore : null);",
  "    if (DraftStore) {",
  "      try {",
  "        const distId = this.getDistributorId();",
  "        const authUid = (this.user && this.user.uid) || (typeof window !== 'undefined' && window.firebase && window.firebase.auth && window.firebase.auth().currentUser ? window.firebase.auth().currentUser.uid : null);",
  "        if (distId) {",
  "          this.offlineStore = new DraftStore(distId, authUid);",
  "          setTimeout(() => {",
  "            this.syncPendingOfflineDrafts().catch(() => { });",
  "          }, 1000);",
  "        }",
  "      } catch (e) {",
  "        console.warn('[OfflineDraftStore Init]', e);",
  "      }",
  "    }",
  "  }"
].join('\n');

if (!code.includes(oldInitOffline)) {
  console.error('Failed to locate oldInitOffline in code');
  process.exit(1);
}
code = code.replace(oldInitOffline, newInitOffline);

// 16. syncCloudData non-destructive order merge
const oldCloudSyncOrders = [
  "          if (ordSnap && !ordSnap.empty) {",
  "            const cloudOrders = [];",
  "            ordSnap.forEach(doc => {",
  "              const d = doc.data();",
  "              if (d) cloudOrders.push(d);",
  "            });",
  "            if (cloudOrders.length > 0) {",
  "              this.ordersCache = this.normalizeOrdersCache(cloudOrders);",
  "              this.saveOrdersToStorage(false);",
  "              pulledFromFirestore = true;",
  "              console.log(`[Cloud Sync] Pulled ${cloudOrders.length} orders for distributor ${distId}`);",
  "            }",
  "          }"
].join('\n');

const newCloudSyncOrders = [
  "          if (ordSnap && !ordSnap.empty) {",
  "            const cloudOrders = [];",
  "            ordSnap.forEach(doc => {",
  "              const d = doc.data();",
  "              if (d) cloudOrders.push(d);",
  "            });",
  "            if (cloudOrders.length > 0) {",
  "              const normalizedCloud = this.normalizeOrdersCache(cloudOrders);",
  "              // Merge cloud orders with local cache without overwriting current-day un-synced orders",
  "              const localMap = new Map();",
  "              (this.ordersCache || []).forEach(lo => {",
  "                const key = lo.order_no || lo.id || lo.draft_id;",
  "                if (key) localMap.set(String(key), lo);",
  "              });",
  "              normalizedCloud.forEach(co => {",
  "                const key = co.order_no || co.id;",
  "                if (!key || !localMap.has(String(key))) {",
  "                  if (key) localMap.set(String(key), co);",
  "                } else {",
  "                  const existing = localMap.get(String(key));",
  "                  localMap.set(String(key), { ...co, ...existing });",
  "                }",
  "              });",
  "              this.ordersCache = Array.from(localMap.values());",
  "              this.saveOrdersToStorage(false);",
  "              pulledFromFirestore = true;",
  "              console.log(`[Cloud Sync] Merged ${cloudOrders.length} orders for distributor ${distId}`);",
  "            }",
  "          }"
].join('\n');

if (!code.includes(oldCloudSyncOrders)) {
  console.error('Failed to locate oldCloudSyncOrders in code');
  process.exit(1);
}
code = code.replace(oldCloudSyncOrders, newCloudSyncOrders);

console.log('Validating JS syntax of patched code...');
try {
  new vm.Script(code);
  console.log('SUCCESS: JS syntax validation passed cleanly!');
} catch (err) {
  console.error('Syntax error in patched code:', err);
  process.exit(1);
}

const targetPublic = path.resolve(__dirname, '..', 'frontend', 'public', 'app.js');
const targetAndroid = path.resolve(__dirname, '..', 'android-app', 'app', 'src', 'main', 'assets', 'app.js');

fs.writeFileSync(targetPublic, code, 'utf8');
fs.writeFileSync(targetAndroid, code, 'utf8');

console.log('Successfully written to:', targetPublic, '(', code.length, 'bytes )');
console.log('Successfully written to:', targetAndroid, '(', code.length, 'bytes )');
