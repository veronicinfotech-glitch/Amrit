const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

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

  const invoiceRes = await sendCommand('Runtime.evaluate', {
    expression: `(async () => {
      try {
        const member = window.app.membersCache[0];
        window.app.orderState = {
          selectedMemberId: member.id,
          items: { 
            1: { morning: 15, evening: 0 }, 
            5: { morning: 1, evening: 0 },
            9: { morning: 2, evening: 0 }
          }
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

        const pngBase64 = canvas.toDataURL('image/png').split(',')[1];
        return { success: true, pngBase64: pngBase64, width: canvas.width, height: canvas.height };
      } catch (e) {
        return { error: e.message };
      }
    })()`,
    awaitPromise: true,
    returnByValue: true
  });

  const val = invoiceRes.result?.result?.value || invoiceRes.result?.value || {};
  if (val.pngBase64) {
    const pngBuffer = Buffer.from(val.pngBase64, 'base64');
    const artifactPath = 'C:\\Users\\odedr\\.gemini\\antigravity\\brain\\067325af-8dd8-4a1f-9f0a-7f068c6f5d87\\test_invoice_preview.png';
    fs.writeFileSync(artifactPath, pngBuffer);
    console.log('Saved PNG preview to artifact dir:', artifactPath, 'Size:', pngBuffer.length, 'bytes');
  } else {
    console.error('Failed to get pngBase64:', val.error);
  }

  ws.close();
  chromeProcess.kill();
}

run().catch(console.error);
