const http = require('http');
const fs = require('fs');
const path = require('path');

async function run() {
  const listData = await new Promise((resolve, reject) => {
    http.get('http://127.0.0.1:9222/json', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });

  const page = listData.find(t => t.type === 'page' && t.url && t.url.includes('localhost:3000'));
  if (!page) {
    console.error('No tab found on localhost:3000');
    process.exit(1);
  }

  const WS = globalThis.WebSocket;
  const ws = new WS(page.webSocketDebuggerUrl);

  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  let msgId = 1;
  function evaluate(expr) {
    return new Promise((resolve) => {
      const id = msgId++;
      const handler = (evt) => {
        const res = JSON.parse(evt.data);
        if (res.id === id) {
          ws.removeEventListener('message', handler);
          resolve(res.result?.result?.value);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({
        id,
        method: 'Runtime.evaluate',
        params: { expression: expr, returnByValue: true, awaitPromise: true }
      }));
    });
  }

  function sendCommand(method, params = {}) {
    return new Promise((resolve) => {
      const id = msgId++;
      const handler = (evt) => {
        const res = JSON.parse(evt.data);
        if (res.id === id) {
          ws.removeEventListener('message', handler);
          resolve(res.result);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  console.log('Connected to Chrome!');

  // Reload page to get fresh app.js
  await sendCommand('Page.reload');
  await new Promise(r => setTimeout(r, 2000));

  // Navigate to order screen and inspect
  const checkResult = await evaluate(`
    (function() {
      if (!window.app) return { error: 'No app' };
      if (!app.user) {
        app.user = { id: 1, username: 'VeronicByAmrit', role: 'admin', branch_name: 'Amrit Head Office' };
        localStorage.setItem('amrit_user', JSON.stringify(app.user));
        localStorage.setItem('amrit_session_date', new Date().toISOString().slice(0, 10));
      }
      
      app.navigate('order');

      const morningInputs = Array.from(document.querySelectorAll('input[oninput*="morning"]')).map(i => ({ val: i.value }));
      const eveningInputs = Array.from(document.querySelectorAll('input[oninput*="evening"]')).map(i => ({ val: i.value }));
      const nonZeroMorning = morningInputs.filter(x => x.val !== '0');
      const nonZeroEvening = eveningInputs.filter(x => x.val !== '0');

      const grandAmt = document.getElementById('order-grand-total-amt')?.textContent;
      const grandQty = document.getElementById('order-grand-total-qty')?.textContent;

      return {
        totalProducts: app.products.length,
        totalMorningInputs: morningInputs.length,
        totalEveningInputs: eveningInputs.length,
        nonZeroMorningCount: nonZeroMorning.length,
        nonZeroEveningCount: nonZeroEvening.length,
        grandAmt,
        grandQty
      };
    })()
  `);

  console.log('Order screen zeros check result:', JSON.stringify(checkResult, null, 2));

  // Take screenshot
  const screenshot = await sendCommand('Page.captureScreenshot', { format: 'png' });
  const artifactPath = 'C:\\Users\\odedr\\.gemini\\antigravity\\brain\\067325af-8dd8-4a1f-9f0a-7f068c6f5d87\\order_zeros_screen.png';
  fs.writeFileSync(artifactPath, Buffer.from(screenshot.data, 'base64'));
  console.log('Saved screenshot to:', artifactPath);

  ws.close();
}

run().catch(console.error);
