const fs = require('fs');

let content = fs.readFileSync('E:/Amrit/Amrit/firestore.rules', 'utf8');

const regex = /\(resource\.data\.status\s*==\s*'provisioning'\s*&&\s*request\.resource\.data\.status\s*==\s*'active'\s*&&\s*request\.resource\.data\.provisioning_status\s*==\s*'completed'[\s\S]*?\)\)\)/;

const repl = `(resource.data.status == 'provisioning' &&
             request.resource.data.status == 'active' &&
             request.resource.data.provisioning_status == 'completed'))`;

if (regex.test(content)) {
  content = content.replace(regex, repl);
  fs.writeFileSync('E:/Amrit/Amrit/firestore.rules', content, 'utf8');
  fs.copyFileSync('E:/Amrit/Amrit/firestore.rules', 'E:/Amrit/Amrit/security-correction/firestore.rules');
  console.log('Successfully reverted boundary check to standard prompt specification in firestore.rules!');
} else {
  console.error('Regex did not match in firestore.rules');
}
