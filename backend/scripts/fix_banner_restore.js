const fs = require('fs');

const file = 'frontend/public/app.js';
let content = fs.readFileSync(file, 'utf8');

const brokenSection = `        </div>
            <div class="text-right space-y-0.5">`;

const fixedSection = `        </div>

        <!-- Real-Time Metrics Banner (Always Clean 00 at Midnight / When Empty) -->
        \${activeTab === 'active' ? \`
          <div class="bg-gradient-to-r from-blue-900 via-[#0860BC] to-sky-700 text-white rounded-3xl p-4 shadow-md flex items-center justify-between">
            <div class="space-y-0.5">
              <span class="text-[10px] font-bold text-sky-200 uppercase tracking-widest flex items-center space-x-1">
                <span class="w-2 h-2 rounded-full \${activeList.length > 0 ? 'bg-emerald-400 animate-pulse' : 'bg-amber-300'}"></span>
                <span>\${this.lang === 'en' ? "Today's Live Orders" : (this.lang === 'hi' ? 'आज के लाइव ऑर्डर' : 'આજના લાઈવ ઓર્ડર')} (\${todayDate})</span>
              </span>
              <div class="text-2xl font-black tracking-tight">\${activeCountFormatted} <span class="text-xs font-bold text-sky-200">\${this.lang === 'en' ? 'Orders' : (this.lang === 'hi' ? 'ऑर्डर' : 'ઓર્ડર્સ')}</span></div>
            </div>
            <div class="text-right space-y-0.5">`;

if (content.includes(brokenSection)) {
  content = content.replace(brokenSection, fixedSection);
  fs.writeFileSync(file, content, 'utf8');
  fs.writeFileSync('android-app/app/src/main/assets/app.js', content, 'utf8');
  console.log('Fixed banner restored successfully!');
} else {
  console.log('Broken section not found');
}
