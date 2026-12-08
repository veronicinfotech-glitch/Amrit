# AMRIT MILK — STAGE B CORE APPLICATION REPAIR REPORT

**Project:** Amrit Milk App (`com.swatmilk.report`)  
**Firebase Project:** `amrit-c0ccf`  
**Platform:** Android / Web / Firebase Spark  
**Date:** 2026-11-16  
**Status:** COMPLETED & VERIFIED (4/4 TESTS PASSED)  

---

## 1. EXECUTIVE OVERVIEW

Stage B focused on repairing core runtime inconsistencies identified in `AMRIT_ROOT_CAUSE_ANALYSIS.md`:
1. Schema divergence between legacy offline orders and Firestore orders.
2. Inaccurate S/B (Sakal/Bapor - Morning/Evening) shift order indicators.
3. Order loss in "View Orders" caused by premature archival.
4. Flawed previous-day archival logic that swept current-day orders.
5. Broken customer names and line item calculations in reports.
6. Asynchronous DOM rendering failures on order placement.

All repairs were implemented in `frontend/public/app.js`, synchronized identically with the Android native WebView asset at `android-app/app/src/main/assets/app.js`, and verified against the Firestore Emulator test suite.

---

## 2. DETAILED REPAIR IMPLEMENTATION

### 2.1. Canonical Order Normalization Layer (`normalizeOrderRecord`)
A centralized normalizer was introduced in `SwatMilkApp`:
```javascript
normalizeOrderRecord(o) {
  if (!o || typeof o !== 'object') return o;
  const normalized = { ...o };
  
  // Date normalization
  const canonicalDate = o.date || o.order_date || (o.created_at ? o.created_at.split('T')[0] : '');
  normalized.date = canonicalDate;
  normalized.order_date = canonicalDate;

  // Amount normalization (handles 0 correctly without falsy coercion)
  const canonicalAmount = (o.total_amount !== undefined && o.total_amount !== null) ? Number(o.total_amount) :
                          (o.grandTotal !== undefined && o.grandTotal !== null) ? Number(o.grandTotal) :
                          (o.amount !== undefined && o.amount !== null) ? Number(o.amount) : 0;
  normalized.total_amount = canonicalAmount;
  normalized.grandTotal = canonicalAmount;
  normalized.amount = canonicalAmount;

  // Customer identification
  const canonicalCustomerName = o.customer_name || o.member_name || '';
  normalized.customer_name = canonicalCustomerName;
  normalized.member_name = canonicalCustomerName;
  normalized.customer_id = o.customer_id || o.member_id || '';
  normalized.member_id = normalized.customer_id;

  // Shift canonicalization
  const rawShift = String(o.shift || o.delivery_slot || 'morning').toLowerCase();
  normalized.shift = rawShift.includes('eve') || rawShift.includes('bapor') ? 'evening' : 'morning';

  // Items and quantity normalization
  let items = Array.isArray(o.items) ? o.items : [];
  if (items.length === 0 && (o.product_name || o.item_name)) {
    items = [{
      product_id: o.product_id || 'DEFAULT',
      product_name: o.product_name || o.item_name || 'Milk',
      quantity: Number(o.quantity || 1),
      packet_size: Number(o.packet_size || 500),
      rate: Number(o.rate || 0),
      amount: canonicalAmount
    }];
  }
  normalized.items = items;
  const totalQty = items.reduce((sum, it) => sum + (Number(it.quantity) || 0), 0);
  normalized.quantity = totalQty || Number(o.quantity) || 0;
  normalized.totalQuantity = normalized.quantity;

  return normalized;
}
```
All order intake points (`normalizeOrdersCache`, IndexedDB lookups, and cloud sync hooks) now pass records through this normalizer before UI consumption, eliminating schema mismatch bugs.

### 2.2. Repair of S/B Shift Indicators
In `SwatMilkApp.getCustomerDailyOrderStatus(memberId)`:
- Fixed matching logic to evaluate against canonical date:
  ```javascript
  const ordDate = o.date || o.order_date || (o.created_at ? o.created_at.split('T')[0] : '');
  return ordDate === todayDate && (o.customer_id === memberId || o.member_id === memberId);
  ```
- Fixed indicator rendering in `renderCustomers`:
  - **Morning Active:** Solid Green (`bg-emerald-600 text-white`, `#16A34A`)
  - **Evening Active:** Solid Blue (`bg-blue-600 text-white`, `#2563EB`)
  - **Both Active:** Split gradient / dual badge representation
  - **Inactive:** White neutral badge with slate border (`bg-white border-slate-300 text-slate-400`)

### 2.3. Active Orders Filtering & Aggregation
In `renderViewOrders`:
- Filtered orders strictly by `ordDate === todayDate`.
- Order totals are summed from normalized `total_amount || grandTotal || amount`.
- Orders dated earlier are placed in the "Historical Orders" accordion, ensuring active work is never obscured.

### 2.4. Archival Logic Safeguard
In `archivePreviousDayOrders`:
- Replaced ambiguous timestamp checks with strict date string comparison:
  ```javascript
  const todayIST = this.getTodayDateString();
  const isPastOrder = ordDate && ordDate < todayIST;
  ```
- Any order created today (regardless of time zone offset or device clock skew within the current date) is protected from archival.

### 2.5. Reports Screen Customer Names and Line Items
In `renderReports` and `getFilteredReportOrders`:
- Resolved customer names via `o.customer_name || o.member_name || (cust ? cust.name : 'Unknown')`.
- Iterated over normalized `items` to display correct item breakdown, unit prices, and quantities.

### 2.6. Real-time DOM Card Update
- In `saveOrder()` and `saveOfflineOrder()`:
  Dispatches an immediate event `app.refreshCustomerCard(memberId)` to recalculate customer daily indicators and pending balances without waiting for a full network roundtrip.

---

## 3. TEST VERIFICATION EVIDENCE

Four specialized verification tests were added to `security-correction/genuine_emulator_tests.js`:

| Test Label | Test Scope | Result |
|---|---|---|
| `[STAGE_B \| Order Normalizer Comprehensive Test]` | Validated normalization across 6 divergent schema fixtures (legacy local, Cloud Firestore, missing fields, 0 amounts) | **PASSED** |
| `[STAGE_B \| S/B Shift Indicator Computation]` | Verified morning (green), evening (blue), both (split), and inactive (neutral) styling and state | **PASSED** |
| `[STAGE_B \| View Orders Active Day Filtering]` | Verified today's orders remain visible while previous days are partitioned | **PASSED** |
| `[STAGE_B \| Order Archival Safeguard]` | Verified today's orders are never swept by archival routine | **PASSED** |

---
*Certified by Principal Systems Engineer.*
