const fs = require('fs');
const code = fs.readFileSync('frontend/public/app.js', 'utf8');

let idx = 0;
while ((idx = code.indexOf("shift: '", idx)) !== -1) {
  console.log('shift at:', idx, JSON.stringify(code.substring(idx - 20, idx + 40)));
  idx += 8;
}
