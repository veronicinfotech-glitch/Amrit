const fs = require('fs');

const cssFile = 'frontend/public/styles.css';
let css = fs.readFileSync(cssFile, 'utf8');

const responsiveModalCss = `
/* ==========================================================================
   MOBILE FULLY RESPONSIVE INVOICE & BILL PREVIEW (Image 1 Fix)
   ========================================================================== */
.invoice-viewport-container {
  width: 100% !important;
  max-width: 100% !important;
  overflow-x: auto !important;
  overflow-y: auto !important;
  -webkit-overflow-scrolling: touch !important;
  box-sizing: border-box !important;
}

@media (max-width: 820px) {
  .invoice-modal-wrapper {
    max-height: 98vh !important;
    width: 100% !important;
  }
  .invoice-viewport-container {
    padding: 6px 4px !important;
    display: flex !important;
    justify-content: center !important;
    align-items: flex-start !important;
  }
  #printable-invoice-content {
    max-width: 100% !important;
    transform-origin: top center !important;
  }
}
`;

if (!css.includes('MOBILE FULLY RESPONSIVE INVOICE & BILL PREVIEW')) {
  css += '\n' + responsiveModalCss;
  fs.writeFileSync(cssFile, css, 'utf8');
  console.log('Appended mobile responsive bill preview CSS to styles.css');
}
