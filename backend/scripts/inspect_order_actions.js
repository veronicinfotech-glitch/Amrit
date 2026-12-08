const fs = require('fs');

const code = fs.readFileSync('frontend/public/app.js', 'utf8');
const lines = code.split('\n');

function findFn(fnName) {
  lines.forEach((l, i) => {
    if (l.includes(fnName)) {
      console.log(`Line ${i+1}: ${l.trim().substring(0, 100)}`);
    }
  });
}

findFn('openThermalReceiptModal');
findFn('shareOrderWhatsApp');
findFn('generateA4InvoiceHtml');
findFn('handleDirectSaveAndDownloadPdf');
findFn('handleDirectSaveAndShare');
