const fs = require('fs');
const content = fs.readFileSync('E:/Amrit/Amrit/frontend/public/app.js', 'utf8');

let pos = 0;
while ((pos = content.indexOf(".collection('reports')", pos)) !== -1) {
  const line = content.substring(0, pos).split('\n').length;
  console.log('Found .collection(\x27reports\x27) at line:', line);
  console.log(content.substring(pos - 150, pos + 250));
  pos += 20;
}
