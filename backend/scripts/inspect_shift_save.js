const fs = require('fs');
const code = fs.readFileSync('frontend/public/app.js', 'utf8');
console.log('--- At 86643 ---');
console.log(code.substring(86500, 87500));
console.log('--- At 91966 ---');
console.log(code.substring(91900, 93500));
