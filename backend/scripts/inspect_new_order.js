const fs = require('fs');
const content = fs.readFileSync('frontend/public/app.js', 'utf8');

const idx = content.indexOf('updateOrderItemQty(');
console.log(content.slice(idx, idx + 2500));
