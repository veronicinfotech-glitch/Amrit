const fs = require('fs');
const content = fs.readFileSync('frontend/public/app.js', 'utf8');

const idx = content.indexOf('${this.membersCache.map(m => {');
console.log(content.slice(idx, idx + 2500));
