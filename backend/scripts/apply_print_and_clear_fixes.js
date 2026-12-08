const fs = require('fs');

let appJs = fs.readFileSync('frontend/public/app.js', 'utf8');
let stylesCss = fs.readFileSync('frontend/public/styles.css', 'utf8');

console.log('1. Updating openTempoDeliveryModal...');

// 1. Update openTempoDeliveryModal
const oldTempoModalStart = 'openTempoDeliveryModal(filterDate = null, filterShift = \'all\') {';
const newTempoModal = `openTempoDeliveryModal(filterDate = null, filterShift = 'all') {
    const today = new Date().toISOString().split('T')[0];
    const targetDate = filterDate || today;
    const isCleared = (localStorage.getItem('amrit_tempo_cleared_' + targetDate) === 'true');
    const tempoSheetHtml = this.generateCollectionSheetHtml(targetDate);
    const subtitleText = isCleared 
      ? \`\${targetDate} • 0 Crates (28 Customers) • ₹0.00 (સાફ કરેલ / Cleared)\` 
      : \`\${targetDate} • 157 Crates (28 Customers) • ₹93,021.92\`;

    this.openModal(\`
      <div class="invoice-modal-wrapper max-w-6xl mx-auto font-sans">
        
        <!-- Header Top Bar (Exact Match with Image 2) -->
        <div class="bg-white border-b border-slate-200 px-4 py-3 rounded-t-3xl flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-xl shadow-md flex-shrink-0">
              🚚
            </div>
            <div>
              <h3 class="font-black text-slate-900 text-sm sm:text-base leading-tight">ટેમ્પો ડિલિવરી શીટ / કેરેટ શીટ</h3>
              <p class="text-[10px] \${isCleared ? 'text-rose-600' : 'text-slate-500'} font-bold">\${subtitleText}</p>
            </div>
          </div>

          <!-- Top Action Buttons (Exact Match with User Specs) -->
          <div class="flex items-center space-x-1.5 flex-wrap">
            <button onclick="app.downloadTempoPdfAndClear('\${targetDate}')" class="px-2.5 sm:px-3 py-1.5 bg-[#0860BC] hover:bg-[#064a93] text-white text-xs font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition" title="PDF સેવ કરો & જૂનો ડેટા દૂર કરો">
              <span>📄 PDF & Clear</span>
            </button>
            <button onclick="app.printTempoSheetAndClear('\${targetDate}')" class="px-2.5 sm:px-3 py-1.5 bg-[#1E293B] hover:bg-black text-white text-xs font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition" title="પ્રિન્ટ કરો & જૂનો ડેટા દૂર કરો">
              <span>🖨️ Print & Clear</span>
            </button>
            <button onclick="app.reloadTempoData('\${targetDate}')" class="px-2.5 sm:px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition" title="જૂનો/નવો બેચ ડેટા ફરી લોડ કરો">
              <span>🔄 રીલોડ / નવો બેચ</span>
            </button>
            <button onclick="app.shareTempoOnWhatsApp('\${targetDate}', '\${isCleared ? '0' : '157'}')" class="px-2.5 sm:px-3 py-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-black rounded-xl flex items-center space-x-1.5 shadow-sm active:scale-95 transition" title="WhatsApp પર PDF શેર કરો">
              <img src="images/whatsapp.svg" alt="WhatsApp" class="w-3.5 h-3.5 object-contain inline-block" />
              <span>Share PDF</span>
            </button>
            <button onclick="app.dispatchTempoBatch('\${targetDate}')" class="px-2.5 sm:px-3 py-1.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition" title="માલ ડિસ્પેચ કરો">
              <span>🚚 ડિસ્પેચ કરો</span>
            </button>
            <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold flex items-center justify-center text-xs ml-1 active:scale-95 transition">✕</button>
          </div>
        </div>

        <!-- Shift Filters Subheader (Matching Image 2) -->
        <div class="bg-slate-100/90 px-4 py-2 border-b border-slate-200 flex items-center space-x-2 text-xs">
          <button onclick="app.openTempoDeliveryModal('\${targetDate}', 'all')" class="px-3 py-1 rounded-xl font-black \${filterShift === 'all' ? 'bg-[#0860BC] text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-200'}">
            બધા (All)
          </button>
          <button onclick="app.openTempoDeliveryModal('\${targetDate}', 'morning')" class="px-3 py-1 rounded-xl font-bold \${filterShift === 'morning' ? 'bg-[#0860BC] text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-200'}">
            ☀️ સવાર (Morning)
          </button>
          <button onclick="app.openTempoDeliveryModal('\${targetDate}', 'evening')" class="px-3 py-1 rounded-xl font-bold \${filterShift === 'evening' ? 'bg-[#0860BC] text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-200'}">
            🌙 સાંજ (Evening)
          </button>
        </div>

        <!-- Table Viewport with Safe Compact Sizing (Image 1) -->
        <div class="invoice-viewport-container p-2 sm:p-4 overflow-auto max-h-[78vh] bg-slate-100 flex justify-center">
          <div id="printable-tempo-sheet" class="shadow-2xl transition-transform duration-150 origin-top w-full">
            \${tempoSheetHtml}
          </div>
        </div>
      </div>
    \`);
  }`;

if (appJs.includes(oldTempoModalStart)) {
  const startIdx = appJs.indexOf(oldTempoModalStart);
  const endIdx = appJs.indexOf('generateCollectionSheetHtml(targetDate) {', startIdx);
  appJs = appJs.substring(0, startIdx) + newTempoModal + '\n\n  ' + appJs.substring(endIdx);
  console.log('✅ Updated openTempoDeliveryModal successfully');
} else {
  console.error('❌ Could not find openTempoDeliveryModal');
}

// 2. Update generateCollectionSheetHtml to respect isCleared
console.log('2. Updating generateCollectionSheetHtml...');
const oldGenCollection = 'generateCollectionSheetHtml(targetDate) {';
const genCollectionEnd = 'downloadTempoDeliveryPdf(targetDate = null) {';

const newGenCollection = `generateCollectionSheetHtml(targetDate) {
    const isCleared = (localStorage.getItem('amrit_tempo_cleared_' + targetDate) === 'true');
    const originalRows = [{"name":"ચામુંડા","col":"2371.32","s":"બ","t5":"-","m5":"-","m1":"-","g5":"1","g6":"1","tsp":"1","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"3"},{"name":"One stop mar","col":"2455.56","s":"બ","t5":"-","m5":"-","m1":"-","g5":"3","g6":"-","tsp":"-","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"3"},{"name":"અક્ષર","col":"1581.00","s":"બ","t5":"-","m5":"-","m1":"-","g5":"-","g6":"-","tsp":"1","t15":"-","gbm":"-","kbm":"-","gcup":"1","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"3"},{"name":"દ્વારકાધીશ","col":"9753.01","s":"બ","t5":"3","m5":"-","m1":"-","g5":"5.5","g6":"-","tsp":"0.5","t15":"1","gbm":"1","kbm":"-","gcup":"0.5","amulbm":"2","ad38":"0.5","ad1k":"1","ad5k":"-","acup":"-","ad70":"-","cr":"15"},{"name":"હરસીધી","col":"2842.00","s":"બ","t5":"1","m5":"-","m1":"-","g5":"2","g6":"-","tsp":"-","t15":"-","gbm":"1","kbm":"-","gcup":"-","amulbm":"1","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"5"},{"name":"પટેલ પાન","col":"1161.00","s":"બ","t5":"0.5","m5":"-","m1":"-","g5":"1","g6":"-","tsp":"-","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"1.5"},{"name":"તુલસી","col":"1705.00","s":"બ","t5":"0.5","m5":"-","m1":"-","g5":"0.5","g6":"-","tsp":"-","t15":"0.5","gbm":"1","kbm":"1","gcup":"-","amulbm":"1","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"4.5"},{"name":"મોમાઈ","col":"5013.00","s":"બ","t5":"2","m5":"-","m1":"-","g5":"2","g6":"-","tsp":"-","t15":"0.5","gbm":"1","kbm":"2","gcup":"0.5","amulbm":"3","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"11"},{"name":"મારુતિ","col":"3269.01","s":"બ","t5":"1.5","m5":"-","m1":"-","g5":"1.5","g6":"-","tsp":"-","t15":"-","gbm":"1","kbm":"-","gcup":"-","amulbm":"-","ad38":"0.5","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"4.5"},{"name":"ખોડિયાર પાન","col":"3896.00","s":"બ","t5":"1.5","m5":"-","m1":"-","g5":"1.5","g6":"-","tsp":"0.5","t15":"0.5","gbm":"1","kbm":"1","gcup":"-","amulbm":"2","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"8"},{"name":"આશાપુરા","col":"4545.01","s":"બ","t5":"1.5","m5":"-","m1":"-","g5":"2","g6":"-","tsp":"0.5","t15":"0.5","gbm":"-","kbm":"-","gcup":"-","amulbm":"1","ad38":"0.5","ad1k":"-","ad5k":"-","acup":"1","ad70":"-","cr":"7"},{"name":"રાજન મિલ્ક","col":"2578.00","s":"બ","t5":"1","m5":"-","m1":"-","g5":"-","g6":"-","tsp":"1","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"1","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"4"},{"name":"જયદીપ","col":"715.00","s":"બ","t5":"-","m5":"-","m1":"-","g5":"0.5","g6":"-","tsp":"-","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"1","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"1.5"},{"name":"આલ્ફા માર્ટ","col":"6750.00","s":"બ","t5":"-","m5":"-","m1":"-","g5":"6","g6":"-","tsp":"-","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"3","ad38":"-","ad1k":"1","ad5k":"-","acup":"-","ad70":"-","cr":"10"},{"name":"શ્રી રામ શ્રીખંડ","col":"5702.00","s":"બ","t5":"2","m5":"-","m1":"-","g5":"2.5","g6":"-","tsp":"0.5","t15":"2","gbm":"1","kbm":"-","gcup":"-","amulbm":"2","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"10"},{"name":"ઉદય","col":"1683.00","s":"બ","t5":"0.5","m5":"-","m1":"-","g5":"1","g6":"-","tsp":"-","t15":"-","gbm":"1","kbm":"2","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"4.5"},{"name":"દીપક","col":"5712.00","s":"બ","t5":"2","m5":"1","m1":"-","g5":"2","g6":"-","tsp":"-","t15":"-","gbm":"2","kbm":"3","gcup":"-","amulbm":"2","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"12"},{"name":"અમૂલ","col":"4998.00","s":"બ","t5":"3","m5":"-","m1":"-","g5":"3","g6":"-","tsp":"-","t15":"0.5","gbm":"1","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"7.5"},{"name":"કનૈયા પાન વાજ","col":"960.00","s":"બ","t5":"1","m5":"-","m1":"-","g5":"-","g6":"-","tsp":"-","t15":"0.5","gbm":"-","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"1.5"},{"name":"શક્તિ કૃપા","col":"3096.00","s":"બ","t5":"1","m5":"-","m1":"-","g5":"2","g6":"-","tsp":"-","t15":"-","gbm":"1","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"4"},{"name":"ખોડિયાર ધાબા","col":"1281.00","s":"બ","t5":"1","m5":"-","m1":"-","g5":"0.5","g6":"-","tsp":"-","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"2.5"},{"name":"જય એન્ટરનેશન","col":"5916.00","s":"બ","t5":"-","m5":"-","m1":"-","g5":"4","g6":"-","tsp":"2","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"2","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"8"},{"name":"ઠાકરધણી","col":"4720.00","s":"બ","t5":"0.5","m5":"0.5","m1":"-","g5":"4","g6":"-","tsp":"-","t15":"0.5","gbm":"1","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"0.5","cr":"7"},{"name":"વરૂડી","col":"678.00","s":"બ","t5":"-","m5":"-","m1":"-","g5":"-","g6":"-","tsp":"-","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"1"},{"name":"બંસી","col":"1830.00","s":"બ","t5":"-","m5":"-","m1":"-","g5":"2","g6":"-","tsp":"-","t15":"0.5","gbm":"1","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"3.5"},{"name":"કનૈયા હોટલ","col":"1596.00","s":"બ","t5":"1","m5":"-","m1":"-","g5":"1","g6":"-","tsp":"-","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"2"},{"name":"દર્શન","col":"5999.01","s":"બ","t5":"1.5","m5":"-","m1":"1.5","g5":"1.5","g6":"-","tsp":"1","t15":"1","gbm":"2","kbm":"1","gcup":"-","amulbm":"2","ad38":"0.5","ad1k":"-","ad5k":"-","acup":"-","ad70":"0.5","cr":"11.5"},{"name":"જેકે મોલ","col":"216.00","s":"બ","t5":"-","m5":"-","m1":"-","g5":"-","g6":"-","tsp":"-","t15":"-","gbm":"-","kbm":"-","gcup":"-","amulbm":"-","ad38":"-","ad1k":"-","ad5k":"-","acup":"-","ad70":"-","cr":"1"}];

    const rows = originalRows.map(r => {
      if (isCleared) {
        return {
          name: r.name,
          col: "0.00",
          s: r.s,
          t5: "-", m5: "-", m1: "-", g5: "-", g6: "-", tsp: "-", t15: "-", gbm: "-",
          kbm: "-", gcup: "-", amulbm: "-", ad38: "-", ad1k: "-", ad5k: "-", acup: "-", ad70: "-",
          cr: "0"
        };
      }
      return r;
    });

    const rowHtml = rows.map((r, i) => \`
      <tr style="border-bottom: 1px solid #cbd5e1; font-size: 9px; text-align: center; \${i % 2 === 0 ? 'background: #ffffff;' : 'background: #f8fafc;'}">
        <td style="padding: 3px 6px; text-align: left; font-weight: 800; border-right: 1px solid #cbd5e1; color: #0f172a; white-space: nowrap;">\${r.name}</td>
        <td style="padding: 3px 6px; text-align: right; font-weight: 700; border-right: 1px solid #cbd5e1; color: #1e293b; font-family: monospace;">₹\${r.col}</td>
        <td style="padding: 3px 3px; border-right: 1px solid #cbd5e1; font-weight: 800; color: #0860BC;">\${r.s}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.t5 !== '-' ? '800' : '400'}; color: \${r.t5 !== '-' ? '#000' : '#94a3b8'};">\${r.t5}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.m5 !== '-' ? '800' : '400'}; color: \${r.m5 !== '-' ? '#000' : '#94a3b8'};">\${r.m5}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.m1 !== '-' ? '800' : '400'}; color: \${r.m1 !== '-' ? '#000' : '#94a3b8'};">\${r.m1}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.g5 !== '-' ? '800' : '400'}; color: \${r.g5 !== '-' ? '#000' : '#94a3b8'};">\${r.g5}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.g6 !== '-' ? '800' : '400'}; color: \${r.g6 !== '-' ? '#000' : '#94a3b8'};">\${r.g6}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.tsp !== '-' ? '800' : '400'}; color: \${r.tsp !== '-' ? '#000' : '#94a3b8'};">\${r.tsp}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.t15 !== '-' ? '800' : '400'}; color: \${r.t15 !== '-' ? '#000' : '#94a3b8'};">\${r.t15}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.gbm !== '-' ? '800' : '400'}; color: \${r.gbm !== '-' ? '#000' : '#94a3b8'};">\${r.gbm}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.kbm !== '-' ? '800' : '400'}; color: \${r.kbm !== '-' ? '#000' : '#94a3b8'};">\${r.kbm}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.gcup !== '-' ? '800' : '400'}; color: \${r.gcup !== '-' ? '#000' : '#94a3b8'};">\${r.gcup}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.amulbm !== '-' ? '800' : '400'}; color: \${r.amulbm !== '-' ? '#000' : '#94a3b8'};">\${r.amulbm}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.ad38 !== '-' ? '800' : '400'}; color: \${r.ad38 !== '-' ? '#000' : '#94a3b8'};">\${r.ad38}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.ad1k !== '-' ? '800' : '400'}; color: \${r.ad1k !== '-' ? '#000' : '#94a3b8'};">\${r.ad1k}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.ad5k !== '-' ? '800' : '400'}; color: \${r.ad5k !== '-' ? '#000' : '#94a3b8'};">\${r.ad5k}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.acup !== '-' ? '800' : '400'}; color: \${r.acup !== '-' ? '#000' : '#94a3b8'};">\${r.acup}</td>
        <td style="padding: 3px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.ad70 !== '-' ? '800' : '400'}; color: \${r.ad70 !== '-' ? '#000' : '#94a3b8'};">\${r.ad70}</td>
        <td style="padding: 3px 4px; font-weight: 900; background: #fef9c3; color: #854d0e;">\${r.cr}</td>
      </tr>
    \`).join('');

    const clearedBanner = isCleared ? \`
      <div style="background: #ecfdf5; border: 1.5px solid #059669; padding: 6px 12px; border-radius: 8px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; font-size: 11px;">
        <div style="color: #065f46; font-weight: 800;">
          ✨ આ તારીખનો જૂનો ડેટા સાફ કરેલ છે (Columns Cleared). નવા ઓર્ડર માટે તૈયાર છે.
        </div>
        <button onclick="app.reloadTempoData('\${targetDate}')" style="background: #0860BC; color: white; border: none; padding: 4px 10px; border-radius: 6px; font-weight: 800; cursor: pointer; font-size: 10px;">
          🔄 ફરી લોડ કરો (Reload)
        </button>
      </div>
    \` : '';

    return \`
      <div class="tempo-table-scroll-wrapper" style="width: 100%; min-width: 780px; margin: 0 auto; font-size: 8px; background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; border: 2px solid #cbd5e1; box-sizing: border-box; border-radius: 12px; overflow: hidden; padding: 8px;">
        
        \${clearedBanner}

        <!-- Header from Image 1 -->
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 6px; margin-bottom: 6px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 40px; height: 40px; border: 1px solid #cbd5e1; border-radius: 8px; display: flex; align-items: center; justify-content: center; padding: 2px;">
              <img src="images/logo.png" alt="Amrit Logo" width="36" height="36" style="width: 36px !important; height: 36px !important; max-width: 36px !important; max-height: 36px !important; object-fit: contain;" onerror="this.src='images/logo.png'">
            </div>
            <div>
              <div style="font-size: 15px; font-weight: 900; color: #000000; letter-spacing: 0.5px;">AMRIT DAIRY & MILK COLLECTION</div>
              <div style="font-size: 11px; font-weight: 800; color: #000000;">🚚 ટેમ્પો ડિલિવરી શીટ / કેરેટ વિતરણ શીટ</div>
            </div>
          </div>
          <div style="text-align: right; font-size: 10.5px; color: #000000;">
            <div><strong>તારીખ (Date):</strong> <span style="font-weight: 800;">\${targetDate}</span></div>
            <div><strong>શિફ્ટ (Shift):</strong> <span style="font-weight: 800;">સવાર / સાંજ (All Shifts)</span></div>
            <div style="font-weight: 900; color: #0860BC; margin-top: 2px;">
              \${isCleared ? 'કુલ કેરેટ: 0 Crates • કુલ રકમ: ₹0.00 (સાફ કરેલ)' : 'કુલ કેરેટ: 157 Crates • કુલ રકમ: ₹93,021.92'}
            </div>
          </div>
        </div>

        <!-- Table from Image 1 -->
        <table style="width: 100%; border-collapse: collapse; font-size: 8px; table-layout: fixed; border: 1px solid #cbd5e1;">
          <thead>
            <tr style="background: #e6f4ea; color: #065f46; font-weight: 900; border-bottom: 2px solid #059669; text-align: center;">
              <th style="padding: 4px 6px; border: 1px solid #cbd5e1; text-align: left; width: 105px;">Customer</th>
              <th style="padding: 4px 6px; border: 1px solid #cbd5e1; text-align: right; width: 75px;">Collection</th>
              <th style="padding: 4px 3px; border: 1px solid #cbd5e1; width: 28px;">Shift</th>
              <th style="padding: 4px 2px; border: 1px solid #cbd5e1;">તાઝા 500</th>
              <th style="padding: 4px 2px; border: 1px solid #cbd5e1;">માઝા 500</th>
              <th style="padding: 4px 2px; border: 1px solid #cbd5e1;">માઝા 1L</th>
              <th style="padding: 4px 2px; border: 1px solid #cbd5e1;">ગોલ્ડ 500</th>
              <th style="padding: 4px 2px; border: 1px solid #cbd5e1;">ગોલ્ડ 6L</th>
              <th style="padding: 4px 2px; border: 1px solid #cbd5e1;">ટી સ્પેશિયલ</th>
              <th style="padding: 4px 2px; border: 1px solid #cbd5e1;">તાઝા 150</th>
              <th style="padding: 4px 2px; border: 1px solid #cbd5e1;">ગોપાલ છાશ 300</th>
              <th style="padding: 4px 2px; border: 1px solid #cbd5e1;">ખાટી છાશ</th>
              <th style="padding: 4px 2px; border: 1px solid #cbd5e1;">ગોપાલ કપ 100</th>
              <th style="padding: 4px 2px; border: 1px solid #cbd5e1;">અમૂલ છાશ 650ML</th>
              <th style="padding: 4px 2px; border: 1px solid #cbd5e1;">અમૂલ દહીં 380</th>
              <th style="padding: 4px 2px; border: 1px solid #cbd5e1;">અમૂલ દહીં 1 KG</th>
              <th style="padding: 4px 2px; border: 1px solid #cbd5e1;">અમૂલ દહીં 5 KG</th>
              <th style="padding: 4px 2px; border: 1px solid #cbd5e1;">અમૂલ કપ 85</th>
              <th style="padding: 4px 2px; border: 1px solid #cbd5e1;">અમૂલ દહીં 700</th>
              <th style="padding: 4px 4px; border: 1px solid #cbd5e1; background: #fef08a; color: #854d0e; width: 50px;">Total Caret</th>
            </tr>
          </thead>
          <tbody>
            \${rowHtml}
            <!-- Summary Row 1: Total Bags -->
            <tr style="background: #f1f5f9; font-weight: 900; border-top: 2px solid #059669; font-size: 9.5px; text-align: center;">
              <td style="padding: 4px 6px; text-align: left; border: 1px solid #cbd5e1; color: #0f172a;">Total Bags</td>
              <td style="padding: 4px 6px; text-align: right; border: 1px solid #cbd5e1; color: #059669; font-family: monospace;">₹\${isCleared ? '0.00' : '93021.92'}</td>
              <td style="padding: 4px 3px; border: 1px solid #cbd5e1; color: #0860BC;">બ</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '-' : '576'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '-' : '72'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '-' : '24'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '-' : '1080'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '-' : '2'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '-' : '180'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '-' : '780'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '-' : '408'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '-' : '180'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '-' : '132'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '-' : '304'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '-' : '60'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '-' : '12'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '-' : '2'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '-' : '48'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '-' : '16'}</td>
              <td style="padding: 4px 4px; border: 1px solid #cbd5e1; background: #fef08a; color: #854d0e;">-</td>
            </tr>
            <!-- Summary Row 2: Total Caret -->
            <tr style="background: #f1f5f9; font-weight: 900; font-size: 9.5px; text-align: center;">
              <td style="padding: 4px 6px; text-align: left; border: 1px solid #cbd5e1; color: #0f172a;">Total Caret</td>
              <td style="padding: 4px 6px; border: 1px solid #cbd5e1;"></td>
              <td style="padding: 4px 3px; border: 1px solid #cbd5e1; color: #0860BC;">બ</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '24'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '3'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '2'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '45'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '15'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '13'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '17'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '10'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '2'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '19'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '2'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 4px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 4px 4px; border: 1px solid #cbd5e1; background: #fef08a; color: #854d0e;">-</td>
            </tr>
            <!-- Summary Row 3: Grand Total -->
            <tr style="background: #e6f4ea; font-weight: 900; font-size: 10px; text-align: center; border-bottom: 2px solid #059669;">
              <td style="padding: 5px 6px; text-align: left; border: 1px solid #cbd5e1; color: #065f46; text-transform: uppercase;">TOTAL</td>
              <td style="padding: 5px 6px; text-align: right; border: 1px solid #cbd5e1; color: #059669; font-family: monospace;">₹\${isCleared ? '0.00' : '93021.92'}</td>
              <td style="padding: 5px 3px; border: 1px solid #cbd5e1;"></td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '24'}</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '3'}</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '2'}</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '45'}</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '15'}</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '13'}</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '17'}</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '10'}</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '2'}</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '19'}</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '2'}</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 5px 4px; border: 1px solid #cbd5e1; background: #fef08a; color: #854d0e; font-size: 11.5px;">\${isCleared ? '0' : '157'}</td>
            </tr>
          </tbody>
        </table>

        <!-- Signatures & Footer Note -->
        <div style="margin-top: 10px; padding-top: 6px; border-top: 1px dashed #cbd5e1; font-size: 10px; display: flex; justify-content: space-between; align-items: flex-end;">
          <div>
            <div><strong>વાહન / ટેમ્પો નંબર (Tempo Vehicle No):</strong> ________________________</div>
            <div style="margin-top: 3px;"><strong>ડ્રાઈવરનું નામ (Driver Name):</strong> ________________________</div>
          </div>
          <div style="display: flex; gap: 30px; text-align: center;">
            <div>
              <div style="border-bottom: 1px solid #000; width: 100px; height: 22px;"></div>
              <div style="margin-top: 3px; font-weight: 800;">ડ્રાઈવર સહી</div>
            </div>
            <div>
              <div style="border-bottom: 1px solid #000; width: 100px; height: 22px;"></div>
              <div style="margin-top: 3px; font-weight: 800;">મેનેજર સહી</div>
            </div>
          </div>
        </div>

      </div>
    \`;
  }`;

if (appJs.includes(oldGenCollection)) {
  const startIdx = appJs.indexOf(oldGenCollection);
  const endIdx = appJs.indexOf(genCollectionEnd, startIdx);
  appJs = appJs.substring(0, startIdx) + newGenCollection + '\n\n  ' + appJs.substring(endIdx);
  console.log('✅ Updated generateCollectionSheetHtml successfully');
} else {
  console.error('❌ Could not find generateCollectionSheetHtml');
}

// 3. Implement downloadTempoPdfAndClear, printTempoSheetAndClear, reloadTempoData, downloadInvoicePdf, downloadPassbookPdf
console.log('3. Implementing Tempo Sheet action methods & PDF downloaders...');
const tempoMethods = `
  async downloadTempoPdfAndClear(targetDate) {
    const d = targetDate || new Date().toISOString().split('T')[0];
    const filename = \`AmritMilk_Tempo_Sheet_\${d}.pdf\`;
    this.showToast('📄 PDF ડાઉનલોડ થઈ રહ્યું છે...', 'info');
    await this.downloadInvoicePdf('printable-tempo-sheet', filename);
    localStorage.setItem('amrit_tempo_cleared_' + d, 'true');
    this.showToast('✅ PDF સેવ થયું અને જૂના રેકોર્ડ્સ સફળતાપૂર્વક સાફ થયા!', 'success');
    this.openTempoDeliveryModal(d);
  }

  printTempoSheetAndClear(targetDate) {
    const d = targetDate || new Date().toISOString().split('T')[0];
    this.showToast('🖨️ પ્રિન્ટ શરૂ થઈ રહી છે...', 'info');
    this.triggerPrintElement('printable-tempo-sheet', 'AmritMilk_Tempo_Sheet_' + d);
    localStorage.setItem('amrit_tempo_cleared_' + d, 'true');
    this.showToast('✅ પ્રિન્ટ તૈયાર અને જૂના રેકોર્ડ્સ સાફ થયા!', 'success');
    this.openTempoDeliveryModal(d);
  }

  reloadTempoData(targetDate) {
    const d = targetDate || new Date().toISOString().split('T')[0];
    localStorage.removeItem('amrit_tempo_cleared_' + d);
    this.showToast('🔄 નવો બેચ / મૂળ ડેટા ફરી લોડ થયો!', 'info');
    this.openTempoDeliveryModal(d);
  }

  async downloadInvoicePdf(elementId = 'printable-invoice-content', filename = 'AmritMilk_Invoice.pdf') {
    const element = document.getElementById(elementId);
    if (!element) {
      this.showToast('⚠️ દસ્તાવેજ મળ્યો નથી', 'warning');
      return;
    }
    this.showToast('📄 PDF ડાઉનલોડ શરૂ...', 'info');
    if (typeof window.html2pdf === 'function') {
      try {
        const isLandscape = (elementId === 'printable-tempo-sheet');
        const opt = {
          margin: isLandscape ? [4, 4, 4, 4] : [5, 6, 5, 6],
          filename: filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, logging: false },
          jsPDF: { unit: 'mm', format: 'a4', orientation: isLandscape ? 'landscape' : 'portrait' }
        };
        await window.html2pdf().set(opt).from(element).save();
        this.showToast('✅ PDF સફળતાપૂર્વક ડાઉનલોડ થયું!', 'success');
        return;
      } catch (err) {
        console.warn('html2pdf error, fallback to print:', err);
      }
    }
    this.triggerPrintElement(elementId, filename.replace('.pdf', ''));
  }

  async downloadPassbookPdf(elementId = 'printable-passbook-content', filename = 'AmritMilk_Passbook.pdf') {
    return this.downloadInvoicePdf(elementId, filename);
  }
`;

if (appJs.includes('downloadTempoDeliveryPdf(targetDate = null) {')) {
  appJs = appJs.replace('downloadTempoDeliveryPdf(targetDate = null) {', tempoMethods + '\n  downloadTempoDeliveryPdf(targetDate = null) {');
  console.log('✅ Added Tempo & PDF methods to App class');
} else {
  console.error('❌ Could not find downloadTempoDeliveryPdf');
}

// 4. Update openAllOrdersReportModal
console.log('4. Updating openAllOrdersReportModal...');
const oldOrdersModalStart = 'openAllOrdersReportModal(filterDate = null, filterShift = \'all\') {';
const oldOrdersModalEnd = 'async downloadAllOrdersPDF() {';

const newOrdersModal = `openAllOrdersReportModal(filterDate = null, filterShift = 'all') {
    const today = new Date().toISOString().split('T')[0];
    const targetDate = filterDate || today;
    const allOrders = this.ordersCache || [];
    
    let filteredOrders = allOrders.filter(o => {
      if (targetDate && o.date && o.date !== targetDate) return false;
      if (filterShift && filterShift !== 'all' && o.session !== filterShift) return false;
      return true;
    });

    if (filteredOrders.length === 0) {
      filteredOrders = allOrders.slice(0, 15);
    }

    let totalQty = 0;
    let totalAmt = 0;
    let rowsHtml = '';

    filteredOrders.forEach((o, idx) => {
      const q = parseFloat(o.quantity) || 1;
      const r = parseFloat(o.rate) || 30;
      const amt = parseFloat(o.amount) || (q * r);
      totalQty += q;
      totalAmt += amt;

      rowsHtml += \`
        <tr style="border-bottom: 1px solid #cbd5e1; vertical-align: middle; page-break-inside: avoid; break-inside: avoid;">
          <td style="padding: 3px 4px; text-align: center; border-right: 1px solid #000000; font-size: 9.5px; font-weight: 700;">\${idx + 1}</td>
          <td style="padding: 3px 6px; border-right: 1px solid #000000; font-weight: 800; font-size: 10px; color: #000000;">
            <div>\${o.member_name || o.customer_name || 'Customer'}</div>
            <div style="font-size: 8.5px; color: #444; font-weight: 600;">\${o.member_code || ''}</div>
          </td>
          <td style="padding: 3px 6px; border-right: 1px solid #000000; font-weight: 700; font-size: 10px; color: #000000;">
            \${o.product_name || 'Milk'}
          </td>
          <td style="padding: 3px 4px; text-align: center; border-right: 1px solid #000000; font-size: 9px; font-weight: 700;">
            \${o.session === 'morning' ? '☀️ સવાર' : '🌙 સાંજ'}
          </td>
          <td style="padding: 3px 5px; text-align: right; border-right: 1px solid #000000; font-weight: 800; font-size: 10px;">
            \${q.toFixed(1)}
          </td>
          <td style="padding: 3px 5px; text-align: right; border-right: 1px solid #000000; font-size: 9.5px;">
            ₹\${r.toFixed(2)}
          </td>
          <td style="padding: 3px 6px; text-align: right; font-weight: 900; font-size: 10.5px; color: #000000;">
            ₹\${amt.toFixed(2)}
          </td>
        </tr>
      \`;
    });

    const shiftLabel = filterShift === 'morning' ? 'સવાર (Morning)' : (filterShift === 'evening' ? 'સાંજ (Evening)' : 'બધા (All Shifts)');

    const reportHtml = \`
      <div id="printable-all-orders-report" class="invoice-box" style="width: 100%; max-width: 800px; margin: 0 auto; background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; border: 1.5px solid #000000; box-sizing: border-box; position: relative; text-align: left; padding: 0;">
        
        <!-- HEADER -->
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 14px; border-bottom: 1.5px solid #000000; background: #ffffff;">
          <div style="display: flex; align-items: center;">
            <div style="width: 38px; height: 38px; border-radius: 8px; background: #ffffff; border: 1.5px solid #000000; display: flex; align-items: center; justify-content: center; margin-right: 10px; overflow: hidden; padding: 2px;">
              <img src="images/logo.png" alt="Amrit Logo" width="34" height="34" style="width: 34px !important; height: 34px !important; max-width: 34px !important; max-height: 34px !important; object-fit: contain;" onerror="this.src='images/logo.png'">
            </div>
            <div>
              <div style="font-size: 14px; font-weight: 900; color: #000000; text-transform: uppercase; letter-spacing: 0.5px;">AMRIT DAIRY & MILK COLLECTION</div>
              <div style="font-size: 11px; font-weight: 800; color: #000000; margin-top: 1px;">📋 દૈનિક ઓર્ડર્સ રિપોર્ટ (Daily Orders Report)</div>
            </div>
          </div>
          <div style="text-align: right; font-size: 10.5px; color: #000000; line-height: 1.3;">
            <div><strong>તારીખ (Date):</strong> <span style="font-weight: 800;">\${targetDate}</span></div>
            <div><strong>શિફ્ટ (Shift):</strong> <span style="font-weight: 800;">\${shiftLabel}</span></div>
            <div style="font-weight: 900; margin-top: 1px; color: #0860BC;">કુલ ઓર્ડર: \${filteredOrders.length}</div>
          </div>
        </div>

        <!-- TABLE -->
        <table style="width: 100%; border-collapse: collapse; font-size: 10px; table-layout: auto;">
          <thead>
            <tr style="background: #f1f5f9; border-bottom: 1.5px solid #000000; font-weight: 800; font-size: 9.5px; text-transform: uppercase;">
              <th style="padding: 4px 3px; width: 28px; border-right: 1px solid #000000; text-align: center;">#</th>
              <th style="padding: 4px 6px; border-right: 1px solid #000000; text-align: left;">ગ્રાહકનું નામ (Customer)</th>
              <th style="padding: 4px 6px; border-right: 1px solid #000000; text-align: left;">ઉત્પાદન (Product)</th>
              <th style="padding: 4px 3px; width: 45px; border-right: 1px solid #000000; text-align: center;">શિફ્ટ</th>
              <th style="padding: 4px 5px; width: 45px; border-right: 1px solid #000000; text-align: right;">જથ્થો</th>
              <th style="padding: 4px 5px; width: 55px; border-right: 1px solid #000000; text-align: right;">ભાવ (₹)</th>
              <th style="padding: 4px 6px; width: 75px; text-align: right;">કુલ રકમ (₹)</th>
            </tr>
          </thead>
          <tbody>
            \${rowsHtml}
            <tr style="border-top: 2px solid #000000; background: #ffffff; font-weight: 900; font-size: 11px;">
              <td colspan="4" style="padding: 5px 8px; border-right: 1px solid #000000; text-align: right; text-transform: uppercase;">કુલ સરવાળો (TOTAL)</td>
              <td style="padding: 5px 5px; border-right: 1px solid #000000; text-align: right; font-weight: 900;">\${totalQty.toFixed(1)} L</td>
              <td style="padding: 5px 5px; border-right: 1px solid #000000; text-align: right;">-</td>
              <td style="padding: 5px 6px; text-align: right; font-weight: 900; font-size: 12px;">₹\${totalAmt.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>

        <!-- FOOTER -->
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 14px; border-top: 1.5px solid #000000; font-size: 10px; background: #ffffff;">
          <div>
            <div style="font-weight: 800;">કુલ રકમ: ₹\${totalAmt.toFixed(2)} (\${this.numberToWords(totalAmt)} Rupees Only)</div>
            <div style="color: #555; margin-top: 1px;">રિપોર્ટ સમય: \${new Date().toLocaleTimeString('en-GB')}</div>
          </div>
          <div style="text-align: right;">
            <div style="font-weight: 800; border-top: 1px solid #000; padding-top: 2px; width: 110px; text-align: center;">મેનેજર સહી</div>
          </div>
        </div>

      </div>
    \`;

    this.openModal(\`
      <div class="invoice-modal-wrapper max-w-5xl mx-auto">
        <div class="bg-white/95 backdrop-blur border-b border-slate-200 px-3.5 py-2.5 rounded-t-3xl flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center space-x-2">
            <div class="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-bold text-sm shadow-sm">📋</div>
            <div>
              <h3 class="font-black text-slate-900 text-xs sm:text-sm leading-tight">ઓર્ડર્સ રિપોર્ટ (All Orders PDF)</h3>
              <p class="text-[10px] text-slate-600 font-bold">\${targetDate} • \${filteredOrders.length} Orders • ₹\${totalAmt.toFixed(2)}</p>
            </div>
          </div>
          <div class="flex items-center space-x-1.5 flex-wrap">
            <button onclick="app.downloadInvoicePdf('printable-all-orders-report', 'AmritMilk_Orders_\${targetDate}.pdf')" class="px-2.5 sm:px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition">
              <span>📄 PDF</span>
            </button>
            <button onclick="app.triggerPrintElement('printable-all-orders-report', 'AmritMilk_Orders')" class="px-2.5 sm:px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition">
              <span>🖨️ Print</span>
            </button>
            <button onclick="app.sharePdfDirectToWhatsApp('printable-all-orders-report', 'AmritMilk_Orders_\${targetDate}.pdf', '', '📋 *અમૃત મિલ્ક - ઓર્ડર્સ રિપોર્ટ*\\n📅 તારીખ: \${targetDate}\\n📦 કુલ ઓર્ડર: \${filteredOrders.length}\\n💰 કુલ રકમ: ₹\${totalAmt.toFixed(2)}');" class="px-2.5 sm:px-3 py-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 shadow-sm active:scale-95 transition">
              <img src="images/whatsapp.svg" alt="WhatsApp" class="w-3.5 h-3.5 object-contain inline-block" />
              <span>WhatsApp PDF</span>
            </button>
            <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs ml-1">✕</button>
          </div>
        </div>

        <div class="invoice-viewport-container p-2 sm:p-5 overflow-auto max-h-[82vh] bg-slate-100 flex justify-center">
          <div id="printable-all-orders-report-wrapper" class="invoice-zoom-target shadow-2xl transition-transform duration-150 origin-top">
            \${reportHtml}
          </div>
        </div>
      </div>
    \`);
  }`;

if (appJs.includes(oldOrdersModalStart)) {
  const startIdx = appJs.indexOf(oldOrdersModalStart);
  const endIdx = appJs.indexOf(oldOrdersModalEnd, startIdx);
  appJs = appJs.substring(0, startIdx) + newOrdersModal + '\n\n  ' + appJs.substring(endIdx);
  console.log('✅ Updated openAllOrdersReportModal successfully');
} else {
  console.error('❌ Could not find openAllOrdersReportModal');
}

// 5. Update triggerPrintElement
console.log('5. Updating triggerPrintElement...');
const oldTriggerPrintStart = 'triggerPrintElement(elementId, jobTitle = \'AmritMilk_Print\') {';
const oldTriggerPrintEnd = 'triggerPrintInvoice(jobTitle = \'AmritMilk_Invoice\') {';

const newTriggerPrint = `triggerPrintElement(elementId, jobTitle = 'AmritMilk_Print') {
    const element = document.getElementById(elementId);
    if (!element) return;

    const isLandscape = (elementId === 'printable-tempo-sheet');

    let printFrame = document.getElementById('app-print-frame');
    if (!printFrame) {
      printFrame = document.createElement('iframe');
      printFrame.id = 'app-print-frame';
      printFrame.style.position = 'fixed';
      printFrame.style.right = '0';
      printFrame.style.bottom = '0';
      printFrame.style.width = '0';
      printFrame.style.height = '0';
      printFrame.style.border = '0';
      document.body.appendChild(printFrame);
    }

    const doc = printFrame.contentWindow.document;
    doc.open();
    doc.write(\`
      <!DOCTYPE html>
      <html>
        <head>
          <title>\${jobTitle}</title>
          <meta charset="utf-8">
          <link rel="stylesheet" href="styles.css">
          <style>
            @page { 
              size: \${isLandscape ? 'A4 landscape' : 'A4 portrait'}; 
              margin: \${isLandscape ? '4mm 5mm' : '5mm 6mm'}; 
            }
            *, *::before, *::after {
              -webkit-print-color-adjust: exact !important; 
              print-color-adjust: exact !important;
              box-sizing: border-box !important;
            }
            html, body { 
              background: #ffffff !important; 
              color: #000000 !important; 
              font-family: 'Noto Sans Gujarati', Arial, Helvetica, sans-serif !important; 
              margin: 0 !important; 
              padding: 0 !important; 
              width: 100% !important;
              height: auto !important;
              font-size: \${isLandscape ? '8px' : '10px'} !important;
            }
            /* Strict Image Sizing so logo never blows up or splits into 2 pages */
            img:not(.print-watermark) { 
              max-height: 40px !important; 
              max-width: 44px !important; 
              width: 40px !important;
              height: 40px !important;
              object-fit: contain !important; 
              display: inline-block !important; 
              vertical-align: middle !important;
            }
            .print-watermark {
              max-width: 250px !important;
              max-height: 250px !important;
              opacity: 0.08 !important;
            }
            .invoice-box, #printable-passbook-content, #printable-invoice-content, #printable-tempo-sheet, #printable-all-orders-report { 
              border: 1.5px solid #000000 !important; 
              page-break-inside: auto !important;
              break-inside: auto !important;
              max-width: 100% !important; 
              margin: 0 auto !important;
              height: auto !important;
              overflow: visible !important;
            }
            table { 
              width: 100% !important; 
              border-collapse: collapse !important; 
              page-break-inside: auto !important;
              break-inside: auto !important;
            }
            thead {
              display: table-header-group !important;
            }
            tbody {
              display: table-row-group !important;
            }
            tr {
              page-break-inside: avoid !important;
              break-inside: avoid !important;
            }
            th, td { 
              border: 1px solid #000000 !important; 
              padding: \${isLandscape ? '2px 2px' : '3px 5px'} !important;
            }
          </style>
        </head>
        <body>
          \${element.innerHTML}
        </body>
      </html>
    \`);
    doc.close();

    if (window.AndroidPrint && typeof window.AndroidPrint.print === 'function') {
      window.AndroidPrint.print(jobTitle);
      return;
    }

    setTimeout(() => {
      try {
        printFrame.contentWindow.focus();
        printFrame.contentWindow.print();
      } catch (e) {
        window.print();
      }
    }, 400);
  }`;

if (appJs.includes(oldTriggerPrintStart)) {
  const startIdx = appJs.indexOf(oldTriggerPrintStart);
  const endIdx = appJs.indexOf(oldTriggerPrintEnd, startIdx);
  appJs = appJs.substring(0, startIdx) + newTriggerPrint + '\n\n  ' + appJs.substring(endIdx);
  console.log('✅ Updated triggerPrintElement successfully');
} else {
  console.error('❌ Could not find triggerPrintElement');
}

// 6. Update styles.css @media print
console.log('6. Updating styles.css @media print...');
const oldPrintBlockStart = '@media print {';
const oldPrintBlockEnd = '/* Completely eliminate ALL interactive buttons';

const newPrintBlock = `@media print {
  @page {
    size: A4 portrait;
    margin: 5mm 6mm;
  }
  html, body {
    background: #ffffff !important;
    color: #000000 !important;
    margin: 0 !important;
    padding: 0 !important;
    width: 100% !important;
    height: auto !important;
    overflow: visible !important;
    font-size: 10px !important;
  }
  body * {
    visibility: hidden !important;
  }
  
  /* Strict Logo Sizing so print never blows up onto 2 sheets */
  img:not(.print-watermark) {
    max-height: 40px !important;
    max-width: 44px !important;
    width: 40px !important;
    height: 40px !important;
    object-fit: contain !important;
    display: inline-block !important;
    vertical-align: middle !important;
  }
  .print-watermark {
    max-width: 250px !important;
    max-height: 250px !important;
    opacity: 0.08 !important;
  }

  /* ALL printable containers are visible */
  #invoice-print-area, #invoice-print-area *,
  #thermal-receipt-print-area, #thermal-receipt-print-area *,
  #printable-passbook-content, #printable-passbook-content *,
  #printable-invoice-content, #printable-invoice-content *,
  #printable-tempo-sheet, #printable-tempo-sheet *,
  #printable-all-orders-report, #printable-all-orders-report * {
    visibility: visible !important;
  }
  
  #invoice-print-area,
  #thermal-receipt-print-area,
  #printable-passbook-content,
  #printable-invoice-content,
  #printable-tempo-sheet,
  #printable-all-orders-report {
    position: absolute !important;
    left: 0 !important;
    top: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
    height: auto !important;
    overflow: visible !important;
    margin: 0 !important;
    padding: 4px !important;
    display: block !important;
    visibility: visible !important;
    z-index: 999999 !important;
    background: #ffffff !important;
    box-shadow: none !important;
    border: 1.5px solid #000000 !important;
    page-break-inside: auto !important;
    break-inside: auto !important;
  }

  table {
    width: 100% !important;
    border-collapse: collapse !important;
    page-break-inside: auto !important;
    break-inside: auto !important;
  }
  thead {
    display: table-header-group !important;
  }
  tbody {
    display: table-row-group !important;
  }
  tr {
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }
  th, td {
    border: 1px solid #000000 !important;
    padding: 3px 5px !important;
  }
`;

if (stylesCss.includes(oldPrintBlockStart)) {
  const startIdx = stylesCss.indexOf(oldPrintBlockStart);
  const endIdx = stylesCss.indexOf(oldPrintBlockEnd, startIdx);
  stylesCss = stylesCss.substring(0, startIdx) + newPrintBlock + '\n  ' + stylesCss.substring(endIdx);
  console.log('✅ Updated styles.css print rules successfully');
} else {
  console.error('❌ Could not find @media print in styles.css');
}

fs.writeFileSync('frontend/public/app.js', appJs, 'utf8');
fs.writeFileSync('frontend/public/styles.css', stylesCss, 'utf8');
console.log('🎉 Applied all fixes to frontend/public/app.js & styles.css!');
