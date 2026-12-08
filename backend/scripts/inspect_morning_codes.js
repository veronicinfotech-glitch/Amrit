const fs = require('fs');
const code = fs.readFileSync('frontend/public/app.js', 'utf8');

const s = code.indexOf('morningCodes');
console.log(code.substring(s - 200, s + 1200));
