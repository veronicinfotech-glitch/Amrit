const fs = require('fs');
const code = fs.readFileSync('frontend/public/app.js', 'utf8');

let idx = 0;
while ((idx = code.indexOf('setCustomerModalShift', idx)) !== -1) {
  console.log('setCustomerModalShift at:', idx);
  idx += 20;
}
idx = 0;
while ((idx = code.indexOf('saveCustomer', idx)) !== -1) {
  console.log('saveCustomer at:', idx, code.substring(idx, idx + 40));
  idx += 12;
}
