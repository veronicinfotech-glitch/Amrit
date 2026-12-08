const fs = require('fs');
const path = require('path');

// 1. Update MainActivity.kt
const mainActivityPath = path.join(__dirname, '../../android-app/app/src/main/java/com/swatmilk/report/MainActivity.kt');
let mainActivity = fs.readFileSync(mainActivityPath, 'utf8');

// Add clipData to sharePdfWhatsApp
const targetSendIntent = `val sendIntent = Intent(Intent.ACTION_SEND).apply {
                        type = "application/pdf"
                        putExtra(Intent.EXTRA_STREAM, contentUri)`;
const replaceSendIntent = `val sendIntent = Intent(Intent.ACTION_SEND).apply {
                        type = "application/pdf"
                        putExtra(Intent.EXTRA_STREAM, contentUri)
                        clipData = android.content.ClipData.newRawUri("PDF", contentUri)`;

if (mainActivity.includes(targetSendIntent) && !mainActivity.includes('clipData = android.content.ClipData.newRawUri("PDF", contentUri)')) {
  mainActivity = mainActivity.replace(targetSendIntent, replaceSendIntent);
  console.log('Added clipData to sharePdfWhatsApp in MainActivity.kt');
}

// Add clipData to openPdf
const targetOpenPdf = `val intent = Intent(Intent.ACTION_VIEW).apply {
                        setDataAndType(contentUri, "application/pdf")
                        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)`;
const replaceOpenPdf = `val intent = Intent(Intent.ACTION_VIEW).apply {
                        setDataAndType(contentUri, "application/pdf")
                        clipData = android.content.ClipData.newRawUri("PDF", contentUri)
                        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)`;

if (mainActivity.includes(targetOpenPdf) && !mainActivity.includes('clipData = android.content.ClipData.newRawUri("PDF", contentUri)\n                        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)')) {
  mainActivity = mainActivity.replace(targetOpenPdf, replaceOpenPdf);
  console.log('Added clipData to openPdf in MainActivity.kt');
}

// Add WebView file access permissions
const targetSettings = `settings.allowFileAccess = true
            settings.allowContentAccess = true`;
const replaceSettings = `settings.allowFileAccess = true
            settings.allowContentAccess = true
            settings.allowFileAccessFromFileURLs = true
            settings.allowUniversalAccessFromFileURLs = true`;

if (mainActivity.includes(targetSettings) && !mainActivity.includes('allowFileAccessFromFileURLs')) {
  mainActivity = mainActivity.replace(targetSettings, replaceSettings);
  console.log('Added file URL access settings to WebView in MainActivity.kt');
}

fs.writeFileSync(mainActivityPath, mainActivity, 'utf8');

// 2. Update build.gradle.kts
const gradlePath = path.join(__dirname, '../../android-app/app/build.gradle.kts');
let gradle = fs.readFileSync(gradlePath, 'utf8');
gradle = gradle.replace(/versionCode\s*=\s*\d+/, 'versionCode = 5');
gradle = gradle.replace(/versionName\s*=\s*"[^"]+"/, 'versionName = "1.3.1"');
fs.writeFileSync(gradlePath, gradle, 'utf8');
console.log('Updated build.gradle.kts to versionCode = 5, versionName = "1.3.1"');

// 3. Update frontend/public/app.js and android-app/app/src/main/assets/app.js
const appJsPath = path.join(__dirname, '../../frontend/public/app.js');
let appJs = fs.readFileSync(appJsPath, 'utf8');

// Replace image in generateOfficialReportHtml with SVG badge
const oldLogoHtml = `<div style="width: 48px; height: 48px; border-radius: 12px; background: #ffffff; border: 1.5px solid #0860BC; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 3px;">
              <img src="images/logo.png" style="width: 100%; height: 100%; object-fit: contain;" />
            </div>`;

const newLogoHtml = `<div style="width: 48px; height: 48px; border-radius: 12px; background: #0860BC; display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 2px 6px rgba(8,96,188,0.25);">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 2h8"/>
                <path d="M9 2v3h6V2"/>
                <path d="M7 8l1.5-3h7L17 8"/>
                <rect x="5" y="8" width="14" height="13" rx="2"/>
                <path d="M12 11v6"/>
                <path d="M9 14h6"/>
              </svg>
            </div>`;

if (appJs.includes(oldLogoHtml)) {
  appJs = appJs.replace(oldLogoHtml, newLogoHtml);
  console.log('Replaced logo image with inline SVG badge in generateOfficialReportHtml');
}

// Update shareCustomReport
const oldShareCustomReport = `  async shareCustomReport() {
    const orders = this.getFilteredReportOrders();
    const filter = this.reportsFilter || {};
    const reportHtml = this.generateOfficialReportHtml(orders, filter);

    let container = document.getElementById('offscreen-official-report-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'offscreen-official-report-container';
      container.style.position = 'fixed';
      container.style.left = '-9999px';
      container.style.top = '0';
      container.style.width = '780px';
      container.style.zIndex = '-9999';
      container.style.opacity = '1';
      container.style.background = '#ffffff';
      document.body.appendChild(container);
    }

    container.innerHTML = reportHtml;
    const filename = \`AmritMilk_Report_\${this.getBusinessDate()}.pdf\`;
    await this.shareElementPdf('offscreen-official-report-container', filename, '🥛 અમૃત મિલ્ક ડેરી - ગ્રાહક ઓર્ડર વિતરણ રિપોર્ટ');
  }`;

const newShareCustomReport = `  async shareCustomReport() {
    const orders = this.getFilteredReportOrders();
    const filter = this.reportsFilter || {};
    const reportHtml = this.generateOfficialReportHtml(orders, filter);

    let container = document.getElementById('offscreen-official-report-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'offscreen-official-report-container';
      document.body.appendChild(container);
    }

    container.style.position = 'fixed';
    container.style.left = '0';
    container.style.top = '0';
    container.style.width = '780px';
    container.style.minWidth = '780px';
    container.style.maxWidth = '780px';
    container.style.zIndex = '999999';
    container.style.opacity = '1';
    container.style.visibility = 'visible';
    container.style.display = 'block';
    container.style.pointerEvents = 'none';
    container.style.background = '#ffffff';
    container.innerHTML = reportHtml;

    const filename = \`AmritMilk_Report_\${this.getBusinessDate()}.pdf\`;
    await this.shareElementPdf('offscreen-official-report-container', filename, '🥛 અમૃત મિલ્ક ડેરી - ગ્રાહક ઓર્ડર વિતરણ રિપોર્ટ');
  }`;

if (appJs.includes(oldShareCustomReport)) {
  appJs = appJs.replace(oldShareCustomReport, newShareCustomReport);
  console.log('Updated shareCustomReport offscreen container styling');
}

// Update shareAllOrdersPdf
const oldShareAllOrders = `  async shareAllOrdersPdf(date = null) {
    const targetDate = date || this.getBusinessDate();
    const allOrders = this.ordersCache || [];
    const orders = allOrders.filter(o => !targetDate || o.date === targetDate);
    const reportHtml = this.generateOfficialReportHtml(orders.length > 0 ? orders : allOrders.slice(0, 30), { startDate: targetDate, endDate: targetDate });

    let container = document.getElementById('offscreen-official-report-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'offscreen-official-report-container';
      container.style.position = 'fixed';
      container.style.left = '-9999px';
      container.style.top = '0';
      container.style.width = '780px';
      container.style.zIndex = '-9999';
      container.style.opacity = '1';
      container.style.background = '#ffffff';
      document.body.appendChild(container);
    }
    container.innerHTML = reportHtml;
    await this.shareElementPdf('offscreen-official-report-container', \`AmritMilk_Orders_\${targetDate}.pdf\`, \`🥛 અમૃત મિલ્ક - ઓર્ડર્સ રિપોર્ટ (\${targetDate})\`);
  }`;

const newShareAllOrders = `  async shareAllOrdersPdf(date = null) {
    const targetDate = date || this.getBusinessDate();
    const allOrders = this.ordersCache || [];
    const orders = allOrders.filter(o => !targetDate || o.date === targetDate);
    const reportHtml = this.generateOfficialReportHtml(orders.length > 0 ? orders : allOrders.slice(0, 30), { startDate: targetDate, endDate: targetDate });

    let container = document.getElementById('offscreen-official-report-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'offscreen-official-report-container';
      document.body.appendChild(container);
    }
    container.style.position = 'fixed';
    container.style.left = '0';
    container.style.top = '0';
    container.style.width = '780px';
    container.style.minWidth = '780px';
    container.style.maxWidth = '780px';
    container.style.zIndex = '999999';
    container.style.opacity = '1';
    container.style.visibility = 'visible';
    container.style.display = 'block';
    container.style.pointerEvents = 'none';
    container.style.background = '#ffffff';
    container.innerHTML = reportHtml;
    await this.shareElementPdf('offscreen-official-report-container', \`AmritMilk_Orders_\${targetDate}.pdf\`, \`🥛 અમૃત મિલ્ક - ઓર્ડર્સ રિપોર્ટ (\${targetDate})\`);
  }`;

if (appJs.includes(oldShareAllOrders)) {
  appJs = appJs.replace(oldShareAllOrders, newShareAllOrders);
  console.log('Updated shareAllOrdersPdf offscreen container styling');
}

// Update shareElementPdf html2canvas options and image export
const oldCanvasCall = `        const canvas = await window.html2canvas(element, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          logging: false,
          scrollY: 0,
          scrollX: 0,
          backgroundColor: '#ffffff'
        });

        if (prevMinWidth) element.style.minWidth = prevMinWidth;
        if (prevWidth) element.style.width = prevWidth;

        const imgData = canvas.toDataURL('image/jpeg', 0.98);`;

const newCanvasCall = `        const canvas = await window.html2canvas(element, {
          scale: 2,
          useCORS: true,
          allowTaint: false,
          logging: false,
          scrollY: 0,
          scrollX: 0,
          backgroundColor: '#ffffff'
        });

        if (prevMinWidth) element.style.minWidth = prevMinWidth;
        if (prevWidth) element.style.width = prevWidth;

        let imgData;
        try {
          imgData = canvas.toDataURL('image/jpeg', 0.98);
        } catch (imgErr) {
          console.warn('toDataURL jpeg failed, trying png:', imgErr);
          imgData = canvas.toDataURL('image/png');
        }`;

if (appJs.includes(oldCanvasCall)) {
  appJs = appJs.replace(oldCanvasCall, newCanvasCall);
  console.log('Updated shareElementPdf html2canvas options and fallback image export');
}

// Update finally block to hide offscreen-official-report-container cleanly
const oldFinally = `    } finally {
      if (elementId === 'offscreen-direct-pdf-container' || elementId === 'offscreen-official-report-container') {
        element.style.display = 'none';
      } else {
        element.style.display = originalDisplay || '';
      }
    }`;

const newFinally = `    } finally {
      if (elementId === 'offscreen-direct-pdf-container' || elementId === 'offscreen-official-report-container') {
        element.style.display = 'none';
        element.style.visibility = 'hidden';
      } else {
        element.style.display = originalDisplay || '';
      }
    }`;

if (appJs.includes(oldFinally)) {
  appJs = appJs.replace(oldFinally, newFinally);
  console.log('Updated shareElementPdf finally block');
}

// Write updated app.js to frontend/public/app.js and android-app/app/src/main/assets/app.js
fs.writeFileSync(appJsPath, appJs, 'utf8');
const androidAppJsPath = path.join(__dirname, '../../android-app/app/src/main/assets/app.js');
fs.writeFileSync(androidAppJsPath, appJs, 'utf8');
console.log('Synced app.js to android-app/app/src/main/assets/app.js');
