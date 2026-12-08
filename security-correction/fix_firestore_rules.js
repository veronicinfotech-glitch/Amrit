const fs = require('fs');

const rulesPath = 'E:/Amrit/Amrit/firestore.rules';
const raw = fs.readFileSync(rulesPath, 'utf8');

// Normalize line endings
const lines = raw.replace(/\r\n/g, '\n').split('\n');

// Find index of users create rule
const idx1 = lines.findIndex(l => l.includes("request.resource.data.distributor_id.matches('^DIST-(0[1-9]|1[0-2]|[1-9][0-9])"));
const idx2 = lines.findIndex((l, i) => i > idx1 && l.trim().startsWith(')) &&'));

console.log('Found idx1:', idx1, 'Found idx2:', idx2);

if (idx1 === -1 || idx2 === -1) {
  console.error('Could not locate split markers');
  process.exit(1);
}

const fixedLines = [
  ...lines.slice(0, idx1),
  "                        request.resource.data.distributor_id.matches('^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$')) &&",
  ...lines.slice(idx2 + 1)
];

const result = fixedLines.join('\n');
console.log('Result line count:', fixedLines.length);

fs.writeFileSync('E:/Amrit/Amrit/firestore.rules', result, 'utf8');
fs.writeFileSync('E:/Amrit/Amrit/security-correction/firestore.rules', result, 'utf8');
fs.writeFileSync('E:/Amrit/Amrit/docs/security-final/firestore.rules', result, 'utf8');

console.log('Successfully repaired firestore.rules across all 3 directories.');
