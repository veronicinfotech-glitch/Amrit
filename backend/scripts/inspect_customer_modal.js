const fs = require('fs');
const code = fs.readFileSync('frontend/public/app.js', 'utf8');

const s = code.indexOf('saveCustomerFromModal');
console.log(code.substring(s, s + 1500));
