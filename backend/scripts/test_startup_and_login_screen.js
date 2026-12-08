const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function testStartupAndLogin() {
  console.log('================================================================');
  console.log('   VERIFYING WEB APPLICATION STARTUP & LOGIN SCREEN REACHED     ');
  console.log('================================================================\n');

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const profileDir = path.resolve('tmp_chrome_verify_clean');
  if (fs.existsSync(profileDir)) {
    fs.rmSync(profileDir, { recursive: true, force: true });
  }
  fs.mkdirSync(profileDir, { recursive: true });

  console.log('[1] Spawning Chrome headless on remote debugging port 9222...');
  const chromeProc = spawn(chromePath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=9222',
    `--user-data-dir=${profileDir}`,
    'http://localhost:5000'
  ]);

  let versionData = null;
  for (let i = 0; i < 20; i++) {
    await new Promise(r => setTimeout(r, 500));
    try {
      const res = await fetch('http://127.0.0.1:9222/json/version');
      if (res.ok) {
        versionData = await res.json();
        break;
      }
    } catch (e) {}
  }

  if (!versionData) {
    chromeProc.kill();
    throw new Error('Chrome did not respond on port 9222');
  }
  console.log('  ✓ Chrome CDP connected.');

  const targetsRes = await fetch('http://127.0.0.1:9222/json');
  const targets = await targetsRes.json();
  const pageTarget = targets.find(t => t.type === 'page');
  if (!pageTarget) {
    chromeProc.kill();
    throw new Error('No page target found');
  }

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  console.log('  ✓ Connected to page target:', pageTarget.url);

  let msgId = 1;
  const pendingRequests = new Map();
  const consoleMessages = [];
  const uncaughtExceptions = [];

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.id && pendingRequests.has(data.id)) {
      const { resolve, reject } = pendingRequests.get(data.id);
      pendingRequests.delete(data.id);
      if (data.error) reject(new Error(JSON.stringify(data.error)));
      else resolve(data.result);
    }
    if (data.method === 'Runtime.consoleAPICalled') {
      const text = data.params.args.map(a => a.value || a.description || '').join(' ');
      consoleMessages.push({ type: data.params.type, text });
    }
    if (data.method === 'Runtime.exceptionThrown') {
      uncaughtExceptions.push(data.params.exceptionDetails);
    }
  };

  function sendCdp(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = msgId++;
      pendingRequests.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  await sendCdp('Runtime.enable');
  await sendCdp('Page.enable');
  await sendCdp('DOM.enable');

  console.log('[2] Waiting for document.readyState complete & splash transition...');
  // First wait for document to be fully loaded
  for (let i = 0; i < 40; i++) {
    const readyRes = await sendCdp('Runtime.evaluate', {
      expression: 'document.readyState',
      returnByValue: true
    });
    if (readyRes && readyRes.result && readyRes.result.value === 'complete') {
      break;
    }
    await new Promise(r => setTimeout(r, 100));
  }

  // Now wait for splash screen dismissal (fade out & removal takes ~1.2s from DOMContentLoaded)
  let splashFinalState = null;
  const waitStart = Date.now();
  while (Date.now() - waitStart < 10000) {
    const res = await sendCdp('Runtime.evaluate', {
      expression: `(() => {
        const splash = document.getElementById('app-splash-screen');
        const hasApp = !!window.app;
        if (!splash) {
          return { hasApp, splashExists: false, isDismissed: true };
        }
        const style = window.getComputedStyle(splash);
        const isDismissed = style.display === 'none' || parseFloat(style.opacity || '1') <= 0.05;
        return {
          hasApp,
          splashExists: true,
          display: style.display,
          opacity: style.opacity,
          isDismissed
        };
      })()`,
      returnByValue: true
    });
    splashFinalState = res.result.value;
    if (splashFinalState.hasApp && splashFinalState.isDismissed) {
      break;
    }
    await new Promise(r => setTimeout(r, 200));
  }
  console.log('  State reached:', splashFinalState);

  console.log('\n[3] Checking for JavaScript errors...');
  if (uncaughtExceptions.length > 0) {
    console.error('FAILED: Uncaught exceptions present:', uncaughtExceptions);
    chromeProc.kill();
    process.exit(1);
  }
  console.log('  ✓ ZERO uncaught JavaScript exceptions!');

  console.log('\n[4] Inspecting DOM and App State...');
  // Splash removal takes 1200ms after DOMContentLoaded. Poll up to 6 seconds for splash removal.
  let appEval = null;
  const inspectStart = Date.now();
  while (Date.now() - inspectStart < 8000) {
    appEval = await sendCdp('Runtime.evaluate', {
      expression: `(() => {
        const app = window.app;
        const splash = document.getElementById('app-splash-screen');
        const userInput = document.getElementById('login-username');
        const passInput = document.getElementById('login-password');
        const loginHeading = Array.from(document.querySelectorAll('h2')).find(h => h.innerText.includes('Login'));
        const isSplashDismissed = !splash || window.getComputedStyle(splash).display === 'none' || parseFloat(window.getComputedStyle(splash).opacity) <= 0.05;

        return {
          hasWindowApp: !!app,
          isLoggedIn: app ? app.isLoggedIn : null,
          isSplashDismissed,
          splashExists: !!splash,
          splashDisplay: splash ? window.getComputedStyle(splash).display : null,
          splashOpacity: splash ? window.getComputedStyle(splash).opacity : null,
          hasUserInput: !!userInput,
          hasPassInput: !!passInput,
          hasLoginHeading: !!loginHeading,
          loginHeadingText: loginHeading ? loginHeading.innerText : null
        };
      })()`,
      returnByValue: true
    });
    if (appEval.result.value.isSplashDismissed) {
      break;
    }
    await new Promise(r => setTimeout(r, 400));
  }

  const res = appEval.result.value;
  console.log('  Evaluation result:', res);

  if (!res.hasWindowApp) {
    throw new Error('window.app was not initialized!');
  }
  if (!res.isSplashDismissed) {
    throw new Error('Splash screen is still visible / frozen on logo!');
  }
  if (!res.hasUserInput || !res.hasPassInput) {
    throw new Error('Login screen inputs not found!');
  }

  console.log('\n[5] SUCCESS: Application started smoothly and reached the Login Screen!');
  console.log('  - Splash screen dismissed: YES');
  console.log('  - Login form rendered: YES (' + res.loginHeadingText + ')');
  console.log('  - Username and password inputs ready: YES');

  chromeProc.kill();
  process.exit(0);
}

testStartupAndLogin().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
