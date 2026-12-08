const fs = require('fs');
let c = fs.readFileSync('E:/Amrit/Amrit/firestore.rules', 'utf8');
c = c.replace("request.resource.data.provisioning_status == 'completed'))", "request.resource.data.provisioning_status == 'completed')");
fs.writeFileSync('E:/Amrit/Amrit/firestore.rules', c, 'utf8');
fs.copyFileSync('E:/Amrit/Amrit/firestore.rules', 'E:/Amrit/Amrit/security-correction/firestore.rules');
console.log('Fixed extra parenthesis in firestore.rules');
