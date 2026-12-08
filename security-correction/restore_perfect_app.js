const fs = require('fs');
const crypto = require('crypto');

let content = fs.readFileSync('E:/Amrit/Amrit/frontend/public/app.js', 'utf8');

// Fix 1: missing closing brace before line 1933
const target = `        } else if (d.type === 'payment') {
          if (typeof this.applyPaymentToClientState === 'function') {
            this.applyPaymentToClientState(d.data || d);
          }
        else if (d.type === 'reversal') {`;

const replacement = `        } else if (d.type === 'payment') {
          if (typeof this.applyPaymentToClientState === 'function') {
            this.applyPaymentToClientState(d.data || d);
          }
        } else if (d.type === 'reversal') {`;

content = content.replace(target, replacement);

// Fix 2: remove loadVisitsFromStorage
content = content.replace('this.loadVisitsFromStorage();\n', '');

fs.writeFileSync('E:/Amrit/Amrit/frontend/public/app.js', content, 'utf8');
fs.copyFileSync('E:/Amrit/Amrit/frontend/public/app.js', 'E:/Amrit/Amrit/android-app/app/src/main/assets/app.js');

const h = crypto.createHash('sha256').update(fs.readFileSync('E:/Amrit/Amrit/frontend/public/app.js')).digest('hex');
console.log('Fixed app.js hash:', h);
console.log('Matches 22e0ee6a...?', h === '22e0ee6a1edff8d5edda42d088f3b926bf8e656ec82dea7371f1d2f4619061d6');
