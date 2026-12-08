const fs = require('fs');
const content = fs.readFileSync('frontend/public/app.js', 'utf8');

const idx = content.indexOf('filterProductsList(query)');
console.log(content.slice(idx + 3200, idx + 5500));
