const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
let code = fs.readFileSync(appJsPath, 'utf8');

// 1. Fix triggerPrintElement to enforce portrait, 6mm margin, strict logo sizing & 1-page fit
const oldPrintFnRegex = /triggerPrintElement\(elementId, jobTitle = 'AmritMilk_Print'\) \{[\s\S]*?doc\.write\(`[\s\S]*?doc\.close\(\);[\s\S]*?if \(window\.AndroidPrint[\s\S]*?setTimeout\(\(\) => \{[\s\S]*?\}, 350\);\s*\}/;

const newPrintFn = `triggerPrintElement(elementId, jobTitle = 'AmritMilk_Print') {
    const element = document.getElementById(elementId);
    if (!element) return;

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
          <link rel="stylesheet" href="styles.css">
          <style>
            @page { 
              size: portrait; 
              margin: 5mm 7mm; 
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
              font-size: 11px !important;
            }
            /* Strict Image Sizing so logo never blows up or splits into 2 pages */
            img:not(.print-watermark) { 
              max-height: 48px !important; 
              max-width: 52px !important; 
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
              page-break-inside: avoid !important;
              break-inside: avoid !important;
              max-width: 100% !important;
              margin: 0 auto !important;
            }
            table { 
              width: 100% !important; 
              border-collapse: collapse !important; 
              page-break-inside: avoid !important;
            }
            th, td { 
              border: 1px solid #000000 !important; 
              padding: 4px 6px !important;
            }
          </style>
        </head>
        <body>
          \${element.innerHTML}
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
      } catch (e) {
        window.print();
      }
    }, 400);
  }`;

if (oldPrintFnRegex.test(code)) {
  code = code.replace(oldPrintFnRegex, newPrintFn);
  console.log('✅ triggerPrintElement replaced successfully');
} else {
  console.log('⚠️ oldPrintFnRegex did not match directly, searching alternative pattern...');
}

// 2. Fix passbook logo in renderPassbookModal
const oldPassbookLogo = `<img src="images/logo.png" alt="Amrit Logo" class="w-7 h-7 object-contain" onerror="this.src='/images/logo.png'">`;
const newPassbookLogo = `<img src="images/logo.png" alt="Amrit Logo" style="width: 38px; height: 38px; max-width: 38px; max-height: 38px; object-fit: contain; display: inline-block; vertical-align: middle;" onerror="this.src='/images/logo.png'">`;
if (code.includes(oldPassbookLogo)) {
  code = code.replace(oldPassbookLogo, newPassbookLogo);
  console.log('✅ Passbook logo updated with strict inline sizing');
}

// 3. Fix handleSaveOrderAndGenerateInvoice so memberId defaults to orderState.selectedMemberId
const oldSaveInvoiceHeader = `handleSaveOrderAndGenerateInvoice(memberId) {
    const member = this.membersCache.find(m => String(m.id) === String(memberId)) || this.membersCache[0];`;
const newSaveInvoiceHeader = `handleSaveOrderAndGenerateInvoice(memberId) {
    const memId = memberId || this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];`;
if (code.includes(oldSaveInvoiceHeader)) {
  code = code.replace(oldSaveInvoiceHeader, newSaveInvoiceHeader);
  console.log('✅ handleSaveOrderAndGenerateInvoice member resolution fixed');
}

// 4. Update handleEditProductSubmit to also update mrp and sync to backend API
const oldEditProdSubmit = `handleEditProductSubmit(id) {
    const p = this.products.find(x => x.id === id);
    if (!p) return;

    p.nameGu = document.getElementById('edit-prod-name-gu')?.value || p.nameGu;
    p.nameEn = document.getElementById('edit-prod-name-en')?.value || p.nameEn;
    p.packType = document.getElementById('edit-prod-pack')?.value || p.packType;
    p.rate = parseFloat(document.getElementById('edit-prod-rate')?.value) || p.rate;
    p.defaultFat = parseFloat(document.getElementById('edit-prod-fat')?.value) || p.defaultFat;
    p.defaultSnf = parseFloat(document.getElementById('edit-prod-snf')?.value) || p.defaultSnf;
    p.image = document.getElementById('edit-prod-img')?.value || p.image;

    localStorage.setItem('amrit_products_cache', JSON.stringify(this.products));
    this.showToast(\`✅ '\${p.nameGu}' સફળતાપૂર્વક અપડેટ થઈ ગયું!\`, 'success');
    this.closeModal();
    this.render();
  }`;

const newEditProdSubmit = `async handleEditProductSubmit(id) {
    const p = this.products.find(x => x.id === id);
    if (!p) return;

    p.nameGu = document.getElementById('edit-prod-name-gu')?.value || p.nameGu;
    p.nameEn = document.getElementById('edit-prod-name-en')?.value || p.nameEn;
    p.packType = document.getElementById('edit-prod-pack')?.value || p.packType;
    p.rate = parseFloat(document.getElementById('edit-prod-rate')?.value) || p.rate;
    p.mrp = p.rate; // Keep mrp and rate in sync
    p.defaultFat = parseFloat(document.getElementById('edit-prod-fat')?.value) || p.defaultFat;
    p.defaultSnf = parseFloat(document.getElementById('edit-prod-snf')?.value) || p.defaultSnf;
    p.image = document.getElementById('edit-prod-img')?.value || p.image;

    this.saveProductsToStorage();

    // Persist to backend database as well
    try {
      await fetch('/api/products/' + id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nameGu: p.nameGu,
          nameEn: p.nameEn,
          packType: p.packType,
          rate: p.rate,
          defaultFat: p.defaultFat,
          defaultSnf: p.defaultSnf,
          image: p.image
        })
      });
    } catch (e) {
      console.warn('Backend product update error (offline mode active):', e);
    }

    this.showToast(\`✅ '\${p.nameGu}' (ભાવ: ₹\${p.rate.toFixed(2)}) સફળતાપૂર્વક અપડેટ થઈ ગયું!\`, 'success');
    this.closeModal();
    this.render();
  }`;

if (code.includes(oldEditProdSubmit)) {
  code = code.replace(oldEditProdSubmit, newEditProdSubmit);
  console.log('✅ handleEditProductSubmit updated with backend sync and mrp alignment');
}

fs.writeFileSync(appJsPath, code, 'utf8');
console.log('Done script phase 1.');
