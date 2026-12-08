const http = require('http');
const fs = require('fs');

async function check() {
  const listData = await new Promise((resolve, reject) => {
    http.get('http://127.0.0.1:9222/json', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });

  const page = listData.find(t => t.type === 'page' && t.url && t.url.includes('localhost:3000'));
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
          resolve(res.result);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  // Scroll button into view
  await sendCommand('Runtime.evaluate', {
    expression: 'document.querySelector("#login-submit-btn")?.scrollIntoView({ block: "center" });'
  });
  await new Promise(r => setTimeout(r, 400));

  const ss = await sendCommand('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:/Users/odedr/.gemini/antigravity/brain/067325af-8dd8-4a1f-9f0a-7f068c6f5d87/login_button_updated.png', Buffer.from(ss.data, 'base64'));
  console.log('Scrolled screenshot saved.');
  ws.close();
  process.exit(0);
}

check().catch(console.error);
