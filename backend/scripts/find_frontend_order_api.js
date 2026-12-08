const fs = require('fs');

const frontendCode = fs.readFileSync('frontend/public/app.js', 'utf8');
const lines = frontendCode.split('\n');
lines.forEach((line, i) => {
  if (line.includes('/api/orders') || line.includes('/orders')) {
    console.log(`Line ${i+1}: ${line.trim()}`);
  }
});
