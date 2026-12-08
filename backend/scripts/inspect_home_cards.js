const fs = require('fs');
const code = fs.readFileSync('frontend/public/app.js', 'utf8');
const s = code.indexOf('renderHomeCustomerCardsHtml() {');
const end = code.indexOf('openCustomerModal(memberId) {', s);
console.log(code.substring(s, end));
