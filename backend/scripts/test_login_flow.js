const fs = require('fs');
const vm = require('vm');

console.log('Testing adding missing methods and login flow...');

let content = fs.readFileSync('frontend/public/app.js', 'utf8');

// Ensure apiBase is safe
content = content.replace(
  'this.apiBase = window.location.origin + \'/api\';',
  'this.apiBase = (typeof window !== \"undefined\" && window.location && window.location.origin && window.location.origin !== \"null\" && !window.location.origin.startsWith(\"file\")) ? window.location.origin + \"/api\" : \"/api\";'
);

// Check missing methods
const missingMethodsCode = `
  numberToWords(num) {
    const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const n = ('000000000' + Math.floor(num || 0)).substr(-9).match(/^(\\d{2})(\\d{2})(\\d{2})(\\d{1})(\\d{2})$/);
    if (!n) return 'Zero';
    let str = '';
    str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + ' Crore ' : '';
    str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + ' Lakh ' : '';
    str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + ' Thousand ' : '';
    str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + ' Hundred ' : '';
    str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) : '';
    return str.trim() || 'Zero';
  }

  getNextInvoiceNumber() {
    this.invoiceCounter = (this.invoiceCounter || 0) + 1;
    localStorage.setItem('amrit_invoice_counter', String(this.invoiceCounter));
    return 'INV-' + String(this.invoiceCounter).padStart(4, '0');
  }

  saveProductsToStorage() {
    try {
      localStorage.setItem('amrit_products_cache', JSON.stringify(this.products || []));
    } catch (e) {}
  }

  getDefaultSampleProducts() {
    return this.products;
  }

  openModal(html) {
    const container = document.getElementById('modal-container');
    const content = document.getElementById('modal-content');
    if (container && content) {
      content.innerHTML = html;
      container.classList.remove('hidden');
      if (document.body && document.body.classList) document.body.classList.add('modal-open');
      try {
        if (window.history && window.history.pushState) {
          window.history.pushState({ modalOpen: true }, '');
        }
      } catch (e) {}
    }
  }

  closeModal() {
    const container = document.getElementById('modal-container');
    if (container && !container.classList.contains('hidden')) {
      container.classList.add('hidden');
      if (document.body && document.body.classList) document.body.classList.remove('modal-open');
    }
    const content = document.getElementById('modal-content');
    if (content) content.innerHTML = '';
  }

  showToast(msg, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    const bg = type === 'success' ? 'bg-emerald-600' : (type === 'error' ? 'bg-rose-600' : (type === 'warning' ? 'bg-amber-600' : 'bg-slate-900'));
    toast.className = bg + ' text-white px-4 py-2.5 rounded-2xl shadow-2xl text-xs font-bold transition-all transform duration-200 opacity-0 -translate-y-2 flex items-center justify-center space-x-2 pointer-events-auto border border-white/20';
    toast.innerHTML = '<span>' + msg + '</span>';
    container.appendChild(toast);
    setTimeout(() => toast.classList.remove('opacity-0', '-translate-y-2'), 10);
    setTimeout(() => {
      toast.classList.add('opacity-0', '-translate-y-2');
      setTimeout(() => { try { toast.remove(); } catch(e){} }, 250);
    }, 2500);
  }

  async sharePdfDirectToWhatsApp(elementId, filename = 'AmritMilk_Invoice.pdf', mobile = '', caption = '') {
    const element = document.getElementById(elementId);
    this.showToast('📄 WhatsApp PDF તૈયાર થઈ રહ્યું છે...', 'info');

    try {
      if (typeof window.html2pdf === 'function' && element) {
        const isLandscape = (elementId === 'printable-tempo-sheet');
        const opt = {
          margin: isLandscape ? [2, 3, 2, 3] : [4, 5, 4, 5],
          filename: filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, logging: false },
          jsPDF: { unit: 'mm', format: 'a4', orientation: isLandscape ? 'landscape' : 'portrait' }
        };
        const pdfWorker = window.html2pdf().set(opt).from(element);
        const pdfDataUri = await pdfWorker.outputPdf('datauristring');

        if (window.AndroidPrint && typeof window.AndroidPrint.sharePdfWhatsApp === 'function') {
          window.AndroidPrint.sharePdfWhatsApp(pdfDataUri, filename, mobile, caption);
          this.showToast('✅ WhatsApp માં PDF ડોક્યુમેન્ટ શેર થયું!', 'success');
          return;
        }
      }
    } catch (e) {
      console.warn('PDF gen error in sharePdfDirectToWhatsApp:', e);
    }

    const phone = (mobile || '').replace(/[^0-9]/g, '');
    const cleanPhone = phone.length === 10 ? '91' + phone : phone;
    const text = encodeURIComponent(caption || '🥛 અમૃત મિલ્ક ડેરી');
    const waUrl = cleanPhone ? ('https://api.whatsapp.com/send?phone=' + cleanPhone + '&text=' + text) : ('https://api.whatsapp.com/send?text=' + text);
    window.open(waUrl, '_blank');
    this.showToast('✅ WhatsApp શેરિંગ ખુલી ગયું!', 'success');
  }
`;

// Inject before end of SwatMilkApp class
const target = '  handleAndroidBack() {';
content = content.replace(target, missingMethodsCode + '\n  handleAndroidBack() {');

fs.writeFileSync('frontend/public/app.js', content, 'utf8');
console.log('✓ Injected missing methods');
