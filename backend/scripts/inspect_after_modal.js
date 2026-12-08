const fs = require('fs');
const code = fs.readFileSync('frontend/public/app.js', 'utf8');
const s = code.indexOf('renderOrderShiftModal() {');
const next = code.indexOf('// 1. SAVE ACTION', s);
console.log(code.substring(next - 50, next + 300));
