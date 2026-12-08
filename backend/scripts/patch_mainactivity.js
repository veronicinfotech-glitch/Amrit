const fs = require('fs');
const path = require('path');

const mainActivityPath = path.join(__dirname, '../../android-app/app/src/main/java/com/swatmilk/report/MainActivity.kt');
let raw = fs.readFileSync(mainActivityPath, 'utf8');
const isCrlf = raw.includes('\r\n');
let mainActivity = raw.replace(/\r\n/g, '\n');

// 1. Add clipData to sharePdfWhatsApp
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
} else {
  console.log('Target sendIntent not matched or already present');
}

// 2. Add clipData to openPdf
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
} else {
  console.log('Target openPdf not matched or already present');
}

// 3. Add WebView file access permissions
const targetSettings = `settings.allowFileAccess = true
            settings.allowContentAccess = true`;

const replaceSettings = `settings.allowFileAccess = true
            settings.allowContentAccess = true
            settings.allowFileAccessFromFileURLs = true
            settings.allowUniversalAccessFromFileURLs = true`;

if (mainActivity.includes(targetSettings) && !mainActivity.includes('allowFileAccessFromFileURLs')) {
  mainActivity = mainActivity.replace(targetSettings, replaceSettings);
  console.log('Added file URL access settings to WebView in MainActivity.kt');
} else {
  console.log('Target settings not matched or already present');
}

if (isCrlf) {
  mainActivity = mainActivity.replace(/\n/g, '\r\n');
}

fs.writeFileSync(mainActivityPath, mainActivity, 'utf8');
