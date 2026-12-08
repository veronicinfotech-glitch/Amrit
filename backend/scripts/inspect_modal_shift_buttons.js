const fs = require('fs');
const code = fs.readFileSync('frontend/public/app.js', 'utf8');

const s = code.indexOf('cust-shift-btn-morning');
console.log(code.substring(s - 150, s + 1500));
