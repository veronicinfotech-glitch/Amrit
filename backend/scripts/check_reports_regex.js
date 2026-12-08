const fs = require('fs');
const content = fs.readFileSync('frontend/public/app.js', 'utf8');

const idx = content.indexOf('<tbody class="divide-y divide-slate-100">');
console.log(content.slice(idx + 1800, idx + 3500));
