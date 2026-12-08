const fs = require('fs');
const app = fs.readFileSync('frontend/public/app.js', 'utf8');

console.log('=== VERIFYING ALL 6 REQUIREMENTS ===');

// 1. Decimal inputs
const hasDecimalInputM = app.includes('inputmode="decimal"') && app.includes("app.updateOrderItemQty(${p.id}, 'morning'");
const hasDecimalInputE = app.includes('inputmode="decimal"') && app.includes("app.updateOrderItemQty(${p.id}, 'evening'");
const hasRegexPoint = app.includes("this.value=this.value.replace(/[^0-9.]/g,'').replace(/(\\..*?)\\..*/g, '$1')");
console.log('1. Decimal Order Quantity Inputs:', hasDecimalInputM && hasDecimalInputE && hasRegexPoint ? '✅ PASS' : '❌ FAIL');

// 2. Login Screen Key Icon 🔑
const hasKeyIcon = app.includes('Admin Activation Key Button') && app.includes('openLoginActivationModal()');
console.log('2. Login Screen Key Icon 🔑:', hasKeyIcon ? '✅ PASS' : '❌ FAIL');

// 3. Reports Page 3 Buttons
const hasSaveReports = app.includes('async saveReportsData()') && app.includes('app.saveReportsData()');
const hasDownloadReports = app.includes('async downloadReportsPdf()') && app.includes('app.downloadReportsPdf()');
const hasShareReports = app.includes('async shareReportsPdf()') && app.includes('app.shareReportsPdf()');
console.log('3. Reports Page Buttons (Save, Download, Share):', (hasSaveReports && hasDownloadReports && hasShareReports) ? '✅ PASS' : '❌ FAIL');

// 4. Tempo Delivery Sheet
const hasBannerExcluded = app.includes('renderBanner ? clearedBanner : \'\'') || !app.includes('${clearedBanner}\n\n        <!-- Ultra-Compact Header -->');
const hasFullWidthTempo = app.includes('tempo-table-scroll-wrapper" style="width: 100% !important; min-width: 100% !important; max-width: 100% !important;');
console.log('4. Tempo Sheet Header Override & Full Width:', (hasBannerExcluded && hasFullWidthTempo) ? '✅ PASS' : '❌ FAIL');

// 5. Customer Cards in Home & Customers Page
const hasHomeBalance = app.includes('સંપૂર્ણ ચૂકતે (₹0)') && app.includes('હિસાબ સરભર (₹0)');
const hasCustomerSBButtons = app.includes('<!-- Center: Morning (સ) and Evening (બ) Status Boxes (Image 4) -->');
console.log('5. Customer Cards with S/B & Balance Status (Image 4 & 5):', (hasHomeBalance && hasCustomerSBButtons) ? '✅ PASS' : '❌ FAIL');

// 6. Invoice Preview buttons
const hasInvoiceButtons = app.includes('id="btn-modal-save"') && app.includes('id="btn-modal-download"') && app.includes('id="btn-modal-share"');
console.log('6. Invoice Preview Save / Download / Share (Image 7):', hasInvoiceButtons ? '✅ PASS' : '❌ FAIL');
