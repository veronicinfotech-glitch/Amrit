const fs = require('fs');
const code = fs.readFileSync('frontend/public/app.js', 'utf8');

let idx = 0;
while ((idx = code.indexOf('handleDirectSaveOrder', idx)) !== -1) {
  console.log('handleDirectSaveOrder at:', idx, 'preview:', JSON.stringify(code.substring(idx - 30, idx + 40)));
  idx += 21;
}
