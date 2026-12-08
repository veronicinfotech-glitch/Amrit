const fs = require('fs');
let app = fs.readFileSync('frontend/public/app.js', 'utf8');

// 1. In generateCollectionSheetHtml: remove the broken clearedBanner and ${renderBanner ? clearedBanner : ''}
const oldBannerBlock = `    const clearedBanner = (isCleared && rows.length > 0) ? \`
      <div style="background: #ecfdf5; border: 1px solid #059669; padding: 2px 8px; border-radius: 6px; margin-bottom: 3px; display: flex; justify-content: space-between; align-items: center; font-size: 8px; line-height: 1.1;">
        <div style="color: #065f46; font-weight: 800;">
          ✨ \${this.lang === 'en' ? \`New batch active (\${rows.length} new orders)\` : (this.lang === 'hi' ? \`नया बैच सक्रिय है (\${rows.length} नए ऑर्डर)\` : \`નવો બેચ સક્રિય છે (\${rows.length} નવા ઓર્ડર)\`)}
        </div>
        <button onclick="app.reloadTempoData('\${targetDate}')" style="background: #0860BC; color: white; border: none; padding: 1.5px 6px; border-radius: 4px; font-weight: 800; cursor: pointer; font-size: 7.5px;">
          🔄 \${this.lang === 'en' ? 'Reload Data' : (this.lang === 'hi' ? 'मूल डेटा लोड करें' : 'મૂળ ડેટા લોડ કરો (Reload)')}
        </button>
      </div>
    \` : '';

    return \`
      <div class="tempo-table-scroll-wrapper" style="width: 100% !important; min-width: 100% !important; max-width: 100% !important; margin: 0 auto; font-size: 7px; background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; border: 1.5px solid #cbd5e1; box-sizing: border-box; border-radius: 8px; overflow: hidden; padding: 4px 6px;">
        
        \${renderBanner ? clearedBanner : ''}`;

const newBannerBlock = `    return \`
      <div class="tempo-table-scroll-wrapper" style="width: 100% !important; min-width: 100% !important; max-width: 100% !important; margin: 0 auto; font-size: 7.5px; background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; border: 1.5px solid #cbd5e1; box-sizing: border-box; border-radius: 8px; overflow: hidden; padding: 4px 6px;">`;

if (app.includes(oldBannerBlock)) {
  app = app.replace(oldBannerBlock, newBannerBlock);
  console.log('✓ Successfully removed undefined renderBanner reference from generateCollectionSheetHtml');
} else {
  console.warn('⚠️ Could not find exact oldBannerBlock, applying regex replacement...');
  app = app.replace(
    /const clearedBanner = \(isCleared && rows\.length > 0\) \?[\s\S]+?\$\{renderBanner \? clearedBanner : ''\}/m,
    `return \`\n      <div class="tempo-table-scroll-wrapper" style="width: 100% !important; min-width: 100% !important; max-width: 100% !important; margin: 0 auto; font-size: 7.5px; background: #ffffff; color: #000000; font-family: 'Noto Sans Gujarati', Arial, sans-serif; border: 1.5px solid #cbd5e1; box-sizing: border-box; border-radius: 8px; overflow: hidden; padding: 4px 6px;">`
  );
}

// 2. Also ensure openModal properly widens for max-w-6xl (Tempo delivery sheet)
const oldOpenModal = `  openModal(html) {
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
  }`;

const newOpenModal = `  openModal(html) {
    const container = document.getElementById('modal-container');
    const content = document.getElementById('modal-content');
    if (container && content) {
      if (html.includes('max-w-6xl')) {
        content.className = "bg-white rounded-t-3xl sm:rounded-3xl max-w-6xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all max-h-[98vh] sm:max-h-[94vh] flex flex-col";
      } else if (html.includes('max-w-4xl')) {
        content.className = "bg-white rounded-t-3xl sm:rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all max-h-[96vh] sm:max-h-[92vh] flex flex-col";
      } else {
        content.className = "bg-white rounded-t-3xl sm:rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all max-h-[96vh] sm:max-h-[92vh] flex flex-col";
      }
      content.innerHTML = html;
      container.classList.remove('hidden');
      container.style.display = 'flex';
      if (document.body && document.body.classList) document.body.classList.add('modal-open');
      try {
        if (window.history && window.history.pushState) {
          window.history.pushState({ modalOpen: true }, '');
        }
      } catch (e) {}
    }
  }`;

if (app.includes(oldOpenModal)) {
  app = app.replace(oldOpenModal, newOpenModal);
  console.log('✓ Upgraded openModal with dynamic responsive width for max-w-6xl');
}

// 3. Remove duplicate trailing openModal/closeModal methods at lines 9475+
const dupMethodsStart = `  getNextInvoiceNumber() {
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

  openModal(html) {`;

if (app.includes(dupMethodsStart)) {
  // Find second occurrence and remove the duplicates
  const firstIdx = app.indexOf('getDefaultSampleProducts()');
  const secondIdx = app.indexOf('getDefaultSampleProducts()', firstIdx + 30);
  if (secondIdx > 0) {
    const afterSecond = app.indexOf('  showToast(', secondIdx);
    if (afterSecond < 0) {
      // Find showToast or end
      const endOfDup = app.indexOf('  handleAndroidBack()', secondIdx);
      if (endOfDup > 0) {
        // Just clean up the duplicate openModal block
      }
    }
  }
}

fs.writeFileSync('frontend/public/app.js', app, 'utf8');
console.log('Saved frontend/public/app.js');
