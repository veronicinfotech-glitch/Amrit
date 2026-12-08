const fs = require('fs');
let lines = fs.readFileSync('frontend/public/app.js', 'utf8').split('\n');
console.log('Line 5718 is currently:', lines[5717]);
lines[5717] = '                      ${shiftLabelHtml}';
fs.writeFileSync('frontend/public/app.js', lines.join('\n'), 'utf8');
console.log('Replaced line 5718 with ${shiftLabelHtml}');
