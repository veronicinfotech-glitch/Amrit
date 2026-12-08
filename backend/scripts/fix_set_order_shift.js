const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

const oldFn = `  setOrderDeliveryShift(shift) {
    if (shift === 'morning' || shift === 'સ') {
      this._orderDeliveryShift = 'morning';
    } else if (shift === 'evening' || shift === 'બ') {
      this._orderDeliveryShift = 'evening';
    } else if (shift === 'both' || shift === 'સ+બ') {
      this._orderDeliveryShift = 'both';
    } else {
      this._orderDeliveryShift = null;
    }
    this._preferredOrderShift = this._orderDeliveryShift;
    this.render();
  }`;

const newFn = `  setOrderDeliveryShift(shift) {
    if (shift === 'morning' || shift === 'સ') {
      this._orderDeliveryShift = 'morning';
    } else if (shift === 'evening' || shift === 'બ') {
      this._orderDeliveryShift = 'evening';
    } else if (shift === 'both' || shift === 'સ+બ') {
      this._orderDeliveryShift = 'both';
    } else {
      this._orderDeliveryShift = null;
    }
    this._preferredOrderShift = this._orderDeliveryShift;

    const memId = this.orderState && this.orderState.selectedMemberId;
    if (memId) {
      const member = (this.membersCache || []).find(m => String(m.id) === String(memId));
      if (member) {
        if (this._orderDeliveryShift === 'morning') member.shift = 'સ';
        else if (this._orderDeliveryShift === 'evening') member.shift = 'બ';
        else if (this._orderDeliveryShift === 'both') member.shift = 'both';
        this.saveMembersToStorage();
      }
    }
    this.render();
  }`;

if (code.includes(oldFn)) {
  code = code.replace(oldFn, newFn);
  fs.writeFileSync('frontend/public/app.js', code, 'utf8');
  console.log('Successfully updated setOrderDeliveryShift');
} else {
  console.log('WARNING: oldFn not found');
}
