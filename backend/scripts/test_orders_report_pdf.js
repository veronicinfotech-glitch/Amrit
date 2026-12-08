const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function run() {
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

  const reportRes = await sendCommand('Runtime.evaluate', {
    expression: `(async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        window.app.ordersCache = [
          { id: 101, member_name: 'ચામુંડા', member_code: 'MEM-001', quantity: 15, product_name: 'TAAZA 500X24 ML', rate: 29, amount: 435.00, session: 'morning', date: today },
          { id: 102, member_name: 'દ્વારકાધીશ', member_code: 'MEM-004', quantity: 5.5, product_name: 'GOLD 500X24 ML', rate: 35, amount: 192.50, session: 'morning', date: today }
        ];

        window.app.openAllOrdersReportModal(today, 'all');
        await new Promise(r => setTimeout(r, 500));

        const el = document.getElementById('printable-all-orders-report');
        if (!el) return { error: 'printable-all-orders-report not found' };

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

        return { success: true, width: canvas.width, height: canvas.height, darkPixels: darkPixels };
      } catch (e) {
        return { error: e.message };
      }
    })()`,
    awaitPromise: true,
    returnByValue: true
  });

  console.log('Report test result:', reportRes.result?.result?.value || reportRes.result?.value);
  ws.close();
  chromeProcess.kill();
}

run().catch(console.error);
