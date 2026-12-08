const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

const targetBefore = `              const isMorningPref = showMorningCol;
              const isEveningPref = showEveningCol;
              const isCustSelected = selProdSet.has(p.id);`;

const targetBeforeWithVar = `              const isMorningPref = showMorningCol;
              const isEveningPref = showEveningCol;
              const isCustSelected = selProdSet.has(p.id);
              const shiftLabelHtml = (activeShift === 'morning')
                ? '<label class="text-[9.5px] font-bold text-sky-700 font-black block text-center mb-0.5 pointer-events-none">☀️ ' + (this.lang === 'en' ? 'Mon' : (this.lang === 'hi' ? 'सुबह (Mon)' : 'સવાર (Mon)')) + '</label>'
                : ((activeShift === 'evening')
                  ? '<label class="text-[9.5px] font-bold text-emerald-700 font-black block text-center mb-0.5 pointer-events-none">🌙 ' + (this.lang === 'en' ? 'Eve' : (this.lang === 'hi' ? 'शाम (Eve)' : 'સાંજ (Eve)')) + '</label>'
                  : ((activeShift === 'both')
                    ? '<label class="text-[9.5px] font-bold text-indigo-700 font-black block text-center mb-0.5 pointer-events-none">☀️🌙 ' + (this.lang === 'en' ? 'Both' : (this.lang === 'hi' ? 'दोनों (સ+બ)' : 'બંને (સ+બ)')) + '</label>'
                    : ''));`;

if (code.includes(targetBefore)) {
  code = code.replace(targetBefore, targetBeforeWithVar);
  console.log('Added shiftLabelHtml variable');
} else {
  console.log('WARNING: targetBefore not found');
}

// Replace the line 5711 with ${shiftLabelHtml}
const oldLine = "${activeShift === 'morning' ? `<label class=\"text-[9.5px] font-bold text-sky-700 font-black block text-center mb-0.5 pointer-events-none\">☀️ ${this.lang === 'en' ? 'Mon' : (this.lang === 'hi' ? 'सुबह (Mon)' : 'સવાર (Mon)')}</label>` : (activeShift === 'evening' ? `<label class=\"text-[9.5px] font-bold text-emerald-700 font-black block text-center mb-0.5 pointer-events-none\">🌙 ${this.lang === 'en' ? 'Eve' : (this.lang === 'hi' ? 'शામ (Eve)' : 'સાંજ (Eve)')}</label>` : (activeShift === 'both' ? `<label class=\"text-[9.5px] font-bold text-indigo-700 font-black block text-center mb-0.5 pointer-events-none\">☀️🌙 ${this.lang === 'en' ? 'Both' : (this.lang === 'hi' ? 'दोनों (સ+બ)' : 'બંને (સ+બ)')}</label>` : ''))}";

if (code.includes(oldLine)) {
  code = code.replace(oldLine, '${shiftLabelHtml}');
  console.log('Replaced line 5711 with ${shiftLabelHtml}');
} else {
  console.log('WARNING: oldLine not found directly, using regex replacement');
  const regex = /\$\{activeShift === 'morning' \? `<label class="text-\[9\.5px\] font-bold text-sky-700[\s\S]*?''\)\)}/;
  code = code.replace(regex, '${shiftLabelHtml}');
}

fs.writeFileSync('frontend/public/app.js', code, 'utf8');
console.log('Saved frontend/public/app.js');
