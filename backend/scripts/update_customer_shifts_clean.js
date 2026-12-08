const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

// 1. Remove morningCodes upgrade in initUserScopedData
const oldMorningCodesBlock = `      // Upgrade existing members to set morning ('સ') and evening ('બ') shifts if not customized
      const morningCodes = new Set(['CUST-0001', 'CUST-0003', 'CUST-0004', 'CUST-0006', 'CUST-0009', 'CUST-0010', 'CUST-0012', 'CUST-0014', 'CUST-0017', 'CUST-0019', 'CUST-0020', 'CUST-0023', 'CUST-0026', 'CUST-0028']);
      let updatedShifts = false;
      this.membersCache.forEach(m => {
        if (!m.shift || (m.shift === 'બ' && morningCodes.has(m.member_code))) {
          if (morningCodes.has(m.member_code)) {
            m.shift = 'સ';
            updatedShifts = true;
          }
        }
        // Normalize any negative balance so it is strictly treated as positive Baki (Never Jama)
        if (typeof m.balance === 'number' && m.balance < 0) {
          m.balance = Math.abs(m.balance);
          updatedShifts = true;
        }
      });
      if (updatedShifts) this.saveMembersToStorage();`;

const newMorningCodesBlock = `      let updatedShifts = false;
      this.membersCache.forEach(m => {
        // Normalize any negative balance so it is strictly treated as positive Baki (Never Jama)
        if (typeof m.balance === 'number' && m.balance < 0) {
          m.balance = Math.abs(m.balance);
          updatedShifts = true;
        }
      });
      if (updatedShifts) this.saveMembersToStorage();`;

if (code.includes(oldMorningCodesBlock)) {
  code = code.replace(oldMorningCodesBlock, newMorningCodesBlock);
  console.log('1. Removed morningCodes force-upgrade block');
} else {
  console.log('WARNING: oldMorningCodesBlock not found directly');
}

// 2. In getDefaultSampleMembers(), set shift: '' by default (do not hardcode shifts on all customers)
// Replace shift: 'સ' and shift: 'બ' in getDefaultSampleMembers
const sampleStart = code.indexOf('getDefaultSampleMembers() {');
const sampleEnd = code.indexOf('return [', sampleStart);
const sampleArrayEnd = code.indexOf('];', sampleEnd);

if (sampleStart !== -1 && sampleArrayEnd !== -1) {
  let sampleBlock = code.substring(sampleStart, sampleArrayEnd + 2);
  // Replace shift: 'સ' and shift: 'બ' with shift: ''
  sampleBlock = sampleBlock.replace(/shift:\s*'સ'/g, "shift: ''");
  sampleBlock = sampleBlock.replace(/shift:\s*'બ'/g, "shift: ''");
  code = code.substring(0, sampleStart) + sampleBlock + code.substring(sampleArrayEnd + 2);
  console.log('2. Removed hardcoded shifts from sample members in getDefaultSampleMembers()');
} else {
  console.log('WARNING: sampleStart or sampleArrayEnd not found');
}

// 3. Make sure when saving order in executeDirectSaveOrder / saveCurrentOrderLocally, member.shift is saved to storage
const oldSaveLocallyMemberShift = `    if (activeShift === 'morning') member.shift = 'સ';
    else if (activeShift === 'evening') member.shift = 'બ';
    else if (activeShift === 'both') member.shift = 'both';`;

const newSaveLocallyMemberShift = `    if (activeShift === 'morning') member.shift = 'સ';
    else if (activeShift === 'evening') member.shift = 'બ';
    else if (activeShift === 'both') member.shift = 'both';
    this.saveMembersToStorage();`;

if (code.includes(oldSaveLocallyMemberShift) && !code.includes(newSaveLocallyMemberShift)) {
  code = code.replace(oldSaveLocallyMemberShift, newSaveLocallyMemberShift);
  console.log('3. Ensured member.shift is persisted on order save');
}

fs.writeFileSync('frontend/public/app.js', code, 'utf8');
console.log('Saved updated frontend/public/app.js');
