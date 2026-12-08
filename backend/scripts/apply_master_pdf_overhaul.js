const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
let content = fs.readFileSync(appJsPath, 'utf8');

console.log('1. Upgrading generateCollectionSheetHtml with professional readable styling & spacing...');

// Replace generateCollectionSheetHtml table rendering
const oldTableStart = `    return \`
      <div class="tempo-table-scroll-wrapper" style="width: 100% !important; min-width: 100% !important; max-width: 100% !important; margin: 0 auto; font-size: 7.5px; background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; border: 1.5px solid #cbd5e1; box-sizing: border-box; border-radius: 8px; overflow: hidden; padding: 4px 6px;">

        <!-- Ultra-Compact Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #000000; padding-bottom: 3px; margin-bottom: 3px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <div style="width: 24px; height: 24px; border: 1px solid #cbd5e1; border-radius: 6px; display: flex; align-items: center; justify-content: center; padding: 1px;">
              <img src="images/logo.png" alt="Amrit Logo" width="22" height="22" style="width: 22px !important; height: 22px !important; max-width: 22px !important; max-height: 22px !important; object-fit: contain;" onerror="this.src='images/logo.png'">
            </div>
            <div>
              <div style="font-size: 11px; font-weight: 900; color: #000000; letter-spacing: 0.5px; line-height: 1.1;">AMRIT DAIRY & MILK COLLECTION</div>
              <div style="font-size: 8.5px; font-weight: 800; color: #000000;">🚚 \${this.lang === 'en' ? 'Tempo Delivery Sheet / Crate Distribution' : (this.lang === 'hi' ? 'टेंपो डिलीवरी शीट / क्रेट वितरण' : 'ટેમ્પો ડિલિવરી શીટ / કેરેટ વિતરણ શીટ')}</div>
            </div>
          </div>
          <div style="text-align: right; font-size: 8px; color: #000000; line-height: 1.15;">
            <div><strong>\${this.lang === 'en' ? 'Date:' : (this.lang === 'hi' ? 'तारीख:' : 'તારીખ:')}</strong> <span style="font-weight: 800;">\${targetDate}</span> • <strong>\${this.lang === 'en' ? 'Shift:' : (this.lang === 'hi' ? 'शिफ्ट:' : 'શિફ્ટ:')}</strong> <span style="font-weight: 800;">\${filterShift === 'morning' ? (this.lang === 'en' ? 'Morning' : (this.lang === 'hi' ? 'सुबह' : 'સવાર (Morning)')) : (filterShift === 'evening' ? (this.lang === 'en' ? 'Evening' : (this.lang === 'hi' ? 'शाम' : 'સાંજ (Evening)')) : (filterShift === 'both' ? (this.lang === 'en' ? 'Both (M+E)' : (this.lang === 'hi' ? 'दोनों (M+E)' : 'સ+બ (બંને)')) : (this.lang === 'en' ? 'All Shifts' : (this.lang === 'hi' ? 'सभी शिफ्ट' : 'સવાર / સાંજ (All Shifts)'))))}</span></div>
            <div style="font-weight: 900; color: #0860BC; margin-top: 1px;">
              \${this.lang === 'en' ? 'Total Crates:' : (this.lang === 'hi' ? 'कुल क्रेट्स:' : 'કુલ કેરેટ:')} \${totalCrates.toFixed(totalCrates % 1 === 0 ? 0 : 1)} Crates • \${this.lang === 'en' ? 'Total Amount:' : (this.lang === 'hi' ? 'कुल राशि:' : 'કુલ રકમ:')} ₹\${grandTotalAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        <!-- Compact Table that strictly fits 1 SINGLE LANDSCAPE PAGE -->
        <table style="width: 100%; border-collapse: collapse; font-size: 7px; table-layout: fixed; border: 1px solid #cbd5e1; line-height: 1.1;">`;

const newTableStart = `    return \`
      <div class="tempo-table-scroll-wrapper" style="width: 100% !important; min-width: 100% !important; max-width: 100% !important; margin: 0 auto; font-size: 8.5px; background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; border: 1.5px solid #cbd5e1; box-sizing: border-box; border-radius: 8px; overflow: hidden; padding: 8px 10px;">

        <!-- Professional Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 5px; margin-bottom: 6px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 32px; height: 32px; border: 1px solid #cbd5e1; border-radius: 8px; display: flex; align-items: center; justify-content: center; padding: 2px; background: #ffffff;">
              <img src="images/logo.png" alt="Amrit Logo" width="28" height="28" style="width: 28px !important; height: 28px !important; max-width: 28px !important; max-height: 28px !important; object-fit: contain;" onerror="this.src='images/logo.png'">
            </div>
            <div>
              <div style="font-size: 13px; font-weight: 900; color: #000000; letter-spacing: 0.5px; line-height: 1.15;">AMRIT DAIRY & MILK COLLECTION</div>
              <div style="font-size: 10px; font-weight: 800; color: #1e293b; margin-top: 1px;">🚚 \${this.lang === 'en' ? 'Tempo Delivery Sheet / Crate Distribution' : (this.lang === 'hi' ? 'टेंपो डिलीवरी शीट / क्रेट वितरण' : 'ટેમ્પો ડિલિવરી શીટ / કેરેટ વિતરણ શીટ')}</div>
            </div>
          </div>
          <div style="text-align: right; font-size: 9px; color: #000000; line-height: 1.25;">
            <div><strong>\${this.lang === 'en' ? 'Date:' : (this.lang === 'hi' ? 'तारीख:' : 'તારીખ:')}</strong> <span style="font-weight: 800;">\${targetDate}</span> • <strong>\${this.lang === 'en' ? 'Shift:' : (this.lang === 'hi' ? 'શિફ્ટ:' : 'શિફ્ટ:')}</strong> <span style="font-weight: 800;">\${filterShift === 'morning' ? (this.lang === 'en' ? 'Morning' : (this.lang === 'hi' ? 'सुबह' : 'સવાર (Morning)')) : (filterShift === 'evening' ? (this.lang === 'en' ? 'Evening' : (this.lang === 'hi' ? 'शाम' : 'સાંજ (Evening)')) : (filterShift === 'both' ? (this.lang === 'en' ? 'Both (M+E)' : (this.lang === 'hi' ? 'दोनों (M+E)' : 'સ+બ (બંને)')) : (this.lang === 'en' ? 'All Shifts' : (this.lang === 'hi' ? 'सभी शिफ्ट' : 'સવાર / સાંજ (All Shifts)'))))}</span></div>
            <div style="font-weight: 900; color: #0860BC; margin-top: 2px; font-size: 10.5px;">
              \${this.lang === 'en' ? 'Total Crates:' : (this.lang === 'hi' ? 'कुल क्रेट्स:' : 'કુલ કેરેટ:')} \${totalCrates.toFixed(totalCrates % 1 === 0 ? 0 : 1)} Crates • \${this.lang === 'en' ? 'Total Amount:' : (this.lang === 'hi' ? 'कुल राशि:' : 'કુલ રકમ:')} ₹\${grandTotalAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        <!-- Readable Professional Table -->
        <table style="width: 100%; border-collapse: collapse; font-size: 8px; table-layout: fixed; border: 1.5px solid #94a3b8; line-height: 1.2;">`;

if (content.includes(oldTableStart)) {
  content = content.replace(oldTableStart, newTableStart);
  console.log('✓ Upgraded header and table start');
}

// Upgrade row cell padding and typography
content = content.replace(
  `<tr style="border-bottom: 0.5px solid #cbd5e1; font-size: 7px; text-align: center; height: 13.5px; line-height: 1.1; page-break-inside: avoid; break-inside: avoid;`,
  `<tr style="border-bottom: 1px solid #cbd5e1; font-size: 8px; text-align: center; height: 20px; line-height: 1.2; page-break-inside: avoid; break-inside: avoid;`
);

content = content.replace(
  `<td style="padding: 1.5px 3px; text-align: left; font-weight: 800; border-right: 0.5px solid #cbd5e1; color: #0f172a; white-space: nowrap; font-size: 7.5px;">\${r.name}</td>
        <td style="padding: 1.5px 3px; text-align: right; font-weight: 800; border-right: 0.5px solid #cbd5e1; color: #1e293b; font-family: monospace; font-size: 7.5px;">₹\${r.col.toFixed(2)}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: 800; color: #0860BC; font-size: 7px;">\${r.s}</td>`,
  `<td style="padding: 3px 4px; text-align: left; font-weight: 800; border-right: 1px solid #cbd5e1; color: #0f172a; white-space: nowrap; font-size: 8.5px;">\${r.name}</td>
        <td style="padding: 3px 4px; text-align: right; font-weight: 800; border-right: 1px solid #cbd5e1; color: #1e293b; font-family: monospace; font-size: 8.5px;">₹\${r.col.toFixed(2)}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: 900; color: #0860BC; font-size: 8.5px;">\${r.s}</td>`
);

// Upgrade footer & signatures spacing
const oldSignatures = `<!-- Signatures & Footer Note -->
        <div style="margin-top: 3px; padding-top: 2px; border-top: 1px dashed #cbd5e1; font-size: 7.5px; display: flex; justify-content: space-between; align-items: flex-end; line-height: 1.1;">
          <div>
            <div><strong>\${this.lang === 'en' ? 'Vehicle / Tempo No:' : (this.lang === 'hi' ? 'वाहन / टेंपो नंबर:' : 'વાહન / ટેમ્પો નંબર:')}</strong> ________________________</div>
            <div style="margin-top: 1px;"><strong>\${this.lang === 'en' ? 'Driver Name:' : (this.lang === 'hi' ? 'ड्राइवर का नाम:' : 'ડ્રાઈવરનું નામ:')}</strong> ________________________</div>
          </div>
          <div style="display: flex; gap: 24px; text-align: center;">
            <div>
              <div style="border-bottom: 1px solid #000; width: 85px; height: 16px;"></div>
              <div style="margin-top: 1px; font-weight: 800;">\${this.lang === 'en' ? 'Driver Signature' : (this.lang === 'hi' ? 'ड्राइवर हस्ताक्षर' : 'ડ્રાઈવર સહી')}</div>
            </div>
            <div>
              <div style="border-bottom: 1px solid #000; width: 85px; height: 16px;"></div>
              <div style="margin-top: 1px; font-weight: 800;">\${this.lang === 'en' ? 'Manager Signature' : (this.lang === 'hi' ? 'मैनेजर हस्ताक्षर' : 'મેનેજર સહી')}</div>
            </div>
          </div>
        </div>`;

const newSignatures = `<!-- Signatures & Footer Note -->
        <div style="margin-top: 12px; padding-top: 8px; border-top: 1.5px dashed #94a3b8; font-size: 9px; display: flex; justify-content: space-between; align-items: flex-end; line-height: 1.25;">
          <div>
            <div><strong>\${this.lang === 'en' ? 'Vehicle / Tempo No:' : (this.lang === 'hi' ? 'वाहन / टेंपो नंबर:' : 'વાહન / ટેમ્પો નંબર:')}</strong> ______________________________</div>
            <div style="margin-top: 3px;"><strong>\${this.lang === 'en' ? 'Driver Name:' : (this.lang === 'hi' ? 'ड्राइवर का नाम:' : 'ડ્રાઈવરનું નામ:')}</strong> ______________________________</div>
          </div>
          <div style="display: flex; gap: 32px; text-align: center;">
            <div>
              <div style="border-bottom: 1.5px solid #000; width: 110px; height: 20px;"></div>
              <div style="margin-top: 3px; font-weight: 800;">\${this.lang === 'en' ? 'Driver Signature' : (this.lang === 'hi' ? 'ड्राइवर हस्ताक्षर' : 'ડ્રાઈવર સહી')}</div>
            </div>
            <div>
              <div style="border-bottom: 1.5px solid #000; width: 110px; height: 20px;"></div>
              <div style="margin-top: 3px; font-weight: 800;">\${this.lang === 'en' ? 'Manager Signature' : (this.lang === 'hi' ? 'मैनेजर हस्ताक्षर' : 'મેનેજર સહી')}</div>
            </div>
          </div>
        </div>`;

if (content.includes(oldSignatures)) {
  content = content.replace(oldSignatures, newSignatures);
  console.log('✓ Upgraded signatures and footer note');
}

console.log('2. Upgrading generatePdfDocument for Dynamic Content Height & Zero Excessive Blank Space...');

// In generatePdfDocument: replace the instantiation and drawing logic
const oldPdfEngineBlock = `    const jsPDFClass = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (!jsPDFClass) {
      throw new Error('jsPDF library not available');
    }

    const pdf = new jsPDFClass({
      orientation: isLandscape ? 'landscape' : 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    // 4. Capture Pages: Explicit .pdf-page chunks OR Vertical Auto-Slicing
    const pdfPages = element.querySelectorAll('.pdf-page');

    if (pdfPages && pdfPages.length > 0) {
      // PRE-CHUNKED MULTI-PAGE RENDERING (Exact match to Reference Image 2)
      for (let p = 0; p < pdfPages.length; p++) {
        const pageEl = pdfPages[p];
        const pageIsLandscape = pageEl.getAttribute('data-orientation') === 'landscape' || isLandscape;
        if (p > 0) {
          pdf.addPage('a4', pageIsLandscape ? 'landscape' : 'portrait');
        }

        const pageCanvas = await window.html2canvas(pageEl, {
          scale: 2.5,
          windowWidth: pageIsLandscape ? 1200 : 850,
          width: pageIsLandscape ? 1122 : 794,
          useCORS: true,
          allowTaint: false,
          logging: false,
          scrollY: 0,
          scrollX: 0,
          backgroundColor: '#ffffff'
        });

        const imgData = pageCanvas.toDataURL('image/jpeg', 0.98);
        const wMm = pageIsLandscape ? 297 : 210;
        const hMm = pageIsLandscape ? 210 : 297;
        pdf.addImage(imgData, 'JPEG', 0, 0, wMm, hMm);
      }
    } else {
      // CONTINUOUS / AUTO-SLICING ENGINE: Ensure element fills 100% FULL WIDTH (No right-side white space)
      const prevElWidth = element.style.width;
      const prevElMinWidth = element.style.minWidth;
      const prevElMaxWidth = element.style.maxWidth;
      const prevElBoxSizing = element.style.boxSizing;

      // Force element to stretch to targetWidthPx so tables, cards & borders fill the entire A4 width
      element.style.width = targetWidthPx + 'px';
      element.style.minWidth = targetWidthPx + 'px';
      element.style.maxWidth = targetWidthPx + 'px';
      element.style.boxSizing = 'border-box';

      await new Promise(r => setTimeout(r, 60));

      const fullCanvas = await window.html2canvas(element, {
        scale: 2.5,
        windowWidth: virtualWindowWidth,
        width: targetWidthPx,
        useCORS: true,
        allowTaint: false,
        logging: false,
        scrollY: 0,
        scrollX: 0,
        backgroundColor: '#ffffff'
      });

      // Restore element inline styles
      element.style.width = prevElWidth;
      element.style.minWidth = prevElMinWidth;
      element.style.maxWidth = prevElMaxWidth;
      element.style.boxSizing = prevElBoxSizing;

      const canvasWidth = fullCanvas.width;
      const canvasHeight = fullCanvas.height;
      const naturalHeightMm = (canvasHeight * pageWidthMm) / canvasWidth;

      if (naturalHeightMm <= pageHeightMm * 1.05) {
        // Fits on a single A4 page - DO NOT STRETCH VERTICALLY!
        const imgData = fullCanvas.toDataURL('image/jpeg', 0.98);
        if (elementId.includes('thermal') || elementId.includes('slip')) {
          const slipWidthMm = Math.min(125, pageWidthMm - 20);
          const slipHeightMm = slipWidthMm * (canvasHeight / canvasWidth);
          const xOffset = (pageWidthMm - slipWidthMm) / 2;
          pdf.addImage(imgData, 'JPEG', xOffset, 15, slipWidthMm, slipHeightMm);
        } else {
          // Place at natural height without vertical stretching
          pdf.addImage(imgData, 'JPEG', 0, 0, pageWidthMm, Math.min(pageHeightMm, naturalHeightMm));
        }
      } else {
        // Multi-page auto-slice: Split into consecutive clean A4 pages of exact aspect ratio
        const pageAspect = pageHeightMm / pageWidthMm;
        const sliceHeightPx = Math.floor(canvasWidth * pageAspect);

        let currentY = 0;
        let pageIdx = 0;
        while (currentY < canvasHeight) {
          const thisSliceHeight = Math.min(sliceHeightPx, canvasHeight - currentY);
          const sliceCanvas = document.createElement('canvas');
          sliceCanvas.width = canvasWidth;
          sliceCanvas.height = sliceHeightPx;
          const ctx = sliceCanvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvasWidth, sliceHeightPx);
          ctx.drawImage(
            fullCanvas,
            0, currentY, canvasWidth, thisSliceHeight,
            0, 0, canvasWidth, thisSliceHeight
          );

          if (pageIdx > 0) {
            pdf.addPage('a4', pageIsLandscape ? 'landscape' : 'portrait');
          }

          const sliceData = sliceCanvas.toDataURL('image/jpeg', 0.98);
          pdf.addImage(sliceData, 'JPEG', 0, 0, pageWidthMm, pageHeightMm);

          currentY += thisSliceHeight;
          pageIdx++;
        }
      }
    }`;

const newPdfEngineBlock = `    const jsPDFClass = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (!jsPDFClass) {
      throw new Error('jsPDF library not available');
    }

    let pdf = null;

    // 4. Capture Pages: Explicit .pdf-page chunks OR Vertical Auto-Slicing
    const pdfPages = element.querySelectorAll('.pdf-page');

    if (pdfPages && pdfPages.length > 0) {
      // PRE-CHUNKED MULTI-PAGE RENDERING (Exact match to Reference Image 2)
      pdf = new jsPDFClass({
        orientation: isLandscape ? 'landscape' : 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      for (let p = 0; p < pdfPages.length; p++) {
        const pageEl = pdfPages[p];
        const pageIsLandscape = pageEl.getAttribute('data-orientation') === 'landscape' || isLandscape;
        if (p > 0) {
          pdf.addPage('a4', pageIsLandscape ? 'landscape' : 'portrait');
        }

        const pageCanvas = await window.html2canvas(pageEl, {
          scale: 2.5,
          windowWidth: pageIsLandscape ? 1200 : 850,
          width: pageIsLandscape ? 1122 : 794,
          useCORS: true,
          allowTaint: false,
          logging: false,
          scrollY: 0,
          scrollX: 0,
          backgroundColor: '#ffffff'
        });

        const imgData = pageCanvas.toDataURL('image/jpeg', 0.98);
        const wMm = pageIsLandscape ? 297 : 210;
        const hMm = pageIsLandscape ? 210 : 297;
        pdf.addImage(imgData, 'JPEG', 0, 0, wMm, hMm);
      }
    } else {
      // CONTINUOUS / AUTO-SLICING ENGINE: Ensure element fills 100% FULL WIDTH (No right-side white space)
      const prevElWidth = element.style.width;
      const prevElMinWidth = element.style.minWidth;
      const prevElMaxWidth = element.style.maxWidth;
      const prevElBoxSizing = element.style.boxSizing;

      // Force element to stretch to targetWidthPx so tables, cards & borders fill the entire A4 width
      const effectiveTargetWidthPx = isLandscape ? 1200 : 794;
      element.style.width = effectiveTargetWidthPx + 'px';
      element.style.minWidth = effectiveTargetWidthPx + 'px';
      element.style.maxWidth = effectiveTargetWidthPx + 'px';
      element.style.boxSizing = 'border-box';

      await new Promise(r => setTimeout(r, 60));

      const fullCanvas = await window.html2canvas(element, {
        scale: 2.5,
        windowWidth: isLandscape ? 1280 : 850,
        width: effectiveTargetWidthPx,
        useCORS: true,
        allowTaint: false,
        logging: false,
        scrollY: 0,
        scrollX: 0,
        backgroundColor: '#ffffff'
      });

      // Restore element inline styles
      element.style.width = prevElWidth;
      element.style.minWidth = prevElMinWidth;
      element.style.maxWidth = prevElMaxWidth;
      element.style.boxSizing = prevElBoxSizing;

      const canvasWidth = fullCanvas.width;
      const canvasHeight = fullCanvas.height;
      const naturalHeightMm = (canvasHeight * pageWidthMm) / canvasWidth;

      if (naturalHeightMm <= pageHeightMm * 1.05) {
        // Fits on a single page!
        const imgData = fullCanvas.toDataURL('image/jpeg', 0.98);

        if (elementId.includes('thermal') || elementId.includes('slip')) {
          pdf = new jsPDFClass({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
          const slipWidthMm = Math.min(125, pageWidthMm - 20);
          const slipHeightMm = slipWidthMm * (canvasHeight / canvasWidth);
          const xOffset = (pageWidthMm - slipWidthMm) / 2;
          pdf.addImage(imgData, 'JPEG', xOffset, 15, slipWidthMm, slipHeightMm);
        } else if (isLandscape && (elementId.includes('tempo') || elementId.includes('delivery') || elementId.includes('collection'))) {
          // Dynamic content-fitted landscape: Eliminate excessive bottom blank space!
          // Fits content cleanly without 70% blank bottom void!
          const fittedHeightMm = Math.max(105, Math.ceil(naturalHeightMm + 8));
          pdf = new jsPDFClass({
            orientation: 'landscape',
            unit: 'mm',
            format: [pageWidthMm, fittedHeightMm],
            compress: true
          });
          pdf.addImage(imgData, 'JPEG', 0, 0, pageWidthMm, naturalHeightMm);
        } else {
          pdf = new jsPDFClass({ orientation: isLandscape ? 'landscape' : 'portrait', unit: 'mm', format: 'a4', compress: true });
          pdf.addImage(imgData, 'JPEG', 0, 0, pageWidthMm, Math.min(pageHeightMm, naturalHeightMm));
        }
      } else {
        // Multi-page or A3 Landscape for large reports
        const isWideReport = isLandscape && (elementId.includes('tempo') || elementId.includes('delivery') || elementId.includes('collection'));
        if (isWideReport && naturalHeightMm <= 285) {
          // Fits on A3 Landscape (420mm x 297mm) without any compression!
          pdf = new jsPDFClass({ orientation: 'landscape', unit: 'mm', format: 'a3', compress: true });
          const a3WidthMm = 420;
          const a3HeightMm = (canvasHeight * a3WidthMm) / canvasWidth;
          const imgData = fullCanvas.toDataURL('image/jpeg', 0.98);
          pdf.addImage(imgData, 'JPEG', 0, 0, a3WidthMm, Math.min(297, a3HeightMm));
        } else {
          // Multi-page auto-slice: Split into consecutive clean A4 pages of exact aspect ratio
          pdf = new jsPDFClass({ orientation: isLandscape ? 'landscape' : 'portrait', unit: 'mm', format: 'a4', compress: true });
          const pageAspect = pageHeightMm / pageWidthMm;
          const sliceHeightPx = Math.floor(canvasWidth * pageAspect);

          let currentY = 0;
          let pageIdx = 0;
          while (currentY < canvasHeight) {
            const thisSliceHeight = Math.min(sliceHeightPx, canvasHeight - currentY);
            const sliceCanvas = document.createElement('canvas');
            sliceCanvas.width = canvasWidth;
            sliceCanvas.height = sliceHeightPx;
            const ctx = sliceCanvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvasWidth, sliceHeightPx);
            ctx.drawImage(
              fullCanvas,
              0, currentY, canvasWidth, thisSliceHeight,
              0, 0, canvasWidth, thisSliceHeight
            );

            if (pageIdx > 0) {
              pdf.addPage('a4', isLandscape ? 'landscape' : 'portrait');
            }

            const sliceData = sliceCanvas.toDataURL('image/jpeg', 0.98);
            pdf.addImage(sliceData, 'JPEG', 0, 0, pageWidthMm, pageHeightMm);

            currentY += thisSliceHeight;
            pageIdx++;
          }
        }
      }
    }`;

if (content.includes(oldPdfEngineBlock)) {
  content = content.replace(oldPdfEngineBlock, newPdfEngineBlock);
  console.log('✓ Successfully upgraded generatePdfDocument with dynamic fitted height and A3/A4 intelligent sizing');
} else {
  console.warn('⚠️ Could not match oldPdfEngineBlock exactly, checking alternative match');
}

fs.writeFileSync(appJsPath, content, 'utf8');
console.log('✅ Master PDF overhaul saved to frontend/public/app.js!');
