const fs = require('fs');
const appJs = fs.readFileSync('frontend/public/app.js', 'utf8');

console.log('=== VERIFYING FINAL FIXES ===');

// 1. Home page text removal (Image 1)
const homeNoHisab = !appJs.includes('હિસાબ સરભર (₹0)</span>\n               </div>`);') &&
                    appJs.includes('// Clean Home Page Display (Image 1):');
console.log('1. Home page "હિસાબ સરભર (₹0)" removed:', homeNoHisab ? '✅ PASS' : '❌ FAIL');

// 2. Tempo Sheet card & button clickable
const tempoCardClick = appJs.includes('id="tempo-sheet-card" onclick="app.openTempoDeliveryModal()"');
const tempoBtnClick = appJs.includes('id="tempo-sheet-open-btn" onclick="event.stopPropagation(); app.openTempoDeliveryModal();"');
const tempoRoute = appJs.includes("if (screenId === 'tempo-sheet')");
console.log('2. Tempo Sheet Card & Button Click:', (tempoCardClick && tempoBtnClick && tempoRoute) ? '✅ PASS' : '❌ FAIL');

// 3. getFilteredReportOrders defined
const hasFilterMethod = appJs.includes('getFilteredReportOrders() {');
console.log('3. getFilteredReportOrders() defined:', hasFilterMethod ? '✅ PASS' : '❌ FAIL');

// 4. Save, Download, Share robust methods
const hasSaveRobust = appJs.includes('this._isSavingReport = true;');
const hasDownloadRobust = appJs.includes('this._isDownloadingReport = true;');
const hasShareRobust = appJs.includes('this._isSharingReport = true;');
console.log('4. Reports SAVE, DOWNLOAD, SHARE robust handling:', (hasSaveRobust && hasDownloadRobust && hasShareRobust) ? '✅ PASS' : '❌ FAIL');

// 5. Tempo sheet cell spacing and formatting
const hasBetterSpacing = appJs.includes('width: 16%; border: 0.5px solid #cbd5e1;">Customer</th>');
console.log('5. Tempo Sheet Table Formatting (Image 2):', hasBetterSpacing ? '✅ PASS' : '❌ FAIL');
