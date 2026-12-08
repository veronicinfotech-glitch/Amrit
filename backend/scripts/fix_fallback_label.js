const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

const oldStr = ' : `<label class="text-[9.5px] font-bold text-rose-600 font-black block text-center mb-0.5 pointer-events-none">⚠️ શિફ્ટ પસંદ કરો</label>`)';
const newStr = ' : \'\')';

if (code.includes(oldStr)) {
  code = code.replace(oldStr, newStr);
  fs.writeFileSync('frontend/public/app.js', code, 'utf8');
  console.log('Successfully changed fallback shift label to empty string');
} else {
  console.log('WARNING: oldStr not found');
}
