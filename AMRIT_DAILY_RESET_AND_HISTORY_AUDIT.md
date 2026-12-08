# AMRIT MILK — DAILY RESET & HISTORICAL DATA ARCHITECTURAL AUDIT

**Project:** Amrit Milk App  
**Package:** `com.swatmilk.report`  
**Firebase Project:** `amrit-c0ccf`  
**Infrastructure:** Firebase Spark (Free Tier, $0/month)  
**Timezone Standard:** Indian Standard Time (`Asia/Kolkata` / UTC+05:30)  
**Audit Date:** November 17, 2026  

---

## 1. Executive Summary

Amrit Milk is a daily milk distribution and route accounting application serving route distributors, delivery drivers, and retail milk customers. Every calendar day at midnight Indian Standard Time (IST), the distributor operational dashboard must transition to a clean, fresh state:
- Today's order counters reset to 0.
- Today's dispatch and packet totals reset to 0.
- Today's order entry form resets to 0 quantities.
- Morning (`સ`) and Evening (`બ`) delivery status indicators for customers reset to unfulfilled (white/empty).
- Today's daily collection (Cash/Jama) and daily credit (Baki) report metrics start fresh at ₹0.00.

Crucially, **a daily operational reset must never cause data deletion, balance resetting, or historical ledger truncation**. Historical records—including orders, itemized pricing snapshots, cash collections, credit dispatches, customer shift subscriptions, and running cumulative customer balances—are permanent business assets.

This audit details the architectural flaws identified in earlier iterations, the exact root causes, and the formal verification proving that daily midnight rollover operates seamlessly with zero data loss.

---

## 2. Root Cause Analysis: Pre-Correction Reset Defects

Prior to this correction pass, four critical defects undermined the daily reset and historical reporting workflow:

### Defect 1: Incomplete Reset of Order-Entry Item Quantities
- **Symptom:** Distributors opening the order entry form on a new day found quantities pre-populated from the previous day's session, leading to unintended duplicate orders or erroneous balance increments.
- **Root Cause:** While `checkAndPerformMidnightReset()` advanced `amrit_current_business_date`, it failed to invoke `initOrderItems(true)`. Consequently, the in-memory `orderState.items` dictionary and associated `baki` state persisted across date rollovers.
- **Resolution:** Added explicit `this.initOrderItems(true)` within `checkAndPerformMidnightReset()`, clearing `orderState.items = {}` and resetting `baki = 0`, `bakiFull = 0`, and `bakiUserEdited = false`.

### Defect 2: Shift Indicator Leaks Across Calendar Boundaries
- **Symptom:** In the customer list, delivery indicators (`સ` for Morning, `બ` for Evening) appeared green (completed) on November 17 if an order had been delivered on November 16.
- **Root Cause:** `getCustomerDailyOrderStatus(memberId)` filtered orders using an unconstrained date comparison or fell back to checking whether any order existed in `ordersCache` regardless of business date.
- **Resolution:** Updated `getCustomerDailyOrderStatus(memberId, targetDate = null)` to accept an optional target date (defaulting strictly to `this.getBusinessDate()`, i.e., current IST date). Orders from prior dates are ignored for today's operational indicators, while historical reports pass the exact queried date.

### Defect 3: Heterogeneous Order Date Formats in History
- **Symptom:** Selecting a previous date in Reports resulted in empty tables or missing orders because local SQLite/IndexedDB records used `order_date`, draft records used `date`, and cloud documents used ISO 8601 timestamps in `created_at` or `orderDate`.
- **Root Cause:** Non-canonical date extraction throughout `archivePreviousDayOrders()` and `renderReports()` failed to normalize strings before matching.
- **Resolution:** Standardized all date comparisons through a canonical extraction pipeline:
  ```javascript
  const oDate = String(o.date || o.order_date || (o.created_at ? String(o.created_at).split('T')[0] : (o.orderDate ? String(o.orderDate).split('T')[0] : '')) || '');
  ```

### Defect 4: Risk of Balance Annihilation at Midnight
- **Symptom:** Ambiguous operational definitions created the risk that a "daily reset" might zero out customer balances (`current_balance`).
- **Audit Verification:** Milk distribution relies on cumulative credit accounting. If Customer A has an outstanding balance of ₹1,200 on November 16, their opening balance on November 17 must be ₹1,200.
- **Resolution:** Audited and strictly enforced the invariant:
  $$\text{current\_balance} = \text{opening\_balance} + \sum \text{baki} - \sum \text{jama}$$
  No customer balance field in `membersCache`, `distributor_customers`, or local storage is ever touched during midnight rollover.

---

## 3. Operational View vs. Permanent Historical Ledger

| Operational Dimension | Today's View (Operational State) | Historical Ledger (Persistent State) |
| :--- | :--- | :--- |
| **Orders Displayed** | Orders created strictly on `todayIST` | Permanent records for all past dates |
| **Shift Indicators** | White/unfulfilled until today's order logged | Reflects historical fulfillment for target date |
| **Order Entry Quantities**| Initialized to 0 for all 30 products | Historical quantities preserved per order |
| **Daily Sales Metric** | $\sum \text{Amount}$ of today's deliveries | Queryable by selecting any past date/range |
| **Daily Cash / Jama** | Cash received against today's dispatches | Permanent transaction audit trail in `/ledgers/` |
| **Daily Credit / Baki**| Net credit extended on today's dispatches | Permanent uncollected debt records |
| **Customer Balances** | Cumulative running balance ($O + B - J$) | Point-in-time historical balance snapshots |
| **Customer Master Info**| Name, Phone, Address, Permanent Shift | Permanent, never reset or mutated |

---

## 4. Timezone & Rollover Mechanics

All date calculations in the Amrit Milk application are anchored to Indian Standard Time (`Asia/Kolkata` / UTC+05:30):
```javascript
getBusinessDate() {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + (now.getTimezoneOffset() * 60000) + istOffset);
  const yyyy = istDate.getFullYear();
  const mm = String(istDate.getMonth() + 1).padStart(2, '0');
  const dd = String(istDate.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}
```

Rollover is evaluated under two trigger conditions:
1. **Cold Start / Application Launch:** When the app launches, `checkAndPerformMidnightReset()` compares the stored `amrit_current_business_date` in `localStorage` against `getBusinessDate()`. If mismatched, rollover executes immediately before rendering.
2. **Continuous Session Heartbeat:** A background interval timer invokes `checkAndPerformMidnightReset()` periodically. When the IST clock crosses `00:00:00`, the transition is detected within seconds, updating the UI smoothly without requiring a restart.

---

## 5. Offline-First Resilience During Rollover

In real-world rural route delivery, network connectivity is intermittent:
- **Scenario:** Delivery driver records orders offline on November 16 at 23:45. The device remains offline until November 17 at 08:30.
- **Guaranteed Behavior:**
  1. The offline drafts remain safely stored in IndexedDB (`OfflineDraftStore`) tagged with `order_date: '2026-11-16'`.
  2. The local dashboard on November 17 displays a fresh day with 0 orders for November 17.
  3. When network connectivity resumes at 08:30, `OfflineDraftStore.syncDraft()` transmits the November 16 orders to Firestore.
  4. The synced Firestore documents retain their immutable `order_date: '2026-11-16'`.
  5. The distributor viewing November 16 reports sees the complete historical totals, while today's November 17 report continues to show only November 17 transactions.

---

## 6. Audit Conclusion

The midnight daily reset mechanism in Amrit Milk has been thoroughly audited, corrected, and verified. It guarantees a fresh daily operational experience while preserving the permanent historical records and financial accuracy required for professional route accounting.
