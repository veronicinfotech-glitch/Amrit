const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

const idx = code.indexOf('${shiftLabelHtml}');
console.log('shiftLabelHtml index:', idx);
const slice = code.substring(code.indexOf('const isCustSelected = selProdSet.has(p.id);'), code.indexOf('return `\n                <div class="bg-white p-3.5'));
console.log('slice before return:', slice);
