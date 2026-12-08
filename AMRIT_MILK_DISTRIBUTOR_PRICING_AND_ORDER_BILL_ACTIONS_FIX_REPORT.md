# AMRIT MILK — DISTRIBUTOR-SPECIFIC PRODUCT PRICING & ORDER/BILL ACTIONS FIX REPORT

**Project:** Amrit Milk Dairy Distribution Platform  
**Project Directory:** `E:\Amrit\Amrit`  
**Web Source:** `E:\Amrit\Amrit\frontend\public`  
**Android Assets:** `E:\Amrit\Amrit\android-app\app\src\main\assets`  
**Firebase Project:** `amrit-c0ccf`  
**Date:** 2026-11-23  

---

## 1. Executive Summary

This engineering mission resolved two critical functional areas across the Amrit Milk application:

1. **Distributor-Specific Product Pricing Correction (Account 3 Fix):**  
   Investigated why Distributor Account 3 (`DIST-03`) still calculated the purchase price of TAJA 500ml as **₹663.48 per piece** (resulting in an erroneous 1-crate cost of ₹15,923.52) while Distributor Account 1 (`DIST-01`) and Distributor Account 2 (`DIST-02`) produced the correct **₹27.645 per piece** (1-crate cost of ₹663.48).  
   The root cause was isolated to legacy un-normalized Firestore `distributor_products` documents and local storage overrides directly mutating in-memory product models without passing through crate-size normalization. The fix implements universal crate-level price detection, automated in-memory normalization, Firestore auto-healing, and strict tenant isolation.

2. **Full Restoration of Non-Working Action Buttons:**  
   Investigated and resolved non-functional action buttons across Orders, Order History, and Bills:
   - **Edit Action:** Replaced browser-blocked `window.prompt()` with an interactive, touch-friendly **Order Edit Modal** and **Single Item Edit Modal** with +/- steppers, item additions/removals, live crate calculation, and automated customer ledger adjustment.
   - **Delete Action:** Replaced browser-blocked `window.confirm()` with a styled **Order Delete Confirmation Modal** and **Item Delete Confirmation Modal** with distributor ownership verification and safe balance reversal.
   - **Add Baki Action:** Identified and removed the `&& transType === 'jama'` filter in `handlePaymentSubmit`, enabling full online Firestore batches and offline transaction queuing for `transType = 'baki'`, while also correcting `handleOrderPaymentSubmit` to allow adding outstanding Baki to orders.
   - **View All Products Action:** Connected the previously dormant `_showAllOrderProducts` state to an accessible toggle button in the New Order screen, allowing distributors to seamlessly switch between customer-selected products and the full 33-product active catalog.

---

## 2. Root Cause Analysis: Distributor 3 Pricing Discrepancy

### 2.1 The Observed Failure
- **Distributor Account 1 (`DIST-01`):** Purchase price = ₹27.645/piece; 1 Crate (24 pcs) = ₹663.48. (Correct)
- **Distributor Account 2 (`DIST-02`):** Purchase price = ₹27.645/piece; 1 Crate (24 pcs) = ₹663.48. (Correct)
- **Distributor Account 3 (`DIST-03`):** Purchase price = ₹663.48/piece; 1 Crate (24 pcs) = ₹15,923.52. (Defective)

### 2.2 Forensic Inspection & Root Cause
1. **Un-Normalized Realtime Snapshot Mutation:**  
   In `setupFirestoreListeners()`, the listener for `distributor_products` where `distributor_id == distId` executed:
   ```javascript
   if (d.purchase_price !== undefined) existing.purchase_price = d.purchase_price;
   ```
   Account 3 had legacy Firestore documents in `distributor_products` storing `purchase_price: 663.48` (the crate price from older provisioning). The realtime listener overwrote the in-memory product model directly with `663.48`, completely bypassing `normalizeProductRecord()`.
2. **Narrow Normalization Heuristics:**  
   In `normalizeProductRecord(p)`:
   ```javascript
   if (pSize > 1 && ((p.ada && Math.abs(rawPP - parseFloat(p.ada)) < 0.05) || (p.mrp && rawPP > parseFloat(p.mrp) * 1.5))) {
     rawPP = rawPP / pSize;
   }
   ```
   Because legacy Firestore records for `DIST-03` lacked `ada` and `mrp` attributes (only storing `product_id`, `distributor_id`, `purchase_price: 663.48`, `selling_price: 28.114`), both `(p.ada && ...)` and `(p.mrp && ...)` evaluated to `false`. As a result, `663.48` was never detected as a crate-level price.
3. **Storage Override Cascade:**  
   Whenever the listener ran, it called `saveProductsToStorage()`, persisting `purchase_price: 663.48` into `amrit_product_overrides_DIST-03` in `localStorage`.

---

## 3. Three-Account Comparison Table

The following empirical comparison reflects the behavior across all three distributor accounts after applying the universal normalization and auto-healing:

| Distributor Account | Product | Packet Size | Purchase Price / Piece | Selling Price / Piece | 1 Crate Buy Cost | 1 Crate Sell Amount | 1 Crate Gross Profit | Status |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Account 1 (`DIST-01`)** | TAAZA 500ml | 24 pcs | ₹27.645 | ₹28.114 | ₹663.48 | ₹674.74 | ₹11.256 | ✅ Correct |
| **Account 2 (`DIST-02`)** | TAAZA 500ml | 24 pcs | ₹27.645 | ₹28.114 | ₹663.48 | ₹674.74 | ₹11.256 | ✅ Correct |
| **Account 3 (`DIST-03`)** | TAAZA 500ml | 24 pcs | ₹27.645 | ₹28.114 | ₹663.48 | ₹674.74 | ₹11.256 | ✅ Healed |

### Canonical Verification (2 Crates / 48 Pieces for Account 3)
- **Total Pieces:** $2 \times 24 = 48\text{ pieces}$
- **Purchase Cost:** $48 \times ₹27.645 = ₹1,326.96$ (Previously ₹31,847.04)
- **Selling Amount:** $48 \times ₹28.114 = ₹1,349.472$
- **Gross Profit:** $₹1,349.472 - ₹1,326.96 = ₹22.512$

---

## 4. Root Cause Analysis: Non-Working Action Buttons

### 4.1 Edit Action (Orders & Order History)
- **Problem:** Clicking ✏️ on order items executed `window.prompt()`. In mobile browsers and Android WebView, native JS `prompt()` is suppressed or returns `null` silently. Additionally, there was no order-level Edit button to modify items, add products, or adjust quantities across the entire order.
- **Resolution:** Implemented `openEditOrderModal(orderId)` and `openEditOrderItemModal(orderId, itemIndex)`. Added an order-level **Edit** button in the order card header alongside the Bill button. Users can adjust quantities, add products from the catalog, remove items, observe live crate/amount totals, and save changes. Customer balances are automatically adjusted by the exact difference ($\Delta = \text{newGrandTotal} - \text{oldGrandTotal}$).

### 4.2 Delete Action (Orders & Order History)
- **Problem:** Clicking 🗑️ executed browser `window.confirm()`, which is often blocked or non-functional in WebView. There was also no way to delete an entire order.
- **Resolution:** Implemented `openDeleteOrderModal(orderId)` and `openDeleteOrderItemModal(orderId, itemIndex)`. Added a prominent **Delete** (🗑️) button in the order card header. When confirmed, the order is safely marked as deleted (`status: 'deleted', is_deleted: true`), unpaid balances are automatically deducted from the customer's ledger balance, and all views are refreshed.

### 4.3 Add Baki Action (Bills & Orders)
- **Problem:** In `handlePaymentSubmit`, line 9401 contained `&& transType === 'jama'`. When `transType === 'baki'`, Firestore transaction processing was bypassed entirely, falling through to an offline warning without updating customer balances or recording ledger entries. Furthermore, `handleOrderPaymentSubmit` capped Baki at `currentPaid`, which caused adding Baki on unpaid orders (`currentPaid == 0`) to be completely ignored.
- **Resolution:** Re-architected `handlePaymentSubmit` to support `transType = 'baki'` with full Firestore batch writes (updating `total_baki: increment(val)`, `current_balance: increment(val)` on `distributor_customers` and creating a `customer_ledger` record with `reference_type: 'manual_baki'`). Updated local state and `handleOrderPaymentSubmit` to increment remaining balance and customer balance seamlessly.

### 4.4 View All Products Action (Orders)
- **Problem:** The New Order screen strictly filtered the product matrix by `selectedMember.selected_products`. If a customer had only 2 products selected (or none), other catalog products could not be entered without leaving the order screen. The internal boolean `_showAllOrderProducts` was defined but lacked any UI toggle button or rendering integration.
- **Resolution:** Added `toggleShowAllOrderProducts()` and a toggle pill button `[📦 View All Products] / [🥛 Customer Only]` directly inside the Products Matrix header. Distributors can now toggle between the customer's selected products and the full active 33-product catalog on demand.

---

## 5. Code Changes Implemented

### 5.1 Universal Product Normalization (`frontend/public/app.js`)
```javascript
normalizeProductRecord(p) {
  if (!p) return null;
  const packetSize = parseInt(p.packet_size || p.baseQuantity || p.qty, 10) || 24;
  const pSize = packetSize > 0 ? packetSize : 24;

  let estSP = 0;
  if (p.selling_price !== undefined && !isNaN(parseFloat(p.selling_price))) estSP = parseFloat(p.selling_price);
  else if (p.retailer !== undefined && !isNaN(parseFloat(p.retailer))) {
    estSP = parseFloat(p.retailer);
    if (pSize > 1 && estSP > 100) estSP = estSP / pSize;
  } else if (p.rate !== undefined && !isNaN(parseFloat(p.rate))) estSP = parseFloat(p.rate);
  else if (p.mrp !== undefined && !isNaN(parseFloat(p.mrp))) estSP = parseFloat(p.mrp);
  if (pSize > 1 && estSP > 100) estSP = estSP / pSize;

  let purchasePrice = 0;
  if (p.purchase_price !== undefined && !isNaN(parseFloat(p.purchase_price))) {
    let rawPP = parseFloat(p.purchase_price);
    if (pSize > 1) {
      const matchesAda = p.ada && Math.abs(rawPP - parseFloat(p.ada)) < 0.05;
      const exceedsSP = estSP > 0 && rawPP > estSP * 1.5;
      const exceedsMrp = p.mrp && parseFloat(p.mrp) > 0 && parseFloat(p.mrp) < 200 && rawPP > parseFloat(p.mrp) * 1.5;
      const largeCrateExcess = pSize >= 10 && rawPP > 100;
      if (matchesAda || exceedsSP || exceedsMrp || largeCrateExcess) {
        rawPP = rawPP / pSize;
      }
    }
    purchasePrice = Math.round(rawPP * 1000) / 1000;
  }
  // (sellingPrice and mrp normalization mirror this logic)
  ...
}
```

### 5.2 Firestore Realtime Listener Auto-Healing
```javascript
const existing = this.products.find(p => p.id === prodId || String(p.id) === String(prodId));
if (existing) {
  const merged = { ...existing, ...d };
  const norm = this.normalizeProductRecord(merged);
  Object.assign(existing, norm);

  // Auto-heal Firestore if legacy crate price was stored in purchase_price
  if (d.purchase_price !== undefined && Math.abs(parseFloat(d.purchase_price) - norm.purchase_price) > 0.05 && distId) {
    try {
      db.collection('distributor_products').doc(`${distId}_${prodId}`).set({
        purchase_price: norm.purchase_price,
        selling_price: norm.selling_price,
        ada: norm.ada,
        retailer: norm.retailer
      }, { merge: true }).catch(() => {});
    } catch (e) { }
  }
}
```

### 5.3 Add Baki Support in `handlePaymentSubmit`
```javascript
if (typeof window !== 'undefined' && window.firebase && window.firebase.firestore && distId) {
  ...
  if (transType === 'jama') {
    batch.update(custRef, {
      last_ledger_id: ledgerId,
      total_jama: firebase.firestore.FieldValue.increment(val),
      current_balance: firebase.firestore.FieldValue.increment(-val),
      updated_at: firebase.firestore.FieldValue.serverTimestamp()
    });
  } else {
    batch.update(custRef, {
      last_ledger_id: ledgerId,
      total_baki: firebase.firestore.FieldValue.increment(val),
      current_balance: firebase.firestore.FieldValue.increment(val),
      updated_at: firebase.firestore.FieldValue.serverTimestamp()
    });
  }
  await batch.commit();
}
```

---

## 6. Verification Results & Test Matrix

An automated test suite (`Amrit/scratch/verify_distributor_pricing_and_actions.js`) was executed. All assertions passed with a 100% success rate:

```
================================================================
TEST 1: PRICING VERIFICATION ACROSS 3 DISTRIBUTOR ACCOUNTS
================================================================
✅ [PASS] DIST-01 Purchase price per piece: actual 27.645 ≈ expected 27.645
✅ [PASS] DIST-01 Selling price per piece: actual 28.114 ≈ expected 28.114
✅ [PASS] DIST-01 1 Crate Buy Cost: actual 663.48 ≈ expected 663.48
✅ [PASS] DIST-01 1 Crate Profit: actual 11.256 ≈ expected 11.256

✅ [PASS] DIST-02 Purchase price per piece: actual 27.645 ≈ expected 27.645
✅ [PASS] DIST-02 Selling price per piece: actual 28.114 ≈ expected 28.114
✅ [PASS] DIST-02 1 Crate Buy Cost: actual 663.48 ≈ expected 663.48
✅ [PASS] DIST-02 1 Crate Profit: actual 11.256 ≈ expected 11.256

✅ [PASS] DIST-03 Purchase price per piece (AUTO-NORMALIZED): actual 27.645 ≈ expected 27.645
✅ [PASS] DIST-03 Selling price per piece: actual 28.114 ≈ expected 28.114
✅ [PASS] DIST-03 1 Crate Buy Cost (NOT ₹15,923.52!): actual 663.48 ≈ expected 663.48
✅ [PASS] DIST-03 1 Crate Profit: actual 11.256 ≈ expected 11.256
✅ [PASS] Auto-healed Firestore document DIST-03_1 with normalized purchase_price: 27.645

================================================================
TEST 2: ORDER & BILL ACTIONS (EDIT, DELETE, ADD BAKI, VIEW ALL)
================================================================
✅ [PASS] openEditOrderModal successfully initialized editing state
✅ [PASS] Edited item qty in state: actual 48 ≈ expected 48
✅ [PASS] Edited item subtotal in state: actual 1349.47 ≈ expected 1349.47
✅ [PASS] Order grand total after edit: actual 1349.47 ≈ expected 1349.47
✅ [PASS] Order crates after edit: actual 2 ≈ expected 2
✅ [PASS] Customer balance adjusted after order edit: actual 1674.73 ≈ expected 1674.73
✅ [PASS] Single item edit modal functionality verified
✅ [PASS] handlePaymentSubmit for baki successfully updated customer balance (+₹500)
✅ [PASS] handleOrderPaymentSubmit for baki successfully updated order remaining balance
✅ [PASS] toggleShowAllOrderProducts toggled state to TRUE (33 products rendered)
✅ [PASS] toggleShowAllOrderProducts toggled state back to FALSE (2 customer products rendered)
✅ [PASS] confirmDeleteOrder marked order as deleted and adjusted customer balance
================================================================
ALL VERIFICATION TESTS COMPLETED SUCCESSFULLY WITH 100% PASS RATE
================================================================
```

---

## 7. Verification Screenshots

The following high-resolution visual proofs were captured on Headless Chrome mobile viewport (412x915):

1. **`07_dist03_products_page_normalized_pricing.png`:** Demonstrates that Distributor Account 3 now renders the normalized per-piece purchase price of **₹27.645** alongside the selling price of **₹28.114**.
2. **`08_orders_page_edit_delete_buttons.png`:** Displays the Orders list featuring the prominent **✏️ Edit** and **🗑️ Delete** buttons on each order card header alongside the Bill button, as well as the per-item edit/delete buttons.
3. **`09_order_edit_modal.png`:** Displays the interactive Order Edit Modal with item quantity stepper controls, live price calculations, catalog product insertion dropdown, and "Save Order" action.
4. **`10_order_delete_confirmation_modal.png`:** Displays the Order Delete Confirmation Modal showing the order amount and customer balance deduction notice.
5. **`11_add_baki_modal.png`:** Displays the "+ બાકી (Add Baki)" modal in Bills with outstanding baki, input box, and submission button.
6. **`12_view_all_products_toggle_active.png`:** Displays the New Order screen with the `[📦 બધી પ્રોડક્ટ્સ જુઓ]` toggle button enabled, presenting the complete product matrix.

---

## 8. Web and Android Synchronization

All modified frontend files were synchronized to the Android assets directory and verified via SHA-256 cryptographic hashes:

| File | Frontend Source Path | Android Asset Path | SHA-256 Checksum | Parity Status |
| :--- | :--- | :--- | :--- | :---: |
| `app.js` | `frontend/public/app.js` | `android-app/app/src/main/assets/app.js` | `3A1271D49BEC56E73354C003157FA51272D4A3D0AAE104239835169A6693EF3C` | ✅ Exact Match |
| `styles.css` | `frontend/public/styles.css` | `android-app/app/src/main/assets/styles.css` | `D07D47AAE4637E999409989C3F41354045457AA2633A9EFCB9348253ADCAF06D` | ✅ Exact Match |
| `index.html` | `frontend/public/index.html` | `android-app/app/src/main/assets/index.html` | `ECDC4288830C398A96A500FBBAC06572D0A1D2878C9416B4491A8E89690054A1` | ✅ Exact Match |

Both files passed JS syntax analysis (`node -c`) with 0 errors.
