const http = require('http');
const { spawn } = require('child_process');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function run() {
  console.log('[1/5] Launching Chrome in headless mode for Authentication Tests...');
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

  await sendCommand('Runtime.enable');
  await sendCommand('Page.enable');
  await sendCommand('Page.reload', { ignoreCache: true });
  await new Promise(r => setTimeout(r, 2000));

  ws.addEventListener('message', (evt) => {
    const data = JSON.parse(evt.data);
    if (data.method === 'Runtime.consoleAPICalled') {
      console.log('CHROME CONSOLE:', data.params.args.map(a => a.value !== undefined ? a.value : a.description || ''));
    }
  });

  console.log('[2/5] Running Scenario 1: New User A (rajesh) tries login without code...');
  const test1 = await sendCommand('Runtime.evaluate', {
    expression: `(async () => {
      localStorage.clear();
      window.app.user = null;
      window.app.isLoggedIn = false;
      window.app.render();

      const userEl = document.getElementById('login-username');
      const passEl = document.getElementById('login-password');
      if (userEl) userEl.value = 'rajesh';
      if (passEl) passEl.value = 'Rajesh@123';

      window.app.handleLogin();
      await new Promise(r => setTimeout(r, 300));

      const modalEl = document.getElementById('modal-container');
      const isModalVisible = modalEl && !modalEl.classList.contains('hidden');
      const codeInput = document.getElementById('login-modal-code');

      return {
        isLoggedIn: window.app.isLoggedIn,
        isModalVisible: isModalVisible,
        hasCodeInput: Boolean(codeInput)
      };
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  console.log('Result Scenario 1 (Must be blocked and open modal):', test1.result?.result?.value);

  console.log('[3/5] Running Scenario 2: User A enters code AMRIT-1M-1100 to activate...');
  const test2 = await sendCommand('Runtime.evaluate', {
    expression: `(async () => {
      const codeInput = document.getElementById('login-modal-code');
      if (codeInput) codeInput.value = 'AMRIT-1M-1100';

      await window.app.verifyLoginActivationCode('rajesh');
      await new Promise(r => setTimeout(r, 300));

      const sub = window.app.getUserSubscription('rajesh');

      return {
        isLoggedIn: window.app.isLoggedIn,
        currentScreen: window.app.currentScreen,
        subStatus: sub.status,
        subDaysLeft: sub.daysLeft,
        subExpiry: sub.expiry
      };
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  console.log('Result Scenario 2 (Must be active for 30 days and logged in):', test2.result?.result?.value);

  console.log('[4/5] Running Scenario 3: User A logs out, then logs back in with same username & password...');
  const test3 = await sendCommand('Runtime.evaluate', {
    expression: `(async () => {
      // User A logs out
      window.app.handleLogout();
      await new Promise(r => setTimeout(r, 300));
      const loggedOutState = window.app.isLoggedIn;

      // User A types same username and password
      const userEl = document.getElementById('login-username');
      const passEl = document.getElementById('login-password');
      if (userEl) userEl.value = 'rajesh';
      if (passEl) passEl.value = 'Rajesh@123';

      window.app.handleLogin();
      await new Promise(r => setTimeout(r, 300));

      const modalEl = document.getElementById('modal-container');
      const isModalVisible = modalEl && !modalEl.classList.contains('hidden');

      return {
        wasLoggedOut: !loggedOutState,
        isLoggedInNow: window.app.isLoggedIn,
        currentScreen: window.app.currentScreen,
        modalWasOpened: isModalVisible
      };
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  console.log('Result Scenario 3 (Must log in directly without code modal):', test3.result?.result?.value);

  console.log('[5/5] Running Scenario 4: DIFFERENT User B (vijay) tries to login on same app...');
  const test4 = await sendCommand('Runtime.evaluate', {
    expression: `(async () => {
      // User A logs out
      window.app.handleLogout();
      await new Promise(r => setTimeout(r, 300));

      // DIFFERENT User B types credentials
      const userEl = document.getElementById('login-username');
      const passEl = document.getElementById('login-password');
      if (userEl) userEl.value = 'karan';
      if (passEl) passEl.value = 'Karan@123';

      const afterLogoutLogged = window.app.isLoggedIn;
      const subBefore = window.app.getUserSubscription('karan');
      const subKeyBefore = localStorage.getItem('amrit_sub_karan');
      window.app.handleLogin();
      await new Promise(r => setTimeout(r, 400));

      const modalEl = document.getElementById('modal-container');
      const isModalVisible = modalEl && !modalEl.classList.contains('hidden');
      const codeInput = document.getElementById('login-modal-code');

      return {
        afterLogoutLogged: afterLogoutLogged,
        subBefore: subBefore,
        subKeyBefore: subKeyBefore,
        userVal: userEl ? userEl.value : 'missing',
        isLoggedIn: window.app.isLoggedIn,
        isModalVisible: isModalVisible,
        hasCodeInput: Boolean(codeInput)
      };
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  console.log('Result Scenario 4 (Must be blocked and prompt User B for code):', test4.result?.result?.value);

  ws.close();
  chromeProcess.kill();
  console.log('--- ALL AUTH TESTS COMPLETED ---');
}

run().catch(console.error);
