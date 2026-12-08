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

  // Test customer dropdown switch
  const switchTest = await evaluate(`
    (function() {
      // Pick second member
      const member2 = app.membersCache[1];
      app.orderState.selectedMemberId = String(member2.id);
      app.initOrderItems(true);
      app.render();

      const morningInputs = Array.from(document.querySelectorAll('input[oninput*="morning"]')).map(i => i.value);
      const eveningInputs = Array.from(document.querySelectorAll('input[oninput*="evening"]')).map(i => i.value);
      const nonZero = morningInputs.concat(eveningInputs).filter(v => v !== '0');

      return {
        selectedMember: member2.full_name,
        nonZeroCount: nonZero.length,
        grandAmt: document.getElementById('order-grand-total-amt')?.textContent
      };
    })()
  `);

  console.log('Customer switch test result:', switchTest);
  ws.close();
}

run().catch(console.error);
