const fs = require('fs');
const path = require('path');
const db = require('../db/db');

console.log("==================================================================");
console.log("🚀 APPLYING MASTER THREE-IMAGE SOLUTIONS (PRICE CALC, BAKI-JAMA, 33 PRODUCTS)");
console.log("==================================================================");

// ------------------------------------------------------------------
// 1. ALL 33 OFFICIAL PRODUCTS DEFINITION
// ------------------------------------------------------------------
const OFFICIAL_33_PRODUCTS = [
  { id: 1, nameGu: 'TAAZA 500X24 ML', nameEn: 'Taaza 500ml x 24', code: 'TONCP02', qty: 24, baseQuantity: 24, mrp: 29.00, ada: 663.48, retailer: 674.76, packType: '500 ml', defaultFat: 4.0, defaultSnf: 8.5, icon: '🥛', image: 'images/pro1.jpeg', rate: 29.00, isFavorite: true },
  { id: 2, nameGu: 'CHAI 500X24 ML', nameEn: 'Chai 500ml x 24', code: 'TONCP35', qty: 24, baseQuantity: 24, mrp: 29.00, ada: 663.48, retailer: 674.76, packType: '500 ml', defaultFat: 4.0, defaultSnf: 8.5, icon: '☕', image: 'images/pro1.jpeg', rate: 29.00, isFavorite: true },
  { id: 3, nameGu: 'CHAI 1X12 LTR', nameEn: 'Chai 1x12 Ltr', code: 'TONCP28', qty: 12, baseQuantity: 12, mrp: 57.00, ada: 650.40, retailer: 662.16, packType: '1 Ltr', defaultFat: 4.0, defaultSnf: 8.5, icon: '🫖', image: 'images/pro2.png', rate: 57.00, isFavorite: true },
  { id: 4, nameGu: 'TAAZA 6 LTR', nameEn: 'Taaza 6 Ltr', code: 'TONIP14', qty: 2, baseQuantity: 2, mrp: 315.00, ada: 619.20, retailer: 624.24, packType: '6 Ltr', defaultFat: 4.0, defaultSnf: 8.5, icon: '🛢️', image: 'images/pro6.jpeg', rate: 315.00, isFavorite: false },
  { id: 5, nameGu: 'GOLD 500 X24 ML', nameEn: 'Gold 500ml x 24', code: 'FCLCP01', qty: 24, baseQuantity: 24, mrp: 35.00, ada: 806.88, retailer: 818.40, packType: '500 ml', defaultFat: 6.5, defaultSnf: 9.0, icon: '🧈', image: 'images/pro5.jpeg', rate: 35.00, isFavorite: true },
  { id: 6, nameGu: 'GOLD 6 LTR', nameEn: 'Gold 6 Ltr', code: 'FCLIP09', qty: 2, baseQuantity: 2, mrp: 396.00, ada: 774.00, retailer: 780.00, packType: '6 Ltr', defaultFat: 6.5, defaultSnf: 9.0, icon: '🛢️', image: 'images/pro6.jpeg', rate: 396.00, isFavorite: false },
  { id: 7, nameGu: 'Amul Buffalo Milk 24x500 ml (6%)', nameEn: 'Amul Buffalo Milk 24x500 ml (6%)', code: 'BFMCP09', qty: 24, baseQuantity: 24, mrp: 36.00, ada: 824.28, retailer: 838.08, packType: '500 ml', defaultFat: 6.0, defaultSnf: 9.0, icon: '🐃', image: 'images/pro7.webp', rate: 36.00, isFavorite: false },
  { id: 8, nameGu: 'Amul Buffalo Milk 2x6 L (6%)', nameEn: 'Amul Buffalo Milk 2x6 L (6%)', code: 'BFMCP11', qty: 2, baseQuantity: 2, mrp: 402.00, ada: 786.00, retailer: 792.00, packType: '6 Ltr', defaultFat: 6.0, defaultSnf: 9.0, icon: '🐃', image: 'images/pro6.jpeg', rate: 402.00, isFavorite: false },
  { id: 9, nameGu: 'T.SP 12X1 LTR', nameEn: 'T.SP 12x1 Ltr', code: 'TSPCP02', qty: 12, baseQuantity: 12, mrp: 66.00, ada: 758.88, retailer: 770.40, packType: '1 Ltr', defaultFat: 4.5, defaultSnf: 8.8, icon: '🍶', image: 'images/pro2.png', rate: 66.00, isFavorite: true },
  { id: 10, nameGu: 'AMUL TAAZA 60X150 ML POUCH', nameEn: 'Amul Taaza 60x150 ml Pouch', code: 'TONCP64', qty: 60, baseQuantity: 60, mrp: 10.00, ada: 516.03, retailer: 539.97, packType: '150 ml', defaultFat: 3.5, defaultSnf: 8.5, icon: '🧃', image: 'images/pro1.jpeg', rate: 10.00, isFavorite: true },
  { id: 11, nameGu: 'AMUL COW MILK 24X500', nameEn: 'Amul Cow Milk 24x500 ml', code: 'CWMCP01', qty: 24, baseQuantity: 24, mrp: 30.00, ada: 684.72, retailer: 697.20, packType: '500 ml', defaultFat: 3.8, defaultSnf: 8.5, icon: '🐄', image: 'images/pro1.jpeg', rate: 30.00, isFavorite: false },
  { id: 12, nameGu: 'GOPAL B.M 24X300', nameEn: 'Gopal B.M 24x300 ml', code: 'BMKGP10', qty: 24, baseQuantity: 24, mrp: 10.00, ada: 207.77, retailer: 214.80, packType: '300 ml', defaultFat: 1.5, defaultSnf: 8.0, icon: '🥛', image: 'images/pro4.jpeg', rate: 10.00, isFavorite: true },
  { id: 13, nameGu: 'GOPAL BUTTER MILK 16X650 ML', nameEn: 'Gopal Butter Milk 16x650 ml', code: 'BMKGP12', qty: 14, baseQuantity: 14, mrp: 20.00, ada: 276.32, retailer: 286.40, packType: '650 ml', defaultFat: 1.5, defaultSnf: 8.0, icon: '🥛', image: 'images/pro4.jpeg', rate: 20.00, isFavorite: false },
  { id: 14, nameGu: 'GOPAL SOUR B.M 18X530', nameEn: 'Gopal Sour B.M 18x530 ml', code: 'BMKKT05', qty: 18, baseQuantity: 18, mrp: 10.00, ada: 142.20, retailer: 151.65, packType: '530 ml', defaultFat: 1.5, defaultSnf: 8.0, icon: '🥛', image: 'images/pro4.jpeg', rate: 10.00, isFavorite: true },
  { id: 15, nameGu: 'Gopal Dahi Pouch 30X400', nameEn: 'Gopal Dahi Pouch 30x400 gm', code: 'GOPDP05', qty: 30, baseQuantity: 30, mrp: 35.00, ada: 890.14, retailer: 939.75, packType: '400 gm', defaultFat: 3.5, defaultSnf: 8.5, icon: '🥣', image: 'images/pro5.jpeg', rate: 35.00, isFavorite: false },
  { id: 16, nameGu: 'Gopal Dahi Pouch 12X1 KG', nameEn: 'Gopal Dahi Pouch 12x1 Kg', code: 'GOPDP06', qty: 12, baseQuantity: 12, mrp: 78.00, ada: 832.81, retailer: 862.29, packType: '1 Kg', defaultFat: 3.5, defaultSnf: 8.5, icon: '🥣', image: 'images/pro5.jpeg', rate: 78.00, isFavorite: false },
  { id: 17, nameGu: 'Gopal Dahi Pouch 2X5 Kg', nameEn: 'Gopal Dahi Pouch 2x5 Kg', code: 'GOPDP04', qty: 2, baseQuantity: 2, mrp: 360.00, ada: 680.69, retailer: 695.81, packType: '5 Kg', defaultFat: 3.5, defaultSnf: 8.5, icon: '🥣', image: 'images/pro5.jpeg', rate: 360.00, isFavorite: false },
  { id: 18, nameGu: 'GOPAL DAHI CUP 66X90 GM CRATE', nameEn: 'Gopal Dahi Cup 66x90 gm Crate', code: 'GOPDC06', qty: 48, baseQuantity: 48, mrp: 11.00, ada: 559.68, retailer: 587.40, packType: '90 gm', defaultFat: 3.5, defaultSnf: 8.5, icon: '🍧', image: 'images/pro5.jpeg', rate: 11.00, isFavorite: false },
  { id: 19, nameGu: 'Gopal Dahi cup 28X200', nameEn: 'Gopal Dahi Cup 28x200 gm', code: 'GOPDC05', qty: 22, baseQuantity: 22, mrp: 25.00, ada: 571.38, retailer: 608.13, packType: '200 gm', defaultFat: 3.5, defaultSnf: 8.5, icon: '🍧', image: 'images/pro5.jpeg', rate: 25.00, isFavorite: false },
  { id: 20, nameGu: 'Amul Pro. Buttermilk 30x400 mL Pouch', nameEn: 'Amul Pro. Buttermilk 30x400 ml Pouch', code: 'BMKCP84', qty: 30, baseQuantity: 30, mrp: 15.00, ada: 379.13, retailer: 402.75, packType: '400 ml', defaultFat: 1.5, defaultSnf: 8.0, icon: '🥛', image: 'images/pro4.jpeg', rate: 15.00, isFavorite: false },
  { id: 21, nameGu: 'Amul Pro. Buttermilk 16x650 mL Pouch', nameEn: 'Amul Pro. Buttermilk 16x650 ml Pouch', code: 'BMKCP86', qty: 16, baseQuantity: 16, mrp: 20.00, ada: 284.72, retailer: 294.80, packType: '650 ml', defaultFat: 1.5, defaultSnf: 8.0, icon: '🥛', image: 'images/pro4.jpeg', rate: 20.00, isFavorite: true },
  { id: 22, nameGu: 'Amul Buttermilk 6X2', nameEn: 'Amul Buttermilk 6x2 Ltr', code: 'BMKIP03', qty: 2, baseQuantity: 2, mrp: 174.00, ada: 322.42, retailer: 329.73, packType: '2 Ltr', defaultFat: 1.5, defaultSnf: 8.0, icon: '🥛', image: 'images/pro4.jpeg', rate: 174.00, isFavorite: false },
  { id: 23, nameGu: 'Amul Masti Dahi Pouch 30x380 gm Crate', nameEn: 'Amul Masti Dahi Pouch 30x380 gm Crate', code: 'CUDCP168', qty: 30, baseQuantity: 30, mrp: 35.00, ada: 890.14, retailer: 939.75, packType: '380 gm', defaultFat: 3.5, defaultSnf: 8.5, icon: '🥣', image: 'images/pro5.jpeg', rate: 35.00, isFavorite: true },
  { id: 24, nameGu: 'AMUL MASTI DAHI 12x1 KG', nameEn: 'Amul Masti Dahi 12x1 Kg', code: 'CUDCP96', qty: 12, baseQuantity: 12, mrp: 80.00, ada: 854.16, retailer: 884.40, packType: '1 Kg', defaultFat: 3.5, defaultSnf: 8.5, icon: '🥣', image: 'images/pro5.jpeg', rate: 80.00, isFavorite: true },
  { id: 25, nameGu: 'AMUL MASTI DAHI 5 KG', nameEn: 'Amul Masti Dahi 5 Kg', code: 'CUDBP01', qty: 2, baseQuantity: 2, mrp: 365.00, ada: 690.14, retailer: 705.47, packType: '5 Kg', defaultFat: 3.5, defaultSnf: 8.5, icon: '🥣', image: 'images/pro5.jpeg', rate: 365.00, isFavorite: true },
  { id: 26, nameGu: 'Amul Masti Dahi Cup 48x80 gm Crate', nameEn: 'Amul Masti Dahi Cup 48x80 gm Crate', code: 'CUDCP175', qty: 48, baseQuantity: 48, mrp: 10.00, ada: 404.40, retailer: 429.60, packType: '80 gm', defaultFat: 3.5, defaultSnf: 8.5, icon: '🍧', image: 'images/pro5.jpeg', rate: 10.00, isFavorite: true },
  { id: 27, nameGu: 'Amul Masti Dahi Cup 28x200 Gm Crate', nameEn: 'Amul Masti Dahi Cup 28x200 gm Crate', code: 'CUDCP92', qty: 28, baseQuantity: 28, mrp: 25.00, ada: 571.38, retailer: 608.13, packType: '200 gm', defaultFat: 3.5, defaultSnf: 8.5, icon: '🍧', image: 'images/pro5.jpeg', rate: 25.00, isFavorite: false },
  { id: 28, nameGu: 'AMUL CREAMY DAHI 16x700 GM', nameEn: 'Amul Creamy Dahi 16x700 gm', code: 'CUDCP170', qty: 16, baseQuantity: 16, mrp: 50.00, ada: 682.40, retailer: 716.00, packType: '700 gm', defaultFat: 4.5, defaultSnf: 8.5, icon: '🥣', image: 'images/pro5.jpeg', rate: 50.00, isFavorite: true },
  { id: 29, nameGu: 'AMUL CREAMY DAHI 2X5 KG', nameEn: 'Amul Creamy Dahi 2x5 Kg', code: 'CUDBP49', qty: 2, baseQuantity: 2, mrp: 300.00, ada: 576.69, retailer: 582.99, packType: '5 Kg', defaultFat: 4.5, defaultSnf: 8.5, icon: '🥣', image: 'images/pro5.jpeg', rate: 300.00, isFavorite: false },
  { id: 30, nameGu: 'AMUL BUCKET 6X1 KG', nameEn: 'Amul Bucket 6x1 Kg', code: 'CUDCP127', qty: 6, baseQuantity: 6, mrp: 115.00, ada: 581.33, retailer: 617.55, packType: '1 Kg', defaultFat: 4.5, defaultSnf: 8.5, icon: '🪣', image: 'images/pro5.jpeg', rate: 115.00, isFavorite: false },
  { id: 31, nameGu: 'Amul Fresh Paneer 60X100 gm', nameEn: 'Amul Fresh Paneer 60x100 gm', code: 'FPRCP06', qty: 60, baseQuantity: 60, mrp: 47.00, ada: 2408.28, retailer: 2515.44, packType: '100 gm', defaultFat: 50.0, defaultSnf: 12.0, icon: '🧀', image: 'images/pro7.jpg', rate: 47.00, isFavorite: false },
  { id: 32, nameGu: 'Amul Fresh Paneer Block 45x200 Gm Carton', nameEn: 'Amul Fresh Paneer Block 45x200 gm Carton', code: 'FPRCP04', qty: 45, baseQuantity: 45, mrp: 92.00, ada: 3535.56, retailer: 3692.88, packType: '200 gm', defaultFat: 50.0, defaultSnf: 12.0, icon: '🧀', image: 'images/pro7.jpg', rate: 92.00, isFavorite: false },
  { id: 33, nameGu: 'Amul Fresh Paneer Block 14x1 Kg', nameEn: 'Amul Fresh Paneer Block 14x1 Kg', code: 'FPRCP03', qty: 14, baseQuantity: 14, mrp: 430.00, ada: 5141.08, retailer: 5369.84, packType: '1 Kg', defaultFat: 50.0, defaultSnf: 12.0, icon: '🧀', image: 'images/pro7.jpg', rate: 430.00, isFavorite: false }
];

// ------------------------------------------------------------------
// STEP 1: UPDATE SQLITE PRODUCTS TABLE WITH ALL 33 EXACT PRODUCTS
// ------------------------------------------------------------------
console.log("Updating SQLite products table...");
for (const p of OFFICIAL_33_PRODUCTS) {
  const existing = db.query('SELECT id FROM products WHERE id = ?', [p.id]);
  if (existing.length > 0) {
    db.run(
      'UPDATE products SET name_gu = ?, name_en = ?, product_code = ?, qty = ?, mrp = ?, ada = ?, retailer = ?, rate = ?, pack_type = ?, pouches_per_crate = ?, default_fat = ?, default_snf = ?, is_favorite = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [p.nameGu, p.nameEn, p.code, p.qty, p.mrp, p.ada, p.retailer, p.mrp, p.packType, p.qty, p.defaultFat, p.defaultSnf, p.isFavorite ? 1 : 0, p.id]
    );
  } else {
    db.run(
      'INSERT INTO products (id, center_id, name_gu, name_en, product_code, qty, mrp, ada, retailer, rate, pack_type, pouches_per_crate, default_fat, default_snf, is_active, is_favorite, created_at, updated_at) VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)',
      [p.id, p.nameGu, p.nameEn, p.code, p.qty, p.mrp, p.ada, p.retailer, p.mrp, p.packType, p.qty, p.defaultFat, p.defaultSnf, p.isFavorite ? 1 : 0]
    );
  }
}
console.log("✅ SQLite products table updated with all 33 products successfully.");

// ------------------------------------------------------------------
// STEP 2: UPDATE BACKEND CONTROLLER: orderController.js
// ------------------------------------------------------------------
const orderControllerPath = path.resolve(__dirname, '../controllers/orderController.js');
let ocCode = fs.readFileSync(orderControllerPath, 'utf8');
// Fix line 159: finalAmt must be fQty * rate
ocCode = ocCode.replace(
  'const finalAmt = parseFloat(amount) || (mult * (parseFloat(rate) || 0));',
  'const finalAmt = parseFloat(amount) || (fQty * (parseFloat(rate) || 0));'
);
fs.writeFileSync(orderControllerPath, ocCode, 'utf8');
console.log("✅ Updated backend/controllers/orderController.js (finalAmt = fQty * rate).");

// ------------------------------------------------------------------
// STEP 3: UPDATE FRONTEND & ANDROID app.js
// ------------------------------------------------------------------
function patchAppJs(filePath) {
  let code = fs.readFileSync(filePath, 'utf8');

  // 1. Replace this.products definition with OFFICIAL_33_PRODUCTS
  const prodRegex = /this\.products\s*=\s*\[[\s\S]*?\];/;
  const newProdsString = 'this.products = ' + JSON.stringify(OFFICIAL_33_PRODUCTS, null, 2) + ';';
  code = code.replace(prodRegex, newProdsString);

  // 2. Fix updateOrderItemQty
  // finalLineQty = lineMultiplier * baseQty
  // lineAmount = finalLineQty * rate
  const origUpdateQty = /updateOrderItemQty\(productId,\s*shift,\s*val\)\s*\{[\s\S]*?this\.updateOrderBakiLive\(\);\s*\}/;
  const newUpdateQty = `updateOrderItemQty(productId, shift, val) {
    if (!this.orderState.items[productId]) {
      this.orderState.items[productId] = { morning: 0, evening: 0 };
    }
    const num = parseFloat(val) || 0;
    this.orderState.items[productId][shift] = num;

    const m = parseFloat(this.orderState.items[productId].morning) || 0;
    const e = parseFloat(this.orderState.items[productId].evening) || 0;
    const p = this.products.find(x => x.id === productId);
    const lineEl = document.getElementById('order-line-total-' + productId);
    const qtyEl = document.getElementById('order-line-qty-' + productId) || document.getElementById('order-line-crates-' + productId);
    const detailEl = document.getElementById('order-line-detail-' + productId);
    const baseQty = this.getProductBaseQty(p);
    const lineMultiplier = m + e;
    const finalLineQty = lineMultiplier * baseQty;
    const lineAmount = finalLineQty * (p ? (p.rate || p.mrp || 0) : 0);

    if (lineEl && p) {
      lineEl.textContent = '₹' + lineAmount.toFixed(2);
    }
    if (qtyEl) {
      qtyEl.textContent = finalLineQty > 0 ? (finalLineQty + ' Qty') : '0 Qty';
    }
    if (detailEl && p) {
      detailEl.textContent = finalLineQty > 0 ? (finalLineQty + ' Qty × ₹' + (p.rate || p.mrp || 0).toFixed(2) + ' = ') : ('₹' + (p.rate || p.mrp || 0).toFixed(2) + ' / યુનિટ');
    }

    let grandAmt = 0;
    let grandFinalQty = 0;
    let grandMultiplier = 0;
    this.products.forEach(prod => {
      const itm = this.orderState.items[prod.id] || { morning: 0, evening: 0 };
      const q = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      const bQ = this.getProductBaseQty(prod);
      const fQ = q * bQ;
      grandMultiplier += q;
      grandFinalQty += fQ;
      grandAmt += (fQ * (prod.rate || prod.mrp || 0));
    });

    const amtEl = document.getElementById('order-grand-total-amt');
    const totQtyEl = document.getElementById('order-grand-total-qty');
    if (amtEl) amtEl.textContent = '₹' + grandAmt.toFixed(2);
    if (totQtyEl) {
      totQtyEl.innerHTML = \`\${this.lang === 'en' ? 'Total Qty:' : 'કુલ જથ્થો:'} <strong class="text-amber-800 font-black text-sm">\${grandFinalQty} Qty</strong> <span class="text-slate-500 font-bold text-[10px]">(\${this.lang === 'en' ? 'Multiplier' : 'ઓર્ડર ગુણક'}: \${grandMultiplier})</span>\`;
    }

    const jamaInput = document.getElementById('order-jama-input');
    if (jamaInput && (!jamaInput.dataset.userEdited || jamaInput.dataset.userEdited === 'false')) {
      jamaInput.value = '0.00';
    }
    this.updateOrderBakiLive();
  }`;
  code = code.replace(origUpdateQty, newUpdateQty);

  // 3. Fix setOrderJamaQuick & updateOrderBakiLive
  const origSetJama = /setOrderJamaQuick\(fraction\)\s*\{[\s\S]*?this\.updateOrderBakiLive\(\);\s*\}\s*\}/;
  const newSetJama = `setOrderJamaQuick(fraction) {
    let grandAmt = 0;
    this.products.forEach(prod => {
      const itm = this.orderState.items[prod.id] || { morning: 0, evening: 0 };
      const q = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      const bQ = this.getProductBaseQty(prod);
      grandAmt += ((q * bQ) * (prod.rate || prod.mrp || 0));
    });
    const jamaInput = document.getElementById('order-jama-input');
    if (jamaInput) {
      jamaInput.dataset.userEdited = 'true';
      jamaInput.value = (grandAmt * fraction).toFixed(2);
      this.updateOrderBakiLive();
    }
  }`;
  code = code.replace(origSetJama, newSetJama);

  const origUpdateBaki = /updateOrderBakiLive\(\)\s*\{[\s\S]*?\}\s*\}\s*\}\s*getT/;
  const newUpdateBaki = `updateOrderBakiLive() {
    let grandAmt = 0;
    this.products.forEach(prod => {
      const itm = this.orderState.items[prod.id] || { morning: 0, evening: 0 };
      const q = (parseFloat(itm.morning) || 0) + (parseFloat(itm.evening) || 0);
      const bQ = this.getProductBaseQty(prod);
      grandAmt += ((q * bQ) * (prod.rate || prod.mrp || 0));
    });
    const jamaInput = document.getElementById('order-jama-input');
    const jamaVal = jamaInput ? parseFloat(jamaInput.value) || 0 : 0;
    const bakiBadge = document.getElementById('order-live-baki-badge');
    const bakiVal = Math.max(0, grandAmt - jamaVal);

    if (bakiBadge) {
      if (grandAmt <= 0) {
        bakiBadge.className = 'px-2.5 py-0.5 rounded-lg text-xs font-black bg-slate-200 text-slate-700 shadow-sm';
        bakiBadge.textContent = '₹0.00';
      } else if (bakiVal > 0) {
        bakiBadge.className = 'px-2.5 py-0.5 rounded-lg text-xs font-black bg-rose-600 text-white shadow-sm';
        bakiBadge.textContent = (this.lang === 'en' ? '🔴 Due: ₹' : (this.lang === 'hi' ? '🔴 बकाया: ₹' : '🔴 બાકી: ₹')) + bakiVal.toFixed(2);
      } else {
        bakiBadge.className = 'px-2.5 py-0.5 rounded-lg text-xs font-black bg-emerald-600 text-white shadow-sm';
        bakiBadge.textContent = '🟢 ₹0.00 (' + (this.lang === 'en' ? 'Fully Paid' : (this.lang === 'hi' ? 'पूर्ण भुगतान' : '૧૦૦% સંપૂર્ણ ચૂકતે')) + ')';
      }
    }
  }

  getT`;
  code = code.replace(origUpdateBaki, newUpdateBaki);

  // 4. Fix renderOrder initial totals calculation
  code = code.replace(
    /grandMultiplier \+= qMult;\s*grandTotalFinalQty \+= \(qMult \* bQty\);\s*grandTotalAmt \+= \(qMult \* p\.rate\);/g,
    'const fQty = qMult * bQty;\n      grandMultiplier += qMult;\n      grandTotalFinalQty += fQty;\n      grandTotalAmt += (fQty * (p.rate || p.mrp || 0));'
  );

  // 5. Fix renderOrder product card item rendering
  const origLineTotal = /const lineMultiplier = \(parseFloat\(mQty\) \|\| 0\) \+ \(parseFloat\(eQty\) \|\| 0\);\s*const finalLineQty = lineMultiplier \* baseQty;\s*const lineTotal = lineMultiplier \* p\.rate;/;
  const newLineTotal = `const lineMultiplier = (parseFloat(mQty) || 0) + (parseFloat(eQty) || 0);
              const finalLineQty = lineMultiplier * baseQty;
              const unitRate = parseFloat(p.rate || p.mrp || 0);
              const lineTotal = finalLineQty * unitRate;`;
  code = code.replace(origLineTotal, newLineTotal);

  // Update line detail in renderOrder card
  const origLineHtml = /<div class="text-xs text-emerald-700 font-bold flex items-center space-x-2 mt-0\.5">[\s\S]*?<span id="order-line-qty-\$\{p\.id\}" class="text-amber-800 font-black text-\[11px\]">\$\{finalLineQty > 0 \? \(finalLineQty \+ " Qty"\) : "0 Qty"\}<\/span>\s*<\/div>/;
  const newLineHtml = `<div class="text-xs text-slate-700 font-bold flex items-center space-x-2 mt-0.5 flex-wrap">
                        <span id="order-line-detail-\${p.id}" class="text-slate-600 font-semibold text-[11.5px]">\${finalLineQty > 0 ? (finalLineQty + ' Qty × ₹' + unitRate.toFixed(2) + ' = ') : ('₹' + unitRate.toFixed(2) + ' / યુનિટ')}</span>
                        <span id="order-line-total-\${p.id}" class="text-[#0860BC] font-black text-xs sm:text-sm">₹\${lineTotal.toFixed(2)}</span>
                        <span id="order-line-qty-\${p.id}" class="px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 font-black text-[10.5px]">\${finalLineQty > 0 ? (finalLineQty + " Qty") : "0 Qty"}</span>
                      </div>`;
  code = code.replace(origLineHtml, newLineHtml);

  // 6. Fix saveCurrentOrderLocally
  code = code.replace(
    /const mFinalQty = mMult \* baseQty;\s*const mAmt = mMult \* p\.rate;/g,
    'const mFinalQty = mMult * baseQty;\n        const mAmt = mFinalQty * (p.rate || p.mrp || 0);'
  );
  code = code.replace(
    /const eFinalQty = eMult \* baseQty;\s*const eAmt = eMult \* p\.rate;/g,
    'const eFinalQty = eMult * baseQty;\n        const eAmt = eFinalQty * (p.rate || p.mrp || 0);'
  );

  // 7. Fix prepareDirectInvoiceData
  code = code.replace(
    /const finalQty = mult \* baseQty;\s*const itemAmt = mult \* p\.rate;/g,
    'const finalQty = mult * baseQty;\n        const itemAmt = finalQty * (p.rate || p.mrp || 0);'
  );

  // 8. Fix generateOfficialReportHtml
  code = code.replace(
    /const amt = parseFloat\(o\.amount \|\| \(mult \* rate\)\);/g,
    'const amt = parseFloat(o.amount || (finalQty * rate));'
  );

  // ------------------------------------------------------------------
  // AREA 2: BAKI AND JAMA SYSTEM (Prompt 2 & Image 2)
  // ------------------------------------------------------------------

  // In renderBillsAndPayments: + જમા button must be disabled when baki <= 0
  const origBillsJamaBtn = /<button onclick="app\.promptAddTransaction\(\$\{m\.id\},\s*'jama'\)" class="px-2\.5 py-1\.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-\[11px\] font-bold shadow-xs active:scale-95 transition">\s*\+\s*\$\{this\.lang === 'en' \? 'Pay' : \(this\.lang === 'hi' \? 'जमा' : 'જમા'\)\}\s*<\/button>/;
  const newBillsJamaBtn = `<button onclick="app.promptAddTransaction(\${m.id}, 'jama')" class="px-2.5 py-1.5 \${hasBaki ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer active:scale-95' : 'bg-slate-200 text-slate-400 opacity-60 cursor-not-allowed'} rounded-xl text-[11px] font-bold shadow-xs transition" \${hasBaki ? '' : 'disabled title="હિસાબ સરભર (કોઈ બાકી નથી)"'}>
                      + \${this.lang === 'en' ? 'Pay' : (this.lang === 'hi' ? 'जमा' : 'જમા')}
                    </button>`;
  code = code.replace(origBillsJamaBtn, newBillsJamaBtn);

  // Update promptAddTransaction
  const origPromptTx = /promptAddTransaction\(memberId,\s*type\s*=\s*'jama'\)\s*\{\s*this\.openPaymentModal\(memberId,\s*type\);\s*\}/;
  const newPromptTx = `promptAddTransaction(memberId, type = 'jama') {
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;
    const currentBal = Math.max(0, parseFloat(m.balance) || 0);
    if (type === 'jama') {
      if (currentBal <= 0) {
        this.showToast(this.lang === 'en' ? 'No outstanding balance available for this customer.' : 'આ ગ્રાહકનો કોઈ બાકી હિસાબ ઉપલબ્ધ નથી (હિસાબ સરભર છે).', 'info');
        return;
      }
    }
    this.openPaymentModal(memberId, type);
  }`;
  code = code.replace(origPromptTx, newPromptTx);

  // Update openPaymentModal to accept type parameter, enforce max Jama = Baki, show customer code & name
  const origOpenPayModal = /openPaymentModal\(memberId\)\s*\{[\s\S]*?this\.updatePaymentCalculationPreview\(memberId\);\s*\}/;
  const newOpenPayModal = `openPaymentModal(memberId, transType = 'jama') {
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;
    const currentBal = Math.max(0, parseFloat(m.balance) || 0);
    const isJama = (transType === 'jama');

    if (isJama && currentBal <= 0) {
      this.showToast(this.lang === 'en' ? 'No outstanding balance available.' : 'આ ગ્રાહકનો કોઈ બાકી હિસાબ ઉપલબ્ધ નથી (હિસાબ સરભર છે).', 'info');
      return;
    }

    this.openModal(\`
      <div class="p-4 sm:p-6 w-full max-w-md mx-auto font-sans text-left space-y-3.5">
        
        <!-- Header -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div class="flex items-center space-x-2.5">
            <div class="w-10 h-10 rounded-2xl \${isJama ? 'bg-emerald-600' : 'bg-rose-600'} text-white flex items-center justify-center font-bold text-lg shadow-sm">\${isJama ? '💰' : '📋'}</div>
            <div>
              <h3 class="font-black text-slate-800 text-sm sm:text-base leading-tight">
                \${isJama ? (this.lang === 'en' ? 'Customer Payment (Jama)' : 'ગ્રાહક ચુકવણી (+ જમા હિસાબ)') : (this.lang === 'en' ? 'New Bill / Debit (+ Baki)' : 'નવી બાકી એન્ટ્રી (+ બાકી)')}
              </h3>
              <p class="text-xs text-slate-500 font-bold">\${m.full_name} (\${m.member_code})</p>
            </div>
          </div>
          <button onclick="app.closeModal()" class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-xs transition active:scale-95">✕</button>
        </div>

        <form onsubmit="event.preventDefault(); app.handlePaymentSubmit(\${m.id}, '\${isJama ? 'jama' : 'baki'}');" class="space-y-3">
          
          <!-- FIELD 1: CURRENT OUTSTANDING BAKI -->
          <div class="p-3 bg-slate-50 rounded-2xl border border-slate-300">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black text-slate-600 uppercase">\${this.lang === 'en' ? 'Current Outstanding Baki' : '૧. હાલની બાકી રકમ (Outstanding Baki)'}</span>
              <span class="px-2 py-0.5 rounded-lg text-[10px] font-black \${currentBal > 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'}">
                \${currentBal > 0 ? ('🔴 બાકી: ₹' + currentBal.toFixed(2)) : '🟢 હિસાબ સરભર (₹0)'}
              </span>
            </div>
            <div class="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">₹\${currentBal.toFixed(2)}</div>
          </div>

          <!-- FIELD 2: AMOUNT INPUT -->
          <div class="p-3 \${isJama ? 'bg-emerald-50 border-emerald-400' : 'bg-rose-50 border-rose-400'} rounded-2xl border-2">
            <div class="flex items-center justify-between mb-1">
              <label class="block text-xs font-black \${isJama ? 'text-emerald-900' : 'text-rose-900'}">
                \${isJama ? '૨. જમા રકમ (Jama Amount ₹) *' : '૨. નવી બાકી રકમ (Bill/Due Amount ₹) *'}
              </label>
              \${isJama ? \`<span class="text-[10px] text-emerald-800 font-bold">મહત્તમ જમા: ₹\${currentBal.toFixed(2)}</span>\` : ''}
            </div>
            <input type="number" id="pay-amt-input" step="0.5" min="0.01" \${isJama ? \`max="\${currentBal}"\` : ''} value="\${isJama && currentBal > 0 ? currentBal : ''}" required placeholder="દા.ત. \${currentBal > 0 ? currentBal.toFixed(0) : '500'}" oninput="app.updatePaymentCalculationPreview(\${m.id}, '\${isJama ? 'jama' : 'baki'}')" class="w-full bg-white py-3 px-3.5 rounded-xl border-2 \${isJama ? 'border-emerald-500 text-emerald-800' : 'border-rose-500 text-rose-800'} font-black text-lg focus:outline-none focus:ring-2 shadow-inner">
            
            <!-- Quick Percentage Buttons for Jama -->
            \${isJama && currentBal > 0 ? \`
              <div class="flex items-center space-x-2 mt-2">
                <button type="button" onclick="document.getElementById('pay-amt-input').value = \${(currentBal / 2).toFixed(2)}; app.updatePaymentCalculationPreview(\${m.id}, 'jama');" class="flex-1 py-1.5 bg-white hover:bg-sky-50 text-[#0860BC] font-black text-xs rounded-xl border border-sky-300 transition shadow-xs active:scale-95">
                  \${this.lang === 'en' ? '50% (Half):' : '૫૦% (અડધા):'} ₹\${(currentBal / 2).toFixed(0)}
                </button>
                <button type="button" onclick="document.getElementById('pay-amt-input').value = \${currentBal.toFixed(2)}; app.updatePaymentCalculationPreview(\${m.id}, 'jama');" class="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow transition active:scale-95">
                  \${this.lang === 'en' ? '100% (Full):' : '૧૦૦% (સંપૂર્ણ ચૂકતે):'} ₹\${currentBal.toFixed(0)}
                </button>
              </div>
            \` : ''}
          </div>

          <!-- FIELD 3: REMAINING BAKI PREVIEW -->
          <div id="payment-calc-preview-card" class="p-3 rounded-2xl border-2 transition-all duration-150">
            <span class="text-xs font-black uppercase text-slate-500">\${this.lang === 'en' ? 'New Remaining Baki' : '૩. નવી બાકી રકમ (Remaining Baki)'}</span>
            <div id="payment-calc-text" class="text-lg sm:text-xl font-black mt-0.5">
              ₹0.00
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="pt-1.5 flex space-x-2">
            <button type="button" onclick="app.closeModal()" class="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs transition active:scale-95">રદ કરો</button>
            <button type="submit" class="flex-1 py-3 \${isJama ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'} text-white font-black rounded-2xl shadow-md text-xs transition active:scale-95 flex items-center justify-center space-x-1.5">
              <span>💾</span>
              <span>\${isJama ? 'ચુકવણી જમા કરો' : 'બાકી રકમ ઉમેરો'}</span>
            </button>
          </div>
        </form>
      </div>
    \`);
    this.updatePaymentCalculationPreview(memberId, transType);
  }`;
  code = code.replace(origOpenPayModal, newOpenPayModal);

  // Update updatePaymentCalculationPreview to validate against overpayment
  const origUpdatePayPreview = /updatePaymentCalculationPreview\(memberId\)\s*\{[\s\S]*?Math\.abs\(remaining\)\.toFixed\(2\);\s*\}\s*\}/;
  const newUpdatePayPreview = `updatePaymentCalculationPreview(memberId, transType = 'jama') {
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;
    const inputEl = document.getElementById('pay-amt-input');
    const previewEl = document.getElementById('payment-calc-text');
    const cardEl = document.getElementById('payment-calc-preview-card');
    if (!previewEl || !cardEl) return;

    const val = parseFloat(inputEl ? inputEl.value : 0) || 0;
    const currentBal = Math.max(0, parseFloat(m.balance) || 0);

    if (transType === 'jama') {
      if (val > currentBal) {
        cardEl.className = 'p-3 rounded-2xl border-2 bg-rose-100 border-rose-600 text-rose-900 shadow-md';
        previewEl.className = 'text-xs sm:text-sm font-black mt-0.5 text-rose-800 leading-tight';
        previewEl.innerHTML = '⚠️ ચુકવણી બાકી રકમ (₹' + currentBal.toFixed(2) + ') થી વધુ ન હોઈ શકે!<br><span class="text-[11px] font-bold text-rose-700">Payment cannot exceed outstanding balance of ₹' + currentBal.toFixed(2) + '</span>';
        return;
      }
      const remaining = currentBal - val;
      if (val === 0) {
        cardEl.className = 'p-3 rounded-2xl border-2 bg-slate-50 border-slate-300 text-slate-700';
        previewEl.className = 'text-lg sm:text-xl font-black mt-0.5 text-slate-800';
        previewEl.innerHTML = '₹' + currentBal.toFixed(2) + ' (કોઈ ફેરફાર નહીં)';
      } else if (remaining <= 0.01) {
        cardEl.className = 'p-3 rounded-2xl border-2 bg-emerald-100 border-emerald-500 text-emerald-900 shadow-md';
        previewEl.className = 'text-lg sm:text-xl font-black mt-0.5 text-emerald-800';
        previewEl.innerHTML = '🟢 ₹0.00 (૧૦૦% સંપૂર્ણ ચૂકતે - Account Clear!)';
      } else {
        cardEl.className = 'p-3 rounded-2xl border-2 bg-rose-50 border-rose-400 text-rose-900 shadow-sm';
        previewEl.className = 'text-lg sm:text-xl font-black mt-0.5 text-rose-700';
        previewEl.innerHTML = '🔴 નવી બાકી: ₹' + remaining.toFixed(2);
      }
    } else {
      const newBal = currentBal + val;
      cardEl.className = 'p-3 rounded-2xl border-2 bg-rose-50 border-rose-400 text-rose-900 shadow-sm';
      previewEl.className = 'text-lg sm:text-xl font-black mt-0.5 text-rose-700';
      previewEl.innerHTML = '🔴 નવી કુલ બાકી: ₹' + newBal.toFixed(2);
    }
  }`;
  code = code.replace(origUpdatePayPreview, newUpdatePayPreview);

  // Update handlePaymentSubmit
  const origHandlePaySubmit = /handlePaymentSubmit\(memberId\)\s*\{[\s\S]*?this\.render\(\);\s*\}/;
  const newHandlePaySubmit = `handlePaymentSubmit(memberId, transType = 'jama') {
    const m = this.membersCache.find(x => String(x.id) === String(memberId));
    if (!m) return;
    const inputEl = document.getElementById('pay-amt-input');
    const val = parseFloat(inputEl ? inputEl.value : 0) || 0;
    if (val <= 0) {
      this.showToast('કૃપા કરીને માન્ય રકમ દાખલ કરો', 'error');
      return;
    }
    const currentBal = Math.max(0, parseFloat(m.balance) || 0);

    if (transType === 'jama') {
      if (currentBal <= 0) {
        this.showToast('આ ગ્રાહકનો કોઈ બાકી હિસાબ ઉપલબ્ધ નથી (હિસાબ સરભર છે).', 'warning');
        return;
      }
      if (val > currentBal) {
        this.showToast('ચુકવણી બાકી રકમ (₹' + currentBal.toFixed(2) + ') થી વધુ ન હોઈ શકે!', 'error');
        return;
      }
      m.balance = Math.max(0, currentBal - val);
      m.last_jama = val;
    } else {
      m.balance = currentBal + val;
    }

    this.saveMembersToStorage();

    try {
      fetch(\`\${this.apiBase}/ledger/transaction\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member_id: m.id,
          type: transType,
          amount: val,
          description: \`\${transType === 'jama' ? 'ચુકવણી જમા' : 'નવી બાકી'} (રોકડ/Cash)\`
        })
      }).catch(() => {});
    } catch(e) {}

    const successMsg = (transType === 'jama')
      ? \`₹\${val.toFixed(2)} જમા સફળ! નવી બાકી: ₹\${parseFloat(m.balance).toFixed(2)}\`
      : \`₹\${val.toFixed(2)} નવી બાકી નોંધાઈ! નવી બાકી: ₹\${parseFloat(m.balance).toFixed(2)}\`;
    this.showToast(successMsg, 'success');
    this.closeModal();
    this.render();
  }`;
  code = code.replace(origHandlePaySubmit, newHandlePaySubmit);

  // ------------------------------------------------------------------
  // AREA 3: PRODUCT CARD UI DESIGN WITH ALL 3 PRICES (Prompt 3 & Image 3)
  // ------------------------------------------------------------------
  // In filterProductsList: replace rate row with 3 separate price fields: MRP, ADA, Retailer
  const origProdRateRow = /<!-- Compact Sell Rate & Edit Row -->[\s\S]*?<!-- Add Product Modal -->|<!-- Compact Sell Rate & Edit Row -->[\s\S]*?toggleProductFavorite/;
  const newProdRateRow = `<!-- Three Separate Price Fields (MRP, ADA, Retailer) & Edit Row -->
          <div class="mt-2 pt-1.5 border-t border-slate-100 space-y-2">
            <div class="grid grid-cols-3 gap-1.5 text-center">
              <div class="bg-blue-50/80 p-1.5 rounded-xl border border-blue-200">
                <div class="text-[9px] font-bold text-[#0860BC] uppercase tracking-wider">MRP (વેચાણ)</div>
                <div class="text-xs sm:text-sm font-black text-slate-900 mt-0.5">₹\${(p.mrp || p.rate || 0).toFixed(2)}</div>
                <div class="text-[8.5px] font-bold text-slate-400">/ \${p.packType || 'યુનિટ'}</div>
              </div>
              <div class="bg-amber-50/80 p-1.5 rounded-xl border border-amber-200">
                <div class="text-[9px] font-bold text-amber-800 uppercase tracking-wider">ADA (કુલ)</div>
                <div class="text-xs sm:text-sm font-black text-slate-900 mt-0.5">₹\${(p.ada || 0).toFixed(2)}</div>
                <div class="text-[8.5px] font-bold text-slate-400">બેઝ જથ્થો</div>
              </div>
              <div class="bg-emerald-50/80 p-1.5 rounded-xl border border-emerald-200">
                <div class="text-[9px] font-bold text-emerald-800 uppercase tracking-wider">Retailer (કુલ)</div>
                <div class="text-xs sm:text-sm font-black text-slate-900 mt-0.5">₹\${(p.retailer || 0).toFixed(2)}</div>
                <div class="text-[8.5px] font-bold text-slate-400">રિટેલર ભાવ</div>
              </div>
            </div>

            <div class="flex items-center justify-between pt-0.5">
              <div class="text-[10px] text-slate-500 font-bold">
                કુલ MRP: <strong class="text-slate-800">₹\${((p.baseQuantity || p.qty || 1) * (p.mrp || p.rate || 0)).toFixed(2)}</strong>
              </div>
              <button onclick="app.openEditProductModal(\${p.id})" class="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold shadow-2xs active:scale-95 transition flex items-center space-x-1 cursor-pointer" title="\${this.lang === 'en' ? 'Edit Product' : 'પ્રોડક્ટ વિગત સુધારો (Edit)'}">
                <span>✏️</span>
                <span>\${this.lang === 'en' ? 'Edit' : 'સુધારો'}</span>
              </button>
            </div>
          </div>

        </div>
      \`;
    }).join('');
  }

  toggleProductFavorite`;
  code = code.replace(origProdRateRow, newProdRateRow);

  fs.writeFileSync(filePath, code, 'utf8');
  console.log("✅ Successfully patched " + filePath);
}

patchAppJs('frontend/public/app.js');
patchAppJs('android-app/app/src/main/assets/app.js');
console.log("==================================================================");
console.log("🎉 ALL PATCHES APPLIED TO BOTH WEB APP AND ANDROID ASSETS!");
console.log("==================================================================");
