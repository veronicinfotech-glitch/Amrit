const fs = require('fs');

function searchCode(dir) {
  const files = fs.readdirSync(dir, { withFileTypes: true });
  for (const f of files) {
    const fullPath = dir + '/' + f.name;
    if (f.isDirectory() && f.name !== 'node_modules' && f.name !== '.git' && f.name !== '.gradle') {
      searchCode(fullPath);
    } else if (f.isFile() && (f.name.endsWith('.js') || f.name.endsWith('.sql'))) {
      const content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes('tempo_orders')) {
        console.log(`Found in: ${fullPath}`);
      }
    }
  }
}

searchCode('backend');
