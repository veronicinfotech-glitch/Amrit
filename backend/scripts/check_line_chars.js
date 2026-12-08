const fs = require('fs');
const lines = fs.readFileSync('frontend/public/app.js', 'utf8').split('\n');
console.log(JSON.stringify(lines[5821]));
