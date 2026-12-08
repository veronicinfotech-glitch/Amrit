const fs = require('fs');
const code = fs.readFileSync('frontend/public/app.js', 'utf8');

const s = code.indexOf('<!-- Middle: Saved Delivery Shift Badges');
console.log(code.substring(s - 100, s + 600));
