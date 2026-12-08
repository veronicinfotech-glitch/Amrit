const fs = require('fs');
let app = fs.readFileSync('frontend/public/app.js', 'utf8');

const targetCode = `    const pdf = new jsPDFClass({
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
            pdf.addPage('a4', isLandscape ? 'landscape' : 'portrait');
          }

          const sliceData = sliceCanvas.toDataURL('image/jpeg', 0.98);
          pdf.addImage(sliceData, 'JPEG', 0, 0, pageWidthMm, pageHeightMm);

          currentY += thisSliceHeight;
          pageIdx++;
        }
      }
    }`;

const replacementCode = `    let pdf = null;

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

      // Force element to stretch to targetWidthPx so tables, cards & borders fill the entire landscape width
      const effectiveTargetWidthPx = isLandscape ? 1260 : 794;
      element.style.width = effectiveTargetWidthPx + 'px';
      element.style.minWidth = effectiveTargetWidthPx + 'px';
      element.style.maxWidth = effectiveTargetWidthPx + 'px';
      element.style.boxSizing = 'border-box';

      await new Promise(r => setTimeout(r, 60));

      const fullCanvas = await window.html2canvas(element, {
        scale: 2.5,
        windowWidth: isLandscape ? 1340 : 850,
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
          const fittedHeightMm = Math.max(110, Math.ceil(naturalHeightMm + 10));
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

if (app.includes(targetCode)) {
  app = app.replace(targetCode, replacementCode);
  fs.writeFileSync('frontend/public/app.js', app, 'utf8');
  console.log('✓ Successfully replaced PDF engine with Dynamic Height & A3/A4 Intelligent Sizing');
} else {
  console.error('❌ Could not match targetCode');
}
