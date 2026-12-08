const fs = require('fs');

const apiRoutes = fs.readFileSync('backend/routes/api.js', 'utf8');
const lines = apiRoutes.split('\n');
lines.forEach((l, i) => {
  if (l.includes('order') || l.includes('tempo')) {
    console.log(`backend/routes/api.js:${i+1}: ${l.trim()}`);
  }
});
