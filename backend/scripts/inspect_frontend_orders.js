const fs = require('fs');

function searchInFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    if (line.includes('ORD-') || line.includes('order_no') || line.includes('ordersCache') || line.includes('saveOrder') || line.includes('handleDirectSaveAndDownloadPdf')) {
      console.log(`${filePath}:${idx + 1}: ${line.trim().substring(0, 150)}`);
    }
  });
}

searchInFile('frontend/public/app.js');
