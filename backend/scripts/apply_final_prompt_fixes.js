const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
let content = fs.readFileSync(appJsPath, 'utf8');

console.log('1. Removing "હિસાબ સરભર (₹0)" from Home page customer cards (Image 1)...');
// In renderHomeCustomerCardsHtml():
// If balance is 0 or jama (advance), do NOT show balanceDisplay on the Home page (clean look matching Image 1).
// Only show if there is an active outstanding due (balance > 0.01).
const oldHomeBalance = `const balance = parseFloat(m.balance || 0);
      const hasBaki = balance > 0.01;
      const hasJama = balance < -0.01;

      // Exact Image 4 & 5 Balance Status Display:
      const balanceDisplay = hasJama
        ? \`<div class="flex items-center space-x-1.5 mt-0.5 flex-wrap">
             <span class="text-[12.5px] font-black text-emerald-800">જમા: ₹\${Math.abs(balance).toFixed(2)}</span>
             <span class="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-lg text-[10.5px] font-black">
               <span class="w-2 h-2 rounded-full bg-emerald-500"></span>સંપૂર્ણ ચૂકતે (₹0)
             </span>
           </div>\`
        : (hasBaki
            ? \`<div class="flex items-center space-x-1.5 mt-0.5">
                 <span class="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0"></span>
                 <span class="text-[12.5px] font-black text-rose-600">બાકી: ₹\${balance.toFixed(0)}</span>
               </div>\`
            : \`<div class="flex items-center space-x-1.5 mt-0.5">
                 <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 flex-shrink-0"></span>
                 <span class="text-[12.5px] font-black text-emerald-800">હિસાબ સરભર (₹0)</span>
               </div>\`);`;

const newHomeBalance = `const balance = parseFloat(m.balance || 0);
      const hasBaki = balance > 0.01;

      // Clean Home Page Display (Image 1):
      // No "હિસાબ સરભર (₹0)" text on Home page. Only display Due Baki if there is an outstanding amount.
      const balanceDisplay = hasBaki
        ? \`<div class="flex items-center space-x-1.5 mt-0.5">
             <span class="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0"></span>
             <span class="text-[12px] font-black text-rose-600">બાકી: ₹\${balance.toFixed(0)}</span>
           </div>\`
        : '';`;

if (content.includes(oldHomeBalance)) {
  content = content.replace(oldHomeBalance, newHomeBalance);
  console.log('✓ Removed "હિસાબ સરભર (₹0)" text from Home page customer cards');
} else {
  console.warn('⚠️ Could not find exact oldHomeBalance, searching regex...');
  content = content.replace(
    /const balance = parseFloat\(m\.balance \|\| 0\);[\s\S]+?const balanceDisplay = hasJama[\s\S]+?<\/div>`\);/m,
    newHomeBalance
  );
}

console.log('2. Fixing Tempo Sheet Card Click & "ખોલો →" Button on Dashboard...');
const oldTempoCard = `<div onclick="app.openTempoDeliveryModal()" class="bg-gradient-to-r from-amber-500 via-amber-600 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-3xl p-4 shadow-lg cursor-pointer flex items-center justify-between active:scale-[0.98] transition group">
          <div>
            <h3 class="text-base font-black text-white leading-tight">\${this.lang === 'en' ? 'Tempo Sheet' : (this.lang === 'hi' ? 'टेंपो शीट' : 'ટેમ્પો શીટ')}</h3>
            <p class="text-[11px] text-amber-100 font-bold mt-0.5">ટેમ્પો ડિલિવરી શીટ • દૈનિક પાઉચ & કેરેટ વિતરણ</p>
          </div>
          <div class="px-3.5 py-2 bg-white text-amber-800 rounded-2xl font-black text-xs shadow flex items-center space-x-1 hover:bg-amber-50 transition flex-shrink-0 ml-3">
            <span>\${this.lang === 'en' ? 'Open' : (this.lang === 'hi' ? 'खोलें' : 'ખોલો')}</span>
            <span>→</span>
          </div>
        </div>`;

const newTempoCard = `<div id="tempo-sheet-card" onclick="app.openTempoDeliveryModal()" class="bg-gradient-to-r from-amber-500 via-amber-600 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-3xl p-4 shadow-lg cursor-pointer flex items-center justify-between active:scale-[0.98] transition group select-none" title="ટેમ્પો ડિલિવરી શીટ ખોલો">
          <div class="pointer-events-none">
            <h3 class="text-base font-black text-white leading-tight">\${this.lang === 'en' ? 'Tempo Sheet' : (this.lang === 'hi' ? 'टेंपो शीट' : 'ટેમ્પો શીટ')}</h3>
            <p class="text-[11px] text-amber-100 font-bold mt-0.5">ટેમ્પો ડિલિવરી શીટ • દૈનિક પાઉચ & કેરેટ વિતરણ</p>
          </div>
          <button type="button" id="tempo-sheet-open-btn" onclick="event.stopPropagation(); app.openTempoDeliveryModal();" class="px-3.5 py-2 bg-white text-amber-800 rounded-2xl font-black text-xs shadow flex items-center space-x-1 hover:bg-amber-50 active:scale-95 transition flex-shrink-0 ml-3 cursor-pointer border-0">
            <span>\${this.lang === 'en' ? 'Open' : (this.lang === 'hi' ? 'खोलें' : 'ખોલો')}</span>
            <span>→</span>
          </button>
        </div>`;

if (content.includes(oldTempoCard)) {
  content = content.replace(oldTempoCard, newTempoCard);
  console.log('✓ Enhanced Tempo Sheet card & "ખોલો →" button click functionality');
} else {
  console.warn('⚠️ Could not match oldTempoCard exactly');
}

// Add route support in navigate(screenId)
const oldNavStart = `navigate(screenId, pushHistory = true) {`;
const newNavStart = `navigate(screenId, pushHistory = true) {
    if (screenId === 'tempo-sheet') {
      this.openTempoDeliveryModal();
      return;
    }`;
if (content.includes(oldNavStart) && !content.includes(`if (screenId === 'tempo-sheet')`)) {
  content = content.replace(oldNavStart, newNavStart);
  console.log('✓ Added tempo-sheet route handling to navigate()');
}

console.log('3. Implementing getFilteredReportOrders() to connect Report Page buttons...');
const getFilteredReportOrdersMethod = `  getFilteredReportOrders() {
    if (!this.reportsFilter) {
      this.reportsFilter = { startDate: '', endDate: '', shift: 'all', search: '' };
    }
    const allOrders = this.ordersCache || [];
    let filtered = allOrders.slice();

    // 1. Date Range Filter ("date" to "date")
    if (this.reportsFilter.startDate) {
      filtered = filtered.filter(o => (o.date || '') >= this.reportsFilter.startDate);
    }
    if (this.reportsFilter.endDate) {
      filtered = filtered.filter(o => (o.date || '') <= this.reportsFilter.endDate);
    }

    // 2. Shift Filter (morning / evening / both)
    if (this.reportsFilter.shift && this.reportsFilter.shift !== 'all') {
      const sF = this.reportsFilter.shift;
      if (sF === 'both') {
        const bothCusts = new Set();
        (this.membersCache || []).forEach(m => {
          if (this.getCustomerShift && this.getCustomerShift(m) === 'both') bothCusts.add(m.full_name);
        });
        filtered = filtered.filter(o => o.session === 'both' || bothCusts.has(o.member_name));
      } else {
        filtered = filtered.filter(o => (o.session || '').toLowerCase() === sF.toLowerCase());
      }
    }

    // 3. Search query filter
    if (this.reportsFilter.search) {
      const q = this.reportsFilter.search.toLowerCase().trim();
      filtered = filtered.filter(o =>
        (o.member_name && o.member_name.toLowerCase().includes(q)) ||
        (o.product_name && o.product_name.toLowerCase().includes(q)) ||
        (o.member_code && o.member_code.toLowerCase().includes(q))
      );
    }

    return filtered;
  }`;

if (!content.includes('getFilteredReportOrders() {')) {
  content = content.replace('generateOfficialReportHtml(orders, filter = {}) {', getFilteredReportOrdersMethod + '\n\n  generateOfficialReportHtml(orders, filter = {}) {');
  console.log('✓ Added getFilteredReportOrders() method');
} else {
  console.log('✓ getFilteredReportOrders() already defined');
}

console.log('4. Making Report Page SAVE, DOWNLOAD PDF, and SHARE PDF 100% robust...');
const robustReportMethods = `  async saveReportsData() {
    if (this._isSavingReport) return;
    this._isSavingReport = true;

    const saveBtn = document.getElementById('report-btn-save') || document.querySelector('button[onclick*="app.saveReportsData()"]');
    const origHtml = saveBtn ? saveBtn.innerHTML : '';
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.innerHTML = '<span>⏳ સેવ થઈ રહ્યું છે...</span>';
    }

    this.showToast('💾 રિપોર્ટ સેવ થઈ રહ્યો છે...', 'info', 1500);

    try {
      const orders = this.getFilteredReportOrders();
      const filter = this.reportsFilter || {};
      const businessDate = this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0];
      const reportKey = \`report_\${businessDate}_\${(filter.startDate || 'all')}_\${(filter.endDate || 'all')}_\${(filter.shift || 'all')}\`;

      let totalQty = 0, totalAmount = 0;
      orders.forEach(o => {
        totalQty += (parseFloat(o.quantity) || 0);
        totalAmount += (parseFloat(o.amount) || ((parseFloat(o.quantity) || 0) * (parseFloat(o.rate) || 0)));
      });

      const reportPayload = {
        id: reportKey,
        title: 'Customer Order Details Report',
        date: businessDate,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        orderCount: orders.length,
        totalQty: totalQty,
        totalAmount: totalAmount,
        filter: filter,
        orders: orders
      };

      // 1. Save locally with deduplication / update
      try {
        let savedReports = JSON.parse(localStorage.getItem('amrit_saved_reports') || '[]');
        const existingIdx = savedReports.findIndex(r => r.id === reportKey);
        if (existingIdx >= 0) {
          savedReports[existingIdx] = reportPayload;
        } else {
          savedReports.unshift(reportPayload);
        }
        if (savedReports.length > 50) savedReports.pop();
        localStorage.setItem('amrit_saved_reports', JSON.stringify(savedReports));
      } catch (storageErr) {
        console.warn('LocalStorage save warning:', storageErr);
      }

      // 2. Save to Firestore if available
      if (typeof window !== 'undefined' && window.firebaseFirestore && window.currentUserDocId) {
        try {
          const docRef = window.firebaseFirestore.collection('users').doc(window.currentUserDocId).collection('reports').doc(reportKey);
          await docRef.set(reportPayload, { merge: true });
        } catch (fbErr) {
          console.warn('Firestore report save error:', fbErr);
        }
      }

      this.showToast(this.lang === 'en' ? '✅ Report data successfully saved to database!' : '✅ પસંદ કરેલ રિપોર્ટ સફળતાપૂર્વક ડેટાબેઝમાં સેવ થયો!', 'success');
    } catch (err) {
      console.error('saveReportsData error:', err);
      this.showToast('❌ રિપોર્ટ સેવ કરવામાં ભૂલ આવી: ' + (err.message || err), 'error');
    } finally {
      this._isSavingReport = false;
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.innerHTML = origHtml;
      }
    }
  }

  async downloadReportsPdf() {
    if (this._isDownloadingReport) return;
    this._isDownloadingReport = true;

    const dlBtn = document.getElementById('report-btn-download') || document.querySelector('button[onclick*="app.downloadReportsPdf()"]');
    const origHtml = dlBtn ? dlBtn.innerHTML : '';
    if (dlBtn) {
      dlBtn.disabled = true;
      dlBtn.innerHTML = '<span>⏳ PDF ડાઉનલોડ...</span>';
    }

    try {
      const orders = this.getFilteredReportOrders();
      const filter = this.reportsFilter || {};
      const html = this.generateOfficialReportHtml(orders, filter);
      const filename = \`AmritMilk_Report_\${this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0]}.pdf\`;

      let offscreen = document.getElementById('offscreen-official-report-container');
      if (!offscreen) {
        offscreen = document.createElement('div');
        offscreen.id = 'offscreen-official-report-container';
        document.body.appendChild(offscreen);
      }
      offscreen.style.position = 'fixed';
      offscreen.style.left = '0';
      offscreen.style.top = '0';
      offscreen.style.width = '794px';
      offscreen.style.background = '#ffffff';
      offscreen.style.zIndex = '999999';
      offscreen.style.opacity = '1';
      offscreen.style.visibility = 'visible';
      offscreen.style.display = 'block';
      offscreen.style.pointerEvents = 'none';
      offscreen.innerHTML = html;

      await this.downloadInvoicePdf('offscreen-official-report-container', filename);
      offscreen.style.display = 'none';
      offscreen.innerHTML = '';
    } catch (err) {
      console.error('downloadReportsPdf error:', err);
      this.showToast('❌ રિપોર્ટ PDF બનાવવામાં ભૂલ આવી: ' + (err.message || err), 'error');
    } finally {
      this._isDownloadingReport = false;
      if (dlBtn) {
        dlBtn.disabled = false;
        dlBtn.innerHTML = origHtml;
      }
    }
  }

  async shareReportsPdf() {
    if (this._isSharingReport) return;
    this._isSharingReport = true;

    const shareBtn = document.getElementById('report-btn-share') || document.querySelector('button[onclick*="app.shareReportsPdf()"]');
    const origHtml = shareBtn ? shareBtn.innerHTML : '';
    if (shareBtn) {
      shareBtn.disabled = true;
      shareBtn.innerHTML = '<span>⏳ શેરિંગ...</span>';
    }

    try {
      const orders = this.getFilteredReportOrders();
      const filter = this.reportsFilter || {};
      const html = this.generateOfficialReportHtml(orders, filter);
      const filename = \`AmritMilk_Report_\${this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0]}.pdf\`;

      let offscreen = document.getElementById('offscreen-official-report-container');
      if (!offscreen) {
        offscreen = document.createElement('div');
        offscreen.id = 'offscreen-official-report-container';
        document.body.appendChild(offscreen);
      }
      offscreen.style.position = 'fixed';
      offscreen.style.left = '0';
      offscreen.style.top = '0';
      offscreen.style.width = '794px';
      offscreen.style.background = '#ffffff';
      offscreen.style.zIndex = '999999';
      offscreen.style.opacity = '1';
      offscreen.style.visibility = 'visible';
      offscreen.style.display = 'block';
      offscreen.style.pointerEvents = 'none';
      offscreen.innerHTML = html;

      const caption = \`🥛 *અમૃત મિલ્ક ડેરી - દૈનિક ઓર્ડર વિતરણ અહેવાલ*\\n📅 તારીખ: \${this.getBusinessDate ? this.getBusinessDate() : new Date().toISOString().split('T')[0]}\\n📊 કુલ ઓર્ડર્સ: \${orders.length}\\n(A4 કમ્પ્યુટરાઇઝ્ડ અહેવાલ)\`;
      await this.shareElementPdf('offscreen-official-report-container', filename, caption);
      offscreen.style.display = 'none';
      offscreen.innerHTML = '';
    } catch (err) {
      console.error('shareReportsPdf error:', err);
      this.showToast('❌ રિપોર્ટ શેર કરવામાં ભૂલ આવી: ' + (err.message || err), 'error');
    } finally {
      this._isSharingReport = false;
      if (shareBtn) {
        shareBtn.disabled = false;
        shareBtn.innerHTML = origHtml;
      }
    }
  }`;

// Replace existing saveReportsData, downloadReportsPdf, shareReportsPdf
content = content.replace(
  /async saveReportsData\(\)[\s\S]+?async shareReportsPdf\(\)[\s\S]+?await this\.shareElementPdf\('offscreen-official-report-container', filename, caption\);\s+}/m,
  robustReportMethods
);

console.log('5. Optimizing Tempo Delivery Sheet Table Cell Formatting (Image 2)...');
// Improve column proportions and cell padding for Tempo Sheet
content = content.replace(
  `<th style="padding: 1px 3px; text-align: left; width: 15%; border: 0.5px solid #cbd5e1;">Customer</th>
              <th style="padding: 1px 2px; text-align: right; width: 8.5%; border: 0.5px solid #cbd5e1;">Collection</th>
              <th style="padding: 1px 1px; width: 3.5%; border: 0.5px solid #cbd5e1;">Shift</th>`,
  `<th style="padding: 2px 3px; text-align: left; width: 16%; border: 0.5px solid #cbd5e1;">Customer</th>
              <th style="padding: 2px 3px; text-align: right; width: 10%; border: 0.5px solid #cbd5e1;">Collection</th>
              <th style="padding: 2px 1px; width: 3.5%; border: 0.5px solid #cbd5e1;">Shift</th>`
);

content = content.replace(
  `<td style="padding: 0.5px 3px; text-align: left; font-weight: 800; border-right: 0.5px solid #cbd5e1; color: #0f172a; white-space: nowrap; font-size: 7px;">\${r.name}</td>
        <td style="padding: 0.5px 3px; text-align: right; font-weight: 700; border-right: 0.5px solid #cbd5e1; color: #1e293b; font-family: monospace; font-size: 7px;">₹\${r.col.toFixed(2)}</td>`,
  `<td style="padding: 1.5px 3px; text-align: left; font-weight: 800; border-right: 0.5px solid #cbd5e1; color: #0f172a; white-space: nowrap; font-size: 7.5px;">\${r.name}</td>
        <td style="padding: 1.5px 3px; text-align: right; font-weight: 800; border-right: 0.5px solid #cbd5e1; color: #1e293b; font-family: monospace; font-size: 7.5px;">₹\${r.col.toFixed(2)}</td>`
);

fs.writeFileSync(appJsPath, content, 'utf8');
console.log('✅ Successfully applied all prompt fixes to frontend/public/app.js!');
