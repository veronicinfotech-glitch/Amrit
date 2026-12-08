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

  const tempoRes = await sendCommand('Runtime.evaluate', {
    expression: `(async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        // Populate sample orders for today
        window.app.ordersCache = [
          { id: 101, member_name: 'ચામુંડા', quantity: 15, product_id: 1, amount: 2475.00, session: 'morning', date: today },
          { id: 102, member_name: 'ચામુંડા', quantity: 1, product_id: 5, amount: 35.00, session: 'morning', date: today },
          { id: 103, member_name: 'One stop mart', quantity: 3, product_id: 5, amount: 105.00, session: 'morning', date: today },
          { id: 104, member_name: 'અક્ષર', quantity: 1, product_id: 9, amount: 66.00, session: 'morning', date: today }
        ];

        window.app.openTempoDeliveryModal(today, 'all');
        await new Promise(r => setTimeout(r, 500));

        const el = document.getElementById('printable-tempo-sheet');
        if (!el) return { error: 'printable-tempo-sheet not found' };

        el.style.minWidth = '960px';
        el.style.width = '960px';
        const canvas = await window.html2canvas(el, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          logging: false,
          backgroundColor: '#ffffff'
        });

        const pngBase64 = canvas.toDataURL('image/png').split(',')[1];
        return { success: true, pngBase64: pngBase64, width: canvas.width, height: canvas.height };
      } catch (e) {
        return { error: e.message };
      }
    })()`,
    awaitPromise: true,
    returnByValue: true
  });

  const val = tempoRes.result?.result?.value || tempoRes.result?.value || {};
  if (val.pngBase64) {
    const pngBuffer = Buffer.from(val.pngBase64, 'base64');
    const artifactPath = 'C:\\Users\\odedr\\.gemini\\antigravity\\brain\\067325af-8dd8-4a1f-9f0a-7f068c6f5d87\\test_tempo_preview.png';
    fs.writeFileSync(artifactPath, pngBuffer);
    console.log('Saved Tempo preview to artifact dir:', artifactPath, 'Size:', pngBuffer.length, 'bytes');
  } else {
    console.error('Failed to get tempo pngBase64:', val.error);
  }

  ws.close();
  chromeProcess.kill();
}

run().catch(console.error);
