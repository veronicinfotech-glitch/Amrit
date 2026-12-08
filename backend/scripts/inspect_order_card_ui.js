const fs = require('fs');
const content = fs.readFileSync('frontend/public/app.js', 'utf8');

const idx = content.indexOf('<!-- Bottom Financial Summary: Paid & Remaining Baki -->');
console.log(content.slice(idx, idx + 1500));
