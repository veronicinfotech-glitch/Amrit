const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const SCREENSHOT_DIR = 'C:\\Users\\Harshil Danidhariya\\.gemini\\antigravity\\brain\\59623d53-1ab8-43e4-a85b-46edb0fa2259\\screenshots_master';
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function runCapture() {
  console.log('--- Launching Chrome for Final UI Screenshots ---');
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const profileDir = path.resolve('E:/Amrit/tmp_cdp_profile_actions');
  if (!fs.existsSync(profileDir)) fs.mkdirSync(profileDir, { recursive: true });

  let versionData = null;
  try {
    const res = await fetch('http://127.0.0.1:9222/json/version');
    if (res.ok) versionData = await res.json();
  } catch (e) {}

  let chromeProc = null;
  if (!versionData) {
    chromeProc = spawn(chromePath, [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--remote-debugging-port=9222',
      `--user-data-dir=${profileDir}`,
      '--window-size=412,915',
      'about:blank'
    ]);

    for (let i = 0; i < 20; i++) {
      await new Promise(r => setTimeout(r, 400));
      try {
        const res = await fetch('http://127.0.0.1:9222/json/version');
        if (res.ok) {
          versionData = await res.json();
          break;
        }
      } catch (e) {}
    }
  }

  const targetsRes = await fetch('http://127.0.0.1:9222/json/list');
  const targets = await targetsRes.json();
  let pageTarget = targets.find(t => t.type === 'page');

  if (!pageTarget) {
    const newPageRes = await fetch('http://127.0.0.1:9222/json/new?http://127.0.0.1:5000/index.html');
    pageTarget = await newPageRes.json();
  }

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });

  let idCounter = 1;
  const pendingRequests = new Map();

  function sendCmd(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = idCounter++;
      pendingRequests.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  ws.onmessage = (evt) => {
    const data = JSON.parse(evt.data);
    if (data.id && pendingRequests.has(data.id)) {
      const { resolve, reject } = pendingRequests.get(data.id);
      pendingRequests.delete(data.id);
      if (data.error) reject(data.error);
      else resolve(data.result);
    }
  };

  async function evalExpr(expression) {
    const res = await sendCmd('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    });
    if (res && res.exceptionDetails) {
      throw new Error('Eval exception: ' + JSON.stringify(res.exceptionDetails));
    }
    return res && res.result ? res.result.value : null;
  }

  async function takeScreenshot(name) {
    const res = await sendCmd('Page.captureScreenshot', { format: 'png' });
    const fp = path.join(SCREENSHOT_DIR, name);
    fs.writeFileSync(fp, Buffer.from(res.data, 'base64'));
    console.log(`  📸 Screenshot saved: ${name}`);
    return fp;
  }

  await sendCmd('Page.enable');
  await sendCmd('Runtime.enable');
  await sendCmd('Emulation.setDeviceMetricsOverride', {
    width: 412,
    height: 915,
    deviceScaleFactor: 2,
    mobile: true
  });

  console.log('Navigating to http://127.0.0.1:5000/index.html...');
  await sendCmd('Page.navigate', { url: 'http://127.0.0.1:5000/index.html' });

  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 400));
    try {
      const ready = await evalExpr(`!!window.app`);
      if (ready) break;
    } catch (e) {}
  }

  // Set distributor session
  await evalExpr(`(() => {
    localStorage.setItem('amrit_user', JSON.stringify({
      uid: 'dist-01',
      email: 'distributor01@amritmilk.com',
      role: 'distributor',
      distributor_id: 'DIST-01',
      status: 'active'
    }));
    localStorage.setItem('amrit_distributor_id', 'DIST-01');
    localStorage.setItem('amrit_is_logged_in', 'true');
    app.isLoggedIn = true;
    app.user = JSON.parse(localStorage.getItem('amrit_user'));
    app.distributorId = 'DIST-01';

    app.membersCache = [
      { id: 1, member_code: 'CUST-0001', full_name: 'ચામુંડા ડેરી', balance: 1514.74, total_baki: 1514.74, selected_products: [1, 2] }
    ];

    const today = app.getBusinessDate ? app.getBusinessDate() : '2026-11-23';
    app.ordersCache = [
      {
        id: 101,
        order_no: 'ORD-485996-746',
        distributor_id: 'DIST-01',
        member_id: 1,
        member_code: 'CUST-0001',
        member_name: 'ચામુંડા ડેરી',
        customerName: 'ચામુંડા ડેરી',
        date: today,
        session: 'morning',
        amount: 1514.74,
        grandTotal: 1514.74,
        paidAmount: 0,
        remainingBalance: 1514.74,
        crates: 2,
        status: 'active',
        items: [
          {
            productId: 1,
            productName: 'TAAZA 500X24 ML',
            quantity: 24,
            unitPrice: 28.114,
            totalPrice: 674.74,
            baseQuantity: 24
          },
          {
            productId: 2,
            productName: 'GOLD 500X24 ML',
            quantity: 24,
            unitPrice: 35.00,
            totalPrice: 840.00,
            baseQuantity: 24
          }
        ]
      }
    ];

    if (typeof window.dismissAmritSplash === 'function') window.dismissAmritSplash();
    const splash = document.getElementById('app-splash-screen') || document.getElementById('splash-screen');
    if (splash) { splash.style.display = 'none'; try { splash.remove(); } catch(e){} }
    app.navigate('view-orders');
  })()`);
  await new Promise(r => setTimeout(r, 800));

  // Screenshot 13: Orders Page Cleaned Cards
  console.log('Capturing Screenshot 13: Orders Page Cleaned Cards...');
  await takeScreenshot('13_orders_page_cleaned_no_customer_or_order_ids.png');

  // Expand order card to see read-only product rows
  await evalExpr(`(() => {
    app._expandedOrderCards = { 101: true };
    app.filterOrdersList('');
  })()`);
  await new Promise(r => setTimeout(r, 500));

  // Screenshot 14: Expanded Order Card Clean Read-Only Product Rows
  console.log('Capturing Screenshot 14: Expanded Order Card Clean Read-Only Product Rows...');
  await takeScreenshot('14_expanded_order_card_compact_read_only_products.png');

  console.log('All screenshots captured successfully in', SCREENSHOT_DIR);
  ws.close();
  if (chromeProc) chromeProc.kill();
  process.exit(0);
}

runCapture().catch(e => {
  console.error('Error during screenshot capture:', e);
  process.exit(1);
});
