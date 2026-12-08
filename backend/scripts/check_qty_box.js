const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

const s = code.indexOf('<input type="number"\n                             step="any"\n                             min="0"\n                             name="order-qty-${p.id}"');
console.log(code.substring(s - 400, s + 400));
