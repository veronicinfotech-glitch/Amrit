const fs = require('fs');
const path = require('path');

const targetCols = ['reports', 'businesses', 'default_customers', 'members', 'distributor_meta', 'distributors', 'distributor_shifts', 'customer_shifts'];

function checkUsage(dir) {
  function walk(curr) {
    const files = fs.readdirSync(curr);
    for (const f of files) {
      const fp = path.join(curr, f);
      if (fs.statSync(fp).isDirectory()) {
        if (!['node_modules', '.git', 'dist', 'build', '.gradle'].includes(f)) {
          walk(fp);
        }
      } else if (f.endsWith('.js') || f.endsWith('.html')) {
        const text = fs.readFileSync(fp, 'utf8');
        targetCols.forEach(col => {
          if (text.includes(`.collection('${col}')`) || text.includes(`.collection("${col}")`)) {
            console.log(`Found collection '${col}' in ${fp}`);
          }
        });
      }
    }
  }
  walk(dir);
}

checkUsage('E:/Amrit/Amrit');
