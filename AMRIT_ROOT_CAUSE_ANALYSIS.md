# AMRIT MILK — ROOT CAUSE ANALYSIS REPORT
**Project:** Amrit Milk App  
**Target Architecture:** Multi-Tenant Retail Milk Delivery & Accounting (Android / Firebase Spark)  
**Date:** 2026-11-16  
**Document:** `AMRIT_ROOT_CAUSE_ANALYSIS.md`  

---

## 1. Executive Summary

During Phase 0 audit, all 10 application defects described in the project mandate were inspected, traced to their originating functions, and verified against stored Firestore schemas and client-side rendering code.

The root causes divide into two primary categories:
1. **Schema Mismatch & Asymmetric Normalization:** Differences between Cloud Firestore document field names and client-side view properties in `app.js`.
2. **Inverted Visual Definitions & Missing Event Triggering:** Discrepancies in CSS classes between different views and premature return in `normalizeOrdersCache`.

---

## 2. Bug-by-Bug Root Cause Analysis

### Bug 1: S/B Indicator Background Not Changing Correctly After Orders
- **Symptom:** Morning (સ) and Evening (બ) shift indicator circles do not change color when an order is booked or revert to white after sync/reload. In addition, the colors are reversed in the Customer List screen compared to the Home Screen.
- **Root Cause Code Locations:**
  - `frontend/public/app.js` line 2349:
    ```javascript
    const ordDate = (o.date || o.order_date || (o.created_at ? o.created_at.split('T')[0] : ''));
    return ordDate === today;
    ```
    When orders are received from Firestore in `syncCloudData`, the document only has `order_date`. In `normalizeOrdersCache` (line 1722), orders with an `items` array are pushed into `alreadyStructured` without normalization, leaving `o.date` undefined.
  - `frontend/public/app.js` line 7379 vs line 2488:
    In `renderSingleHomeCustomerCardHtml`:
    Morning (સ) = Green (`#16A34A`), Evening (બ) = Blue (`#2563EB`).
    In `renderCustomers` (Customer List screen):
    Morning (સ) = Blue (`#0860BC`), Evening (બ) = Emerald (`bg-emerald-600`).
    This inverted styling violates the specification:
    - **White:** No order for that shift.
    - **Green (`#16A34A`):** Morning order successfully recorded.
    - **Blue (`#2563EB`):** Evening order successfully recorded.
- **Remediation:**
  1. Standardize indicator styling across both screens:
     - Morning (સ) active: `bg-[#16A34A] text-white` (Green)
     - Evening (બ) active: `bg-[#2563EB] text-white` (Blue)
     - Inactive: `bg-white text-slate-700 border border-slate-300`
  2. Normalize all incoming orders so `o.date` and `o.order_date` are always populated.
  3. Trigger `updateHomeCustomerCardDom(memberId)` immediately upon saving an order.

---

### Bug 2: Daily Reports Missing Customer Names
- **Symptom:** Daily report rows display the placeholder text `"Customer"` instead of actual customer names (e.g., "ચામુંડા", "One stop mart", "અક્ષર").
- **Root Cause Code Location:**
  - `frontend/public/app.js` line 8832:
    ```javascript
    <div>${o.member_name || 'Customer'}</div>
    ```
  - In Firestore `orders` documents, the customer name is saved under `customer_name`:
    ```javascript
    customer_name: member.full_name
    ```
  - Because `o.member_name` is undefined on unnormalized Firestore orders, the template defaults to `'Customer'`.
- **Remediation:**
  In `normalizeOrdersCache`, guarantee bidirectional resolution:
  ```javascript
  const custName = o.customer_name || o.member_name || o.customerName || (custObj ? custObj.full_name : 'Customer');
  o.customer_name = custName;
  o.member_name = custName;
  ```

---

### Bug 3: Daily Reports Missing Quantities
- **Symptom:** The QTY column in the Detailed Report Table shows `0` even when orders contain multiple packets of milk or curd.
- **Root Cause Code Location:**
  - `frontend/public/app.js` line 8826 & line 8841:
    ```javascript
    const qtyNum = parseFloat(o.quantity) || 0;
    ...
    <td class="py-2 px-2 text-center font-black text-[#0860BC] whitespace-nowrap">
      ${qtyNum}
    </td>
    ```
  - Multi-item orders store quantities inside the `items` array:
    `o.items = [{ quantity: 24, productName: 'Amul Gold' }, ...]`.
  - In Firestore, top-level `quantity` was not written or was omitted. `parseFloat(o.quantity) || 0` evaluates to `0`.
- **Remediation:**
  In `normalizeOrdersCache`, compute top-level `quantity` and `totalQuantity` from items:
  ```javascript
  const totalQty = (o.items && Array.isArray(o.items))
    ? o.items.reduce((sum, it) => sum + (parseFloat(it.quantity || it.packet_quantity || it.qty || 0) || 0), 0)
    : (parseFloat(o.quantity || o.totalQuantity || 0) || 0);
  o.quantity = totalQty;
  o.totalQuantity = totalQty;
  ```

---

### Bug 4: Reports Displaying Incomplete Product Information
- **Symptom:** Product column in reports displays `"Milk"` or empty string instead of the specific Amul product names, pack sizes, and crate multipliers.
- **Root Cause Code Location:**
  - `frontend/public/app.js` line 8836:
    ```javascript
    ${(o.items && o.items.length > 0)
      ? o.items.map(it => `<div class="font-bold text-slate-800 leading-tight">${it.productName || it.nameGu || 'Milk'} <span class="text-[11px] text-[#0860BC] font-black">(${it.quantity || (it.orderMultiplier * it.baseQuantity) || ''} QTY)</span></div>`).join('')
      : (o.product_name || 'Milk')}
    ```
  - When orders are fetched from Firestore, line items sometimes store `nameGu` or `product_name` instead of `productName`. If neither matched, it fell back to `'Milk'`.
- **Remediation:**
  Normalize each item within `o.items` during ingest:
  ```javascript
  it.productName = it.productName || it.nameGu || it.nameEn || it.product_name || 'Milk';
  it.nameGu = it.nameGu || it.productName;
  it.quantity = parseFloat(it.quantity || it.packet_quantity || it.qty || (it.orderMultiplier * it.baseQuantity) || 0);
  ```

---

### Bug 5: Baki/Jama Information Missing or Incorrect
- **Symptom:** Payments (Jama) or credit additions (Baki) do not display or reflect correctly in customer balance summaries.
- **Root Cause Code Locations:**
  - `frontend/public/app.js` lines 1251-1253:
    In `syncCloudData`, customer documents are pulled from `/distributor_customers`:
    ```javascript
    balance: parseFloat(d.current_balance || 0),
    total_jama: parseFloat(d.total_jama || 0),
    total_baki: parseFloat(d.total_baki || 0),
    ```
  - If a payment is recorded offline, `distributor_customers` in Firestore is not updated until sync. If local state overwrote `membersCache` from stale Firestore data without applying local draft deltas, pending Baki/Jama was lost temporarily from the UI.
- **Remediation:**
  When loading or refreshing `membersCache`, apply pending uncommitted payments and orders from `OfflineDraftStore` as temporary local overlays so balances are never out of sync.

---

### Bug 6 & 7: Order Dashboard Showing Zero Orders & Total Amount ₹0
- **Symptom:** Orders Page shows "00 Orders" under Active Orders and "₹0.00" total amount, despite orders having been booked.
- **Root Cause Code Locations:**
  - `frontend/public/app.js` line 5800:
    ```javascript
    const activeList = allOrders.filter(o => (o.date === todayDate) && !o.is_archived && o.status !== 'cancelled' && o.is_deleted !== 1 && o.is_deleted !== true);
    ```
  - `frontend/public/app.js` line 5828:
    ```javascript
    const amt = parseFloat(o.grandTotal || o.amount || 0);
    ```
  - In Firestore `orders`:
    - The date is saved as `order_date: today` (NOT `date`).
    - The amount is saved as `total_amount: totalOrderAmt` and `grand_total: totalOrderAmt` (NOT `grandTotal` or `amount`).
  - As a result:
    - `o.date === todayDate` evaluated to `false` for every order synced from Firestore!
    - `activeList` was empty (`[]`), causing count to show `00`.
    - `o.grandTotal || o.amount` evaluated to `0`, causing total revenue to show `₹0.00`.
- **Remediation:**
  In `normalizeOrdersCache`, ensure:
  ```javascript
  const dateStr = o.date || o.order_date || (o.created_at ? o.created_at.split('T')[0] : '');
  const amtVal = parseFloat(o.total_amount || o.grand_total || o.grandTotal || o.amount || 0);
  o.date = dateStr;
  o.order_date = dateStr;
  o.amount = amtVal;
  o.total_amount = amtVal;
  o.grand_total = amtVal;
  o.grandTotal = amtVal;
  ```

---

### Bug 8 & 9: Incorrect Active vs History Classification & Rollover Issues
- **Symptom:** Orders booked today unexpectedly move to history immediately or past orders stay in active orders.
- **Root Cause Code Location:**
  - `frontend/public/app.js` line 2239:
    ```javascript
    const isPast = !o.date || o.date < todayIST || (prevDate && o.date === prevDate);
    if (isPast && !o.is_archived) {
      o.is_archived = true;
    }
    ```
  - Because `o.date` was undefined on cloud-synced orders, `!o.date` evaluated to `true`! The midnight rollover logic immediately flagged newly synced orders as past/archived, hiding them from active orders!
- **Remediation:**
  Always populate `o.date` from `o.order_date` or timestamp. Never evaluate `!o.date` as past without checking `o.order_date` and `o.created_at`.

---

### Bug 10: Inconsistent Customer Balances
- **Symptom:** Discrepancy between customer balance and sum of ledger entries.
- **Root Cause Code Location:**
  - In `saveCurrentOrderLocallyAsync` (lines 6712-6775), atomic Firestore batch updates:
    ```javascript
    total_baki: increment(totalOrderAmt),
    total_jama: increment(finalJama),
    current_balance: increment(bakiToAdd)
    ```
    This satisfies `current_balance = total_baki - total_jama`.
  - However, in older standalone payment records, if `finalJama` was incremented without linking to a specific ledger ID or if an offline draft was retried twice, balances could drift.
- **Remediation:**
  1. Enforce strict idempotent ledger IDs (`LED_B_${orderNo}`, `LED_J_${orderNo}`, `LED_P_${paymentId}`).
  2. Implement a reconciliation function that validates $\text{current\_balance} = \text{opening\_balance} + \text{total\_baki} - \text{total\_jama}$.
