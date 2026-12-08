const fs = require('fs');
const content = fs.readFileSync('E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js', 'utf8');

// Find all for loops containing recordTest
const lines = content.split('\n');
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('recordTest(')) {
    // check if inside loop in previous 10 lines
    for (let j = Math.max(0, i - 15); j < i; j++) {
      if (lines[j].includes('for (') || lines[j].includes('for(') || lines[j].includes('.forEach(')) {
        console.log(`Line ${i + 1} is inside loop: ${lines[j].trim()}`);
        console.log(`  recordTest call: ${lines[i].trim()}`);
        break;
      }
    }
  }
}
