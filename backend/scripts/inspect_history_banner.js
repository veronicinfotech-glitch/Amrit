const fs = require('fs');
const content = fs.readFileSync('frontend/public/app.js', 'utf8');

const idx = content.indexOf('History Date Range');
console.log(content.slice(idx - 100, idx + 1500));
