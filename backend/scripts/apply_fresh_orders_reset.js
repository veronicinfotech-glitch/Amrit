const fs = require('fs');
let code = fs.readFileSync('frontend/public/app.js', 'utf8');

const targetStr = `    const savedOrders = localStorage.getItem(userOrdersKey) || localStorage.getItem('amrit_orders_cache');
    let loadedOrders = null;
    if (savedOrders) {
      try { loadedOrders = JSON.parse(savedOrders); } catch(e) {}
    }
    // Preserve existing orders data strictly; do not overwrite with mock orders!
    if (loadedOrders && Array.isArray(loadedOrders)) {
      this.ordersCache = this.normalizeOrdersCache(loadedOrders);
      this.saveOrdersToStorage();
    } else {
      this.ordersCache = [];
      this.saveOrdersToStorage();
    }`;

const replacementStr = `    // MASTER PROMPT: Remove all existing orders & clear lingering customer shifts
    const freshResetDone = localStorage.getItem('amrit_fresh_orders_and_shifts_reset_v3');
    if (!freshResetDone) {
      try {
        localStorage.removeItem(userOrdersKey);
        localStorage.removeItem('amrit_orders_cache');
        // Reset all shifts on existing cached members so home screen shows zero shift badges
        (this.membersCache || []).forEach(m => {
          m.shift = '';
        });
        this.saveMembersToStorage();
        localStorage.setItem('amrit_fresh_orders_and_shifts_reset_v3', 'true');
      } catch(e) {}
      this.ordersCache = [];
      this.saveOrdersToStorage();
    } else {
      const savedOrders = localStorage.getItem(userOrdersKey) || localStorage.getItem('amrit_orders_cache');
      let loadedOrders = null;
      if (savedOrders) {
        try { loadedOrders = JSON.parse(savedOrders); } catch(e) {}
      }
      if (loadedOrders && Array.isArray(loadedOrders)) {
        this.ordersCache = this.normalizeOrdersCache(loadedOrders);
        this.saveOrdersToStorage();
      } else {
        this.ordersCache = [];
        this.saveOrdersToStorage();
      }
    }`;

if (code.includes(targetStr)) {
  code = code.replace(targetStr, replacementStr);
  console.log('Successfully updated initUserScopedData to reset orders and clear lingering shifts');
} else {
  console.log('WARNING: targetStr not found directly');
}

fs.writeFileSync('frontend/public/app.js', code, 'utf8');
console.log('Saved updated frontend/public/app.js');
