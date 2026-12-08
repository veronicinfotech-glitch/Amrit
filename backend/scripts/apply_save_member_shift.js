const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

// 1. In setOrderDeliveryShift, add this.saveMembersToStorage()
const oldSetOrderDeliveryShift = `    if (memId) {
      const member = (this.membersCache || []).find(m => String(m.id) === String(memId));
      if (member) {
        if (this._orderDeliveryShift === 'morning') member.shift = 'સ';
        else if (this._orderDeliveryShift === 'evening') member.shift = 'બ';
        else if (this._orderDeliveryShift === 'both') member.shift = 'both';
      }
    }`;

const newSetOrderDeliveryShift = `    if (memId) {
      const member = (this.membersCache || []).find(m => String(m.id) === String(memId));
      if (member) {
        if (this._orderDeliveryShift === 'morning') member.shift = 'સ';
        else if (this._orderDeliveryShift === 'evening') member.shift = 'બ';
        else if (this._orderDeliveryShift === 'both') member.shift = 'both';
        this.saveMembersToStorage();
      }
    }`;

if (code.includes(oldSetOrderDeliveryShift)) {
  code = code.replace(oldSetOrderDeliveryShift, newSetOrderDeliveryShift);
  console.log('1. Added this.saveMembersToStorage() to setOrderDeliveryShift');
} else {
  console.log('WARNING: oldSetOrderDeliveryShift not found');
}

// 2. In saveCurrentOrderLocally, persist member.shift
const oldSaveOrdersLine = `    // Save EXACTLY ONE order document
    this.ordersCache.unshift(singleOrder);
    this.saveOrdersToStorage();`;

const newSaveOrdersLine = `    // Save EXACTLY ONE order document
    this.ordersCache.unshift(singleOrder);
    this.saveOrdersToStorage();

    // Persist selected shift to customer record so Home Screen displays it immediately!
    if (member && activeShift) {
      if (activeShift === 'morning') member.shift = 'સ';
      else if (activeShift === 'evening') member.shift = 'બ';
      else if (activeShift === 'both') member.shift = 'both';
      this.saveMembersToStorage();
    }`;

if (code.includes(oldSaveOrdersLine)) {
  code = code.replace(oldSaveOrdersLine, newSaveOrdersLine);
  console.log('2. Added member.shift persistence to saveCurrentOrderLocally');
} else {
  console.log('WARNING: oldSaveOrdersLine not found');
}

fs.writeFileSync('frontend/public/app.js', code, 'utf8');
console.log('Saved frontend/public/app.js');
