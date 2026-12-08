const fs = require('fs');
const content = fs.readFileSync('frontend/public/app.js', 'utf8');
const lines = content.split('\n');
lines.forEach((l, idx) => {
  if (l.includes("'order'") || l.includes('"order"')) {
    if (l.includes('navigate') || l.includes('onclick') || l.includes('openCustomerOrder') || l.includes('currentScreen')) {
      console.log((idx+1) + ': ' + l.trim().substring(0, 100));
    }
  }
});

