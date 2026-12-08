const fs = require('fs');
const jspdfCode = fs.readFileSync('frontend/public/jspdf.umd.min.js', 'utf8');

global.window = {
  atob: (s) => Buffer.from(s, 'base64').toString('binary'),
  btoa: (s) => Buffer.from(s, 'binary').toString('base64')
};
global.atob = global.window.atob;
global.btoa = global.window.btoa;

eval(jspdfCode);
const jsPDF = global.window.jspdf.jsPDF;
try {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [297, 120] });
  console.log('Page width:', doc.internal.pageSize.getWidth());
  console.log('Page height:', doc.internal.pageSize.getHeight());
  console.log('✅ jsPDF custom format works!');
} catch (e) {
  console.error('❌ jsPDF custom format error:', e);
}
