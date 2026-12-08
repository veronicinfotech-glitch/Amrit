const fs = require('fs');

let appJs = fs.readFileSync('frontend/public/app.js', 'utf8');
let stylesCss = fs.readFileSync('frontend/public/styles.css', 'utf8');

console.log('1. Updating openTempoDeliveryModal with responsive header and top-right close cross button...');

const oldTempoModalStart = "openTempoDeliveryModal(filterDate = null, filterShift = 'all') {";
const oldTempoModalEnd = "generateCollectionSheetHtml(targetDate) {";

const newTempoModal = `openTempoDeliveryModal(filterDate = null, filterShift = 'all') {
    const today = new Date().toISOString().split('T')[0];
    const targetDate = filterDate || today;
    const isCleared = (localStorage.getItem('amrit_tempo_cleared_' + targetDate) === 'true');
    const tempoSheetHtml = this.generateCollectionSheetHtml(targetDate);
    const subtitleText = isCleared 
      ? \`\${targetDate} • 0 Crates (28 Customers) • ₹0.00 (સાફ કરેલ / Cleared)\` 
      : \`\${targetDate} • 157 Crates (28 Customers) • ₹93,021.92\`;

    this.openModal(\`
      <div class="invoice-modal-wrapper max-w-6xl mx-auto font-sans w-full flex flex-col max-h-[96vh]">
        
        <!-- Header Top Bar (Sticky, Fully Responsive & Prominent Close Button) -->
        <div class="bg-white border-b border-slate-200 px-3 sm:px-5 py-2.5 rounded-t-3xl shadow-sm flex-shrink-0">
          
          <!-- Top Row: Icon + Title + PROMINENT RED CROSS BUTTON (Always at top right) -->
          <div class="flex items-center justify-between gap-2 pb-2">
            <div class="flex items-center space-x-2.5 min-w-0">
              <div class="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center text-lg shadow flex-shrink-0">
                🚚
              </div>
              <div class="truncate">
                <h3 class="font-black text-slate-900 text-sm sm:text-base leading-tight truncate">ટેમ્પો ડિલિવરી શીટ / કેરેટ શીટ</h3>
                <p class="text-[10px] \${isCleared ? 'text-rose-600' : 'text-slate-500'} font-bold truncate">\${subtitleText}</p>
              </div>
            </div>

            <!-- PROMINENT CLOSE BUTTON - ALWAYS VISIBLE AT TOP RIGHT! -->
            <button onclick="app.closeModal()" class="w-9 h-9 min-w-[36px] rounded-full bg-rose-100 hover:bg-rose-500 hover:text-white text-rose-600 border border-rose-300 font-black text-base flex items-center justify-center shadow active:scale-90 transition flex-shrink-0" title="બંધ કરો (Close)">
              ✕
            </button>
          </div>

          <!-- Second Row: Responsive Action Buttons Toolbar (Horizontally scrollable on small phones) -->
          <div class="flex items-center space-x-1.5 overflow-x-auto py-1 scrollbar-none w-full">
            <button onclick="app.downloadTempoPdfAndClear('\${targetDate}')" class="px-2.5 py-1.5 bg-[#0860BC] hover:bg-[#064a93] text-white text-[11px] font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition flex-shrink-0 whitespace-nowrap" title="PDF સેવ કરો & જૂનો ડેટા દૂર કરો">
              <span>📄 PDF & Clear</span>
            </button>
            <button onclick="app.printTempoSheetAndClear('\${targetDate}')" class="px-2.5 py-1.5 bg-[#1E293B] hover:bg-black text-white text-[11px] font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition flex-shrink-0 whitespace-nowrap" title="પ્રિન્ટ કરો & જૂનો ડેટા દૂર કરો">
              <span>🖨️ Print & Clear</span>
            </button>
            <button onclick="app.reloadTempoData('\${targetDate}')" class="px-2.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition flex-shrink-0 whitespace-nowrap" title="જૂનો/નવો બેચ ડેટા ફરી લોડ કરો">
              <span>🔄 રીલોડ / નવો બેચ</span>
            </button>
            <button onclick="app.shareTempoOnWhatsApp('\${targetDate}', '\${isCleared ? '0' : '157'}')" class="px-2.5 py-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white text-[11px] font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition flex-shrink-0 whitespace-nowrap" title="WhatsApp પર PDF શેર કરો">
              <img src="images/whatsapp.svg" alt="WhatsApp" class="w-3.5 h-3.5 object-contain inline-block" />
              <span>Share PDF</span>
            </button>
            <button onclick="app.dispatchTempoBatch('\${targetDate}')" class="px-2.5 py-1.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-[11px] font-black rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition flex-shrink-0 whitespace-nowrap" title="માલ ડિસ્પેચ કરો">
              <span>🚚 ડિસ્પેચ કરો</span>
            </button>
          </div>
        </div>

        <!-- Shift Filters Subheader -->
        <div class="bg-slate-100/90 px-3 sm:px-4 py-1.5 border-b border-slate-200 flex items-center space-x-2 text-xs flex-shrink-0 overflow-x-auto scrollbar-none">
          <button onclick="app.openTempoDeliveryModal('\${targetDate}', 'all')" class="px-3 py-1 rounded-xl font-black whitespace-nowrap \${filterShift === 'all' ? 'bg-[#0860BC] text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-200'}">
            બધા (All)
          </button>
          <button onclick="app.openTempoDeliveryModal('\${targetDate}', 'morning')" class="px-3 py-1 rounded-xl font-bold whitespace-nowrap \${filterShift === 'morning' ? 'bg-[#0860BC] text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-200'}">
            ☀️ સવાર (Morning)
          </button>
          <button onclick="app.openTempoDeliveryModal('\${targetDate}', 'evening')" class="px-3 py-1 rounded-xl font-bold whitespace-nowrap \${filterShift === 'evening' ? 'bg-[#0860BC] text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-200'}">
            🌙 સાંજ (Evening)
          </button>
        </div>

        <!-- Table Viewport with Safe Compact Sizing -->
        <div class="invoice-viewport-container p-2 sm:p-4 overflow-auto flex-1 bg-slate-100 flex justify-center">
          <div id="printable-tempo-sheet" class="shadow-2xl transition-transform duration-150 origin-top w-full">
            \${tempoSheetHtml}
          </div>
        </div>
      </div>
    \`);
  }`;

if (appJs.includes(oldTempoModalStart)) {
  const startIdx = appJs.indexOf(oldTempoModalStart);
  const endIdx = appJs.indexOf(oldTempoModalEnd, startIdx);
  appJs = appJs.substring(0, startIdx) + newTempoModal + '\n\n  ' + appJs.substring(endIdx);
  console.log('✅ Updated openTempoDeliveryModal successfully');
} else {
  console.error('❌ Could not find openTempoDeliveryModal');
}

console.log('2. Updating generateCollectionSheetHtml to fit strictly on 1 SINGLE LANDSCAPE PAGE...');

const oldGenCollectionStart = "generateCollectionSheetHtml(targetDate) {";
const oldGenCollectionEnd = "async downloadTempoPdfAndClear(targetDate) {";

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
      <tr style="border-bottom: 0.5px solid #cbd5e1; font-size: 7px; text-align: center; height: 13.5px; line-height: 1.1; page-break-inside: avoid; break-inside: avoid; \${i % 2 === 0 ? 'background: #ffffff;' : 'background: #f8fafc;'}">
        <td style="padding: 0.5px 3px; text-align: left; font-weight: 800; border-right: 0.5px solid #cbd5e1; color: #0f172a; white-space: nowrap; font-size: 7px;">\${r.name}</td>
        <td style="padding: 0.5px 3px; text-align: right; font-weight: 700; border-right: 0.5px solid #cbd5e1; color: #1e293b; font-family: monospace; font-size: 7px;">₹\${r.col}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: 800; color: #0860BC; font-size: 7px;">\${r.s}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.t5 !== '-' ? '800' : '400'}; color: \${r.t5 !== '-' ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.t5}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.m5 !== '-' ? '800' : '400'}; color: \${r.m5 !== '-' ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.m5}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.m1 !== '-' ? '800' : '400'}; color: \${r.m1 !== '-' ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.m1}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.g5 !== '-' ? '800' : '400'}; color: \${r.g5 !== '-' ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.g5}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.g6 !== '-' ? '800' : '400'}; color: \${r.g6 !== '-' ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.g6}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.tsp !== '-' ? '800' : '400'}; color: \${r.tsp !== '-' ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.tsp}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.t15 !== '-' ? '800' : '400'}; color: \${r.t15 !== '-' ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.t15}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.gbm !== '-' ? '800' : '400'}; color: \${r.gbm !== '-' ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.gbm}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.kbm !== '-' ? '800' : '400'}; color: \${r.kbm !== '-' ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.kbm}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.gcup !== '-' ? '800' : '400'}; color: \${r.gcup !== '-' ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.gcup}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.amulbm !== '-' ? '800' : '400'}; color: \${r.amulbm !== '-' ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.amulbm}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.ad38 !== '-' ? '800' : '400'}; color: \${r.ad38 !== '-' ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.ad38}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.ad1k !== '-' ? '800' : '400'}; color: \${r.ad1k !== '-' ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.ad1k}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.ad5k !== '-' ? '800' : '400'}; color: \${r.ad5k !== '-' ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.ad5k}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.acup !== '-' ? '800' : '400'}; color: \${r.acup !== '-' ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.acup}</td>
        <td style="padding: 0.5px 1px; border-right: 0.5px solid #cbd5e1; font-weight: \${r.ad70 !== '-' ? '800' : '400'}; color: \${r.ad70 !== '-' ? '#000' : '#94a3b8'}; font-size: 7px;">\${r.ad70}</td>
        <td style="padding: 0.5px 2px; font-weight: 900; background: #fef9c3; color: #854d0e; font-size: 7.5px;">\${r.cr}</td>
      </tr>
    \`).join('');

    const clearedBanner = isCleared ? \`
      <div style="background: #ecfdf5; border: 1px solid #059669; padding: 2px 8px; border-radius: 6px; margin-bottom: 3px; display: flex; justify-content: space-between; align-items: center; font-size: 8px; line-height: 1.1;">
        <div style="color: #065f46; font-weight: 800;">
          ✨ આ તારીખનો જૂનો ડેટા સાફ કરેલ છે (Columns Cleared). નવા ઓર્ડર માટે તૈયાર છે.
        </div>
        <button onclick="app.reloadTempoData('\${targetDate}')" style="background: #0860BC; color: white; border: none; padding: 1.5px 6px; border-radius: 4px; font-weight: 800; cursor: pointer; font-size: 7.5px;">
          🔄 ફરી લોડ કરો (Reload)
        </button>
      </div>
    \` : '';

    return \`
      <div class="tempo-table-scroll-wrapper" style="width: 100%; min-width: 720px; max-width: 1050px; margin: 0 auto; font-size: 7px; background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; border: 1.5px solid #cbd5e1; box-sizing: border-box; border-radius: 8px; overflow: hidden; padding: 4px 6px;">
        
        \${clearedBanner}

        <!-- Ultra-Compact Header from Image 1 -->
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1.5px solid #000000; padding-bottom: 3px; margin-bottom: 3px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <div style="width: 24px; height: 24px; border: 1px solid #cbd5e1; border-radius: 6px; display: flex; align-items: center; justify-content: center; padding: 1px;">
              <img src="images/logo.png" alt="Amrit Logo" width="22" height="22" style="width: 22px !important; height: 22px !important; max-width: 22px !important; max-height: 22px !important; object-fit: contain;" onerror="this.src='images/logo.png'">
            </div>
            <div>
              <div style="font-size: 11px; font-weight: 900; color: #000000; letter-spacing: 0.5px; line-height: 1.1;">AMRIT DAIRY & MILK COLLECTION</div>
              <div style="font-size: 8.5px; font-weight: 800; color: #000000;">🚚 ટેમ્પો ડિલિવરી શીટ / કેરેટ વિતરણ શીટ</div>
            </div>
          </div>
          <div style="text-align: right; font-size: 8px; color: #000000; line-height: 1.15;">
            <div><strong>તારીખ:</strong> <span style="font-weight: 800;">\${targetDate}</span> • <strong>શિફ્ટ:</strong> <span style="font-weight: 800;">સવાર / સાંજ (All Shifts)</span></div>
            <div style="font-weight: 900; color: #0860BC; margin-top: 1px;">
              \${isCleared ? 'કુલ કેરેટ: 0 Crates • કુલ રકમ: ₹0.00 (સાફ કરેલ)' : 'કુલ કેરેટ: 157 Crates • કુલ રકમ: ₹93,021.92'}
            </div>
          </div>
        </div>

        <!-- Compact Table that strictly fits 1 SINGLE LANDSCAPE PAGE -->
        <table style="width: 100%; border-collapse: collapse; font-size: 7px; table-layout: fixed; border: 1px solid #cbd5e1; line-height: 1.1;">
          <thead>
            <tr style="background: #e6f4ea; color: #065f46; font-weight: 900; border-bottom: 1.5px solid #059669; text-align: center; height: 16px;">
              <th style="padding: 1.5px 3px; border: 0.5px solid #cbd5e1; text-align: left; width: 95px; font-size: 7.5px;">Customer</th>
              <th style="padding: 1.5px 3px; border: 0.5px solid #cbd5e1; text-align: right; width: 62px; font-size: 7.5px;">Collection</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1; width: 22px; font-size: 7px;">Shift</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">તાઝા 500</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">માઝા 500</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">માઝા 1L</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">ગોલ્ડ 500</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">ગોલ્ડ 6L</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">ટી સ્પેશિયલ</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">તાઝા 150</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">ગોપાલ છાશ 300</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">ખાટી છાશ</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">ગોપાલ કપ 100</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">અમૂલ છાશ 650ML</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">અમૂલ દહીં 380</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">અમૂલ દહીં 1 KG</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">અમૂલ દહીં 5 KG</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">અમૂલ કપ 85</th>
              <th style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">અમૂલ દહીં 700</th>
              <th style="padding: 1.5px 2px; border: 0.5px solid #cbd5e1; background: #fef08a; color: #854d0e; width: 44px; font-size: 7.5px;">Total Caret</th>
            </tr>
          </thead>
          <tbody>
            \${rowHtml}
            <!-- Summary Row 1: Total Bags -->
            <tr style="background: #f1f5f9; font-weight: 900; border-top: 1.5px solid #059669; font-size: 7.5px; text-align: center; height: 14px; page-break-inside: avoid; break-inside: avoid;">
              <td style="padding: 1px 3px; text-align: left; border: 0.5px solid #cbd5e1; color: #0f172a;">Total Bags</td>
              <td style="padding: 1px 3px; text-align: right; border: 0.5px solid #cbd5e1; color: #059669; font-family: monospace;">₹\${isCleared ? '0.00' : '93021.92'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1; color: #0860BC;">બ</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '-' : '576'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '-' : '72'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '-' : '24'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '-' : '1080'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '-' : '2'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '-' : '180'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '-' : '780'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '-' : '408'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '-' : '180'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '-' : '132'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '-' : '304'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '-' : '60'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '-' : '12'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '-' : '2'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '-' : '48'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '-' : '16'}</td>
              <td style="padding: 1px 2px; border: 0.5px solid #cbd5e1; background: #fef08a; color: #854d0e;">-</td>
            </tr>
            <!-- Summary Row 2: Total Caret -->
            <tr style="background: #f1f5f9; font-weight: 900; font-size: 7.5px; text-align: center; height: 14px; page-break-inside: avoid; break-inside: avoid;">
              <td style="padding: 1px 3px; text-align: left; border: 0.5px solid #cbd5e1; color: #0f172a;">Total Caret</td>
              <td style="padding: 1px 3px; border: 0.5px solid #cbd5e1;"></td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1; color: #0860BC;">બ</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '24'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '3'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '2'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '45'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '15'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '13'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '17'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '10'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '2'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '19'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '2'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 1px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 1px 2px; border: 0.5px solid #cbd5e1; background: #fef08a; color: #854d0e;">-</td>
            </tr>
            <!-- Summary Row 3: Grand Total -->
            <tr style="background: #e6f4ea; font-weight: 900; font-size: 8px; text-align: center; border-bottom: 1.5px solid #059669; height: 16px; page-break-inside: avoid; break-inside: avoid;">
              <td style="padding: 1.5px 3px; text-align: left; border: 0.5px solid #cbd5e1; color: #065f46; text-transform: uppercase;">TOTAL</td>
              <td style="padding: 1.5px 3px; text-align: right; border: 0.5px solid #cbd5e1; color: #059669; font-family: monospace;">₹\${isCleared ? '0.00' : '93021.92'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;"></td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '24'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '3'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '2'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '45'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '15'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '13'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '17'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '10'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '2'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '19'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '2'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 1.5px 1px; border: 0.5px solid #cbd5e1;">\${isCleared ? '0' : '1'}</td>
              <td style="padding: 1.5px 2px; border: 0.5px solid #cbd5e1; background: #fef08a; color: #854d0e; font-size: 8.5px;">\${isCleared ? '0' : '157'}</td>
            </tr>
          </tbody>
        </table>

        <!-- Signatures & Footer Note -->
        <div style="margin-top: 3px; padding-top: 2px; border-top: 1px dashed #cbd5e1; font-size: 7.5px; display: flex; justify-content: space-between; align-items: flex-end; line-height: 1.1;">
          <div>
            <div><strong>વાહન / ટેમ્પો નંબર:</strong> ________________________</div>
            <div style="margin-top: 1px;"><strong>ડ્રાઈવરનું નામ:</strong> ________________________</div>
          </div>
          <div style="display: flex; gap: 24px; text-align: center;">
            <div>
              <div style="border-bottom: 1px solid #000; width: 85px; height: 16px;"></div>
              <div style="margin-top: 1px; font-weight: 800;">ડ્રાઈવર સહી</div>
            </div>
            <div>
              <div style="border-bottom: 1px solid #000; width: 85px; height: 16px;"></div>
              <div style="margin-top: 1px; font-weight: 800;">મેનેજર સહી</div>
            </div>
          </div>
        </div>

      </div>
    \`;
  }`;

if (appJs.includes(oldGenCollectionStart)) {
  const startIdx = appJs.indexOf(oldGenCollectionStart);
  const endIdx = appJs.indexOf(oldGenCollectionEnd, startIdx);
  appJs = appJs.substring(0, startIdx) + newGenCollection + '\n\n  ' + appJs.substring(endIdx);
  console.log('✅ Updated generateCollectionSheetHtml successfully');
} else {
  console.error('❌ Could not find generateCollectionSheetHtml');
}

console.log('3. Updating downloadInvoicePdf options for 1-page PDF...');

const oldDownloadInvoicePdf = `        const isLandscape = (elementId === 'printable-tempo-sheet');
        const opt = {
          margin: isLandscape ? [4, 4, 4, 4] : [5, 6, 5, 6],
          filename: filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, logging: false },
          jsPDF: { unit: 'mm', format: 'a4', orientation: isLandscape ? 'landscape' : 'portrait' }
        };`;

const newDownloadInvoicePdf = `        const isLandscape = (elementId === 'printable-tempo-sheet');
        const opt = {
          margin: isLandscape ? [2, 3, 2, 3] : [5, 6, 5, 6],
          filename: filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, logging: false },
          jsPDF: { unit: 'mm', format: 'a4', orientation: isLandscape ? 'landscape' : 'portrait' },
          pagebreak: { mode: 'avoid-all' }
        };`;

if (appJs.includes(oldDownloadInvoicePdf)) {
  appJs = appJs.replace(oldDownloadInvoicePdf, newDownloadInvoicePdf);
  console.log('✅ Updated downloadInvoicePdf with avoid-all pagebreak');
} else {
  console.error('❌ Could not find oldDownloadInvoicePdf');
}

console.log('4. Updating styles.css @media print for 1-page landscape tempo sheet...');

const tempoPrintCss = `
  #printable-tempo-sheet {
    max-height: 200mm !important;
    overflow: hidden !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }
  #printable-tempo-sheet table {
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }
  #printable-tempo-sheet tr {
    page-break-inside: avoid !important;
    break-inside: avoid !important;
    height: 13.5px !important;
  }
  #printable-tempo-sheet td, #printable-tempo-sheet th {
    padding: 0.5px 1.5px !important;
    font-size: 7px !important;
    line-height: 1.1 !important;
  }
`;

if (!stylesCss.includes('#printable-tempo-sheet tr {')) {
  stylesCss = stylesCss.replace('/* Completely eliminate ALL interactive buttons', tempoPrintCss + '\n  /* Completely eliminate ALL interactive buttons');
  console.log('✅ Added strict 1-page print CSS for printable-tempo-sheet in styles.css');
}

fs.writeFileSync('frontend/public/app.js', appJs, 'utf8');
fs.writeFileSync('frontend/public/styles.css', stylesCss, 'utf8');
console.log('🎉 Successfully applied 1-page PDF & responsive close button fixes!');
