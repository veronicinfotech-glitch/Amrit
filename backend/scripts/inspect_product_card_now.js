const fs = require('fs');
const content = fs.readFileSync('frontend/public/app.js', 'utf8');

const idx = content.indexOf('<!-- Product Pricing Text Layout');
console.log(content.slice(idx, idx + 1500));
