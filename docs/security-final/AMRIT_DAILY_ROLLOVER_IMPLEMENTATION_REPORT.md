# AMRIT MILK — DAILY ROLLOVER IMPLEMENTATION REPORT

**Project:** Amrit Milk App  
**Package:** `com.swatmilk.report`  
**Firebase Project:** `amrit-c0ccf`  
**Infrastructure:** Firebase Spark Free Tier ($0/month)  
**Implementation Standard:** Zero-Deletion Rollover Engine  
**Date:** November 17, 2026  

---

## 1. Architectural Objective

Milk delivery distributors operate on a strict daily delivery cadence. At 00:00:00 Indian Standard Time (IST / UTC+05:30), the operational state must roll over to the new business day so that dispatchers, delivery agents, and distributors can begin logging morning orders without interference from yesterday's transactions.

At the same time, Amrit Milk's double-entry accounting guarantees that:
1. No order record, item quantity snapshot, or payment transaction is ever deleted or truncated.
2. Customer cumulative balances ($O + B - J$) remain continuous and uninterrupted across midnight.
3. Historical reports for any previous date remain accessible, complete, and reproducible at any time.

---

## 2. Core Components & Implementation Walkthrough

### 2.1 The Midnight Check Engine: `checkAndPerformMidnightReset()`

The rollover engine is housed inside `SwatMilkApp.checkAndPerformMidnightReset()`:

```javascript
checkAndPerformMidnightReset() {
  try {
    const todayIST = this.getBusinessDate();
    const storedDate = localStorage.getItem('amrit_current_business_date');

    if (storedDate && storedDate !== todayIST) {
      console.log(`[Daily Rollover] Transitioning business date from ${storedDate} to ${todayIST}`);

      // 1. Mark prior-day orders as archived in local state without deleting
      this.archivePreviousDayOrders();

      // 2. Reset order entry inputs and item state to clean 0 values
      this.initOrderItems(true);

      // 3. Reset order-entry financial state
      if (this.orderState) {
        this.orderState.baki = 0;
        this.orderState.bakiFull = 0;
        this.orderState.bakiUserEdited = false;
        this.orderState.cashReceived = 0;
      }

      // 4. Update the stored business date to prevent duplicate rollover executions
      localStorage.setItem('amrit_current_business_date', todayIST);

      // 5. Refresh UI views if currently rendered
      if (this.currentScreen === 'order') {
        this.renderOrder();
      } else if (this.currentScreen === 'dashboard') {
        this.renderDashboard();
      }

      return true; // Rollover executed
    } else if (!storedDate) {
      // First boot on clean install: anchor date without mutating state
      localStorage.setItem('amrit_current_business_date', todayIST);
      return false;
    }

    return false; // Idempotent no-op: already on today's business date
  } catch (e) {
    console.warn('[Daily Rollover Notice]', e && e.message);
    return false;
  }
}
```

### 2.2 Preservation & Archival Engine: `archivePreviousDayOrders()`

Instead of wiping order history, `archivePreviousDayOrders()` safely flags previous-day records while preserving full fidelity:

```javascript
archivePreviousDayOrders() {
  try {
    const today = this.getBusinessDate();
    let mutated = false;

    if (Array.isArray(this.ordersCache)) {
      this.ordersCache.forEach(o => {
        // Universal date extractor covering all local and cloud schemas
        const oDate = String(
          o.date || 
          o.order_date || 
          (o.created_at ? String(o.created_at).split('T')[0] : '') || 
          (o.orderDate ? String(o.orderDate).split('T')[0] : '') || 
          ''
        );

        if (oDate && oDate < today && !o.is_archived) {
          o.is_archived = true;
          mutated = true;
        }
      });

      if (mutated) {
        const userKey = this.getUserDataKey();
        localStorage.setItem(`amrit_orders_user_${userKey}`, JSON.stringify(this.ordersCache));
      }
    }
  } catch (e) {
    console.warn('[Archive Prior Orders Notice]', e && e.message);
  }
}
```

### 2.3 Strict Target-Date Shift Status: `getCustomerDailyOrderStatus()`

Delivery indicators (`સ` for morning shift, `બ` for evening shift) on customer cards reflect whether an order has been logged *for that specific query date*:

```javascript
getCustomerDailyOrderStatus(memberId, targetDate = null) {
  const queryDate = targetDate || this.getBusinessDate();
  const res = { morning: false, evening: false };

  if (!memberId || !Array.isArray(this.ordersCache)) return res;

  this.ordersCache.forEach(o => {
    const matchMember = (
      String(o.member_id) === String(memberId) ||
      String(o.customer_id) === String(memberId) ||
      String(o.member_code) === String(memberId)
    );

    if (!matchMember) return;

    const oDate = String(
      o.date || 
      o.order_date || 
      (o.created_at ? String(o.created_at).split('T')[0] : '') || 
      (o.orderDate ? String(o.orderDate).split('T')[0] : '') || 
      ''
    );

    if (oDate === queryDate) {
      const shift = String(o.shift || o.delivery_shift || '').toLowerCase();
      if (shift.includes('morning') || shift.includes('સવાર') || shift === 'સ') {
        res.morning = true;
      }
      if (shift.includes('evening') || shift.includes('સાંજ') || shift === 'બ') {
        res.evening = true;
      }
      if (shift.includes('both') || shift.includes('સ+બ') || shift.includes('સવાર+સાંજ')) {
        res.morning = true;
        res.evening = true;
      }
    }
  });

  return res;
}
```

---

## 3. Preservation of Customer Balances & Master Records

A frequent failure mode in naive daily resets is zeroing out `membersCache` or resetting `balance = 0`. Amrit Milk prevents this through strict separation:

1. **Master Customer Immutability:**
   - Fields: `full_name`, `mobile`, `village`, `shift`, `selected_products`, `is_private`.
   - Behavior: Completely ignored by rollover; preserved identically in `membersCache` and `localStorage`.

2. **Balance Continuity:**
   - Invariant: $\text{Current Balance} = \text{Opening Balance} + \sum \text{Baki} - \sum \text{Jama}$.
   - Behavior: Balances represent cumulative uncollected milk debt across days and weeks. At midnight, a customer with ₹450 debt on November 16 wakes up on November 17 with ₹450 debt.

---

## 4. Reports Filtering & Single-Date Inspection

The Reports view (`renderReports`) was updated to provide instantaneous date navigation:

1. **`setReportsTodayFilter()`:** Sets `startDate = todayIST` and `endDate = todayIST`. Shows only today's dispatches.
2. **`setReportsYesterdayFilter()`:** Computes `todayIST - 1 day` in `Asia/Kolkata` time and filters strictly for yesterday.
3. **Daily Cash/Credit Metric Card:** A dedicated summary container renders:
   - 💵 **Total Cash / Jama:** Sum of `paidAmount` collected against orders for the chosen period.
   - 💳 **Total Credit / Baki:** Sum of `remainingBalance` extended on orders for the chosen period.

---

## 5. Idempotency & Concurrency Verification

- **Multiple Triggers:** Whether `checkAndPerformMidnightReset()` is called once, 10 times, or on every page click on November 17, the condition `storedDate !== todayIST` is only true on the very first call. All subsequent calls return `false` instantly without performing duplicate work or disk writes.
- **Offline Safety:** Orders created offline retain their creation date timestamp. When synced later, they write to Firestore with their original date, ensuring historical reports remain 100% accurate.
