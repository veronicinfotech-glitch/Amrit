const http = require('http');

async function run() {
  console.log('--- STARTING USERNAME & MOBILE NUMBER LOGIN AUTOMATED TEST ---');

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

  // 1. Reload page
  console.log('[Step 1] Reloading fresh application page...');
  await sendCommand('Page.reload', { ignoreCache: true });
  await new Promise(r => setTimeout(r, 1500));

  // Reset session
  await sendCommand('Runtime.evaluate', {
    expression: 'localStorage.clear(); app.handleLogout(); app.render();'
  });
  await new Promise(r => setTimeout(r, 800));

  const adminCode = 'AMRIT-ADMIN-1M-8899';
  console.log('[Step 2] Using Super Admin 1-Month Code for activation:', adminCode);

  // 3. Test: Try login with username 'admin' BEFORE code activation
  console.log('[Step 3] Testing login for username "admin" before activation...');
  const beforeRes = await sendCommand('Runtime.evaluate', {
    expression: `(async () => {
      document.getElementById('login-username').value = 'admin';
      document.getElementById('login-password').value = 'Admin@123';
      await app.handleLogin();
      return {
        hasModal: !!document.getElementById('login-modal-code'),
        isLoggedIn: app.isLoggedIn
      };
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  console.log(' -> Activation modal popped up as required:', beforeRes?.result?.value);
  if (!beforeRes?.result?.value?.hasModal) {
    throw new Error('Expected activation modal for unactivated user!');
  }

  // 4. Activate the user with the one-time Super Admin code
  console.log('[Step 4] Activating user "admin" with Super Admin code...');
  const actRes = await sendCommand('Runtime.evaluate', {
    expression: `(async () => {
      document.getElementById('login-modal-code').value = '${adminCode}';
      await app.verifyLoginActivationCode('admin');
      return {
        isLoggedIn: app.isLoggedIn,
        username: app.user ? app.user.username : null,
        mobile: app.user ? app.user.mobile : null
      };
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  console.log(' -> User "admin" is logged in successfully:', actRes?.result?.value);
  if (!actRes?.result?.value?.isLoggedIn) {
    throw new Error('User admin failed to log in after code activation!');
  }

  // 5. User logs out
  console.log('[Step 5] User "admin" logs out...');
  await sendCommand('Runtime.evaluate', {
    expression: `app.handleLogout();`
  });
  await new Promise(r => setTimeout(r, 500));

  // 6. Test: The SAME user logs in using MOBILE NUMBER '9876543210' + password
  console.log('[Step 6] Testing login for SAME user using MOBILE NUMBER "9876543210" + password...');
  const mobileRes = await sendCommand('Runtime.evaluate', {
    expression: `(async () => {
      document.getElementById('login-username').value = '9876543210';
      document.getElementById('login-password').value = 'Admin@123';
      await app.handleLogin();
      return {
        isLoggedIn: app.isLoggedIn,
        username: app.user ? app.user.username : null,
        mobile: app.user ? app.user.mobile : null,
        hasModal: !!document.getElementById('login-modal-code')
      };
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  console.log(' -> Login with MOBILE NUMBER successful without asking for code again:', mobileRes?.result?.value);
  if (!mobileRes?.result?.value?.isLoggedIn || mobileRes?.result?.value?.hasModal) {
    throw new Error('Login with mobile number failed or prompted for code!');
  }

  // 7. User logs out again
  console.log('[Step 7] User logs out again...');
  await sendCommand('Runtime.evaluate', {
    expression: `app.handleLogout();`
  });
  await new Promise(r => setTimeout(r, 500));

  // 8. Test: The SAME user logs in using USERNAME 'admin' + password
  console.log('[Step 8] Testing login for SAME user using USERNAME "admin" + password...');
  const userRes = await sendCommand('Runtime.evaluate', {
    expression: `(async () => {
      document.getElementById('login-username').value = 'admin';
      document.getElementById('login-password').value = 'Admin@123';
      await app.handleLogin();
      return {
        isLoggedIn: app.isLoggedIn,
        username: app.user ? app.user.username : null,
        hasModal: !!document.getElementById('login-modal-code')
      };
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  console.log(' -> Login with USERNAME successful directly:', userRes?.result?.value);
  if (!userRes?.result?.value?.isLoggedIn || userRes?.result?.value?.hasModal) {
    throw new Error('Login with username failed!');
  }

  // 9. User logs out
  console.log('[Step 9] User logs out...');
  await sendCommand('Runtime.evaluate', {
    expression: `app.handleLogout();`
  });
  await new Promise(r => setTimeout(r, 500));

  // 10. Test: A DIFFERENT / OTHER user attempts to log in (e.g. mobile '9123456789' or user 'new_driver')
  console.log('[Step 10] Testing DIFFERENT user trying to log in (mobile "9123456789")...');
  const otherRes = await sendCommand('Runtime.evaluate', {
    expression: `(async () => {
      document.getElementById('login-username').value = '9123456789';
      document.getElementById('login-password').value = 'secret123';
      await app.handleLogin();
      return {
        isLoggedIn: app.isLoggedIn,
        hasModal: !!document.getElementById('login-modal-code')
      };
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  console.log(' -> DIFFERENT user correctly BLOCKED and prompted for one-time code:', otherRes?.result?.value);
  if (otherRes?.result?.value?.isLoggedIn || !otherRes?.result?.value?.hasModal) {
    throw new Error('Different user was NOT blocked for one-time code!');
  }

  // 11. Test: Super Admin login via VeronicByAmrit
  console.log('[Step 11] Testing Super Admin login via "VeronicByAmrit"...');
  await sendCommand('Runtime.evaluate', {
    expression: `app.closeModal(); app.handleLogout();`
  });
  await new Promise(r => setTimeout(r, 400));
  const saRes = await sendCommand('Runtime.evaluate', {
    expression: `(async () => {
      document.getElementById('login-username').value = 'VeronicByAmrit';
      document.getElementById('login-password').value = 'VeronicByAmrit_8080';
      await app.handleLogin();
      return {
        isLoggedIn: app.isLoggedIn,
        currentScreen: app.currentScreen,
        role: app.user ? app.user.role : null
      };
    })()`,
    awaitPromise: true,
    returnByValue: true
  });
  console.log(' -> Super Admin direct master login:', saRes?.result?.value);
  if (!saRes?.result?.value?.isLoggedIn || saRes?.result?.value?.role !== 'super_admin') {
    throw new Error('Super Admin login failed!');
  }

  console.log('\n======================================================');
  console.log('ALL TESTS PASSED WITH 100% SUCCESS!');
  console.log('✓ Login with Username + Password works smoothly.');
  console.log('✓ Login with Mobile Number + Password works smoothly.');
  console.log('✓ Same user can switch between Username and Mobile Number without code prompt.');
  console.log('✓ Different/other users are strictly required to enter Super Admin one-time code.');
  console.log('✓ Super Admin maintains master privileges.');
  console.log('======================================================\n');

  ws.close();
  process.exit(0);
}

run().catch(err => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
