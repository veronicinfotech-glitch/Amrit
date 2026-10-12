const assert = require('assert');
const RateEngine = require('../services/rateEngine');
const PdfService = require('../services/pdfService');
const db = require('../db/db');

async function runAllTests() {
  console.log('🧪 Starting Swat Milk Report Automated Test Suite...\n');

  // Test 1: Rate Engine Calculation
  console.log('Test 1: Testing Rate Calculation Engine...');
  const cowChart = RateEngine.getActiveRateChart(1, 'cow');
  assert(cowChart !== null, 'Active cow rate chart should be found');
  
  // Test slab: Fat 4.2, SNF 8.5 -> should match 4.0-4.4 slab
  const cowRate = RateEngine.calculateRate(cowChart, 4.2, 8.5);
  console.log(`  -> Cow Milk Rate for Fat 4.2, SNF 8.5: Rs. ${cowRate}/L`);
  assert(cowRate > 35 && cowRate < 60, 'Cow rate must be within realistic slab bounds');

  const cowAmount = RateEngine.calculateAmount(12.5, cowRate);
  console.log(`  -> 12.5 Litres at Rs. ${cowRate}/L = Rs. ${cowAmount}`);
  assert.strictEqual(cowAmount, Math.round(12.5 * cowRate * 100) / 100, 'Amount must be precise product');

  // Test 2: SNF from CLR Formula
  console.log('\nTest 2: Testing CLR to SNF Formula...');
  // SNF = (CLR/4) + (Fat * 0.2) + 0.36 -> for CLR=28, Fat=4.0 -> (7) + (0.8) + 0.36 = 8.16
  const calcSnf = RateEngine.calculateSnfFromClr(4.0, 28);
  console.log(`  -> CLR 28.0 with Fat 4.0% = SNF ${calcSnf}%`);
  assert.strictEqual(calcSnf, 8.16, 'SNF calculation from CLR must be 8.16');

  // Test 3: Relational Member Query
  console.log('\nTest 3: Testing Relational Member Query & IDs...');
  const member = db.get('SELECT * FROM members WHERE member_code = ?', ['SWAT-0001']);
  assert(member !== null, 'Member SWAT-0001 must exist');
  assert.strictEqual(member.full_name, 'Rajeshbhai Patel');
  console.log(`  -> Member SWAT-0001: ${member.full_name} (${member.village})`);

  // Test 4: Collection Insertion & Trigger Check
  console.log('\nTest 4: Testing Milk Collection Entry...');
  const initialCount = db.get('SELECT COUNT(*) as count FROM milk_collections').count;
  const insertRes = db.run(`
    INSERT INTO milk_collections (
      center_id, member_id, member_code, collection_date, collection_time,
      session, milk_type, quantity, fat, snf, rate, amount, operator_id, operator_name
    ) VALUES (1, ?, 'SWAT-0001', '2026-09-23', '07:15', 'morning', 'cow', 15.0, 4.2, 8.5, ?, ?, 1, 'Admin')
  `, [member.id, cowRate, RateEngine.calculateAmount(15.0, cowRate)]);
  
  assert(insertRes.lastInsertRowid > 0, 'Collection record should insert');
  const afterCount = db.get('SELECT COUNT(*) as count FROM milk_collections').count;
  assert.strictEqual(afterCount, initialCount + 1, 'Count must increase by 1');
  console.log(`  -> Successfully inserted collection record ID: ${insertRes.lastInsertRowid}`);

  // Test 5: PDF Generation
  console.log('\nTest 5: Testing PDF Generation Engine...');
  const center = db.get('SELECT * FROM milk_centers WHERE id = 1');
  const collection = db.get('SELECT * FROM milk_collections WHERE id = ?', [insertRes.lastInsertRowid]);
  const pdfBuffer = await PdfService.generateCollectionReceipt(collection, center, member);
  assert(Buffer.isBuffer(pdfBuffer), 'Receipt PDF must return a valid binary buffer');
  assert(pdfBuffer.length > 500, 'Receipt PDF buffer must not be empty');
  console.log(`  -> Generated Receipt PDF binary: ${pdfBuffer.length} bytes`);

  // Member Statement PDF
  const statementBuffer = await PdfService.generateMemberStatement(member, center, [collection], [], null, '2026-09-01', '2026-09-30');
  assert(Buffer.isBuffer(statementBuffer), 'Statement PDF must return a valid binary buffer');
  assert(statementBuffer.length > 1000, 'Statement PDF buffer must not be empty');
  console.log(`  -> Generated Statement Passbook PDF: ${statementBuffer.length} bytes`);

  console.log('\n===========================================================');
  console.log(' ✅ ALL TEST CASES PASSED SUCCESSFULLY (100%)');
  console.log('===========================================================');
}

runAllTests().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
