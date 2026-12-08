const fs = require('fs');

const content = fs.readFileSync('frontend/public/app.js', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
  if (l.includes('renderDashboard') || (i > 3960 && i < 4060)) {
    console.log(`${i+1}: ${l.substring(0, 120)}`);
  }
});
