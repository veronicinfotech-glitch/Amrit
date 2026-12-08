const fs = require('fs');
const content = fs.readFileSync('frontend/public/app.js', 'utf8');

const idx = content.indexOf('<!-- Top Date Range & Shift Filter Controls -->');
const afterTable = content.indexOf('</table>', idx);
console.log(content.slice(afterTable, afterTable + 300));
