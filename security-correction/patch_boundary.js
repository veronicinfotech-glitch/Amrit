const fs = require('fs');

let content = fs.readFileSync('E:/Amrit/Amrit/firestore.rules', 'utf8');

const regex = /\(resource\.data\.status\s*==\s*'provisioning'\s*&&\s*request\.resource\.data\.status\s*==\s*'active'\s*&&\s*request\.resource\.data\.provisioning_status\s*==\s*'completed'\)/;

const repl = `(resource.data.status == 'provisioning' &&
             request.resource.data.status == 'active' &&
             request.resource.data.provisioning_status == 'completed' &&
             exists(/databases/$(database)/documents/distributor_customers/$(resource.data.distributor_id + '_1')) &&
             exists(/databases/$(database)/documents/distributor_customers/$(resource.data.distributor_id + '_29')) &&
             exists(/databases/$(database)/documents/distributor_products/$(resource.data.distributor_id + '_1')) &&
             exists(/databases/$(database)/documents/distributor_products/$(resource.data.distributor_id + '_30')))`;

if (regex.test(content)) {
  content = content.replace(regex, repl);
  fs.writeFileSync('E:/Amrit/Amrit/firestore.rules', content, 'utf8');
  fs.copyFileSync('E:/Amrit/Amrit/firestore.rules', 'E:/Amrit/Amrit/security-correction/firestore.rules');
  console.log('Successfully patched boundary check into firestore.rules!');
} else {
  console.error('Regex did not match!');
}
