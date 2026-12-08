const fs = require('fs');
const code = fs.readFileSync('frontend/public/app.js', 'utf8');

const s = code.indexOf('const singleOrder = {');
console.log(code.substring(s + 500, s + 1800));
