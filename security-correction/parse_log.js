const fs = require('fs');
const content = fs.readFileSync('E:/Amrit/Amrit/docs/security-final/FINAL_EMULATOR_EXECUTION.log', 'utf8');

const lines = content.split('\n');
const tests = [];
for (const line of lines) {
  const m = line.match(/^\s*Running:\s*\[(.*?)\]\s*(.*?)(\.\.\.|$)/);
  if (m) {
    tests.push({
      header: m[1],
      desc: m[2].trim()
    });
  }
}

console.log('Total tests parsed from execution log:', tests.length);

const suiteMap = {};
for (const t of tests) {
  const parts = t.header.split('|').map(s => s.trim());
  const category = parts[0];
  const suite = parts[1] || 'Default';
  const key = `${category} -> ${suite}`;
  suiteMap[key] = (suiteMap[key] || 0) + 1;
}

console.log('\nExact Breakdown by Category and Suite:');
console.table(suiteMap);
let sum = 0;
for (const k in suiteMap) sum += suiteMap[k];
console.log('Total sum:', sum);
