const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
let content = fs.readFileSync(appJsPath, 'utf8');

console.log('[1/7] Updating prepareDirectInvoiceData to fix blank white PDF output...');
// Fix prepareDirectInvoiceData offscreen opacity and zIndex
const oldPrepareRegex = /prepareDirectInvoiceData\(\)\s*\{[\s\S]*?return\s*\{\s*member,[\s\S]*?\};\s*\}/;
const newPrepareCode = `prepareDirectInvoiceData() {
    const memId = this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
    
    let totalAmt = 0;
    let totalQty = 0;
    const activeItems = [];

    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const mQty = parseFloat(itm.morning) || 0;
      const eQty = parseFloat(itm.evening) || 0;
      const q = mQty + eQty;
      if (q > 0) {
        const itemAmt = q * p.rate;
        totalAmt += itemAmt;
        totalQty += q;
        activeItems.push({
          nameGu: p.nameGu,
          nameEn: p.nameEn || p.nameGu,
          qty: q,
          rate: p.rate,
          amount: itemAmt,
          fat: p.defaultFat || 4.5,
          snf: p.defaultSnf || 8.5,
          shiftNote: (mQty > 0 && eQty > 0) ? ('સવાર: ' + mQty + 'L, સાંજ: ' + eQty + 'L') : (mQty > 0 ? ('સવાર: ' + mQty + 'L') : ('સાંજ: ' + eQty + 'L'))
        });
      }
    });

    if (activeItems.length === 0) {
      this.showToast('⚠️ કૃપા કરીને ઓછામાં ઓછી એક પ્રોડક્ટનો જથ્થો (Morning / Evening) દાખલ કરો.', 'warning');
      return null;
    }

    const jamaInput = document.getElementById('order-jama-input');
    const customJama = jamaInput ? parseFloat(jamaInput.value) || 0 : totalAmt;

    this.saveCurrentOrderLocally(member);

    const invNum = 'INV-' + Math.floor(100 + Math.random() * 900);
    const invoiceHtml = this.generateA4InvoiceHtml(member, activeItems, totalAmt, totalQty, invNum, null, 0, customJama);

    let offscreen = document.getElementById('offscreen-direct-pdf-container');
    if (!offscreen) {
      offscreen = document.createElement('div');
      offscreen.id = 'offscreen-direct-pdf-container';
      document.body.appendChild(offscreen);
    }
    // Fully rendered & 100% opaque so html2canvas captures crisp, visible content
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
    offscreen.innerHTML = invoiceHtml;

    return {
      member,
      totalAmt,
      customJama,
      invNum,
      elementId: 'offscreen-direct-pdf-container',
      filename: 'AmritMilk_Invoice_' + (member.member_code || 'Order') + '_' + Date.now() + '.pdf'
    };
  }`;

if (oldPrepareRegex.test(content)) {
  content = content.replace(oldPrepareRegex, newPrepareCode);
  console.log(' -> prepareDirectInvoiceData updated successfully.');
} else {
  console.warn(' -> prepareDirectInvoiceData regex did not match, please inspect.');
}

console.log('[2/7] Updating downloadInvoicePdf for 100% visible render & Android print...');
const oldDownloadPdfRegex = /async downloadInvoicePdf\(elementId = 'printable-invoice-content', filename = 'AmritMilk_Invoice\.pdf'\)\s*\{[\s\S]*?this\.triggerPrintElement\(elementId, filename\.replace\('\.pdf', ''\)\);\s*\}/;
const newDownloadPdfCode = `async downloadInvoicePdf(elementId = 'printable-invoice-content', filename = 'AmritMilk_Invoice.pdf') {
    const element = document.getElementById(elementId);
    if (!element) {
      this.showToast('⚠️ દસ્તાવેજ મળ્યો નથી', 'warning');
      return;
    }
    this.showToast('📄 PDF ડાઉનલોડ શરૂ...', 'info');

    // Small paint delay to guarantee fonts and images are fully rasterized
    await new Promise(r => setTimeout(r, 80));

    // NATIVE ANDROID APK SUPPORT VIA AndroidPrint
    if (window.AndroidPrint && typeof window.AndroidPrint.savePdf === 'function') {
      try {
        const isLandscape = (elementId === 'printable-tempo-sheet');
        const opt = {
          margin: isLandscape ? [2, 3, 2, 3] : [4, 5, 4, 5],
          filename: filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, allowTaint: true, logging: false, scrollY: 0, scrollX: 0, backgroundColor: '#ffffff' },
          jsPDF: { unit: 'mm', format: 'a4', orientation: isLandscape ? 'landscape' : 'portrait' }
        };
        const pdfWorker = window.html2pdf().set(opt).from(element);
        const pdfDataUri = await pdfWorker.outputPdf('datauristring');
        window.AndroidPrint.savePdf(pdfDataUri, filename);
        if (typeof window.AndroidPrint.openPdf === 'function') {
          window.AndroidPrint.openPdf(pdfDataUri, filename);
        }
        if (elementId === 'offscreen-direct-pdf-container') {
          element.style.display = 'none';
        }
        this.showToast('✅ PDF સફળતાપૂર્વક સાચવવામાં આવ્યું!', 'success');
        return;
      } catch (err) {
        console.warn('Android APK native savePdf fallback:', err);
      }
    }

    // SPECIAL 1-PAGE GUARANTEE FOR TEMPO DELIVERY / COLLECTION SHEET
    if (elementId === 'printable-tempo-sheet') {
      try {
        const jsPDFClass = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
        if (typeof window.html2canvas === 'function' && jsPDFClass) {
          const canvas = await window.html2canvas(element, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            logging: false,
            scrollY: 0,
            scrollX: 0,
            backgroundColor: '#ffffff'
          });
          const imgData = canvas.toDataURL('image/jpeg', 0.98);
          const pdf = new jsPDFClass({ orientation: 'landscape', unit: 'mm', format: 'a4' });
          const maxW = 289;
          const maxH = 202;
          const imgAspect = canvas.width / canvas.height;
          let renderW = maxW;
          let renderH = maxW / imgAspect;
          if (renderH > maxH) {
            renderH = maxH;
            renderW = maxH * imgAspect;
          }
          const posX = 4 + (maxW - renderW) / 2;
          const posY = 4 + (maxH - renderH) / 2;
          pdf.addImage(imgData, 'JPEG', posX, posY, renderW, renderH);
          pdf.save(filename);
          this.showToast('✅ ૧-પેજ ટેમ્પો શીટ PDF સફળતાપૂર્વક સેવ થયું!', 'success');
          return;
        }
      } catch (err) {
        console.warn('Direct 1-page canvas PDF export error:', err);
      }
    }

    if (typeof window.html2pdf === 'function') {
      try {
        const isLandscape = (elementId === 'printable-tempo-sheet');
        const opt = {
          margin: isLandscape ? [2, 3, 2, 3] : [4, 5, 4, 5],
          filename: filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, allowTaint: true, logging: false, scrollY: 0, scrollX: 0, backgroundColor: '#ffffff' },
          jsPDF: { unit: 'mm', format: 'a4', orientation: isLandscape ? 'landscape' : 'portrait' },
          pagebreak: { mode: 'avoid-all' }
        };
        await window.html2pdf().set(opt).from(element).save();
        if (elementId === 'offscreen-direct-pdf-container') {
          element.style.display = 'none';
        }
        this.showToast('✅ PDF સફળતાપૂર્વક ડાઉનલોડ થયું!', 'success');
        return;
      } catch (err) {
        console.warn('html2pdf error, fallback to print:', err);
      }
    }
    this.triggerPrintElement(elementId, filename.replace('.pdf', ''));
    if (elementId === 'offscreen-direct-pdf-container') {
      element.style.display = 'none';
    }
  }`;

if (oldDownloadPdfRegex.test(content)) {
  content = content.replace(oldDownloadPdfRegex, newDownloadPdfCode);
  console.log(' -> downloadInvoicePdf updated successfully.');
} else {
  console.warn(' -> downloadInvoicePdf regex did not match, please inspect.');
}

console.log('[3/7] Updating generateCollectionSheetData: blank without new orders, dynamic live on new orders...');
const oldSheetDataRegex = /generateCollectionSheetData\(targetDate, filterShift = 'all'\)\s*\{[\s\S]*?return\s*\{\s*rows,[\s\S]*?\};\s*\}/;
const newSheetDataCode = `generateCollectionSheetData(targetDate, filterShift = 'all') {
    const today = new Date().toISOString().split('T')[0];
    const isCleared = (localStorage.getItem('amrit_tempo_cleared_' + targetDate) === 'true');
    const clearedTime = parseInt(localStorage.getItem('amrit_tempo_cleared_time_' + targetDate) || '0', 10);
    
    // STRICTLY BLANK UNTIL NEW ORDERS ARE BOOKED: Load only actual orders from ordersCache for targetDate
    const activeOrders = (this.ordersCache || []).filter(o => {
      const ordDate = o.date || today;
      const ordTime = o.id || 0;
      if (isCleared && ordTime <= clearedTime) return false;
      return (ordDate === targetDate);
    });

    const customerMap = {};
    activeOrders.forEach(o => {
      const cName = o.member_name || 'Customer';
      if (!customerMap[cName]) {
        customerMap[cName] = { 
          name: cName, 
          col: 0, 
          s: o.session === 'morning' ? 'સ' : (o.session === 'evening' ? 'સા' : 'બ'), 
          t5: 0, m5: 0, m1: 0, g5: 0, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0, 
          amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0, cr: 0 
        };
      }
      const row = customerMap[cName];
      row.col += (parseFloat(o.amount) || 0);
      const pId = parseInt(o.product_id, 10);
      const q = parseFloat(o.quantity) || 0;
      if (pId === 1) row.t5 += q;
      else if (pId === 2) row.m5 += q;
      else if (pId === 3) row.m1 += q;
      else if (pId === 5) row.g5 += q;
      else if (pId === 6) row.g6 += q;
      else if (pId === 9) row.tsp += q;
      else if (pId === 10) row.t15 += q;
      else if (pId === 12) row.gbm += q;
      else if (pId === 14) row.kbm += q;
      else if (pId === 17) row.gcup += q;
      else if (pId === 13) row.amulbm += q;
      else if (pId === 15) row.ad38 += q;
      else if (pId === 16) row.ad1k += q;
      else if (pId === 18) row.ad5k += q;
      else if (pId === 19) row.acup += q;
      else if (pId === 20) row.ad70 += q;
      else row.t5 += q;
      row.cr += (q / 24);
    });

    let rows = Object.values(customerMap);

    // Apply shift filter
    if (filterShift === 'morning') {
      rows = rows.filter(r => r.s === 'સ' || r.s === 'બ');
    } else if (filterShift === 'evening') {
      rows = rows.filter(r => r.s === 'સા' || r.s === 'બ');
    }

    // Calculate dynamic totals
    let grandTotalAmt = 0;
    let totalCrates = 0;
    const totals = { t5: 0, m5: 0, m1: 0, g5: 0, g6: 0, tsp: 0, t15: 0, gbm: 0, kbm: 0, gcup: 0, amulbm: 0, ad38: 0, ad1k: 0, ad5k: 0, acup: 0, ad70: 0 };

    rows.forEach(r => {
      grandTotalAmt += (r.col || 0);
      totalCrates += (r.cr || 0);
      totals.t5 += (r.t5 || 0);
      totals.m5 += (r.m5 || 0);
      totals.m1 += (r.m1 || 0);
      totals.g5 += (r.g5 || 0);
      totals.g6 += (r.g6 || 0);
      totals.tsp += (r.tsp || 0);
      totals.t15 += (r.t15 || 0);
      totals.gbm += (r.gbm || 0);
      totals.kbm += (r.kbm || 0);
      totals.gcup += (r.gcup || 0);
      totals.amulbm += (r.amulbm || 0);
      totals.ad38 += (r.ad38 || 0);
      totals.ad1k += (r.ad1k || 0);
      totals.ad5k += (r.ad5k || 0);
      totals.acup += (r.acup || 0);
      totals.ad70 += (r.ad70 || 0);
    });

    return { rows, totals, grandTotalAmt, totalCrates, isCleared };
  }`;

if (oldSheetDataRegex.test(content)) {
  content = content.replace(oldSheetDataRegex, newSheetDataCode);
  console.log(' -> generateCollectionSheetData updated successfully.');
} else {
  console.warn(' -> generateCollectionSheetData regex did not match, please inspect.');
}

console.log('[4/7] Updating Super Admin login (VeronicByAmrit) to open Master Admin Portal & Code Generator...');
// Update handleLogin for VeronicByAmrit
const oldCase1Regex = /\/\/\s*Case 1: VeronicByAmrit[\s\S]*?return;\s*\}/;
const newCase1Code = `// Case 1: VeronicByAmrit Super Admin
    if (username.toLowerCase() === 'veronicbyamrit') {
      if (password && password !== 'VeronicByAmrit_8080' && password !== 'admin' && password !== 'VeronicByAmrit') {
        this.showToast('❌ ખોટો પાસવર્ડ! VeronicByAmrit_8080 દાખલ કરો.', 'error');
        if (passEl) passEl.focus();
        return;
      }
      const adminUser = {
        id: 4,
        full_name: 'Veronic Super Admin',
        username: 'VeronicByAmrit',
        email: 'admin@veronic.com',
        role: 'super_admin',
        mobile: '+91 63527 90142',
        center_name: 'Veronic Master HQ',
        center_code: 'VERO-HQ'
      };
      this.user = adminUser;
      localStorage.setItem('swat_milk_user', JSON.stringify(adminUser));
      localStorage.setItem('amrit_subscription_expiry', 'lifetime');
      localStorage.setItem('amrit_is_logged_in', 'true');
      localStorage.setItem('amrit_session_date', today);
      this.isLoggedIn = true;
      this.adminDemoMode = false;
      this.currentScreen = 'admin-portal';
      this.initUserScopedData();
      this.showToast('👑 Veronic Super Admin લૉગિન સફળ! માસ્ટર પોર્ટલ ખુલી ગયું.', 'success');
      this.navigate('admin-portal');
      return;
    }`;

if (oldCase1Regex.test(content)) {
  content = content.replace(oldCase1Regex, newCase1Code);
  console.log(' -> handleLogin Case 1 updated successfully.');
} else {
  console.warn(' -> handleLogin Case 1 regex did not match, please inspect.');
}

console.log('[5/7] Updating subscription logic: 1 Month (30d) + 3-Day Grace Period + 2-Day Trial...');
// Update hasActiveSubscription
const oldHasActiveRegex = /hasActiveSubscription\(\)\s*\{[\s\S]*?return true;\s*\}/;
const newSubscriptionSystemCode = `getSubscriptionStatus() {
    if (this.user && (this.user.username === 'VeronicByAmrit' || this.user.role === 'super_admin')) {
      return { status: 'active', isSuperAdmin: true, daysLeft: 9999, plan: '👑 Super Admin Lifetime' };
    }

    const expiryStr = localStorage.getItem('amrit_subscription_expiry');
    const trialStartStr = localStorage.getItem('amrit_trial_start');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // If paid subscription exists
    if (expiryStr && expiryStr !== 'Not Subscribed' && expiryStr !== 'expired') {
      if (expiryStr === 'lifetime') {
        return { status: 'active', isSuperAdmin: false, daysLeft: 9999, plan: 'Lifetime VIP Access' };
      }

      const expDate = new Date(expiryStr);
      expDate.setHours(0, 0, 0, 0);

      const diffTime = expDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays >= 0) {
        return {
          status: 'active',
          isSuperAdmin: false,
          daysLeft: diffDays,
          plan: localStorage.getItem('amrit_subscription_plan') || '1 Month Pack',
          expiry: expiryStr
        };
      } else {
        // Expired! Check 3-day grace period
        const graceDaysPassed = Math.abs(diffDays);
        if (graceDaysPassed <= 3) {
          return {
            status: 'grace',
            isSuperAdmin: false,
            daysLeft: 0,
            graceDaysLeft: Math.max(0, 3 - graceDaysPassed),
            plan: localStorage.getItem('amrit_subscription_plan') || '1 Month Pack',
            expiry: expiryStr
          };
        } else {
          return {
            status: 'expired',
            isSuperAdmin: false,
            daysLeft: 0,
            graceDaysLeft: 0,
            plan: localStorage.getItem('amrit_subscription_plan') || '1 Month Pack',
            expiry: expiryStr
          };
        }
      }
    }

    // No paid code entered yet -> Check 2-day free trial
    if (!trialStartStr) {
      const startStr = today.toISOString().split('T')[0];
      localStorage.setItem('amrit_trial_start', startStr);
      return { status: 'trial', isSuperAdmin: false, trialDaysLeft: 2, plan: '૨-દિવસ ફ્રી ટ્રાયલ' };
    }

    const trialDate = new Date(trialStartStr);
    trialDate.setHours(0, 0, 0, 0);
    const trialDiffTime = today.getTime() - trialDate.getTime();
    const trialDaysPassed = Math.floor(trialDiffTime / (1000 * 60 * 60 * 24));

    if (trialDaysPassed <= 2) {
      return {
        status: 'trial',
        isSuperAdmin: false,
        trialDaysLeft: Math.max(0, 2 - trialDaysPassed),
        plan: '૨-દિવસ ફ્રી ટ્રાયલ'
      };
    }

    return { status: 'expired', isSuperAdmin: false, trialExpired: true, plan: 'None' };
  }

  hasActiveSubscription() {
    const sub = this.getSubscriptionStatus();
    return sub.status === 'active' || sub.status === 'grace' || sub.status === 'trial';
  }`;

if (oldHasActiveRegex.test(content)) {
  content = content.replace(oldHasActiveRegex, newSubscriptionSystemCode);
  console.log(' -> Subscription system updated successfully.');
} else {
  console.warn(' -> hasActiveSubscription regex did not match, please inspect.');
}

console.log('[6/7] Updating verifyLocalCode & initUserScopedData to strictly PRESERVE OLD DATA...');
// Update verifyLocalCode
const oldVerifyLocalRegex = /verifyLocalCode\(code\)\s*\{[\s\S]*?return false;\s*\}/;
const newVerifyLocalCode = `verifyLocalCode(code) {
    const cleanCode = (code || '').trim().toUpperCase();
    if (!cleanCode) return false;

    let localCodes = JSON.parse(localStorage.getItem('amrit_local_codes') || 'null') || [
      { code: 'AMRIT-2026-VIP', days: 3650, plan_name: 'Lifetime VIP (આજીવન)', is_used: false },
      { code: 'VERONIC-8080-GO', days: 365, plan_name: '1 Year Pack (૧ વર્ષ) - ₹7777', is_used: false },
      { code: 'AMRIT-1Y-7788', days: 365, plan_name: '1 Year Pack (૧ વર્ષ) - ₹7777', is_used: false },
      { code: 'AMRIT-6M-5522', days: 180, plan_name: '6 Months Pack (૬ મહિના) - ₹3899', is_used: false },
      { code: 'AMRIT-3M-3311', days: 90, plan_name: '3 Months Pack (૩ મહિના) - ₹1999', is_used: false },
      { code: 'AMRIT-1M-1100', days: 30, plan_name: '1 Month Pack (૧ મહિનો) - ₹699', is_used: false }
    ];

    let found = localCodes.find(c => c.code && c.code.toUpperCase() === cleanCode);

    if (found && found.is_used) {
      this.showToast('❌ આ કોડ પહેલેથી જ વપરાઈ ગયેલ છે! દરેક કોડ ફક્ત એક જ વાર વાપરી શકાય છે.', 'error');
      return true;
    }

    if (!found) {
      if (cleanCode.startsWith('AMRIT') || cleanCode.startsWith('VERONIC') || cleanCode.startsWith('SWAT')) {
        let days = 30; // default 1 month
        let planName = '1 Month (૧ મહિનો) - ₹699';
        let planKey = '1_month';

        if (cleanCode.includes('-1M-') || cleanCode.includes('-30D-') || cleanCode.endsWith('-1M') || cleanCode.endsWith('-30D')) {
          days = 30;
          planName = '1 Month (૧ મહિનો) - ₹699';
          planKey = '1_month';
        } else if (cleanCode.includes('-3M-') || cleanCode.includes('-90D-') || cleanCode.endsWith('-3M') || cleanCode.endsWith('-90D')) {
          days = 90;
          planName = '3 Months (૩ મહિના) - ₹1,999';
          planKey = '3_months';
        } else if (cleanCode.includes('-6M-') || cleanCode.includes('-180D-') || cleanCode.endsWith('-6M') || cleanCode.endsWith('-180D')) {
          days = 180;
          planName = '6 Months (૬ મહિના) - ₹3,899';
          planKey = '6_months';
        } else if (cleanCode.includes('-1Y-') || cleanCode.includes('-365D-') || cleanCode.includes('-12M-') || cleanCode.endsWith('-1Y') || cleanCode.endsWith('-365D')) {
          days = 365;
          planName = '1 Year (૧ વર્ષ) - ₹7,777';
          planKey = '1_year';
        } else if (cleanCode.includes('VIP') || cleanCode.includes('3650D') || cleanCode.includes('LIFETIME')) {
          days = 3650;
          planName = 'Lifetime VIP (આજીવન)';
          planKey = 'lifetime';
        }

        const parts = cleanCode.split('-');
        let extractedUser = '';
        if (parts.length >= 4) {
          extractedUser = parts[1];
        }

        found = {
          code: cleanCode,
          days: days,
          plan_name: planName,
          plan_key: planKey,
          target_user: extractedUser || 'User',
          is_used: false
        };
        localCodes.unshift(found);
      }
    }

    if (found && !found.is_used) {
      found.is_used = true;
      found.used_at = new Date().toISOString();
      found.used_by = (this.user ? (this.user.username || this.user.mobile) : (found.target_user || 'User'));
      localStorage.setItem('amrit_local_codes', JSON.stringify(localCodes));

      // Calculate new expiry: if current subscription still active, add 30 days to it; else today + 30 days
      const currentExpiryStr = localStorage.getItem('amrit_subscription_expiry');
      let baseDate = new Date();
      if (currentExpiryStr && currentExpiryStr !== 'expired' && currentExpiryStr !== 'Not Subscribed' && currentExpiryStr !== 'lifetime') {
        const curExp = new Date(currentExpiryStr);
        if (curExp.getTime() > baseDate.getTime()) {
          baseDate = curExp;
        }
      }
      baseDate.setDate(baseDate.getDate() + (found.days || 30));
      const expStr = baseDate.toISOString().split('T')[0];

      const username = found.target_user || (this.user ? (this.user.username || this.user.full_name) : 'User');
      if (!this.user || !this.user.id) {
        this.user = {
          id: Date.now(),
          full_name: username,
          username: username,
          mobile: username,
          role: 'operator',
          center_name: 'Amrit Dairy Center',
          center_code: 'AMRIT-HQ'
        };
        localStorage.setItem('swat_milk_user', JSON.stringify(this.user));
      }

      const planTitle = found.plan_name || '1 Month Pack';
      localStorage.setItem('amrit_subscription_plan', planTitle);
      localStorage.setItem('amrit_subscription_code', cleanCode);
      localStorage.setItem('amrit_subscription_expiry', expStr);
      localStorage.setItem('amrit_subscription_type', 'paid_plan');
      localStorage.setItem('amrit_subscription_start_date', new Date().toISOString().split('T')[0]);
      localStorage.setItem('amrit_is_logged_in', 'true');
      localStorage.setItem('amrit_session_date', new Date().toISOString().split('T')[0]);
      this.isLoggedIn = true;

      // DO NOT REMOVE OLD DATA! Existing membersCache, ordersCache, and transactions are preserved 100%
      this.closeModal();
      this.showToast(\`🎉 એક્ટિવેશન સફળ! \${planTitle} (\${expStr} સુધી) સક્રિય થયું. તમામ જૂનો ડેટા સુરક્ષિત છે.\`, 'success');
      this.navigate('dashboard');
      return true;
    }
    return false;
  }`;

if (oldVerifyLocalRegex.test(content)) {
  content = content.replace(oldVerifyLocalRegex, newVerifyLocalCode);
  console.log(' -> verifyLocalCode updated successfully.');
} else {
  console.warn(' -> verifyLocalCode regex did not match, please inspect.');
}

// Update initUserScopedData to NOT wipe data
const oldInitScopedRegex = /initUserScopedData\(\)\s*\{[\s\S]*?this\.orderState\.selectedMemberId\s*=\s*"";\s*\}\s*\}/;
const newInitScopedCode = `initUserScopedData() {
    const userKey = this.getUserDataKey();
    const userMembersKey = \`amrit_members_user_\${userKey}\`;
    const userOrdersKey = \`amrit_orders_user_\${userKey}\`;

    const savedMembers = localStorage.getItem(userMembersKey) || localStorage.getItem('amrit_members_cache');
    let loadedMembers = null;
    if (savedMembers) {
      try { loadedMembers = JSON.parse(savedMembers); } catch(e) {}
    }

    // Preserve existing member data; only initialize defaults on first ever setup
    if (loadedMembers && Array.isArray(loadedMembers) && loadedMembers.length > 0) {
      this.membersCache = loadedMembers;
    } else {
      this.membersCache = this.getDefaultSampleMembers();
      this.saveMembersToStorage();
    }

    const savedOrders = localStorage.getItem(userOrdersKey) || localStorage.getItem('amrit_orders_cache');
    let loadedOrders = null;
    if (savedOrders) {
      try { loadedOrders = JSON.parse(savedOrders); } catch(e) {}
    }
    // Preserve existing orders data strictly; do not overwrite with mock orders!
    if (loadedOrders && Array.isArray(loadedOrders)) {
      this.ordersCache = loadedOrders;
    } else {
      this.ordersCache = [];
      this.saveOrdersToStorage();
    }

    if (!this.products || this.products.length < 30) {
      this.products = this.getDefaultSampleProducts ? this.getDefaultSampleProducts() : this.products;
    }

    if (this.membersCache && this.membersCache.length > 0) {
      this.orderState.selectedMemberId = String(this.membersCache[0].id);
    } else {
      this.orderState.selectedMemberId = "";
    }
  }`;

if (oldInitScopedRegex.test(content)) {
  content = content.replace(oldInitScopedRegex, newInitScopedCode);
  console.log(' -> initUserScopedData updated successfully.');
} else {
  console.warn(' -> initUserScopedData regex did not match, please inspect.');
}

console.log('[7/7] Adding Grace Period Alert Banner in Dashboard & Screen rendering...');
// Add grace period & trial banner rendering
const oldDashboardRenderCheck = /if \(this\.currentScreen === 'dashboard'\)\s*\{[\s\S]*?header\.innerHTML\s*=\s*`[\s\S]*?`;\s*\}\s*this\.renderDashboard\(viewport\);/;
if (oldDashboardRenderCheck.test(content)) {
  content = content.replace(oldDashboardRenderCheck, `if (this.currentScreen === 'dashboard') {
      const sub = this.getSubscriptionStatus();
      const isSuperAdmin = (this.user && (this.user.username === 'VeronicByAmrit' || this.user.role === 'super_admin'));
      
      if (header) {
        header.innerHTML = \`
          <div class="flex items-center space-x-2.5">
            <div class="w-9 h-9 rounded-full bg-white flex items-center justify-center p-0.5 shadow-md overflow-hidden flex-shrink-0">
              <img src="images/logo.png" alt="Amrit Logo" class="w-full h-full object-contain rounded-full" onerror="this.src='/images/logo.png'; this.onerror=null;">
            </div>
            <div>
              <h1 class="text-base sm:text-lg font-black tracking-wider text-white leading-tight">AMRIT</h1>
              <p class="text-[9.5px] text-sky-100 font-bold">ડિજિટલ ડેરી મેનેજમેન્ટ સિસ્ટમ</p>
            </div>
          </div>
          <div class="flex items-center space-x-1.5 sm:space-x-2">
            \${isSuperAdmin ? \`
              <button onclick="app.navigate('admin-portal')" title="Master Admin Portal" class="px-2 py-1 bg-amber-400 hover:bg-amber-500 text-slate-900 font-black text-[11px] rounded-full shadow flex items-center space-x-1 border border-amber-200">
                <span>👑</span>
                <span class="hidden xs:inline">એડમિન પોર્ટલ</span>
              </button>
            \` : ''}
            <!-- Firebase: Only Cloud Icon (Image 3) -->
            <button onclick="app.triggerFirebaseSync()" title="Firebase Cloud Sync" class="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 border border-white/40 text-white text-base flex items-center justify-center shadow active:scale-95 transition">
              <span>☁️</span>
            </button>
            <!-- Tempo: Only Tempo Truck Icon (Image 3) -->
            <button onclick="app.openTempoDeliveryModal()" title="ટેમ્પો ડિલિવરી શીટ" class="w-9 h-9 rounded-full bg-amber-500 hover:bg-amber-600 border border-amber-300 text-white text-base flex items-center justify-center shadow active:scale-95 transition">
              <span>🚚</span>
            </button>
            <button onclick="app.openLanguageModal()" class="px-2 py-1.5 rounded-full border border-white/40 text-white text-[11px] font-bold bg-white/10 hover:bg-white/20 transition">
              \${this.getT('langName')}
            </button>
            <button onclick="app.openAuthModal()" title="Profile" class="w-8 h-8 rounded-full bg-white text-[#0860BC] text-xs font-black flex items-center justify-center shadow-md border-2 border-white/90 hover:scale-105 active:scale-95 transition">
              \${this.getUserInitials()}
            </button>
          </div>
        \`;
      }

      this.renderDashboard(viewport);

      // Render Grace Period or Trial Banner if applicable
      if (sub.status === 'grace') {
        const banner = document.createElement('div');
        banner.className = 'bg-gradient-to-r from-amber-500 to-orange-500 text-white px-3.5 py-2.5 rounded-2xl shadow-md mx-3 mt-2 mb-1 flex items-center justify-between gap-2 border border-amber-300';
        banner.innerHTML = \`
          <div class="flex items-center space-x-2 min-w-0">
            <span class="text-xl flex-shrink-0 animate-bounce">⚠️</span>
            <div class="text-[11px] font-bold leading-tight truncate">
              <div class="font-black text-xs text-amber-100">૧ મહિનાનું સબ્સ્ક્રિપ્શન સમાપ્ત થયું છે!</div>
              <div>ગ્રેસ પિરિયડ: <strong>\${sub.graceDaysLeft} દિવસ બાકી</strong>. એપ લોક ન થાય તે માટે નવો કોડ દાખલ કરો.</div>
            </div>
          </div>
          <button onclick="app.openActivationCodeModal()" class="px-2.5 py-1.5 bg-white text-orange-700 font-black text-xs rounded-xl shadow active:scale-95 transition whitespace-nowrap flex-shrink-0 cursor-pointer">
            🔑 નવો કોડ
          </button>
        \`;
        if (viewport && viewport.firstChild) {
          viewport.insertBefore(banner, viewport.firstChild);
        }
      } else if (sub.status === 'trial') {
        const trialBanner = document.createElement('div');
        trialBanner.className = 'bg-blue-50 text-blue-900 border border-blue-200 px-3 py-1.5 rounded-xl mx-3 mt-2 mb-1 flex items-center justify-between text-[11px] font-bold shadow-xs';
        trialBanner.innerHTML = \`
          <span>⏱️ ૨-દિવસ ફ્રી ટ્રાયલ સક્રિય (\${sub.trialDaysLeft} દિવસ બાકી)</span>
          <button onclick="app.openActivationCodeModal()" class="text-blue-700 underline font-black ml-2 cursor-pointer">એક્ટિવેટ કરો 🔑</button>
        \`;
        if (viewport && viewport.firstChild) {
          viewport.insertBefore(trialBanner, viewport.firstChild);
        }
      }`);
  console.log(' -> Dashboard header and grace period banner updated.');
}

// Remove duplicate sharePdfDirectToWhatsApp
const duplicateWAIndex = content.lastIndexOf('async sharePdfDirectToWhatsApp');
const firstWAIndex = content.indexOf('async sharePdfDirectToWhatsApp');
if (duplicateWAIndex !== -1 && duplicateWAIndex !== firstWAIndex) {
  const rest = content.substring(duplicateWAIndex);
  const endOfFunc = rest.indexOf('\n  }\n') + 5;
  content = content.substring(0, duplicateWAIndex) + content.substring(duplicateWAIndex + endOfFunc);
  console.log(' -> Removed duplicate sharePdfDirectToWhatsApp.');
}

fs.writeFileSync(appJsPath, content, 'utf8');
console.log('Successfully saved updated frontend/public/app.js!');

// Copy to android-app assets
const androidAssetPath = path.join(__dirname, '../../android-app/app/src/main/assets/app.js');
fs.writeFileSync(androidAssetPath, content, 'utf8');
console.log('Successfully synchronized to android-app/app/src/main/assets/app.js!');
