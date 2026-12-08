const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

const dlTarget = "handleDirectDownloadPdf() {\n    if (this._isGeneratingPdf) return;";
const dlReplace = `handleDirectDownloadPdf() {
    if (this._isGeneratingPdf) return;
    const memId = this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
    const activeShift = this.getOrderActiveShift(member);
    if (!activeShift) {
      this.showToast('કૃપા કરીને ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
      const shiftSection = document.getElementById('order-shift-selection-section');
      if (shiftSection) shiftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }`;

const shareTarget = "handleDirectSharePdf() {\n    if (this._isSharingPdf) return;";
const shareReplace = `handleDirectSharePdf() {
    if (this._isSharingPdf) return;
    const memId = this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
    const activeShift = this.getOrderActiveShift(member);
    if (!activeShift) {
      this.showToast('કૃપા કરીને ડિલિવરી શિફ્ટ પસંદ કરો.', 'warning');
      const shiftSection = document.getElementById('order-shift-selection-section');
      if (shiftSection) shiftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }`;

if (code.includes(dlTarget) && code.includes(shareTarget)) {
  code = code.replace(dlTarget, dlReplace).replace(shareTarget, shareReplace);
  fs.writeFileSync('frontend/public/app.js', code, 'utf8');
  console.log('Successfully added shift validation to PDF download & share');
} else {
  console.log('WARNING: Could not find dlTarget or shareTarget');
}
