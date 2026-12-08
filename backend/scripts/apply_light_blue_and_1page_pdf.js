const fs = require('fs');

console.log('--- Applying Light Blue Order Bar, In-Place Actions & 1-Page Tempo PDF ---');

let appJs = fs.readFileSync('frontend/public/app.js', 'utf8');

// 1. Splash Screen: Remove completely from DOM when faded
if (!appJs.includes('splash.remove()')) {
  appJs = appJs.replace(
    /splash\.style\.display\s*=\s*'none';/g,
    "splash.style.display = 'none'; try { splash.remove(); } catch(e){}"
  );
  console.log('✓ Updated splash screen removal');
}

// 2. In renderOrder: Replace dark blue box with Light Blue Order Bar
const oldOrderBoxRegex = /<!-- In-Place Billing & Direct PDF Bar \(No Popup Needed!\) -->[\s\S]*?<!-- Bottom Row: Direct Actions \(DIRECT PDF CONVERT - NO POPUP!\) -->[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*`\s*;\s*}/;

const newOrderBox = `<!-- In-Place Billing & Direct PDF Bar (Light Blue Background & Direct Actions) -->
        <div class="mt-6 mb-12 p-4 sm:p-5 rounded-3xl shadow-xl space-y-4 border-2 border-[#7DD3FC]" style="background: linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 50%, #BAE6FD 100%); color: #0C4A6E;">
          
          <!-- Top Row: Grand Total & Live In-Place Jama-Baki Fields -->
          <div class="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#BAE6FD]">
            <div>
              <div class="text-[11px] font-black text-[#0369A1] uppercase tracking-wider">૧. કુલ ઓર્ડર રકમ (GRAND TOTAL)</div>
              <div id="order-grand-total-amt" class="text-2xl sm:text-3xl font-black text-[#0C4A6E] leading-tight">₹\${grandTotalAmt.toFixed(2)}</div>
              <div id="order-grand-total-qty" class="text-[11px] text-[#0284C7] font-bold mt-0.5">
                \${grandTotalQty.toFixed(1)} Litres • <strong>\${grandTotalCrates.toFixed(1)} Crates (કેરેટ)</strong>
              </div>
            </div>

            <!-- In-Place Jama Input & Live Baki Display (NO POPUP!) -->
            <div class="bg-white p-3.5 rounded-2xl border-2 border-[#7DD3FC] shadow-sm flex flex-col space-y-1.5 min-w-[230px]">
              <div class="flex justify-between items-center text-[10px] font-black text-[#0369A1]">
                <span>૨. જમા રકમ (Jama Paid):</span>
                <div class="space-x-1">
                  <button type="button" onclick="app.setOrderJamaQuick(1.0)" class="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-black active:scale-95 transition shadow-sm">૧૦૦%</button>
                  <button type="button" onclick="app.setOrderJamaQuick(0.5)" class="px-2 py-0.5 bg-sky-600 hover:bg-sky-700 text-white rounded text-[10px] font-black active:scale-95 transition shadow-sm">૫૦%</button>
                  <button type="button" onclick="app.setOrderJamaQuick(0)" class="px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-[10px] font-black active:scale-95 transition shadow-sm">₹0</button>
                </div>
              </div>
              <div class="relative">
                <span class="absolute left-2.5 top-1.5 text-slate-500 font-black text-sm">₹</span>
                <input type="number" id="order-jama-input" data-user-edited="false" value="\${grandTotalAmt.toFixed(2)}" step="1" min="0" oninput="this.dataset.userEdited='true'; app.updateOrderBakiLive();" class="w-full pl-6 pr-3 py-1 bg-[#F8FAFC] text-slate-900 rounded-xl font-black text-sm border-2 border-slate-300 focus:border-[#0284C7] focus:bg-white focus:outline-none">
              </div>
              <div class="flex justify-between items-center text-[10.5px] font-black pt-1 border-t border-slate-100">
                <span class="text-[#0369A1]">૩. બાકી રકમ (Baki):</span>
                <span id="order-live-baki-badge" class="px-2 py-0.5 rounded-lg text-[10px] font-black bg-emerald-600 text-white shadow-sm">🟢 ₹0.00 (૧૦૦% સંપૂર્ણ ચૂકતે)</span>
              </div>
            </div>
          </div>

          <!-- Bottom Row: Direct Actions (DIRECT IN-PLACE PDF CONVERT - NO PAGE RELOAD!) -->
          <div class="flex flex-wrap items-center justify-between gap-2.5">
            <div class="text-[10.5px] text-[#0369A1] font-black flex items-center space-x-1">
              <span>⚡ સીધું PDF બનાવો & ટેમ્પો/ગ્રાહકને મોકલો (કોઈ પોપઅપ વિના)</span>
            </div>
            
            <div class="flex items-center space-x-2 flex-wrap">
              <button type="button" onclick="app.handleDirectSaveAndDownloadPdf()" class="px-4 py-2 bg-[#0070EB] hover:bg-[#005ec7] text-white font-black rounded-xl shadow-md active:scale-95 transition flex items-center space-x-1.5 text-xs sm:text-sm">
                <span>📄 સીધું PDF ડાઉનલોડ</span>
              </button>
              <button type="button" onclick="app.handleDirectSaveAndWhatsApp()" class="px-3 py-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-black rounded-xl shadow-md active:scale-95 transition flex items-center space-x-1 text-xs sm:text-sm">
                <img src="images/whatsapp.svg" alt="WA" class="w-4 h-4 inline-block object-contain" />
                <span>WhatsApp PDF</span>
              </button>
              <button type="button" onclick="app.handleDirectSaveAndPrint()" class="px-3 py-2 bg-[#0F172A] hover:bg-black text-white font-black rounded-xl shadow-md active:scale-95 transition flex items-center space-x-1 text-xs sm:text-sm">
                <span>🖨️ પ્રિન્ટ</span>
              </button>
              <button type="button" onclick="app.handleSaveOrderAndGenerateInvoice()" class="px-2.5 py-2 bg-sky-200 hover:bg-sky-300 text-[#0369A1] font-black rounded-xl text-xs active:scale-95 transition border border-sky-300" title="ઇનવોઇસ સ્ક્રીન પર જુઓ">
                <span>👁️ બિલ જુઓ</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    \`;
  }`;

if (oldOrderBoxRegex.test(appJs)) {
  appJs = appJs.replace(oldOrderBoxRegex, newOrderBox);
  console.log('✓ Replaced Order Bottom Bar with Light Blue style');
} else {
  console.warn('⚠️ Could not match oldOrderBoxRegex directly, searching sub-string...');
  const targetSub = '<div class="mt-6 mb-12 p-4 sm:p-5 rounded-3xl shadow-2xl text-white space-y-4" style="background: linear-gradient(135deg, #0860BC, #0070EB);">';
  if (appJs.includes(targetSub)) {
    const startIdx = appJs.indexOf(targetSub);
    const endIdx = appJs.indexOf('handleSaveOrderAndGenerateInvoice(memberId) {', startIdx);
    if (startIdx !== -1 && endIdx !== -1) {
      // Find the closing of renderOrder before handleSaveOrderAndGenerateInvoice
      const sliceBefore = appJs.substring(0, startIdx);
      const sliceAfter = appJs.substring(endIdx);
      appJs = sliceBefore + newOrderBox + '\n\n  ' + sliceAfter;
      console.log('✓ Replaced Order Bottom Bar via substring match');
    }
  }
}

// 3. Add direct in-place order execution methods right before handleSaveOrderAndGenerateInvoice
const directMethodsCode = `
  saveCurrentOrderLocally(member) {
    const today = new Date().toISOString().split('T')[0];
    const createdOrders = [];

    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const mQty = parseFloat(itm.morning) || 0;
      const eQty = parseFloat(itm.evening) || 0;
      if (mQty > 0) {
        const ord = {
          id: Date.now() + Math.floor(Math.random() * 100),
          member_id: member.id,
          member_code: member.member_code,
          member_name: member.full_name,
          mobile: member.mobile,
          product_id: p.id,
          product_name: p.nameGu,
          quantity: mQty,
          rate: p.rate,
          amount: mQty * p.rate,
          session: 'morning',
          date: today,
          status: 'active',
          fat: p.defaultFat || 4.5,
          snf: p.defaultSnf || 8.5
        };
        this.ordersCache.unshift(ord);
        createdOrders.push(ord);
      }
      if (eQty > 0) {
        const ord = {
          id: Date.now() + Math.floor(Math.random() * 100) + 1,
          member_id: member.id,
          member_code: member.member_code,
          member_name: member.full_name,
          mobile: member.mobile,
          product_id: p.id,
          product_name: p.nameGu,
          quantity: eQty,
          rate: p.rate,
          amount: eQty * p.rate,
          session: 'evening',
          date: today,
          status: 'active',
          fat: p.defaultFat || 4.5,
          snf: p.defaultSnf || 8.5
        };
        this.ordersCache.unshift(ord);
        createdOrders.push(ord);
      }
    });

    if (createdOrders.length > 0) {
      this.saveOrdersToStorage();
      createdOrders.forEach(ord => {
        fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(ord)
        }).catch(err => console.warn('Background order sync:', err));
      });
    }
    return createdOrders;
  }

  prepareDirectInvoiceData() {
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
      offscreen.style.position = 'fixed';
      offscreen.style.left = '-99999px';
      offscreen.style.top = '0';
      offscreen.style.width = '820px';
      offscreen.style.background = '#ffffff';
      offscreen.style.zIndex = '-999';
      document.body.appendChild(offscreen);
    }
    offscreen.innerHTML = invoiceHtml;

    return {
      member,
      totalAmt,
      customJama,
      invNum,
      elementId: 'offscreen-direct-pdf-container',
      filename: 'AmritMilk_Invoice_' + (member.member_code || 'Order') + '_' + Date.now() + '.pdf'
    };
  }

  resetOrderInputsInPlace() {
    this.orderState.items = {};
    this.products.forEach(p => {
      const mInput = document.querySelector('input[oninput*="app.updateOrderItemQty(' + p.id + ', \\\'morning\\\'"]');
      const eInput = document.querySelector('input[oninput*="app.updateOrderItemQty(' + p.id + ', \\\'evening\\\'"]');
      if (mInput) mInput.value = '0';
      if (eInput) eInput.value = '0';
      const lineTot = document.getElementById('order-line-total-' + p.id);
      if (lineTot) lineTot.textContent = '₹0.00';
      const lineCr = document.getElementById('order-line-crates-' + p.id);
      if (lineCr) lineCr.textContent = '';
    });
    const grandAmt = document.getElementById('order-grand-total-amt');
    if (grandAmt) grandAmt.textContent = '₹0.00';
    const grandQty = document.getElementById('order-grand-total-qty');
    if (grandQty) grandQty.innerHTML = '0.0 Litres • <strong>0.0 Crates (કેરેટ)</strong>';
    const jInput = document.getElementById('order-jama-input');
    if (jInput) jInput.value = '0.00';
    const bBadge = document.getElementById('order-live-baki-badge');
    if (bBadge) {
      bBadge.className = 'px-2 py-0.5 rounded-lg text-[10px] font-black bg-emerald-600 text-white shadow-sm';
      bBadge.textContent = '🟢 ₹0.00 (ઓર્ડર સેવ થયો)';
    }
  }

  async handleDirectSaveAndDownloadPdf() {
    const data = this.prepareDirectInvoiceData();
    if (!data) return;

    this.showToast('📄 સીધું PDF બનાવવામાં આવી રહ્યું છે...', 'info');
    await this.downloadInvoicePdf(data.elementId, data.filename);
    this.resetOrderInputsInPlace();
    this.showToast('✅ ઓર્ડર સેવ થયો & PDF ડાઉનલોડ થયું!', 'success');
  }

  async handleDirectSaveAndWhatsApp() {
    const data = this.prepareDirectInvoiceData();
    if (!data) return;

    const baki = Math.max(0, data.totalAmt - data.customJama);
    const caption = '🥛 *અમૃત મિલ્ક - ઓર્ડર બિલ*\n👤 ગ્રાહક: ' + data.member.full_name + '\n📦 બિલ રકમ: ₹' + data.totalAmt.toFixed(2) + '\n💵 જમા રકમ: ₹' + data.customJama.toFixed(2) + '\n🔴 બાકી રકમ: ₹' + baki.toFixed(2) + '\nતારીખ: ' + (new Date().toLocaleDateString('gu-IN'));
    
    this.resetOrderInputsInPlace();
    await this.sharePdfDirectToWhatsApp(data.elementId, data.filename, data.member.mobile, caption);
    this.showToast('✅ ઓર્ડર સેવ થયો & WhatsApp શેર થયું!', 'success');
  }

  async handleDirectSaveAndPrint() {
    const data = this.prepareDirectInvoiceData();
    if (!data) return;

    this.resetOrderInputsInPlace();
    this.triggerPrintElement(data.elementId, 'AmritMilk_Invoice');
    this.showToast('✅ ઓર્ડર સેવ થયો & પ્રિન્ટ શરૂ થઈ!', 'success');
  }
`;

if (!appJs.includes('prepareDirectInvoiceData()')) {
  appJs = appJs.replace(
    'handleSaveOrderAndGenerateInvoice(memberId) {',
    directMethodsCode + '\n  handleSaveOrderAndGenerateInvoice(memberId) {'
  );
  console.log('✓ Added direct in-place methods to App class');
}

// 4. Update downloadInvoicePdf for strict 1-page canvas jsPDF on printable-tempo-sheet
const oldDownloadPdfRegex = /async downloadInvoicePdf\(elementId = 'printable-invoice-content'[\s\S]*?this\.triggerPrintElement\(elementId, filename\.replace\('\.pdf', ''\)\);\s*}/;

const newDownloadPdfCode = `async downloadInvoicePdf(elementId = 'printable-invoice-content', filename = 'AmritMilk_Invoice.pdf') {
    const element = document.getElementById(elementId);
    if (!element) {
      this.showToast('⚠️ દસ્તાવેજ મળ્યો નથી', 'warning');
      return;
    }
    this.showToast('📄 PDF ડાઉનલોડ શરૂ...', 'info');

    // SPECIAL 1-PAGE GUARANTEE FOR TEMPO DELIVERY / COLLECTION SHEET
    if (elementId === 'printable-tempo-sheet') {
      try {
        const jsPDFClass = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
        if (typeof window.html2canvas === 'function' && jsPDFClass) {
          const canvas = await window.html2canvas(element, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
          });
          const imgData = canvas.toDataURL('image/jpeg', 0.98);
          const pdf = new jsPDFClass({ orientation: 'landscape', unit: 'mm', format: 'a4' });
          // A4 Landscape: 297mm width x 210mm height. Printable bounds: 289mm x 202mm.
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
          html2canvas: { scale: 2, useCORS: true, logging: false },
          jsPDF: { unit: 'mm', format: 'a4', orientation: isLandscape ? 'landscape' : 'portrait' },
          pagebreak: { mode: 'avoid-all' }
        };
        await window.html2pdf().set(opt).from(element).save();
        this.showToast('✅ PDF સફળતાપૂર્વક ડાઉનલોડ થયું!', 'success');
        return;
      } catch (err) {
        console.warn('html2pdf error, fallback to print:', err);
      }
    }
    this.triggerPrintElement(elementId, filename.replace('.pdf', ''));
  }`;

if (oldDownloadPdfRegex.test(appJs)) {
  appJs = appJs.replace(oldDownloadPdfRegex, newDownloadPdfCode);
  console.log('✓ Updated downloadInvoicePdf with 1-page guarantee');
}

// 5. Update triggerPrintElement: self-contained styling, outerHTML, strict 1-page tempo sheet
const oldTriggerPrintRegex = /triggerPrintElement\(elementId, jobTitle = 'AmritMilk_Print'\)[\s\S]*?printFrame\.contentWindow\.print\(\);[\s\S]*?250\);\s*}/;

const newTriggerPrintCode = `triggerPrintElement(elementId, jobTitle = 'AmritMilk_Print') {
    const element = document.getElementById(elementId);
    if (!element) return;

    const isLandscape = (elementId === 'printable-tempo-sheet');

    let printFrame = document.getElementById('app-print-frame');
    if (!printFrame) {
      printFrame = document.createElement('iframe');
      printFrame.id = 'app-print-frame';
      printFrame.style.position = 'fixed';
      printFrame.style.right = '0';
      printFrame.style.bottom = '0';
      printFrame.style.width = '0';
      printFrame.style.height = '0';
      printFrame.style.border = '0';
      document.body.appendChild(printFrame);
    }

    const doc = printFrame.contentWindow.document;
    doc.open();
    doc.write(\`
      <!DOCTYPE html>
      <html>
        <head>
          <title>\${jobTitle}</title>
          <meta charset="utf-8">
          <style>
            @page { 
              size: \${isLandscape ? 'A4 landscape' : 'A4 portrait'}; 
              margin: \${isLandscape ? '2mm 3mm' : '4mm 5mm'}; 
            }
            *, *::before, *::after {
              -webkit-print-color-adjust: exact !important; 
              print-color-adjust: exact !important;
              box-sizing: border-box !important;
            }
            html, body { 
              background: #ffffff !important; 
              color: #000000 !important; 
              font-family: 'Noto Sans Gujarati', Arial, Helvetica, sans-serif !important; 
              margin: 0 !important; 
              padding: 0 !important; 
              width: 100% !important;
              height: auto !important;
              font-size: \${isLandscape ? '7px' : '9.5px'} !important;
            }
            img:not(.print-watermark) { 
              max-height: 40px !important; 
              max-width: 44px !important; 
              width: 40px !important;
              height: 40px !important;
              object-fit: contain !important; 
              display: inline-block !important; 
              vertical-align: middle !important;
            }
            .print-watermark {
              max-width: 250px !important;
              max-height: 250px !important;
              opacity: 0.08 !important;
            }
            .invoice-box, #printable-passbook-content, #printable-invoice-content, #printable-tempo-sheet, #printable-all-orders-report { 
              border: 1.5px solid #000000 !important; 
              page-break-inside: auto !important;
              break-inside: auto !important;
              max-width: 100% !important; 
              margin: 0 auto !important;
              height: auto !important;
              overflow: visible !important;
              background: #ffffff !important;
              color: #000000 !important;
            }
            table { 
              width: 100% !important; 
              border-collapse: collapse !important; 
              page-break-inside: auto !important;
              break-inside: auto !important;
            }
            thead {
              display: table-header-group !important;
            }
            tbody {
              display: table-row-group !important;
            }
            tr {
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
            th, td { 
              border: 1px solid #000000 !important; 
              padding: \${isLandscape ? '0.5px 1.5px' : '3px 4px'} !important;
            }
            \${isLandscape ? \`
              #printable-tempo-sheet {
                max-height: 202mm !important;
                overflow: hidden !important;
                page-break-inside: avoid !important;
                break-inside: avoid !important;
              }
              #printable-tempo-sheet tr {
                height: 12px !important;
                line-height: 1.05 !important;
              }
              #printable-tempo-sheet td, #printable-tempo-sheet th {
                font-size: 6.8px !important;
                padding: 0.5px 1px !important;
              }
            \` : ''}
          </style>
        </head>
        <body>
          \${element.outerHTML}
        </body>
      </html>
    \`);
    doc.close();

    if (window.AndroidPrint && typeof window.AndroidPrint.print === 'function') {
      window.AndroidPrint.print(jobTitle);
      return;
    }

    setTimeout(() => {
      try {
        printFrame.contentWindow.focus();
        printFrame.contentWindow.print();
      } catch (err) {
        console.warn('Print error:', err);
      }
    }, 250);
  }`;

if (oldTriggerPrintRegex.test(appJs)) {
  appJs = appJs.replace(oldTriggerPrintRegex, newTriggerPrintCode);
  console.log('✓ Updated triggerPrintElement');
}

fs.writeFileSync('frontend/public/app.js', appJs, 'utf8');
console.log('✓ Wrote frontend/public/app.js');

// 6. Update styles.css: Add #app-splash-screen to print elimination
let stylesCss = fs.readFileSync('frontend/public/styles.css', 'utf8');
if (!stylesCss.includes('#app-splash-screen,')) {
  stylesCss = stylesCss.replace(
    '/* Completely eliminate ALL interactive buttons, navigations, headers, and modal overlays */',
    '/* Completely eliminate ALL interactive buttons, navigations, headers, and modal overlays */\n  #app-splash-screen,'
  );
  fs.writeFileSync('frontend/public/styles.css', stylesCss, 'utf8');
  console.log('✓ Updated frontend/public/styles.css');
}

console.log('All patches applied successfully!');
