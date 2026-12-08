const fs = require('fs');
const path = require('path');

const stylesCssPath = path.join(__dirname, '../../frontend/public/styles.css');
let css = fs.readFileSync(stylesCssPath, 'utf8');

// Replace @media print block
const oldPrintBlockRegex = /@media print \{[\s\S]*?\/\* ==========================================================================\s*AUTH UI/;

const newPrintBlock = `@media print {
  @page {
    size: A4 portrait;
    margin: 5mm 7mm;
  }
  html, body {
    background: #ffffff !important;
    color: #000000 !important;
    margin: 0 !important;
    padding: 0 !important;
    width: 100% !important;
    height: auto !important;
    overflow: visible !important;
    font-size: 11px !important;
  }
  body * {
    visibility: hidden !important;
  }
  
  /* Strict Logo Sizing so print never blows up onto 2 sheets */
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

  /* ALL printable containers are visible */
  #invoice-print-area, #invoice-print-area *,
  #thermal-receipt-print-area, #thermal-receipt-print-area *,
  #printable-passbook-content, #printable-passbook-content *,
  #printable-invoice-content, #printable-invoice-content *,
  #printable-tempo-sheet, #printable-tempo-sheet *,
  #printable-all-orders-report, #printable-all-orders-report * {
    visibility: visible !important;
  }
  
  #invoice-print-area,
  #thermal-receipt-print-area,
  #printable-passbook-content,
  #printable-invoice-content,
  #printable-tempo-sheet,
  #printable-all-orders-report {
    position: absolute !important;
    left: 0 !important;
    top: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
    height: auto !important;
    overflow: visible !important;
    margin: 0 !important;
    padding: 6px !important;
    display: block !important;
    visibility: visible !important;
    z-index: 999999 !important;
    background: #ffffff !important;
    box-shadow: none !important;
    border: 1.5px solid #000000 !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }

  table {
    width: 100% !important;
    border-collapse: collapse !important;
    page-break-inside: avoid !important;
  }
  th, td {
    border: 1px solid #000000 !important;
    padding: 3px 5px !important;
  }

  /* Completely eliminate ALL interactive buttons, navigations, headers, and modal overlays */
  #modal-container,
  #modal-content,
  #bottom-navbar,
  #fab-button,
  #main-header,
  #android-notification-container,
  #toast-container,
  button,
  input,
  select,
  .zoom-toolbar,
  .no-print {
    display: none !important;
    visibility: hidden !important;
  }
}

/* ==========================================================================
   AUTH UI`;

if (oldPrintBlockRegex.test(css)) {
  css = css.replace(oldPrintBlockRegex, newPrintBlock);
  console.log('✅ styles.css print block updated successfully');
} else {
  console.log('⚠️ oldPrintBlockRegex did not match');
}

// Add mobile responsiveness fixes for touch devices & small screens
const mobileHelpers = `
/* Mobile Responsiveness Improvements */
@media (max-width: 640px) {
  body, #app-container {
    overflow-x: hidden !important;
    width: 100% !important;
  }
  .invoice-box, #printable-passbook-content {
    padding: 12px !important;
    border-radius: 16px !important;
  }
  .invoice-modal-wrapper {
    max-width: 96vw !important;
    margin: 0 auto !important;
  }
}
`;

if (!css.includes('/* Mobile Responsiveness Improvements */')) {
  css += '\n' + mobileHelpers;
  console.log('✅ Mobile responsiveness helpers added to styles.css');
}

fs.writeFileSync(stylesCssPath, css, 'utf8');
console.log('Done patching styles.css');
