const fs = require('fs');
const content = fs.readFileSync('frontend/public/app.js', 'utf8');
const lines = content.split('\n');
lines.forEach((l, idx) => {
  if (l.includes("navigate('order')") || l.includes('openOrderScreen') || l.includes('renderOrder(') || l.includes('onOrderMemberChange') || l.includes('changeOrderCustomer')) {
    console.log((idx+1) + ': ' + l.trim().substring(0, 100));
  }
});

