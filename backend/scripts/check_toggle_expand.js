const fs = require('fs');
const content = fs.readFileSync('frontend/public/app.js', 'utf8');

const idx = content.indexOf('toggleOrderCardExpand(');
console.log('toggleOrderCardExpand at:', idx);
if (idx !== -1) {
  console.log(content.slice(idx, idx + 1000));
} else {
  console.log('toggleOrderCardExpand NOT FOUND!');
}
