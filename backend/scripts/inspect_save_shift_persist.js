const fs = require('fs');
const code = fs.readFileSync('frontend/public/app.js', 'utf8');

const s = code.indexOf('saveCurrentOrderLocally(member) {');
console.log(code.substring(s + 1800, s + 3000));
