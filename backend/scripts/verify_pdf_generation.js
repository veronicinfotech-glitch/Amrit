const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function run() {
  console.log('[1/4] Launching Chrome in headless mode with debugging...');
  const chromeProcess = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9222',
    '--disable-gpu',
    '--no-sandbox',
    'http://localhost:3000'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  const listData = await new Promise((resolve, reject) => {
    http.get('http://127.0.0.1:9222/json', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });

  const page = listData.find(t => t.type === 'page');
  const WS = globalThis.WebSocket;
  const ws = new WS(page.webSocketDebuggerUrl);

  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  let msgId = 1;
  function sendCommand(method, params = {}) {
    return new Promise((resolve) => {
      const id = msgId++;
      const handler = (evt) => {
        const res = JSON.parse(evt.data);
        if (res.id === id) {
          ws.removeEventListener('message', handler);
          resolve(res);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  await new Promise(r => setTimeout(r, 2000));

  const evalRes = await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      return {
        hasHtml2canvas: typeof window.html2canvas === 'function',
        hasJsPDF: Boolean((window.jspdf && window.jspdf.jsPDF) || window.jsPDF),
        appPresent: Boolean(window.app)
      };
    })()`,
    returnByValue: true
  });
  console.log('Eval result 1:', JSON.stringify(evalRes, null, 2));

  // Now test prepareDirectInvoiceData and html2canvas
  const invoiceRes = await sendCommand('Runtime.evaluate', {
    expression: `(async () => {
      try {
        const member = window.app.membersCache[0];
        window.app.orderState = {
          selectedMemberId: member.id,
          items: { 1: { morning: 15, evening: 0 }, 5: { morning: 1, evening: 0 } }
        };
        const data = window.app.prepareDirectInvoiceData();
        const el = document.getElementById(data.elementId);
        
        const canvas = await window.html2canvas(el, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          logging: false,
          backgroundColor: '#ffffff'
        });

        const ctx = canvas.getContext('2d');
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        let darkPixels = 0;
        for (let i = 0; i < imgData.data.length; i += 4) {
          if (imgData.data[i] < 200) darkPixels++;
        }

        const jsPDFClass = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
        const pdf = new jsPDFClass({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        const dataUrl = canvas.toDataURL('image/jpeg', 0.98);
        pdf.addImage(dataUrl, 'JPEG', 5, 5, 200, 287);
        const base64 = pdf.output('datauristring');

        return {
          success: true,
          width: canvas.width,
          height: canvas.height,
          darkPixels: darkPixels,
          base64Len: base64.length,
          dataUriPrefix: base64.substring(0, 50),
          filename: data.filename,
          base64Data: base64.split(',')[1]
        };
      } catch (e) {
        return { error: e.message, stack: e.stack };
      }
    })()`,
    awaitPromise: true,
    returnByValue: true
  });

  const val = invoiceRes.result?.result?.value || invoiceRes.result?.value || {};
  console.log('Invoice test result:', {
    success: val.success,
    width: val.width,
    height: val.height,
    darkPixels: val.darkPixels,
    base64Len: val.base64Len,
    filename: val.filename,
    error: val.error
  });

  if (val.base64Data) {
    const pdfBuffer = Buffer.from(val.base64Data, 'base64');
    fs.writeFileSync('test_invoice_verified.pdf', pdfBuffer);
    console.log('Saved test_invoice_verified.pdf - size:', pdfBuffer.length, 'bytes');
  }

  ws.close();
  chromeProcess.kill();
}

run().catch(console.error);
