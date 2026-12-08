const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const SCREENSHOT_DIR = 'C:\\Users\\Harshil Danidhariya\\.gemini\\antigravity\\brain\\59623d53-1ab8-43e4-a85b-46edb0fa2259\\screenshots_master';
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function runCapture() {
  console.log('--- Launching Chrome for Actions Screenshots ---');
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
        if (res.ok) { versionData = await res.json(); break; }
      } catch (e) {}
    }
  }

  const targetsRes = await fetch('http://127.0.0.1:9222/json');
  const targets = await targetsRes.json();
  const pageTarget = targets.find(t => t.type === 'page');

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });

  let reqId = 1;
  const pending = new Map();

  ws.onmessage = evt => {
    const data = JSON.parse(evt.data);
    if (data.id && pending.has(data.id)) {
      const { resolve, reject } = pending.get(data.id);
      pending.delete(data.id);
      if (data.error) reject(data.error);
      else resolve(data.result);
    }
  };

  function sendCmd(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = reqId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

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

  try {
    await sendCmd('Page.enable');
    await sendCmd('Runtime.enable');

    await sendCmd('Page.navigate', { url: 'http://127.0.0.1:5000/index.html' });

    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 400));
      try {
        const ready = await evalExpr(`!!window.app`);
        if (ready) break;
      } catch (e) {}
    }

    // Set distributor session as DIST-03
    await evalExpr(`(() => {
      localStorage.setItem('amrit_user', JSON.stringify({
        uid: 'dist-03',
        email: 'distributor03@amritmilk.com',
        role: 'distributor',
        distributor_id: 'DIST-03',
        status: 'active'
      }));
      localStorage.setItem('amrit_distributor_id', 'DIST-03');
      localStorage.setItem('amrit_is_logged_in', 'true');
      app.isLoggedIn = true;
      app.user = JSON.parse(localStorage.getItem('amrit_user'));
      app.distributorId = 'DIST-03';
      app.loadProductsFromStorage();
      app.navigate('products');
    })()`);
    await new Promise(r => setTimeout(r, 600));

    // Screenshot 1: Products catalog with per-piece pricing (₹27.645) for DIST-03
    await takeScreenshot('07_dist03_products_page_normalized_pricing.png');

    // Setup an order for testing
    await evalExpr(`(() => {
      app.membersCache = [
        { id: 1, member_code: 'CUST-0001', full_name: 'Chamunda Dairy', balance: 1200, total_baki: 1200, selected_products: [1, 2] }
      ];
      app.ordersCache = [
        {
          id: 501,
          order_no: 'ORD-501',
          member_id: 1,
          member_code: 'CUST-0001',
          member_name: 'Chamunda Dairy',
          date: app.getBusinessDate ? app.getBusinessDate() : '2026-11-23',
          session: 'morning',
          crates: 1,
          totalQuantity: 24,
          grandTotal: 674.74,
          amount: 674.74,
          paidAmount: 0,
          remainingBalance: 674.74,
          status: 'pending',
          items: [
            {
              productId: 1,
              productName: 'TAAZA 500X24 ML',
              quantity: 24,
              baseQuantity: 24,
              unitPrice: 28.114,
              totalPrice: 674.74,
              amount: 674.74,
              crate_quantity: 1
            }
          ]
        }
      ];
      app.navigate('view-orders');
    })()`);
    await new Promise(r => setTimeout(r, 600));

    // Screenshot 2: Orders list with Edit Order (✏️) and Delete Order (🗑️) buttons
    await takeScreenshot('08_orders_page_edit_delete_buttons.png');

    // Screenshot 3: Open Order Edit Modal
    await evalExpr(`app.openEditOrderModal(501);`);
    await new Promise(r => setTimeout(r, 600));
    await takeScreenshot('09_order_edit_modal.png');
    await evalExpr(`app.closeModal();`);
    await new Promise(r => setTimeout(r, 300));

    // Screenshot 4: Open Order Delete Confirmation Modal
    await evalExpr(`app.openDeleteOrderModal(501);`);
    await new Promise(r => setTimeout(r, 600));
    await takeScreenshot('10_order_delete_confirmation_modal.png');
    await evalExpr(`app.closeModal();`);
    await new Promise(r => setTimeout(r, 300));

    // Screenshot 5: Add Baki Modal in Bills
    await evalExpr(`app.promptAddTransaction(1, 'baki');`);
    await new Promise(r => setTimeout(r, 600));
    await takeScreenshot('11_add_baki_modal.png');
    await evalExpr(`app.closeModal();`);
    await new Promise(r => setTimeout(r, 300));

    // Screenshot 6: New Order with View All Products toggle
    await evalExpr(`(() => {
      app.orderState.selectedMemberId = '1';
      app._showAllOrderProducts = true;
      app.navigate('new-order');
    })()`);
    await new Promise(r => setTimeout(r, 600));
    await takeScreenshot('12_view_all_products_toggle_active.png');

    console.log('✅ All action screenshots captured successfully!');
  } catch (err) {
    console.error('❌ Screenshot capture error:', err);
  } finally {
    ws.close();
    if (chromeProc) chromeProc.kill();
  }
}

runCapture();
