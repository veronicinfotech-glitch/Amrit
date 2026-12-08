const fs = require('fs');
const path = require('path');

const files = [
  path.join(__dirname, '../../frontend/public/app.js'),
  path.join(__dirname, '../../android-app/app/src/main/assets/app.js')
];

files.forEach(filePath => {
  let content = fs.readFileSync(filePath, 'utf8');

  // In downloadInvoicePdf
  const target1 = `        const isLandscape = (elementId === 'printable-tempo-sheet');

        // DIRECT CANVASSING: bypasses html2pdf invisible wrapper entirely!
        const canvas = await window.html2canvas(element, {`;

  const repl1 = `        const isLandscape = (elementId === 'printable-tempo-sheet');
        const prevMinWidth = element.style.minWidth;
        const prevWidth = element.style.width;
        if (isLandscape) {
          element.style.minWidth = '960px';
          element.style.width = '960px';
        }

        // DIRECT CANVASSING: bypasses html2pdf invisible wrapper entirely!
        const canvas = await window.html2canvas(element, {`;

  if (content.includes(target1)) {
    content = content.replace(target1, repl1);
  }

  // After canvas creation in downloadInvoicePdf
  const target1After = `        const imgData = canvas.toDataURL('image/jpeg', 0.98);`;
  const repl1After = `        if (isLandscape) {
          element.style.minWidth = prevMinWidth;
          element.style.width = prevWidth;
        }

        const imgData = canvas.toDataURL('image/jpeg', 0.98);`;

  if (content.includes(target1After)) {
    content = content.replace(target1After, repl1After);
  }

  // In sharePdfDirectToWhatsApp
  const target2 = `        const isLandscape = (elementId === 'printable-tempo-sheet');
        const canvas = await window.html2canvas(element, {`;

  const repl2 = `        const isLandscape = (elementId === 'printable-tempo-sheet');
        const prevMinWidth = element.style.minWidth;
        const prevWidth = element.style.width;
        if (isLandscape) {
          element.style.minWidth = '960px';
          element.style.width = '960px';
        }
        const canvas = await window.html2canvas(element, {`;

  if (content.includes(target2)) {
    content = content.replace(target2, repl2);
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Updated landscape width fix in:', filePath);
});
