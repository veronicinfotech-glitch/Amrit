const fs = require('fs');
const lines = fs.readFileSync('frontend/public/app.js', 'utf8').split('\n');
for (let i = 5700; i < 5725 && i < lines.length; i++) {
  console.log((i + 1) + ': ' + lines[i]);
}
