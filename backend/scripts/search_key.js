const fs = require('fs');

function searchDir(dir) {
  const files = fs.readdirSync(dir, { withFileTypes: true });
  for (const f of files) {
    if (f.name.startsWith('.') || f.name === 'node_modules' || f.name === 'build' || f.name === '.gradle') continue;
    const p = dir + '/' + f.name;
    if (f.isDirectory()) {
      searchDir(p);
    } else if (p.endsWith('.js') || p.endsWith('.html') || p.endsWith('.css')) {
      const c = fs.readFileSync(p, 'utf8');
      if (c.includes('openAdminCodeModal') || c.includes('login-modal-code') || c.includes('showAdminModal') || c.includes('showAdminCodeModal') || (c.includes('key') && c.includes('password'))) {
        console.log(p);
      }
    }
  }
}
searchDir('.');
