const fs = require('fs');
const assert = require('assert');

// Mock window and DOM for node testing
global.window = {
  jspdf: {},
  html2canvas: () => {}
};

// Extract SwatMilkApp class definition
const appCode = fs.readFileSync('frontend/public/app.js', 'utf8');

// Quick evaluator of generateA4InvoiceHtml
const sandbox = {
  getNextInvoiceNumber: () => 'INV-2026-001',
  numberToWords: () => 'Two Thousand Eighty Eight',
  lang: 'gu'
};

const fnMatch = appCode.match(/generateA4InvoiceHtml\(member, activeItems, grandTotalAmt, grandTotalQty, invoiceNo, invoiceDate, prevBalance = null, jamaAmount = null\) \{[\s\S]*?\n  \}/);
assert(fnMatch, 'generateA4InvoiceHtml must be extractable');

const generateA4InvoiceHtml = new Function('member', 'activeItems', 'grandTotalAmt', 'grandTotalQty', 'invoiceNo', 'invoiceDate', 'prevBalance', 'jamaAmount',
  fnMatch[0].replace(/generateA4InvoiceHtml\(.*?\)\s*\{/, '').slice(0, -1)
).bind(sandbox);

function makeItems(count) {
  const items = [];
  for (let i = 1; i <= count; i++) {
    items.push({
      nameGu: `પ્રોડક્ટ ${i} (TAAZA 500ML)`,
      nameEn: `Product ${i} (Taaza)`,
      finalQuantity: 24,
      unit: 'Units',
      orderMultiplier: 1,
      packType: '1 Pack',
      rate: 29,
      amount: 696
    });
  }
  return items;
}

const mockMember = {
  id: 1,
  member_code: 'CUST-001',
  full_name: 'ચામુંડા ડેરી ફાર્મ',
  mobile: '9825101001',
  village: 'Navagam'
};

console.log('====================================================');
console.log('📄 TESTING A4 MULTI-PAGE INVOICE PAGINATION');
console.log('====================================================');

// Test 1: 1 Product
const html1 = generateA4InvoiceHtml(mockMember, makeItems(1), 696, 24, 'INV-001', '2026-11-06', 0, 696);
const p1Count = (html1.match(/class="pdf-page"/g) || []).length;
console.log(`1 Product -> Generated ${p1Count} A4 Page(s)`);
assert.strictEqual(p1Count, 1, '1 product must generate 1 page');
assert(html1.includes('પેજ 1 of 1'), 'Must include page 1 of 1');
assert(!html1.includes('+ More'), 'Must never contain + More');
console.log('✓ 1 Product test passed');

// Test 2: 5 Products
const html5 = generateA4InvoiceHtml(mockMember, makeItems(5), 3480, 120, 'INV-002', '2026-11-06', 0, 3480);
const p5Count = (html5.match(/class="pdf-page"/g) || []).length;
console.log(`5 Products -> Generated ${p5Count} A4 Page(s)`);
assert.strictEqual(p5Count, 1, '5 products must generate 1 page');
assert(html5.includes('પેજ 1 of 1'), 'Must include page 1 of 1');
console.log('✓ 5 Products test passed');

// Test 3: 20 Products
const html20 = generateA4InvoiceHtml(mockMember, makeItems(20), 13920, 480, 'INV-003', '2026-11-06', 0, 13920);
const p20Count = (html20.match(/class="pdf-page"/g) || []).length;
console.log(`20 Products -> Generated ${p20Count} A4 Page(s)`);
assert.strictEqual(p20Count, 2, '20 products must cleanly split into 2 A4 pages');
assert(html20.includes('પેજ 1 of 2'), 'Must include page 1 of 2');
assert(html20.includes('પેજ 2 of 2'), 'Must include page 2 of 2');
console.log('✓ 20 Products test passed (clean 2-page pagination)');

// Test 4: 50 Products
const html50 = generateA4InvoiceHtml(mockMember, makeItems(50), 34800, 1200, 'INV-004', '2026-11-06', 0, 34800);
const p50Count = (html50.match(/class="pdf-page"/g) || []).length;
console.log(`50 Products -> Generated ${p50Count} A4 Page(s)`);
assert(p50Count >= 3 && p50Count <= 4, '50 products must cleanly paginate into 3 or 4 A4 pages');
assert(html50.includes(`પેજ ${p50Count} of ${p50Count}`), `Must include page ${p50Count} of ${p50Count}`);
console.log('✓ 50 Products test passed (multi-page A4 pagination verified)');

console.log('====================================================');
console.log('🎉 ALL A4 MULTI-PAGE INVOICE TESTS PASSED PERFECTLY!');
console.log('====================================================');
