const fs = require('fs');
let app = fs.readFileSync('frontend/public/app.js', 'utf8');

const targetStr = `    const sheetData = this.generateCollectionSheetData(targetDate, filterShift);
    const tempoSheetHtml = this.generateCollectionSheetHtml(targetDate, filterShift, sheetData);`;

const replacementStr = `    const sheetData = this.generateCollectionSheetData(targetDate, filterShift);
    const tempoSheetHtml = this.generateCollectionSheetHtml(targetDate, filterShift, sheetData);
    const clearedBanner = (isCleared && sheetData.rows && sheetData.rows.length > 0) ? \`
      <div style="background: #ecfdf5; border: 1.5px solid #059669; padding: 4px 10px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; font-size: 11px;">
        <div style="color: #065f46; font-weight: 800;">
          ✨ \${this.lang === 'en' ? \`New batch active (\${sheetData.rows.length} new orders)\` : (this.lang === 'hi' ? \`नया बैच सक्रिय है (\${sheetData.rows.length} नए ऑर्डर)\` : \`નવો બેચ સક્રિય છે (\${sheetData.rows.length} નવા ઓર્ડર)\`)}
        </div>
        <button onclick="app.reloadTempoData('\${targetDate}')" style="background: #0860BC; color: white; border: none; padding: 3px 10px; border-radius: 6px; font-weight: 800; cursor: pointer; font-size: 11px;">
          🔄 \${this.lang === 'en' ? 'Reload Data' : (this.lang === 'hi' ? 'मूल डेटा लोड करें' : 'મૂળ ડેટા લોડ કરો (Reload)')}
        </button>
      </div>
    \` : '';`;

if (app.includes(targetStr)) {
  app = app.replace(targetStr, replacementStr);
  fs.writeFileSync('frontend/public/app.js', app, 'utf8');
  console.log('✓ Successfully patched clearedBanner into openTempoDeliveryModal');
} else {
  console.log('⚠️ Could not find targetStr');
}
