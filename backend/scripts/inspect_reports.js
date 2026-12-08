const fs = require('fs');
const content = fs.readFileSync('frontend/public/app.js', 'utf8');
const lines = content.split('\n');
const targetFns = ['generateA4InvoiceHtml', 'generateOfficialReportHtml', 'generateCollectionSheetData', 'generateCollectionSheetHtml', 'generateTempoSheetHtml', 'renderPassbookHtml'];
lines.forEach((l, idx) => {
  targetFns.forEach(fn => {
    if (l.includes(fn)) {
      console.log(`${fn} at line ${idx + 1}: ${l.trim().substring(0, 80)}`);
    }
  });
});
