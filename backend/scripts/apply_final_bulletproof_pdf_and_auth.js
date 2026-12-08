const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
let content = fs.readFileSync(appJsPath, 'utf8');

console.log('[1/4] Upgrading downloadInvoicePdf to 100% direct html2canvas + jsPDF engine...');

const newDownloadPdfCode = `async downloadInvoicePdf(elementId = 'printable-invoice-content', filename = 'AmritMilk_Invoice.pdf') {
    const element = document.getElementById(elementId);
    if (!element) {
      this.showToast('⚠️ દસ્તાવેજ મળ્યો નથી', 'warning');
      return;
    }
    this.showToast('📄 PDF તૈયાર અને ડાઉનલોડ થઈ રહ્યું છે...', 'info');

    // Make sure the target element is visible and rendered with opacity 1
    const originalDisplay = element.style.display;
    element.style.display = 'block';
    element.style.opacity = '1';
    element.style.visibility = 'visible';

    // 120ms paint delay to guarantee all Gujarati fonts and table layouts are rasterized
    await new Promise(r => setTimeout(r, 120));

    try {
      const jsPDFClass = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
      if (typeof window.html2canvas === 'function' && jsPDFClass) {
        const isLandscape = (elementId === 'printable-tempo-sheet');

        // DIRECT CANVASSING: bypasses html2pdf invisible wrapper entirely!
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
        const pdf = new jsPDFClass({
          orientation: isLandscape ? 'landscape' : 'portrait',
          unit: 'mm',
          format: 'a4'
        });

        if (isLandscape) {
          // A4 Landscape: 297mm x 210mm. Printable: 289mm x 202mm.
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
        } else {
          // A4 Portrait: 210mm x 297mm (Invoices, Passbooks, Statements, Reports)
          const pageW = 210;
          const pageH = 297;
          const margin = 5;
          const printableW = pageW - (margin * 2); // 200mm
          const printableH = pageH - (margin * 2); // 287mm
          const imgAspect = canvas.width / canvas.height;
          let renderW = printableW;
          let renderH = printableW / imgAspect;

          if (renderH <= printableH) {
            // Fits cleanly on 1 page!
            const posY = margin + Math.max(0, (printableH - renderH) / 8);
            pdf.addImage(imgData, 'JPEG', margin, posY, renderW, renderH);
          } else {
            // Multi-page document support
            let heightLeft = renderH;
            let position = margin;
            pdf.addImage(imgData, 'JPEG', margin, position, renderW, renderH);
            heightLeft -= printableH;

            while (heightLeft > 0) {
              position = position - printableH;
              pdf.addPage();
              pdf.addImage(imgData, 'JPEG', margin, position, renderW, renderH);
              heightLeft -= printableH;
            }
          }
        }

        // Native Android APK Support via AndroidPrint
        if (window.AndroidPrint && typeof window.AndroidPrint.savePdf === 'function') {
          try {
            const pdfDataUri = pdf.output('datauristring');
            window.AndroidPrint.savePdf(pdfDataUri, filename);
            if (typeof window.AndroidPrint.openPdf === 'function') {
              window.AndroidPrint.openPdf(pdfDataUri, filename);
            }
            if (elementId === 'offscreen-direct-pdf-container') {
              element.style.display = 'none';
            }
            this.showToast('✅ PDF સફળતાપૂર્વક સાચવવામાં આવ્યું!', 'success');
            return;
          } catch (androidErr) {
            console.warn('AndroidPrint savePdf fallback:', androidErr);
          }
        }

        // Standard browser direct download
        pdf.save(filename);

        if (elementId === 'offscreen-direct-pdf-container') {
          element.style.display = 'none';
        }
        this.showToast('✅ PDF સફળતાપૂર્વક ડાઉનલોડ થયું!', 'success');
        return;
      }
    } catch (err) {
      console.warn('Direct html2canvas+jsPDF export error, falling back to print:', err);
    }

    this.triggerPrintElement(elementId, filename.replace('.pdf', ''));
    if (elementId === 'offscreen-direct-pdf-container') {
      element.style.display = 'none';
    }
  }`;

// Replace downloadInvoicePdf
const oldDownloadPdfRegex = /async downloadInvoicePdf\(elementId = 'printable-invoice-content', filename = 'AmritMilk_Invoice\.pdf'\)\s*\{[\s\S]*?if \(elementId === 'offscreen-direct-pdf-container'\)\s*\{\s*element\.style\.display = 'none';\s*\}\s*\}/;
if (oldDownloadPdfRegex.test(content)) {
  content = content.replace(oldDownloadPdfRegex, newDownloadPdfCode);
  console.log(' -> downloadInvoicePdf successfully replaced with direct html2canvas + jsPDF.');
} else {
  console.warn(' -> downloadInvoicePdf regex did not match.');
}

console.log('[2/4] Upgrading sharePdfDirectToWhatsApp to use direct html2canvas + jsPDF...');
const newShareWARegex = /async sharePdfDirectToWhatsApp\(elementId, filename = 'AmritMilk_Invoice\.pdf', mobile = '', caption = ''\)\s*\{[\s\S]*?window\.open\(waUrl, '_blank'\);\s*this\.showToast\('✅ WhatsApp શેરિંગ ખુલી ગયું!', 'success'\);\s*\}/;
const newShareWACode = `async sharePdfDirectToWhatsApp(elementId, filename = 'AmritMilk_Invoice.pdf', mobile = '', caption = '') {
    const element = document.getElementById(elementId);
    this.showToast('📄 WhatsApp PDF તૈયાર થઈ રહ્યું છે...', 'info');

    // Make sure element is visible for capture
    if (element) {
      element.style.display = 'block';
      element.style.opacity = '1';
    }

    await new Promise(r => setTimeout(r, 120));

    try {
      const jsPDFClass = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
      if (typeof window.html2canvas === 'function' && jsPDFClass && element) {
        const isLandscape = (elementId === 'printable-tempo-sheet');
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
        const pdf = new jsPDFClass({
          orientation: isLandscape ? 'landscape' : 'portrait',
          unit: 'mm',
          format: 'a4'
        });

        if (isLandscape) {
          pdf.addImage(imgData, 'JPEG', 4, 4, 289, 202);
        } else {
          pdf.addImage(imgData, 'JPEG', 5, 5, 200, 287);
        }

        const pdfDataUri = pdf.output('datauristring');

        if (elementId === 'offscreen-direct-pdf-container') {
          element.style.display = 'none';
        }

        if (window.AndroidPrint && typeof window.AndroidPrint.sharePdfWhatsApp === 'function') {
          window.AndroidPrint.sharePdfWhatsApp(pdfDataUri, filename, mobile, caption);
          this.showToast('✅ WhatsApp માં PDF ડોક્યુમેન્ટ શેર થયું!', 'success');
          return;
        }
      }
    } catch (e) {
      console.warn('PDF gen error in sharePdfDirectToWhatsApp:', e);
    }

    if (elementId === 'offscreen-direct-pdf-container' && element) {
      element.style.display = 'none';
    }

    const phone = (mobile || '').replace(/[^0-9]/g, '');
    const cleanPhone = phone.length === 10 ? '91' + phone : phone;
    const text = encodeURIComponent(caption || '🥛 અમૃત મિલ્ક ડેરી');
    const waUrl = cleanPhone ? ('https://api.whatsapp.com/send?phone=' + cleanPhone + '&text=' + text) : ('https://api.whatsapp.com/send?text=' + text);
    window.open(waUrl, '_blank');
    this.showToast('✅ WhatsApp શેરિંગ ખુલી ગયું!', 'success');
  }`;

if (newShareWARegex.test(content)) {
  content = content.replace(newShareWARegex, newShareWACode);
  console.log(' -> sharePdfDirectToWhatsApp updated to direct html2canvas + jsPDF.');
} else {
  console.warn(' -> sharePdfDirectToWhatsApp regex did not match.');
}

console.log('[3/4] Ensuring prepareDirectInvoiceData reads directly from inputs & products matrix...');
const oldPrepareRegex = /prepareDirectInvoiceData\(\)\s*\{[\s\S]*?return\s*\{\s*member,[\s\S]*?\};\s*\}/;
const newPrepareCode = `prepareDirectInvoiceData() {
    const memId = this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
    
    let totalAmt = 0;
    let totalQty = 0;
    const activeItems = [];

    this.products.forEach(p => {
      // Read live from DOM inputs first, fall back to orderState
      const mInput = document.querySelector(\`input[oninput*="app.updateOrderItemQty(\${p.id}, 'morning'"]\`);
      const eInput = document.querySelector(\`input[oninput*="app.updateOrderItemQty(\${p.id}, 'evening'"]\`);
      const mQtyFromInput = mInput ? parseFloat(mInput.value) || 0 : 0;
      const eQtyFromInput = eInput ? parseFloat(eInput.value) || 0 : 0;
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const mQty = Math.max(mQtyFromInput, parseFloat(itm.morning) || 0);
      const eQty = Math.max(eQtyFromInput, parseFloat(itm.evening) || 0);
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
    // Fully rendered & visible at top: 0, left: 0 so html2canvas captures 100% visible text & table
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
  console.log(' -> prepareDirectInvoiceData updated to read live inputs & full opacity.');
} else {
  console.warn(' -> prepareDirectInvoiceData regex did not match.');
}

console.log('[4/4] Writing and syncing updated frontend/public/app.js & android assets...');
fs.writeFileSync(appJsPath, content, 'utf8');

const androidAssetPath = path.join(__dirname, '../../android-app/app/src/main/assets/app.js');
fs.writeFileSync(androidAssetPath, content, 'utf8');
console.log('Successfully written and synchronized both app.js files!');
