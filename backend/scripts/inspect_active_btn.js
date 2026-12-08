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
    function send(m, p = {}) {
      return new Promise(r => {
        const i = id++;
        const h = (evt) => {
          const res = JSON.parse(evt.data);
          if (res.id === i) { ws.removeEventListener('message', h); r(res); }
        };
        ws.addEventListener('message', h);
        ws.send(JSON.stringify({ id: i, method: m, params: p }));
      });
    }

    const r = await send('Runtime.evaluate', {
      expression: 'document.querySelector("button")?.outerHTML'
    });
    console.log('first button:', JSON.stringify(r));

    const r2 = await send('Runtime.evaluate', {
      expression: 'document.getElementById("orders-list-wrapper")?.innerHTML'
    });
    console.log('orders list wrapper innerHTML:', JSON.stringify(r2));

    ws.close();
    process.exit(0);
  };
}
test().catch(console.error);
