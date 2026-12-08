const http = require('http');

async function test() {
  const list = await new Promise(res => {
    http.get('http://127.0.0.1:9222/json', r => {
      let d = '';
      r.on('data', c => d += c);
      r.on('end', () => res(JSON.parse(d)));
    });
  });
  const page = list.find(p => p.url && p.url.includes('localhost:3000'));
  const ws = new (globalThis.WebSocket)(page.webSocketDebuggerUrl);
  ws.onopen = async () => {
    let id = 1;
    function send(method, params = {}) {
      return new Promise(r => {
        const i = id++;
        const h = (evt) => {
          const res = JSON.parse(evt.data);
          if (res.id === i) { ws.removeEventListener('message', h); r(res.result); }
        };
        ws.addEventListener('message', h);
        ws.send(JSON.stringify({ id: i, method, params }));
      });
    }

    const res = await send('Runtime.evaluate', {
      expression: `(async () => {
        document.getElementById('login-username').value = 'admin';
        document.getElementById('login-password').value = 'Admin@123';
        await app.handleLogin();
        return {
          hasModal: !!document.getElementById('login-modal-code'),
          modalHtml: document.getElementById('login-modal-code') ? document.getElementById('login-modal-code').outerHTML : null,
          isLoggedIn: app.isLoggedIn
        };
      })()`,
      awaitPromise: true,
      returnByValue: true
    });
    console.log('Result of handleLogin:', res?.result?.value);
    ws.close();
    process.exit(0);
  };
}
test().catch(console.error);
