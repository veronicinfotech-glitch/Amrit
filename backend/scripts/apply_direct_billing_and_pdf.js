const fs = require('fs');

let appJs = fs.readFileSync('frontend/public/app.js', 'utf8');

console.log('1. Updating updateOrderItemQty to sync in-place Jama & Baki live...');

const oldUpdateOrderItemQty = `    const amtEl = document.getElementById('order-grand-total-amt');
    const qtyEl = document.getElementById('order-grand-total-qty');
    if (amtEl) amtEl.textContent = '₹' + grandAmt.toFixed(2);
    if (qtyEl) {
      qtyEl.innerHTML = grandQty.toFixed(1) + ' Litres • <strong>' + grandCrates.toFixed(1) + ' Crates (કેરેટ)</strong>';
    }`;

const newUpdateOrderItemQty = `    const amtEl = document.getElementById('order-grand-total-amt');
    const qtyEl = document.getElementById('order-grand-total-qty');
    if (amtEl) amtEl.textContent = '₹' + grandAmt.toFixed(2);
    if (qtyEl) {
      qtyEl.innerHTML = grandQty.toFixed(1) + ' Litres • <strong>' + grandCrates.toFixed(1) + ' Crates (કેરેટ)</strong>';
    }

    const jamaInput = document.getElementById('order-jama-input');
    if (jamaInput && (!jamaInput.dataset.userEdited || jamaInput.dataset.userEdited === 'false')) {
      jamaInput.value = grandAmt.toFixed(2);
    }
    this.updateOrderBakiLive();`;

if (appJs.includes(oldUpdateOrderItemQty)) {
  appJs = appJs.replace(oldUpdateOrderItemQty, newUpdateOrderItemQty);
  console.log('✅ Updated updateOrderItemQty');
} else {
  console.error('❌ Could not find oldUpdateOrderItemQty');
}

console.log('2. Adding setOrderJamaQuick & updateOrderBakiLive methods...');

const liveMethods = `
  setOrderJamaQuick(fraction) {
    let totalAmt = 0;
    this.products.forEach(prod => {
      const itm = this.orderState.items[prod.id] || { morning: 0, evening: 0 };
      const q = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      totalAmt += (q * prod.rate);
    });
    const jamaInput = document.getElementById('order-jama-input');
    if (jamaInput) {
      jamaInput.dataset.userEdited = 'true';
      jamaInput.value = (totalAmt * fraction).toFixed(2);
      this.updateOrderBakiLive();
    }
  }

  updateOrderBakiLive() {
    let totalAmt = 0;
    this.products.forEach(prod => {
      const itm = this.orderState.items[prod.id] || { morning: 0, evening: 0 };
      const q = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      totalAmt += (q * prod.rate);
    });
    const jamaInput = document.getElementById('order-jama-input');
    const jamaVal = jamaInput ? parseFloat(jamaInput.value) || 0 : 0;
    const bakiBadge = document.getElementById('order-live-baki-badge');
    const bakiVal = totalAmt - jamaVal;

    if (bakiBadge) {
      if (bakiVal <= 0 && totalAmt > 0) {
        bakiBadge.className = 'px-2 py-0.5 rounded-lg text-[10.5px] font-black bg-emerald-500 text-white';
        bakiBadge.textContent = '🟢 ₹0.00 (૧૦૦% સંપૂર્ણ ચૂકતે)';
      } else if (bakiVal > 0) {
        bakiBadge.className = 'px-2 py-0.5 rounded-lg text-[10.5px] font-black bg-rose-500 text-white';
        bakiBadge.textContent = '🔴 બાકી: ₹' + bakiVal.toFixed(2);
      } else {
        bakiBadge.className = 'px-2 py-0.5 rounded-lg text-[10.5px] font-black bg-sky-500 text-white';
        bakiBadge.textContent = '₹0.00';
      }
    }
  }
`;

if (!appJs.includes('setOrderJamaQuick(fraction)')) {
  appJs = appJs.replace('getT(key) {', liveMethods + '\n  getT(key) {');
  console.log('✅ Added setOrderJamaQuick & updateOrderBakiLive');
}

console.log('3. Updating Grand Total Bar in renderOrder...');

const oldGrandTotalBar = `        <!-- Grand Total Bar (Image 1 Style with Live Crate Counting) -->
        <div class="mt-6 mb-12 p-4 rounded-3xl shadow-xl flex items-center justify-between text-white" style="background: linear-gradient(135deg, #0860BC, #0070EB);">
          <div>
            <div class="text-[11px] font-bold text-sky-200 uppercase tracking-wider">કુલ ઓર્ડર રકમ (GRAND TOTAL)</div>
            <div id="order-grand-total-amt" class="text-2xl sm:text-3xl font-black text-white leading-tight">₹\${grandTotalAmt.toFixed(2)}</div>
            <div id="order-grand-total-qty" class="text-[11px] text-sky-100 font-bold mt-0.5">
              \${grandTotalQty.toFixed(1)} Litres • <strong>\${grandTotalCrates.toFixed(1)} Crates (કેરેટ)</strong>
            </div>
          </div>
          <button onclick="app.handleSaveOrderAndGenerateInvoice()" class="px-5 py-3 bg-white text-[#0070EB] hover:bg-sky-50 font-black rounded-2xl shadow-lg active:scale-95 transition flex items-center space-x-1.5 text-xs sm:text-sm">
            <span>📄 સેવ & બિલ બનાવો</span>
          </button>
        </div>`;

const newGrandTotalBar = `        <!-- In-Place Billing & Direct PDF Bar (No Popup Needed!) -->
        <div class="mt-6 mb-12 p-4 sm:p-5 rounded-3xl shadow-2xl text-white space-y-4" style="background: linear-gradient(135deg, #0860BC, #0070EB);">
          
          <!-- Top Row: Grand Total & Live In-Place Jama-Baki Fields -->
          <div class="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-white/20">
            <div>
              <div class="text-[11px] font-bold text-sky-200 uppercase tracking-wider">૧. કુલ ઓર્ડર રકમ (GRAND TOTAL)</div>
              <div id="order-grand-total-amt" class="text-2xl sm:text-3xl font-black text-white leading-tight">₹\${grandTotalAmt.toFixed(2)}</div>
              <div id="order-grand-total-qty" class="text-[11px] text-sky-100 font-bold mt-0.5">
                \${grandTotalQty.toFixed(1)} Litres • <strong>\${grandTotalCrates.toFixed(1)} Crates (કેરેટ)</strong>
              </div>
            </div>

            <!-- In-Place Jama Input & Live Baki Display (NO POPUP!) -->
            <div class="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/25 flex flex-col space-y-1.5 min-w-[220px]">
              <div class="flex justify-between items-center text-[10px] font-bold text-sky-100">
                <span>૨. જમા રકમ (Jama Paid):</span>
                <div class="space-x-1">
                  <button type="button" onclick="app.setOrderJamaQuick(1.0)" class="px-1.5 py-0.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded text-[9.5px] font-black active:scale-95 transition">૧૦૦%</button>
                  <button type="button" onclick="app.setOrderJamaQuick(0.5)" class="px-1.5 py-0.5 bg-sky-500 hover:bg-sky-600 text-white rounded text-[9.5px] font-black active:scale-95 transition">૫૦%</button>
                  <button type="button" onclick="app.setOrderJamaQuick(0)" class="px-1.5 py-0.5 bg-rose-500 hover:bg-rose-600 text-white rounded text-[9.5px] font-black active:scale-95 transition">₹0</button>
                </div>
              </div>
              <div class="relative">
                <span class="absolute left-2.5 top-1.5 text-slate-500 font-black text-sm">₹</span>
                <input type="number" id="order-jama-input" data-user-edited="false" value="\${grandTotalAmt.toFixed(2)}" step="1" min="0" oninput="this.dataset.userEdited='true'; app.updateOrderBakiLive();" class="w-full pl-6 pr-3 py-1 bg-white text-slate-900 rounded-xl font-black text-sm border-2 border-transparent focus:border-emerald-500 focus:outline-none">
              </div>
              <div class="flex justify-between items-center text-[10.5px] font-black pt-1">
                <span class="text-sky-200">૩. બાકી રકમ (Baki):</span>
                <span id="order-live-baki-badge" class="px-2 py-0.5 rounded-lg text-[10px] font-black bg-emerald-500 text-white">🟢 ₹0.00 (૧૦૦% સંપૂર્ણ ચૂકતે)</span>
              </div>
            </div>
          </div>

          <!-- Bottom Row: Direct Actions (DIRECT PDF CONVERT - NO POPUP!) -->
          <div class="flex flex-wrap items-center justify-between gap-2.5">
            <div class="text-[10px] text-sky-100 font-bold flex items-center space-x-1">
              <span>⚡ સીધું PDF બનાવો & ટેમ્પો/ગ્રાહકને મોકલો (કોઈ પોપઅપ વિના)</span>
            </div>
            
            <div class="flex items-center space-x-2 flex-wrap">
              <button onclick="app.handleDirectSaveAndDownloadPdf()" class="px-4 py-2 bg-white text-[#0070EB] hover:bg-sky-50 font-black rounded-xl shadow-md active:scale-95 transition flex items-center space-x-1.5 text-xs sm:text-sm">
                <span>📄 સીધું PDF ડાઉનલોડ</span>
              </button>
              <button onclick="app.handleDirectSaveAndWhatsApp()" class="px-3 py-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-black rounded-xl shadow-md active:scale-95 transition flex items-center space-x-1 text-xs">
                <img src="images/whatsapp.svg" alt="WA" class="w-3.5 h-3.5 inline-block object-contain" />
                <span>WhatsApp PDF</span>
              </button>
              <button onclick="app.handleDirectSaveAndPrint()" class="px-3 py-2 bg-slate-900 hover:bg-black text-white font-black rounded-xl shadow-md active:scale-95 transition flex items-center space-x-1 text-xs">
                <span>🖨️ પ્રિન્ટ</span>
              </button>
              <button onclick="app.handleSaveOrderAndGenerateInvoice()" class="px-2.5 py-2 bg-sky-700/80 hover:bg-sky-600 text-white font-bold rounded-xl text-xs active:scale-95 transition" title="ઇનવોઇસ સ્ક્રીન પર જુઓ">
                <span>👁️ બિલ જુઓ</span>
              </button>
            </div>
          </div>
        </div>`;

if (appJs.includes(oldGrandTotalBar)) {
  appJs = appJs.replace(oldGrandTotalBar, newGrandTotalBar);
  console.log('✅ Replaced Grand Total Bar with In-Place Billing & Direct PDF Bar');
} else {
  console.error('❌ Could not find oldGrandTotalBar');
}

console.log('4. Adding direct save handlers (handleDirectSaveAndDownloadPdf, handleDirectSaveAndWhatsApp, handleDirectSaveAndPrint)...');

const directSaveHandlers = `
  async handleDirectSaveAndDownloadPdf(memberId = null) {
    const memId = memberId || this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
    const today = new Date().toISOString().split('T')[0];
    
    const jamaInput = document.getElementById('order-jama-input');
    const jamaAmt = jamaInput ? parseFloat(jamaInput.value) || 0 : 0;
    
    let activeItems = [];
    let totalAmt = 0;
    let totalQty = 0;

    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const mQty = parseFloat(itm.morning) || 0;
      const eQty = parseFloat(itm.evening) || 0;
      if (mQty > 0) {
        this.ordersCache.unshift({
          id: Date.now() + Math.floor(Math.random() * 100),
          member_id: member.id,
          member_code: member.member_code,
          member_name: member.full_name,
          mobile: member.mobile,
          product_id: p.id,
          product_name: p.nameGu,
          quantity: mQty,
          rate: p.rate,
          amount: mQty * p.rate,
          session: 'morning',
          date: today,
          status: 'active',
          fat: p.defaultFat,
          snf: p.defaultSnf
        });
        activeItems.push({
          nameGu: p.nameGu,
          nameEn: p.nameEn,
          qty: mQty,
          rate: p.rate,
          amount: mQty * p.rate,
          fat: p.defaultFat,
          snf: p.defaultSnf,
          shiftNote: 'Morning: ' + mQty + 'L'
        });
        totalAmt += (mQty * p.rate);
        totalQty += mQty;
      }
      if (eQty > 0) {
        this.ordersCache.unshift({
          id: Date.now() + Math.floor(Math.random() * 100) + 1,
          member_id: member.id,
          member_code: member.member_code,
          member_name: member.full_name,
          mobile: member.mobile,
          product_id: p.id,
          product_name: p.nameGu,
          quantity: eQty,
          rate: p.rate,
          amount: eQty * p.rate,
          session: 'evening',
          date: today,
          status: 'active',
          fat: p.defaultFat,
          snf: p.defaultSnf
        });
        activeItems.push({
          nameGu: p.nameGu,
          nameEn: p.nameEn,
          qty: eQty,
          rate: p.rate,
          amount: eQty * p.rate,
          fat: p.defaultFat,
          snf: p.defaultSnf,
          shiftNote: 'Evening: ' + eQty + 'L'
        });
        totalAmt += (eQty * p.rate);
        totalQty += eQty;
      }
    });

    if (activeItems.length === 0) {
      this.showToast('⚠️ કૃપા કરીને ઓછામાં ઓછો એક પ્રોડક્ટ જથ્થો નાખો!', 'warning');
      return;
    }

    this.saveOrdersToStorage();

    const prevBal = parseFloat(member.balance || 0);
    const newBal = (prevBal + totalAmt) - jamaAmt;
    member.balance = newBal;
    this.saveMembersToStorage();

    const invNum = "INV-" + Math.floor(100 + Math.random() * 900);
    const invDate = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    const invoiceHtml = this.generateA4InvoiceHtml(member, activeItems, totalAmt, totalQty, invNum, invDate, prevBal, jamaAmt);

    let offscreen = document.getElementById('offscreen-direct-pdf-container');
    if (!offscreen) {
      offscreen = document.createElement('div');
      offscreen.id = 'offscreen-direct-pdf-container';
      offscreen.style.position = 'fixed';
      offscreen.style.left = '-9999px';
      offscreen.style.top = '0';
      offscreen.style.width = '800px';
      offscreen.style.background = '#ffffff';
      offscreen.style.zIndex = '-9999';
      document.body.appendChild(offscreen);
    }
    offscreen.innerHTML = invoiceHtml;

    const filename = \`\${invNum}_\${member.full_name}.pdf\`;
    this.showToast('📄 PDF સીધું ડાઉનલોડ થઈ રહ્યું છે...', 'info');
    await this.downloadInvoicePdf('offscreen-direct-pdf-container', filename);

    this.showToast(\`✅ ઓર્ડર સેવ! ₹\${jamaAmt.toFixed(2)} જમા • બાકી ₹\${newBal.toFixed(2)} • PDF ડાઉનલોડ પૂર્ણ!\`, 'success');

    this.orderState.items = {};
    const content = document.getElementById('app-content');
    if (content) {
      this.renderOrder(content);
    }
  }

  async handleDirectSaveAndWhatsApp(memberId = null) {
    const memId = memberId || this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
    const today = new Date().toISOString().split('T')[0];
    
    const jamaInput = document.getElementById('order-jama-input');
    const jamaAmt = jamaInput ? parseFloat(jamaInput.value) || 0 : 0;
    
    let activeItems = [];
    let totalAmt = 0;
    let totalQty = 0;

    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const mQty = parseFloat(itm.morning) || 0;
      const eQty = parseFloat(itm.evening) || 0;
      if (mQty > 0) {
        this.ordersCache.unshift({
          id: Date.now() + Math.floor(Math.random() * 100),
          member_id: member.id,
          member_code: member.member_code,
          member_name: member.full_name,
          mobile: member.mobile,
          product_id: p.id,
          product_name: p.nameGu,
          quantity: mQty,
          rate: p.rate,
          amount: mQty * p.rate,
          session: 'morning',
          date: today,
          status: 'active',
          fat: p.defaultFat,
          snf: p.defaultSnf
        });
        activeItems.push({
          nameGu: p.nameGu,
          nameEn: p.nameEn,
          qty: mQty,
          rate: p.rate,
          amount: mQty * p.rate,
          fat: p.defaultFat,
          snf: p.defaultSnf,
          shiftNote: 'Morning: ' + mQty + 'L'
        });
        totalAmt += (mQty * p.rate);
        totalQty += mQty;
      }
      if (eQty > 0) {
        this.ordersCache.unshift({
          id: Date.now() + Math.floor(Math.random() * 100) + 1,
          member_id: member.id,
          member_code: member.member_code,
          member_name: member.full_name,
          mobile: member.mobile,
          product_id: p.id,
          product_name: p.nameGu,
          quantity: eQty,
          rate: p.rate,
          amount: eQty * p.rate,
          session: 'evening',
          date: today,
          status: 'active',
          fat: p.defaultFat,
          snf: p.defaultSnf
        });
        activeItems.push({
          nameGu: p.nameGu,
          nameEn: p.nameEn,
          qty: eQty,
          rate: p.rate,
          amount: eQty * p.rate,
          fat: p.defaultFat,
          snf: p.defaultSnf,
          shiftNote: 'Evening: ' + eQty + 'L'
        });
        totalAmt += (eQty * p.rate);
        totalQty += eQty;
      }
    });

    if (activeItems.length === 0) {
      this.showToast('⚠️ કૃપા કરીને ઓછામાં ઓછો એક પ્રોડક્ટ જથ્થો નાખો!', 'warning');
      return;
    }

    this.saveOrdersToStorage();

    const prevBal = parseFloat(member.balance || 0);
    const newBal = (prevBal + totalAmt) - jamaAmt;
    member.balance = newBal;
    this.saveMembersToStorage();

    const invNum = "INV-" + Math.floor(100 + Math.random() * 900);
    const invDate = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    const invoiceHtml = this.generateA4InvoiceHtml(member, activeItems, totalAmt, totalQty, invNum, invDate, prevBal, jamaAmt);

    let offscreen = document.getElementById('offscreen-direct-pdf-container');
    if (!offscreen) {
      offscreen = document.createElement('div');
      offscreen.id = 'offscreen-direct-pdf-container';
      offscreen.style.position = 'fixed';
      offscreen.style.left = '-9999px';
      offscreen.style.top = '0';
      offscreen.style.width = '800px';
      offscreen.style.background = '#ffffff';
      offscreen.style.zIndex = '-9999';
      document.body.appendChild(offscreen);
    }
    offscreen.innerHTML = invoiceHtml;

    const filename = \`\${invNum}_\${member.full_name}.pdf\`;
    const caption = \`🥛 *અમૃત ડેરી - ટેક્સ ઇનવોઇસ*\\n🧾 બિલ નં: \${invNum}\\n👤 ગ્રાહક: \${member.full_name}\\n💰 કુલ રકમ: ₹\${(prevBal + totalAmt).toFixed(2)}\\n🟢 જમા રકમ: ₹\${jamaAmt.toFixed(2)}\\n🔴 ચોખ્ખી બાકી: ₹\${newBal.toFixed(2)}\`;

    this.showToast('🟢 WhatsApp માં PDF મોકલાઈ રહ્યું છે...', 'info');
    await this.sharePdfDirectToWhatsApp('offscreen-direct-pdf-container', filename, member.mobile, caption);

    this.orderState.items = {};
    const content = document.getElementById('app-content');
    if (content) {
      this.renderOrder(content);
    }
  }

  handleDirectSaveAndPrint(memberId = null) {
    const memId = memberId || this.orderState.selectedMemberId;
    const member = (memId ? this.membersCache.find(m => String(m.id) === String(memId)) : this.membersCache[0]) || this.membersCache[0];
    const today = new Date().toISOString().split('T')[0];
    
    const jamaInput = document.getElementById('order-jama-input');
    const jamaAmt = jamaInput ? parseFloat(jamaInput.value) || 0 : 0;
    
    let activeItems = [];
    let totalAmt = 0;
    let totalQty = 0;

    this.products.forEach(p => {
      const itm = this.orderState.items[p.id] || { morning: 0, evening: 0 };
      const mQty = parseFloat(itm.morning) || 0;
      const eQty = parseFloat(itm.evening) || 0;
      if (mQty > 0) {
        this.ordersCache.unshift({
          id: Date.now() + Math.floor(Math.random() * 100),
          member_id: member.id,
          member_code: member.member_code,
          member_name: member.full_name,
          mobile: member.mobile,
          product_id: p.id,
          product_name: p.nameGu,
          quantity: mQty,
          rate: p.rate,
          amount: mQty * p.rate,
          session: 'morning',
          date: today,
          status: 'active',
          fat: p.defaultFat,
          snf: p.defaultSnf
        });
        activeItems.push({
          nameGu: p.nameGu,
          nameEn: p.nameEn,
          qty: mQty,
          rate: p.rate,
          amount: mQty * p.rate,
          fat: p.defaultFat,
          snf: p.defaultSnf,
          shiftNote: 'Morning: ' + mQty + 'L'
        });
        totalAmt += (mQty * p.rate);
        totalQty += mQty;
      }
      if (eQty > 0) {
        this.ordersCache.unshift({
          id: Date.now() + Math.floor(Math.random() * 100) + 1,
          member_id: member.id,
          member_code: member.member_code,
          member_name: member.full_name,
          mobile: member.mobile,
          product_id: p.id,
          product_name: p.nameGu,
          quantity: eQty,
          rate: p.rate,
          amount: eQty * p.rate,
          session: 'evening',
          date: today,
          status: 'active',
          fat: p.defaultFat,
          snf: p.defaultSnf
        });
        activeItems.push({
          nameGu: p.nameGu,
          nameEn: p.nameEn,
          qty: eQty,
          rate: p.rate,
          amount: eQty * p.rate,
          fat: p.defaultFat,
          snf: p.defaultSnf,
          shiftNote: 'Evening: ' + eQty + 'L'
        });
        totalAmt += (eQty * p.rate);
        totalQty += eQty;
      }
    });

    if (activeItems.length === 0) {
      this.showToast('⚠️ કૃપા કરીને ઓછામાં ઓછો એક પ્રોડક્ટ જથ્થો નાખો!', 'warning');
      return;
    }

    this.saveOrdersToStorage();

    const prevBal = parseFloat(member.balance || 0);
    const newBal = (prevBal + totalAmt) - jamaAmt;
    member.balance = newBal;
    this.saveMembersToStorage();

    const invNum = "INV-" + Math.floor(100 + Math.random() * 900);
    const invDate = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    const invoiceHtml = this.generateA4InvoiceHtml(member, activeItems, totalAmt, totalQty, invNum, invDate, prevBal, jamaAmt);

    let offscreen = document.getElementById('offscreen-direct-pdf-container');
    if (!offscreen) {
      offscreen = document.createElement('div');
      offscreen.id = 'offscreen-direct-pdf-container';
      offscreen.style.position = 'fixed';
      offscreen.style.left = '-9999px';
      offscreen.style.top = '0';
      offscreen.style.width = '800px';
      offscreen.style.background = '#ffffff';
      offscreen.style.zIndex = '-9999';
      document.body.appendChild(offscreen);
    }
    offscreen.innerHTML = invoiceHtml;

    this.showToast('🖨️ પ્રિન્ટ તૈયાર થઈ રહી છે...', 'info');
    this.triggerPrintElement('offscreen-direct-pdf-container', 'Invoice_' + invNum);

    this.orderState.items = {};
    const content = document.getElementById('app-content');
    if (content) {
      this.renderOrder(content);
    }
  }
`;

if (!appJs.includes('handleDirectSaveAndDownloadPdf')) {
  appJs = appJs.replace('handleSaveOrderAndGenerateInvoice(memberId) {', directSaveHandlers + '\n  handleSaveOrderAndGenerateInvoice(memberId) {');
  console.log('✅ Added handleDirectSaveAndDownloadPdf, handleDirectSaveAndWhatsApp, handleDirectSaveAndPrint');
}

fs.writeFileSync('frontend/public/app.js', appJs, 'utf8');
console.log('🎉 Done patching frontend/public/app.js!');
