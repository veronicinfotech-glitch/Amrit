const fs = require('fs');
const code = fs.readFileSync('frontend/public/app.js', 'utf8');
console.log(code.substring(330900, 334000));
