const fs = require('fs');
const path = require('path');

function searchCollections(dir) {
  const collections = new Set();
  function walk(curr) {
    const files = fs.readdirSync(curr);
    for (const f of files) {
      const fp = path.join(curr, f);
      if (fs.statSync(fp).isDirectory()) {
        if (f !== 'node_modules' && f !== '.git' && f !== 'dist' && f !== 'build' && f !== '.gradle') {
          walk(fp);
        }
      } else if (f.endsWith('.js') || f.endsWith('.html')) {
        const text = fs.readFileSync(fp, 'utf8');
        const re = /\.collection\(['"]([^'"]+)['"]\)/g;
        let m;
        while ((m = re.exec(text)) !== null) {
          collections.add(m[1]);
        }
      }
    }
  }
  walk(dir);
  return Array.from(collections);
}

const found = searchCollections('E:/Amrit/Amrit');
console.log('Found Firestore collections in codebase:');
found.sort().forEach(c => console.log(' -', c));
