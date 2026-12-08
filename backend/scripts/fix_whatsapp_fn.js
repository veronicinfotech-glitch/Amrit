const fs = require('fs');

['frontend/public/app.js', 'android-app/app/src/main/assets/app.js'].forEach(filePath => {
  let content = fs.readFileSync(filePath, 'utf8');

  const target = `  printTempoDeliverySheet(targetDate = null) {\n    this.triggerPrintElement('printable-tempo-sheet', 'AmritMilk_Tempo_Sheet');\n    this.showToast('🖨️ પ્રિન્ટ તૈયાર! ડેટા સુરક્ષિત છે.', 'success');\n  };\n\n      const pdfWorker = window.html2pdf().set(opt).from(element);`;

  const replacement = `  printTempoDeliverySheet(targetDate = null) {
    this.triggerPrintElement('printable-tempo-sheet', 'AmritMilk_Tempo_Sheet');
    this.showToast('🖨️ પ્રિન્ટ તૈયાર! ડેટા સુરક્ષિત છે.', 'success');
  }

  async shareTempoOnWhatsApp(targetDate, totalCrates = '157', filterShift = 'all') {
    const filename = "AmritMilk_Tempo_Sheet_" + (targetDate || '2026-10-30') + ".pdf";
    const caption = "🚚 *AMRIT DAIRY - TEMPO CRATE DELIVERY SHEET*\\n📅 તારીખ: " + (targetDate || '2026-10-30') + "\\n📦 કુલ કેરેટ: " + (totalCrates || '157') + " Crates\\n🥛 28 ગ્રાહકોના પાઉચ & કેરેટ વિતરણ શીટ";
    const mobile = '';
    const element = document.getElementById('printable-tempo-sheet');
    if (!element) return;
    const opt = {
      margin: 5,
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
    };
    try {
      const pdfWorker = window.html2pdf().set(opt).from(element);`;

  if (content.includes('printTempoDeliverySheet(targetDate = null) {') && content.includes('const pdfWorker = window.html2pdf().set(opt).from(element);')) {
    // Replace smoothly
    content = content.replace(
      /printTempoDeliverySheet\(targetDate = null\) \{[\s\S]*?\};\s*const pdfWorker = window\.html2pdf\(\)\.set\(opt\)\.from\(element\);/,
      replacement.trim()
    );
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Fixed in:', filePath);
  } else {
    console.log('Target not matched in:', filePath);
  }
});
