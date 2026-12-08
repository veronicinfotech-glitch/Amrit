const fs = require('fs');
const path = require('path');

const appPath = path.resolve('E:/Amrit/Amrit/frontend/public/app.js');
let appContent = fs.readFileSync(appPath, 'utf8');

// 1. In saveCurrentOrderLocallyAsync: Fix member balance calculation
const oldBalanceCalc = `    if (member) {
      const addedBaki = totalOrderAmt;
      const addedJama = finalJama;
      member.total_baki = (parseFloat(member.total_baki) || 0) + addedBaki;
      member.total_jama = (parseFloat(member.total_jama) || 0) + addedJama;
      const openBal = parseFloat(member.opening_balance) || 0;
      member.current_balance = openBal + member.total_baki - member.total_jama;
      member.balance = member.current_balance;

      const mIdx = (this.membersCache || []).findIndex(m => String(m.id) === String(member.id));
      if (mIdx !== -1) {
        this.membersCache[mIdx] = { ...this.membersCache[mIdx], ...member };
      }
      this.saveMembersToStorage();
    }`;

const newBalanceCalc = `    if (member) {
      const addedBaki = totalOrderAmt;
      const addedJama = finalJama;
      member.total_baki = (parseFloat(member.total_baki) || 0) + addedBaki;
      member.total_jama = (parseFloat(member.total_jama) || 0) + addedJama;
      const prevBal = parseFloat(member.balance) || 0;
      if (member.opening_balance === undefined || member.opening_balance === null) {
        member.opening_balance = prevBal;
      }
      member.current_balance = prevBal + bakiToAdd;
      member.balance = member.current_balance;

      const mIdx = (this.membersCache || []).findIndex(m => String(m.id) === String(member.id));
      if (mIdx !== -1) {
        this.membersCache[mIdx] = { ...this.membersCache[mIdx], ...member };
      }
      this.saveMembersToStorage();
    }`;

if (appContent.includes(oldBalanceCalc)) {
  appContent = appContent.replace(oldBalanceCalc, newBalanceCalc);
  console.log('✓ Fixed balance calculation in saveCurrentOrderLocallyAsync');
} else {
  console.warn('WARN: oldBalanceCalc not found');
}

// 2. In handleLogin: Restore if (this.isSetupRecoveryMode) for Case C
const oldLoginCaseC = `      // Case C: Authenticated account exists in Firebase Auth but profile is missing in Firestore
      if (!uDoc || !uDoc.exists) {
        console.log('[Login Case C] Authenticated user without Firestore profile. Recovering for UID:', authUser.uid);
        this.showToast(this.lang === 'en' ? 'Setting up distributor profile...' : 'નવી પ્રોફાઇલ સેટ થઈ રહી છે...', 'info', 2500);
        try {
          const recRes = await this.resumeDistributorProvisioning(authUser, null, db);
          uDoc = { exists: true, data: () => recRes.profile };
          this.isSetupRecoveryMode = false;
        } catch (recErr) {
          console.error('[Login Case C Recovery Error]', recErr);
          await window.firebase.auth().signOut();
          this.showToast('❌ એકાઉન્ટ સેટઅપ પુનઃપ્રાપ્તિ નિષ્ફળ થઈ. કૃપા કરીને સપોર્ટનો સંપર્ક કરો.', 'error');
          return;
        }
      }`;

const newLoginCaseC = `      // Case C: Authenticated account exists in Firebase Auth but profile is missing in Firestore
      if (!uDoc || !uDoc.exists) {
        if (this.isSetupRecoveryMode) {
          console.log('[Login Case C] Recovery mode: Authenticated user without Firestore profile. Recovering for UID:', authUser.uid);
          this.showToast(this.lang === 'en' ? 'Setting up distributor profile...' : 'નવી પ્રોફાઇલ સેટ થઈ રહી છે...', 'info', 2500);
          try {
            const recRes = await this.resumeDistributorProvisioning(authUser, null, db);
            uDoc = { exists: true, data: () => recRes.profile };
            this.isSetupRecoveryMode = false;
          } catch (recErr) {
            console.error('[Login Case C Recovery Error]', recErr);
            await window.firebase.auth().signOut();
            this.showToast('❌ એકાઉન્ટ સેટઅપ પુનઃપ્રાપ્તિ નિષ્ફળ થઈ. કૃપા કરીને સપોર્ટનો સંપર્ક કરો.', 'error');
            return;
          }
        } else {
          await window.firebase.auth().signOut();
          this.showToast('❌ અનધિકૃત ખાતું: વપરાશકર્તા પ્રોફાઇલ મળી નથી (Unauthorized User: Profile not found). Veronic એડમિનનો સંપર્ક કરો.', 'error');
          return;
        }
      }`;

if (appContent.includes(oldLoginCaseC)) {
  appContent = appContent.replace(oldLoginCaseC, newLoginCaseC);
  console.log('✓ Restored isSetupRecoveryMode check in handleLogin');
} else {
  console.warn('WARN: oldLoginCaseC not found');
}

// 3. In renderReports: Always render table with headers, show empty message in tbody
const reportTableRegex = /\$\{filteredOrders\.length === 0 \? `[\s\S]*?` : `[\s\S]*?<table class="w-full text-left text-xs border-collapse">[\s\S]*?<\/thead>[\s\S]*?<tbody class="divide-y divide-slate-100">[\s\S]*?<\/tbody>[\s\S]*?<\/table>[\s\S]*?`\}/;

const newReportTable = `<div class="overflow-x-auto scrollbar-none">
              <table class="w-full text-left text-xs border-collapse">
                <thead>
                  <tr class="bg-slate-100 text-slate-700 font-black text-[10.5px] border-b border-slate-200">
                    <th class="py-2 px-2.5 whitespace-nowrap">\${this.lang === 'en' ? 'Customer Name' : (this.lang === 'hi' ? 'ग्राहक का नाम' : 'ગ્રાહકનું નામ')}</th>
                    <th class="py-2 px-2.5 whitespace-nowrap">\${this.lang === 'en' ? 'Product Name' : (this.lang === 'hi' ? 'उत्पाद का नाम' : 'પ્રોડક્ટનું નામ')}</th>
                    <th class="py-2 px-2 text-center whitespace-nowrap">\${this.lang === 'en' ? 'QTY' : (this.lang === 'hi' ? 'मात्रा' : 'જથ્થો')}</th>
                    <th class="py-2 px-2 text-center whitespace-nowrap">\${this.lang === 'en' ? 'Shift' : (this.lang === 'hi' ? 'शिफ्ट' : 'શિફ્ટ')}</th>
                    <th class="py-2 px-2.5 text-right whitespace-nowrap">\${this.lang === 'en' ? 'Total Amount' : (this.lang === 'hi' ? 'कुल राशि' : 'કુલ રકમ')}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  \${filteredOrders.length === 0 ? \`
                    <tr>
                      <td colspan="5" class="py-8 text-center text-slate-400 font-bold text-xs space-y-1">
                        <div class="text-2xl">📋</div>
                        <div>\${this.lang === 'en' ? 'No order records found for the selected date range.' : 'પસંદ કરેલ તારીખ મુજબ કોઈ ઓર્ડર મળ્યા નથી.'}</div>
                      </td>
                    </tr>
                  \` : filteredOrders.map((o, idx) => {
      const custMem = (this.membersCache || []).find(m => m.full_name === o.member_name || m.nameGu === o.member_name || String(m.id) === String(o.member_id));
      const memShift = this.getCustomerShift(custMem);
      let shiftBadge = '';
      if (o.session === 'morning' || memShift === 'સ') {
        shiftBadge = '<span class="px-2 py-0.5 rounded-lg bg-sky-100 text-sky-800 font-black text-[10px]">' + (this.lang === 'en' ? 'Morning' : 'સવાર') + '</span>';
      } else if (o.session === 'evening' || memShift === 'બ') {
        shiftBadge = '<span class="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 font-black text-[10px]">' + (this.lang === 'en' ? 'Evening' : 'સાંજ') + '</span>';
      } else {
        shiftBadge = '<span class="px-2 py-0.5 rounded-lg bg-indigo-100 text-indigo-900 font-black text-[10px]">' + (this.lang === 'en' ? 'Both' : 'સ+બ') + '</span>';
      }

      const qtyNum = parseFloat(o.quantity) || 0;
      const priceNum = parseFloat(o.amount) || (qtyNum * (parseFloat(o.rate) || 0));

      return \`
        <tr class="hover:bg-slate-50 transition border-b border-slate-100">
          <td class="py-2.5 px-2.5 font-black text-slate-900">
            <div>\${o.member_name || 'Customer'}</div>
            <div class="text-[9px] text-slate-400 font-bold">\${o.member_code || ''}</div>
          </td>
          <td class="py-2.5 px-2.5 font-bold text-slate-700">
            \${o.product_name || 'Milk'}
          </td>
          <td class="py-2.5 px-2 text-center font-black text-slate-900">
            \${qtyNum.toFixed(1)}
          </td>
          <td class="py-2.5 px-2 text-center">
            \${shiftBadge}
          </td>
          <td class="py-2.5 px-2.5 text-right font-black text-emerald-700">
            ₹\${priceNum.toFixed(2)}
          </td>
        </tr>
      \`;
    }).join('')}
                </tbody>
              </table>
            </div>`;

if (reportTableRegex.test(appContent)) {
  appContent = appContent.replace(reportTableRegex, newReportTable);
  console.log('✓ Always render table headers in renderReports with empty tbody');
} else {
  console.warn('WARN: reportTableRegex not found');
}

fs.writeFileSync(appPath, appContent, 'utf8');

// Copy to android assets
fs.copyFileSync(appPath, path.resolve('E:/Amrit/Amrit/android-app/app/src/main/assets/app.js'));
console.log('✓ Copied updated app.js to Android assets');

// 4. In genuine_emulator_tests.js: In createSuite25App, ensure login session flag is set
const testPath = path.resolve('E:/Amrit/Amrit/security-correction/genuine_emulator_tests.js');
let testContent = fs.readFileSync(testPath, 'utf8');

const oldSuite25App = `  function createSuite25App(distId = 'DIST-01') {
    const app = new SwatMilkApp();
    app.user = { id: 1, distributor_id: distId, center_id: 1, role: 'distributor', status: 'active' };
    app.distributorId = distId;
    app.currentDistributorId = distId;
    app.currentCenterId = '1';
    localStorage.setItem('amrit_distributor_id', distId);
    localStorage.setItem('swat_center_id', '1');`;

const newSuite25App = `  function createSuite25App(distId = 'DIST-01') {
    const app = new SwatMilkApp();
    app.user = { id: 1, distributor_id: distId, center_id: 1, role: 'distributor', status: 'active' };
    app.distributorId = distId;
    app.currentDistributorId = distId;
    app.currentCenterId = '1';
    app.isLoggedIn = true;
    localStorage.setItem('amrit_distributor_id', distId);
    localStorage.setItem('swat_center_id', '1');
    localStorage.setItem('amrit_is_logged_in', 'true');
    localStorage.setItem('swat_milk_user', JSON.stringify(app.user));`;

if (testContent.includes(oldSuite25App)) {
  testContent = testContent.replace(oldSuite25App, newSuite25App);
  console.log('✓ Added session storage in createSuite25App');
  fs.writeFileSync(testPath, testContent, 'utf8');
} else {
  console.warn('WARN: oldSuite25App not found');
}
