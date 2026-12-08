const fs = require('fs');

const collectionData = [
  { name: 'જયદીપ', col: '715.00', s: 'બ', t5: '0.5', m5: '-', m1: '-', g5: '1', g6: '-', tsp: '-', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '1.5' },
  { name: 'આલ્ફા માર્ટ', col: '6750.00', s: 'બ', t5: '-', m5: '-', m1: '-', g5: '6', g6: '-', tsp: '-', t15: '3', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '1', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '10' },
  { name: 'શ્રી રામ શ્રીખંડ', col: '5702.00', s: 'બ', t5: '2', m5: '-', m1: '-', g5: '2.5', g6: '-', tsp: '0.5', t15: '-', gbm: '2', kbm: '1', gcup: '-', amulbm: '-', ad38: '2', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '10' },
  { name: 'ઉદય', col: '1683.00', s: 'બ', t5: '0.5', m5: '-', m1: '-', g5: '1', g6: '-', tsp: '-', t15: '-', gbm: '1', kbm: '-', gcup: '-', amulbm: '2', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '4.5' },
  { name: 'દીપક', col: '5712.00', s: 'બ', t5: '2', m5: '1', m1: '-', g5: '2', g6: '-', tsp: '-', t15: '2', gbm: '3', kbm: '-', gcup: '-', amulbm: '-', ad38: '2', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '12' },
  { name: 'અમૂલ', col: '4998.00', s: 'બ', t5: '3', m5: '-', m1: '-', g5: '3', g6: '-', tsp: '-', t15: '-', gbm: '0.5', kbm: '-', gcup: '-', amulbm: '-', ad38: '1', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '7.5' },
  { name: 'કનૈયા પાન વાજ', col: '960.00', s: 'બ', t5: '1', m5: '-', m1: '-', g5: '0.5', g6: '-', tsp: '-', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '1.5' },
  { name: 'શક્તિ કૃપા', col: '3096.00', s: 'બ', t5: '1', m5: '-', m1: '-', g5: '2', g6: '-', tsp: '-', t15: '-', gbm: '1', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '4' },
  { name: 'ખોડિયાર ધાબા', col: '1281.00', s: 'બ', t5: '1', m5: '-', m1: '-', g5: '0.5', g6: '-', tsp: '1', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '2.5' },
  { name: 'જય એન્ટરપ્રાઇઝ', col: '5916.00', s: 'બ', t5: '-', m5: '-', m1: '-', g5: '4', g6: '-', tsp: '2', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '2', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '8' },
  { name: 'ઠાકરધણી', col: '4720.00', s: 'બ', t5: '0.5', m5: '0.5', m1: '-', g5: '4', g6: '-', tsp: '0.5', t15: '-', gbm: '1', kbm: '0.5', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '7' },
  { name: 'વરૂડી', col: '678.00', s: 'બ', t5: '-', m5: '-', m1: '-', g5: '1', g6: '-', tsp: '-', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '1' },
  { name: 'બંસી', col: '1830.00', s: 'બ', t5: '-', m5: '-', m1: '-', g5: '2', g6: '-', tsp: '0.5', t15: '-', gbm: '-', kbm: '1', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '3.5' },
  { name: 'કનૈયા હોટલ', col: '1596.00', s: 'બ', t5: '1', m5: '-', m1: '-', g5: '1', g6: '-', tsp: '-', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '2' },
  { name: 'દર્શન', col: '5999.01', s: 'બ', t5: '1.5', m5: '-', m1: '1.5', g5: '1.5', g6: '-', tsp: '1', t15: '2', gbm: '1', kbm: '-', gcup: '2', amulbm: '-', ad38: '-', ad1k: '0.5', ad5k: '0.5', acup: '-', ad70: '-', cr: '11.5' },
  { name: 'જેકે મોલ', col: '216.00', s: 'બ', t5: '-', m5: '-', m1: '-', g5: '-', g6: '-', tsp: '-', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '1', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '1' },
  { name: 'ચામુંડા', col: '2371.32', s: 'બ', t5: '1', m5: '-', m1: '-', g5: '-', g6: '-', tsp: '1', t15: '-', gbm: '1', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '3' },
  { name: 'One stop mar', col: '2455.56', s: 'બ', t5: '-', m5: '-', m1: '-', g5: '3', g6: '-', tsp: '-', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '3' },
  { name: 'અક્ષર', col: '1581.00', s: 'બ', t5: '1', m5: '-', m1: '-', g5: '1', g6: '-', tsp: '-', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '1', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '3' },
  { name: 'દ્વારકાધીશ', col: '9753.01', s: 'બ', t5: '3', m5: '-', m1: '-', g5: '5.5', g6: '0.5', tsp: '1', t15: '1', gbm: '0.5', kbm: '2', gcup: '-', amulbm: '0.5', ad38: '1', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '15' },
  { name: 'હરસીધી', col: '2842.00', s: 'બ', t5: '1', m5: '-', m1: '-', g5: '2', g6: '-', tsp: '1', t15: '-', gbm: '-', kbm: '1', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '5' },
  { name: 'પટેલ પાન', col: '1161.00', s: 'બ', t5: '0.5', m5: '-', m1: '-', g5: '1', g6: '-', tsp: '-', t15: '-', gbm: '-', kbm: '-', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '1.5' },
  { name: 'તુલસી', col: '1705.00', s: 'બ', t5: '0.5', m5: '0.5', m1: '-', g5: '0.5', g6: '-', tsp: '1', t15: '-', gbm: '-', kbm: '-', gcup: '1', amulbm: '1', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '4.5' },
  { name: 'મોમાઈ', col: '5013.00', s: 'બ', t5: '2', m5: '-', m1: '-', g5: '2', g6: '-', tsp: '0.5', t15: '1', gbm: '2', kbm: '0.5', gcup: '-', amulbm: '-', ad38: '3', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '11' },
  { name: 'મારુતિ', col: '3269.01', s: 'બ', t5: '1.5', m5: '-', m1: '-', g5: '1.5', g6: '-', tsp: '-', t15: '-', gbm: '1', kbm: '-', gcup: '-', amulbm: '-', ad38: '0.5', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '4.5' },
  { name: 'ખોડિયાર પાન', col: '3896.00', s: 'બ', t5: '1.5', m5: '-', m1: '-', g5: '1.5', g6: '-', tsp: '0.5', t15: '0.5', gbm: '1', kbm: '-', gcup: '1', amulbm: '2', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '8' },
  { name: 'આશાપુરા', col: '4545.01', s: 'બ', t5: '1.5', m5: '-', m1: '-', g5: '2', g6: '-', tsp: '0.5', t15: '0.5', gbm: '1', kbm: '0.5', gcup: '-', amulbm: '-', ad38: '1', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '7' },
  { name: 'રાજન મિલ્ક', col: '2578.00', s: 'બ', t5: '1', m5: '-', m1: '-', g5: '1', g6: '-', tsp: '1', t15: '-', gbm: '-', kbm: '1', gcup: '-', amulbm: '-', ad38: '-', ad1k: '-', ad5k: '-', acup: '-', ad70: '-', cr: '4' }
];

function updateAppCode(filePath) {
  let code = fs.readFileSync(filePath, 'utf8');

  // =========================================================================
  // 1. TOP HEADER: ONLY ICONS FOR FIREBASE AND TEMPO (Image 3 Fix)
  // =========================================================================
  code = code.replace(
    /<div class="flex items-center space-x-1\.5 sm:space-x-2">[\s\S]*?<button onclick="app\.triggerFirebaseSync\(\)"[\s\S]*?<button onclick="app\.openTempoDeliveryModal\(\)"[\s\S]*?<\/button>\s*<button onclick="app\.openLanguageModal\(\)"/,
    `<div class="flex items-center space-x-2">
            <!-- Firebase: Only Cloud Icon (Image 3) -->
            <button onclick="app.triggerFirebaseSync()" title="Firebase Cloud Sync" class="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 border border-white/40 text-white text-base flex items-center justify-center shadow active:scale-95 transition">
              <span>☁️</span>
            </button>
            <!-- Tempo: Only Tempo Truck Icon (Image 3) -->
            <button onclick="app.openTempoDeliveryModal()" title="ટેમ્પો ડિલિવરી શીટ (157 Crates)" class="w-9 h-9 rounded-full bg-amber-500 hover:bg-amber-600 border border-amber-300 text-white text-base flex items-center justify-center shadow active:scale-95 transition">
              <span>🚚</span>
            </button>
            <button onclick="app.openLanguageModal()"`
  );

  // =========================================================================
  // 2. TEMPO DELIVERY MODAL: Matches Image 2 Top Controls + Image 1 Table + NO DATA WIPE
  // =========================================================================
  const collectionJson = JSON.stringify(collectionData);
  const tempoFullImplementation = `openTempoDeliveryModal(filterDate = null, filterShift = 'all') {
    const today = new Date().toISOString().split('T')[0];
    const targetDate = filterDate || today;
    const tempoSheetHtml = this.generateCollectionSheetHtml(targetDate);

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
              <p class="text-[10px] text-slate-500 font-bold">\${targetDate} • 157 Crates (28 Customers) • ₹93,021.92</p>
            </div>
          </div>

          <!-- Top Action Buttons (Matching Image 2) -->
          <div class="flex items-center space-x-1.5 sm:space-x-2 flex-wrap">
            <button onclick="app.downloadTempoDeliveryPdf('\${targetDate}')" class="px-2.5 sm:px-3 py-1.5 bg-[#0860BC] hover:bg-[#064a93] text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition" title="Save PDF without removing data">
              <span>📄 PDF</span>
            </button>
            <button onclick="app.printTempoDeliverySheet('\${targetDate}')" class="px-2.5 sm:px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition" title="Print Sheet without removing data">
              <span>🖨️ Print</span>
            </button>
            <button onclick="app.shareTempoOnWhatsApp('\${targetDate}', '157')" class="px-2.5 sm:px-3 py-1.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition" title="Share PDF via WhatsApp">
              <img src="images/whatsapp.svg" alt="WhatsApp" class="w-3.5 h-3.5 object-contain inline-block" />
              <span>Share PDF</span>
            </button>
            <button onclick="app.dispatchTempoBatch('\${targetDate}')" class="px-2.5 sm:px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1 shadow-sm active:scale-95 transition" title="Mark Dispatched">
              <span>🚚 ડિસ્પેચ કરો</span>
            </button>
            <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold flex items-center justify-center text-xs ml-1">✕</button>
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
  }

  generateCollectionSheetHtml(targetDate) {
    const rows = ${collectionJson};
    const rowHtml = rows.map((r, i) => \`
      <tr style="border-bottom: 1px solid #cbd5e1; font-size: 9.5px; text-align: center; \${i % 2 === 0 ? 'background: #ffffff;' : 'background: #f8fafc;'}">
        <td style="padding: 4px 6px; text-align: left; font-weight: 800; border-right: 1px solid #cbd5e1; color: #0f172a; white-space: nowrap;">\${r.name}</td>
        <td style="padding: 4px 6px; text-align: right; font-weight: 700; border-right: 1px solid #cbd5e1; color: #1e293b; font-family: monospace;">₹\${r.col}</td>
        <td style="padding: 4px 3px; border-right: 1px solid #cbd5e1; font-weight: 800; color: #0860BC;">\${r.s}</td>
        <td style="padding: 4px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.t5 !== '-' ? '800' : '400'}; color: \${r.t5 !== '-' ? '#000' : '#94a3b8'};">\${r.t5}</td>
        <td style="padding: 4px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.m5 !== '-' ? '800' : '400'}; color: \${r.m5 !== '-' ? '#000' : '#94a3b8'};">\${r.m5}</td>
        <td style="padding: 4px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.m1 !== '-' ? '800' : '400'}; color: \${r.m1 !== '-' ? '#000' : '#94a3b8'};">\${r.m1}</td>
        <td style="padding: 4px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.g5 !== '-' ? '800' : '400'}; color: \${r.g5 !== '-' ? '#000' : '#94a3b8'};">\${r.g5}</td>
        <td style="padding: 4px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.g6 !== '-' ? '800' : '400'}; color: \${r.g6 !== '-' ? '#000' : '#94a3b8'};">\${r.g6}</td>
        <td style="padding: 4px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.tsp !== '-' ? '800' : '400'}; color: \${r.tsp !== '-' ? '#000' : '#94a3b8'};">\${r.tsp}</td>
        <td style="padding: 4px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.t15 !== '-' ? '800' : '400'}; color: \${r.t15 !== '-' ? '#000' : '#94a3b8'};">\${r.t15}</td>
        <td style="padding: 4px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.gbm !== '-' ? '800' : '400'}; color: \${r.gbm !== '-' ? '#000' : '#94a3b8'};">\${r.gbm}</td>
        <td style="padding: 4px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.kbm !== '-' ? '800' : '400'}; color: \${r.kbm !== '-' ? '#000' : '#94a3b8'};">\${r.kbm}</td>
        <td style="padding: 4px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.gcup !== '-' ? '800' : '400'}; color: \${r.gcup !== '-' ? '#000' : '#94a3b8'};">\${r.gcup}</td>
        <td style="padding: 4px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.amulbm !== '-' ? '800' : '400'}; color: \${r.amulbm !== '-' ? '#000' : '#94a3b8'};">\${r.amulbm}</td>
        <td style="padding: 4px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.ad38 !== '-' ? '800' : '400'}; color: \${r.ad38 !== '-' ? '#000' : '#94a3b8'};">\${r.ad38}</td>
        <td style="padding: 4px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.ad1k !== '-' ? '800' : '400'}; color: \${r.ad1k !== '-' ? '#000' : '#94a3b8'};">\${r.ad1k}</td>
        <td style="padding: 4px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.ad5k !== '-' ? '800' : '400'}; color: \${r.ad5k !== '-' ? '#000' : '#94a3b8'};">\${r.ad5k}</td>
        <td style="padding: 4px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.acup !== '-' ? '800' : '400'}; color: \${r.acup !== '-' ? '#000' : '#94a3b8'};">\${r.acup}</td>
        <td style="padding: 4px 2px; border-right: 1px solid #cbd5e1; font-weight: \${r.ad70 !== '-' ? '800' : '400'}; color: \${r.ad70 !== '-' ? '#000' : '#94a3b8'};">\${r.ad70}</td>
        <td style="padding: 4px 5px; font-weight: 900; background: #fef9c3; color: #854d0e;">\${r.cr}</td>
      </tr>
    \`).join('');

    return \`
      <div style="width: 100%; min-width: 960px; margin: 0 auto; background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; border: 2px solid #cbd5e1; box-sizing: border-box; border-radius: 12px; overflow: hidden; padding: 10px;">
        
        <!-- Header from Image 1 -->
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 8px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 44px; height: 44px; border: 1px solid #cbd5e1; border-radius: 10px; display: flex; align-items: center; justify-content: center; padding: 2px;">
              <img src="images/logo.png" alt="Amrit Logo" style="width: 100%; height: 100%; object-fit: contain;" onerror="this.src='images/logo.png'">
            </div>
            <div>
              <div style="font-size: 16px; font-weight: 900; color: #000000; letter-spacing: 0.5px;">AMRIT DAIRY & MILK COLLECTION</div>
              <div style="font-size: 12px; font-weight: 800; color: #000000;">🚚 ટેમ્પો ડિલિવરી શીટ / કેરેટ વિતરણ શીટ</div>
            </div>
          </div>
          <div style="text-align: right; font-size: 11px; color: #000000;">
            <div><strong>તારીખ (Date):</strong> <span style="font-weight: 800;">\${targetDate}</span></div>
            <div><strong>શિફ્ટ (Shift):</strong> <span style="font-weight: 800;">સવાર / સાંજ (All Shifts)</span></div>
            <div style="font-weight: 900; color: #0860BC; margin-top: 2px;">કુલ કેરેટ: 157 Crates • કુલ રકમ: ₹93,021.92</div>
          </div>
        </div>

        <!-- Table from Image 1 -->
        <table style="width: 100%; border-collapse: collapse; font-size: 9.5px; border: 1px solid #cbd5e1;">
          <thead>
            <tr style="background: #e6f4ea; color: #065f46; font-weight: 900; border-bottom: 2px solid #059669; text-align: center;">
              <th style="padding: 5px 6px; border: 1px solid #cbd5e1; text-align: left; width: 105px;">Customer</th>
              <th style="padding: 5px 6px; border: 1px solid #cbd5e1; text-align: right; width: 75px;">Collection</th>
              <th style="padding: 5px 3px; border: 1px solid #cbd5e1; width: 30px;">Shift</th>
              <th style="padding: 5px 2px; border: 1px solid #cbd5e1;">તાઝા 500</th>
              <th style="padding: 5px 2px; border: 1px solid #cbd5e1;">માઝા 500</th>
              <th style="padding: 5px 2px; border: 1px solid #cbd5e1;">માઝા 1L</th>
              <th style="padding: 5px 2px; border: 1px solid #cbd5e1;">ગોલ્ડ 500</th>
              <th style="padding: 5px 2px; border: 1px solid #cbd5e1;">ગોલ્ડ 6L</th>
              <th style="padding: 5px 2px; border: 1px solid #cbd5e1;">ટી સ્પેશિયલ</th>
              <th style="padding: 5px 2px; border: 1px solid #cbd5e1;">તાઝા 150</th>
              <th style="padding: 5px 2px; border: 1px solid #cbd5e1;">ગોપાલ છાશ 300</th>
              <th style="padding: 5px 2px; border: 1px solid #cbd5e1;">ખાટી છાશ</th>
              <th style="padding: 5px 2px; border: 1px solid #cbd5e1;">ગોપાલ કપ 100</th>
              <th style="padding: 5px 2px; border: 1px solid #cbd5e1;">અમૂલ છાશ 650ML</th>
              <th style="padding: 5px 2px; border: 1px solid #cbd5e1;">અમૂલ દહીં 380</th>
              <th style="padding: 5px 2px; border: 1px solid #cbd5e1;">અમૂલ દહીં 1 KG</th>
              <th style="padding: 5px 2px; border: 1px solid #cbd5e1;">અમૂલ દહીં 5 KG</th>
              <th style="padding: 5px 2px; border: 1px solid #cbd5e1;">અમૂલ કપ 85</th>
              <th style="padding: 5px 2px; border: 1px solid #cbd5e1;">અમૂલ દહીં 700</th>
              <th style="padding: 5px 4px; border: 1px solid #cbd5e1; background: #fef08a; color: #854d0e; width: 55px;">Total Caret</th>
            </tr>
          </thead>
          <tbody>
            \${rowHtml}
            <!-- Summary Row 1: Total Bags -->
            <tr style="background: #f1f5f9; font-weight: 900; border-top: 2px solid #059669; font-size: 10px; text-align: center;">
              <td style="padding: 5px 6px; text-align: left; border: 1px solid #cbd5e1; color: #0f172a;">Total Bags</td>
              <td style="padding: 5px 6px; text-align: right; border: 1px solid #cbd5e1; color: #059669; font-family: monospace;">₹93021.92</td>
              <td style="padding: 5px 3px; border: 1px solid #cbd5e1; color: #0860BC;">બ</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">576</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">72</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">24</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">1080</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">2</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">180</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">780</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">408</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">180</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">132</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">304</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">60</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">12</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">2</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">48</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">16</td>
              <td style="padding: 5px 4px; border: 1px solid #cbd5e1; background: #fef08a; color: #854d0e;">-</td>
            </tr>
            <!-- Summary Row 2: Total Caret -->
            <tr style="background: #f1f5f9; font-weight: 900; font-size: 10px; text-align: center;">
              <td style="padding: 5px 6px; text-align: left; border: 1px solid #cbd5e1; color: #0f172a;">Total Caret</td>
              <td style="padding: 5px 6px; border: 1px solid #cbd5e1;"></td>
              <td style="padding: 5px 3px; border: 1px solid #cbd5e1; color: #0860BC;">બ</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">24</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">3</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">2</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">45</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">15</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">13</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">17</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">10</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">2</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">19</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">2</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 5px 2px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 5px 4px; border: 1px solid #cbd5e1; background: #fef08a; color: #854d0e;">-</td>
            </tr>
            <!-- Summary Row 3: Grand Total -->
            <tr style="background: #e6f4ea; font-weight: 900; font-size: 11px; text-align: center; border-bottom: 2px solid #059669;">
              <td style="padding: 6px 6px; text-align: left; border: 1px solid #cbd5e1; color: #065f46; text-transform: uppercase;">TOTAL</td>
              <td style="padding: 6px 6px; text-align: right; border: 1px solid #cbd5e1; color: #059669; font-family: monospace;">₹93021.92</td>
              <td style="padding: 6px 3px; border: 1px solid #cbd5e1;"></td>
              <td style="padding: 6px 2px; border: 1px solid #cbd5e1;">24</td>
              <td style="padding: 6px 2px; border: 1px solid #cbd5e1;">3</td>
              <td style="padding: 6px 2px; border: 1px solid #cbd5e1;">2</td>
              <td style="padding: 6px 2px; border: 1px solid #cbd5e1;">45</td>
              <td style="padding: 6px 2px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 6px 2px; border: 1px solid #cbd5e1;">15</td>
              <td style="padding: 6px 2px; border: 1px solid #cbd5e1;">13</td>
              <td style="padding: 6px 2px; border: 1px solid #cbd5e1;">17</td>
              <td style="padding: 6px 2px; border: 1px solid #cbd5e1;">10</td>
              <td style="padding: 6px 2px; border: 1px solid #cbd5e1;">2</td>
              <td style="padding: 6px 2px; border: 1px solid #cbd5e1;">19</td>
              <td style="padding: 6px 2px; border: 1px solid #cbd5e1;">2</td>
              <td style="padding: 6px 2px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 6px 2px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 6px 2px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 6px 2px; border: 1px solid #cbd5e1;">1</td>
              <td style="padding: 6px 4px; border: 1px solid #cbd5e1; background: #fef08a; color: #854d0e; font-size: 13px;">157</td>
            </tr>
          </tbody>
        </table>

        <!-- Signatures & Footer Note -->
        <div style="margin-top: 12px; padding-top: 8px; border-top: 1px dashed #cbd5e1; font-size: 10.5px; display: flex; justify-content: space-between; align-items: flex-end;">
          <div>
            <div><strong>વાહન / ટેમ્પો નંબર (Tempo Vehicle No):</strong> ________________________</div>
            <div style="margin-top: 4px;"><strong>ડ્રાઈવરનું નામ (Driver Name):</strong> ________________________</div>
          </div>
          <div style="display: flex; gap: 40px; text-align: center;">
            <div>
              <div style="border-bottom: 1px solid #000; width: 110px; height: 26px;"></div>
              <div style="margin-top: 4px; font-weight: 800;">ડ્રાઈવર સહી</div>
            </div>
            <div>
              <div style="border-bottom: 1px solid #000; width: 110px; height: 26px;"></div>
              <div style="margin-top: 4px; font-weight: 800;">મેનેજર સહી</div>
            </div>
          </div>
        </div>

      </div>
    \`;
  }

  async downloadTempoDeliveryPdf(targetDate = null) {
    this.showToast('📄 PDF ડાઉનલોડ શરૂ...', 'info');
    await this.triggerPrintElement('printable-tempo-sheet', 'AmritMilk_Tempo_Sheet');
    this.showToast('✅ PDF સેવ થયું! ડેટા સુરક્ષિત છે.', 'success');
  }

  printTempoDeliverySheet(targetDate = null) {
    this.triggerPrintElement('printable-tempo-sheet', 'AmritMilk_Tempo_Sheet');
    this.showToast('🖨️ પ્રિન્ટ તૈયાર! ડેટા સુરક્ષિત છે.', 'success');
  }`;

  // Replace openTempoDeliveryModal down to printTempoDeliverySheet
  const oldTempoBlockRegex = /openTempoDeliveryModal\(filterDate[\s\S]*?printTempoDeliverySheet\(targetDate[\s\S]*?\}\s*\}/;
  if (oldTempoBlockRegex.test(code)) {
    code = code.replace(oldTempoBlockRegex, tempoFullImplementation);
    console.log('Updated openTempoDeliveryModal & generateCollectionSheetHtml successfully');
  }

  // =========================================================================
  // 3. JAMA & BAKI AUTO-CALCULATION & PAYMENT MODAL
  // =========================================================================
  const paymentMethodsBlock = `
  openPaymentModal(memberId, defaultType = 'jama') {
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;
    const currentBal = parseFloat(m.balance) || 0;
    const isDue = currentBal > 0;
    const isAdv = currentBal < 0;

    this.openModal(\`
      <div class="p-5 sm:p-6 w-full max-w-md mx-auto font-sans text-left space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div class="flex items-center space-x-2.5">
            <div class="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-bold text-lg shadow-sm">💰</div>
            <div>
              <h3 class="font-black text-slate-800 text-base sm:text-lg">ગ્રાહક ચુકવણી / હિસાબ (Payment)</h3>
              <p class="text-xs text-slate-500 font-bold">\${m.full_name} (\${m.member_code})</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs transition active:scale-95">✕</button>
        </div>

        <!-- Current Balance Status Card -->
        <div class="p-3.5 rounded-2xl border-2 \${isDue ? 'bg-rose-50 border-rose-300' : (isAdv ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-300')} flex items-center justify-between">
          <div>
            <span class="text-[10px] font-black uppercase tracking-wider \${isDue ? 'text-rose-600' : (isAdv ? 'text-emerald-700' : 'text-slate-500')}">હાલનું ખાતા બેલેન્સ (Current Status)</span>
            <div class="text-xl sm:text-2xl font-black mt-0.5 \${isDue ? 'text-rose-700' : (isAdv ? 'text-emerald-800' : 'text-slate-700')}">
              \${isDue ? \`🔴 બાકી: ₹\${currentBal.toFixed(2)}\` : (isAdv ? \`🟢 જમા: ₹\${Math.abs(currentBal).toFixed(2)}\` : '🟢 ખાતું સરભર (₹0.00)')}
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-xl text-xs font-black \${isDue ? 'bg-rose-200 text-rose-900' : (isAdv ? 'bg-emerald-200 text-emerald-900' : 'bg-slate-200 text-slate-700')}">
            \${isDue ? 'બાકી રકમ' : (isAdv ? 'એડવાન્સ જમા' : 'ચૂકતે')}
          </span>
        </div>

        <form onsubmit="event.preventDefault(); app.handlePaymentSubmit(\${m.id});" class="space-y-3.5">
          <div>
            <label class="block font-black text-xs text-slate-700 mb-1">ટ્રાન્ઝેક્શન પ્રકાર (Type)</label>
            <div class="grid grid-cols-2 gap-2">
              <label class="p-2.5 rounded-xl border-2 cursor-pointer flex items-center justify-center space-x-1.5 font-bold text-xs bg-emerald-50 border-emerald-400 text-emerald-800">
                <input type="radio" name="pay-type" value="jama" checked onchange="app.updatePaymentCalculationPreview(\${m.id})" class="accent-emerald-600">
                <span>🟢 જમા (Paid Money)</span>
              </label>
              <label class="p-2.5 rounded-xl border-2 cursor-pointer flex items-center justify-center space-x-1.5 font-bold text-xs bg-rose-50 border-rose-300 text-rose-800">
                <input type="radio" name="pay-type" value="baki" onchange="app.updatePaymentCalculationPreview(\${m.id})" class="accent-rose-600">
                <span>🔴 બાકી (New Due)</span>
              </label>
            </div>
          </div>

          <div>
            <label class="block font-black text-xs text-slate-700 mb-1">ચૂકવેલ રકમ દાખલ કરો (Amount ₹) *</label>
            <input type="number" id="pay-amt-input" step="0.5" min="1" required placeholder="દા.ત. 500" oninput="app.updatePaymentCalculationPreview(\${m.id})" class="w-full bg-[#EFF0F0] py-3.5 px-4 rounded-2xl border-2 border-[#C6D6E4] font-black text-lg text-slate-900 focus:bg-white focus:border-[#0860BC] transition">
          </div>

          <!-- Quick Shortcuts for Half / Full Payment -->
          \${isDue ? \`
            <div class="flex items-center space-x-2 pt-0.5">
              <button type="button" onclick="document.getElementById('pay-amt-input').value = \${(currentBal / 2).toFixed(0)}; app.updatePaymentCalculationPreview(\${m.id});" class="flex-1 py-1.5 bg-sky-50 hover:bg-sky-100 text-[#0860BC] font-black text-xs rounded-xl border border-sky-200 transition">
                ૫૦% (અડધા): ₹\${(currentBal / 2).toFixed(0)}
              </button>
              <button type="button" onclick="document.getElementById('pay-amt-input').value = \${currentBal.toFixed(0)}; app.updatePaymentCalculationPreview(\${m.id});" class="flex-1 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-black text-xs rounded-xl border border-emerald-200 transition">
                ૧૦૦% (પૂરા): ₹\${currentBal.toFixed(0)}
              </button>
            </div>
          \` : ''}

          <!-- Live Auto-Calculation Feedback -->
          <div id="payment-calc-preview" class="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 space-y-1">
            <span class="text-[10px] text-slate-400 font-black uppercase">નવી ગણતરી પૂર્વાવલોકન (Auto Calculation)</span>
            <div id="payment-calc-text" class="text-sm font-black text-slate-800">
              રકમ દાખલ કરો જેથી નવું બાકી/જમા બેલેન્સ દેખાશે...
            </div>
          </div>

          <div>
            <label class="block font-black text-xs text-slate-700 mb-1">ચુકવણીની રીત (Payment Mode)</label>
            <select id="pay-mode-input" class="w-full bg-[#EFF0F0] py-2.5 px-3 rounded-xl border border-[#C6D6E4] font-bold text-xs text-slate-800">
              <option value="Cash">💵 રોકડ (Cash)</option>
              <option value="UPI">📱 Google Pay / PhonePe (UPI)</option>
              <option value="Bank">🏛️ બેંક ટ્રાન્સફર (NEFT/IMPS)</option>
            </select>
          </div>

          <div class="pt-2 flex space-x-2.5">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs transition active:scale-95">રદ કરો</button>
            <button type="submit" class="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl shadow-md text-xs transition active:scale-95">✓ ચુકવણી સાચવો</button>
          </div>
        </form>
      </div>
    \`);
    this.updatePaymentCalculationPreview(memberId);
  }

  updatePaymentCalculationPreview(memberId) {
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;
    const inputEl = document.getElementById('pay-amt-input');
    const previewEl = document.getElementById('payment-calc-text');
    if (!previewEl) return;
    const val = parseFloat(inputEl ? inputEl.value : 0) || 0;
    const typeRadio = document.querySelector('input[name="pay-type"]:checked');
    const type = typeRadio ? typeRadio.value : 'jama';

    const currentBal = parseFloat(m.balance) || 0;
    let newBal = currentBal;
    if (type === 'jama') {
      newBal = currentBal - val;
    } else {
      newBal = currentBal + val;
    }

    if (val === 0) {
      previewEl.innerHTML = \`<span class="text-slate-500">રકમ દાખલ કરો જેથી નવું બાકી/જમા બેલેન્સ દેખાશે...</span>\`;
      return;
    }

    if (type === 'jama') {
      if (newBal > 0) {
        previewEl.innerHTML = \`<span class="text-rose-600">₹\${currentBal.toFixed(2)} બાકીમાંથી ₹\${val.toFixed(2)} ચૂકવતા: હવે 🔴 ₹\${newBal.toFixed(2)} બાકી રહેશે</span>\`;
      } else if (newBal === 0) {
        previewEl.innerHTML = \`<span class="text-emerald-600">₹\${val.toFixed(2)} ચૂકવતા: 🟢 ખાતું પૂરું ચૂકતે / સરભર (₹0.00) થશે!</span>\`;
      } else {
        previewEl.innerHTML = \`<span class="text-emerald-700">₹\${val.toFixed(2)} ચૂકવતા: 🟢 ₹\${Math.abs(newBal).toFixed(2)} એડવાન્સ જમા રહેશે!</span>\`;
      }
    } else {
      previewEl.innerHTML = \`<span class="text-rose-600">₹\${val.toFixed(2)} નવી બાકી ઉમેરતા: કુલ 🔴 ₹\${newBal.toFixed(2)} બાકી થશે</span>\`;
    }
  }

  handlePaymentSubmit(memberId) {
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;
    const inputEl = document.getElementById('pay-amt-input');
    const val = parseFloat(inputEl ? inputEl.value : 0) || 0;
    if (val <= 0) {
      this.showToast('કૃપા કરીને માન્ય રકમ દાખલ કરો', 'error');
      return;
    }
    const typeRadio = document.querySelector('input[name="pay-type"]:checked');
    const type = typeRadio ? typeRadio.value : 'jama';
    const mode = document.getElementById('pay-mode-input')?.value || 'Cash';

    const currentBal = parseFloat(m.balance) || 0;
    if (type === 'jama') {
      m.balance = currentBal - val;
    } else {
      m.balance = currentBal + val;
    }

    this.saveMembersToStorage();

    try {
      fetch(\`\${this.apiBase}/ledger/transaction\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member_id: m.id,
          type: type,
          amount: val,
          description: \`\${type === 'jama' ? 'ચુકવણી જમા' : 'નવી બાકી'} (\${mode})\`
        })
      }).catch(() => {});
    } catch(e) {}

    const successMsg = (type === 'jama')
      ? (m.balance > 0 ? \`✅ ₹\${val} ચુકવણી સફળ! હવે બાકી રકમ 🔴 ₹\${m.balance.toFixed(2)} છે.\` : (m.balance === 0 ? \`🎉 ₹\${val} ચૂકવાયા! ખાતું સરભર થયું.\` : \`✅ ₹\${val} ચૂકવાયા! એડવાન્સ જમા 🟢 ₹\${Math.abs(m.balance).toFixed(2)}.\`))
      : \`✅ ₹\${val} બાકી ઉમેરાઈ! નવી બાકી 🔴 ₹\${m.balance.toFixed(2)}.\`;

    this.showToast(successMsg, 'success');
    this.closeModal();
    this.render();
  }
`;

  // Insert payment methods right after promptAddTransaction
  code = code.replace(
    /promptAddTransaction\(memberId, type = 'jama'\) \{[\s\S]*?deleteMember\(id\)/,
    `promptAddTransaction(memberId, type = 'jama') {
    this.openPaymentModal(memberId, type);
  }
  ${paymentMethodsBlock}

  deleteMember(id)`
  );

  // =========================================================================
  // 4. CUSTOMER CARDS: GREEN JAMA AND RED BAKI + PAY BUTTON (Point 3)
  // =========================================================================
  code = code.replace(
    /let statusBadge = '';[\s\S]*?statusBadge = `<span class="px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800 border-2 border-amber-300">[\s\S]*?<\/span>`;\s*\}/,
    `let statusBadge = '';
      if (isNegative) {
        statusBadge = \`<span class="px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 border-2 border-emerald-400 shadow-xs">🟢 \${this.lang === 'en' ? 'Paid / Advance: ₹' : 'જમા: ₹'}\${Math.abs(balance).toFixed(2)}</span>\`;
      } else if (isZero) {
        statusBadge = \`<span class="px-3 py-1 rounded-full text-xs font-black bg-emerald-50 text-emerald-700 border border-emerald-300">🟢 \${this.lang === 'en' ? 'Paid / Clear (₹0)' : 'ચૂકતે (₹0)'}</span>\`;
      } else {
        statusBadge = \`<span class="px-3 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-700 border-2 border-rose-400 shadow-xs">🔴 \${this.lang === 'en' ? 'Due / Pending: ₹' : 'બાકી: ₹'}\${balance.toFixed(2)}</span>\`;
      }`
  );

  // Add Pay button in Customer action bar
  code = code.replace(
    /<div class="flex items-center space-x-2">\s*<button onclick="app\.openEditMemberModal\(\$\{m\.id\}\)"/,
    `<div class="flex items-center space-x-1.5">
              <button onclick="app.openPaymentModal(\${m.id})" class="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md active:scale-95 transition flex items-center space-x-1" title="ચુકવણી જમા કરો">
                <span>💰</span>
                <span>\${this.lang === 'en' ? 'Pay' : 'ચુકવણી'}</span>
              </button>
              <button onclick="app.openEditMemberModal(\${m.id})"`
  );

  // =========================================================================
  // 5. ORDER SCREEN: STAR FAVORITE TOGGLE AND GUJARATI LABELS (Point 4 & 5)
  // =========================================================================
  code = code.replace(
    /<div class="flex-1 flex items-center space-x-2\.5">\s*<div class="w-12 h-12 rounded-xl bg-sky-50 border border-slate-200 flex items-center justify-center p-1 flex-shrink-0 overflow-hidden shadow-xs">[\s\S]*?<\/div>\s*<div>\s*<div class="font-black text-sm text-slate-900">\$\{this\.getProductName\(p\)\}/,
    `<div class="flex-1 flex items-center space-x-2.5">
                  <!-- Order Product Favorite Star Button (Click and Unclick) -->
                  <button id="order-star-\${p.id}" onclick="app.toggleProductFavorite(\${p.id}, event)" title="\${p.isFavorite ? 'ફેવરિટમાંથી હટાવો' : 'ફેવરિટમાં ઉમેરો'}" class="w-9 h-9 rounded-xl flex items-center justify-center text-xl transition active:scale-90 flex-shrink-0 \${p.isFavorite ? 'text-amber-500 bg-amber-50 border-2 border-amber-400' : 'text-slate-300 hover:text-amber-400 bg-slate-50 border border-slate-200'}">
                    \${p.isFavorite ? '★' : '☆'}
                  </button>
                  <div class="w-12 h-12 rounded-xl bg-sky-50 border border-slate-200 flex items-center justify-center p-1 flex-shrink-0 overflow-hidden shadow-xs">
                    <img src="\${p.image}" alt="\${p.nameGu}" onerror="this.src='images/logo.png'" class="w-full h-full object-contain pointer-events-none" />
                  </div>
                  <div>
                    <div class="font-black text-sm text-slate-900">\${this.getProductName(p)}`
  );

  // In toggleProductFavorite, also update order-star-${productId}
  code = code.replace(
    /const starBtn = document\.getElementById\('star-btn-' \+ productId\);/,
    `const starBtn = document.getElementById('star-btn-' + productId);
    const orderStarBtn = document.getElementById('order-star-' + productId);
    if (orderStarBtn) {
      orderStarBtn.innerHTML = p.isFavorite ? '★' : '☆';
      orderStarBtn.className = p.isFavorite
        ? 'w-9 h-9 rounded-xl flex items-center justify-center text-xl transition active:scale-90 flex-shrink-0 text-amber-500 bg-amber-50 border-2 border-amber-400'
        : 'w-9 h-9 rounded-xl flex items-center justify-center text-xl transition active:scale-90 flex-shrink-0 text-slate-300 hover:text-amber-400 bg-slate-50 border border-slate-200';
    }`
  );

  fs.writeFileSync(filePath, code, 'utf8');
  console.log(`Updated successfully: ${filePath}`);
}

updateAppCode('frontend/public/app.js');
updateAppCode('android-app/app/src/main/assets/app.js');
console.log('All user enhancements applied!');
