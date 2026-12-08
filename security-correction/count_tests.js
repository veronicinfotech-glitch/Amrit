const fs = require('fs');
const content = fs.readFileSync('E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js', 'utf8');

const regex = /recordTest\s*\(/g;
let match;
let total = 0;
while ((match = regex.exec(content)) !== null) {
  total++;
}

console.log('Total recordTest calls in file:', total);

// Let's inspect the lines around recordTest calls
const lines = content.split('\n');
const suiteCounts = {};
let currentSuite = 'UNKNOWN';

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (line.includes('console.log("\n--- SUITE') || line.includes('console.log("--- SUITE') || line.includes('// SUITE')) {
    const trimmed = line.trim();
    if (trimmed.startsWith('console.log') || trimmed.startsWith('// SUITE')) {
      // update currentSuite if meaningful
      const m = trimmed.match(/SUITE\s*([0-9A-Za-z\.\-_ ]+)/);
      if (m) {
        currentSuite = 'SUITE ' + m[1].replace(/[-_:\"]/g, '').trim();
      }
    }
  }
  if (line.includes('recordTest(')) {
    suiteCounts[currentSuite] = (suiteCounts[currentSuite] || 0) + 1;
  }
}

console.log('\nSuite Counts from actual line parsing:');
console.table(suiteCounts);
let sum = 0;
for (const k in suiteCounts) sum += suiteCounts[k];
console.log('Sum of suite counts:', sum);
