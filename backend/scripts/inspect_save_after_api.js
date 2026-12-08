const fs = require('fs');
const code = fs.readFileSync('frontend/public/app.js', 'utf8');

const s = code.indexOf("console.warn('API member update error:', apiErr);");
console.log(code.substring(s, s + 600));
