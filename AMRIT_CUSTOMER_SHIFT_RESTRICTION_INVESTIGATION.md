# Amrit Milk App — Customer Shift Restriction & Order Booking Investigation Report

**Investigation Date:** November 8, 2026  
**Document Name:** `AMRIT_CUSTOMER_SHIFT_RESTRICTION_INVESTIGATION.md`  
**Investigation Mode:** Strictly Read-Only (Architecture, Workflow & Codepath Audit)  
**Client Environment:** Amrit Milk App (Rajkot, Gujarat)  

---

## 1. Executive Summary

This report provides a comprehensive, read-only architectural investigation into the existing customer shift selection and order booking mechanisms in the **Amrit Milk App**.

The client has defined a new business requirement:
> **Customer shift configuration must happen ONLY from the Customer Page.**
> - Morning = `'સ'`
> - Evening = `'બ'`
> - Both = `'both'`
>
> 1. If a customer has no shift configured, the application must **not allow** an order to be created for that customer in any shift.
> 2. If a customer has only Morning configured, **only Morning orders** must be allowed.
> 3. If a customer has only Evening configured, **only Evening orders** must be allowed.
> 4. If a customer has Both configured, **both Morning and Evening orders** must be allowed independently.
> 5. The Order Page must **not allow** users to change the customer's registered shift. The shift selector should eventually be removed from the Order Page.
> 6. Home Page navigation must strictly respect the customer's registered shift; opening an order screen must not bypass these restrictions.

### Primary Critical Finding
Currently, the codebase treats shift selection in **two conflicting ways**:
1. **Registered Customer Property:** On the Customer Page, shift is chosen via three toggle buttons (`"સ"`, `"બ"`, `"both"`) and saved to `member.shift`.
2. **Dynamic Order Form Control with Inadvertent Overwrite:** On the Order Page (`new-order`), three large interactive shift buttons (`order-shift-btn-morning`, `order-shift-btn-evening`, `order-shift-btn-both`) are displayed. Whenever any of these buttons is clicked, [`setOrderDeliveryShift`](file:///e:/Amrit/Amrit/frontend/public/app.js#L2343-L2421) (lines 2382–2388) **actively overwrites `member.shift`**, mutating the customer's permanent registration.
3. **Daily Midnight Erase Bug:** In [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L834-L850) (lines 834–850), an earlier developer mistakenly added a daily reset that sets `m.shift = ''` for **every customer in the database** at 12:00:00 AM IST. If the new rule (blocking orders when no shift is set) were introduced without resolving this, **all customers would be permanently blocked from ordering every single morning**.
4. **Backend SQLite Column Omission:** The SQLite table `members` currently lacks the `shift` column (though `memberController.js` attempts to update it via `shift = COALESCE(?, shift)`). Currently, customer shifts persist primarily in browser/WebView `localStorage` and Firebase Firestore, while SQLite fails silently.
5. **No Enforcement on Direct Entry or API:** Direct navigation (FAB `+` button, Home "નવો ઓર્ડર" button, URL hash `#new-order`, or `POST /api/orders`) completely bypasses shift restrictions.

---

## 2. Current Shift-Selection Architecture

### 2.1 Shift Values & Normalization
The application defines three internal shift representations, normalized by [`getCustomerShift(m)`](file:///e:/Amrit/Amrit/frontend/public/app.js#L1691-L1707):

```javascript
// frontend/public/app.js (lines 1691-1707)
getCustomerShift(m) {
  if (!m || !m.shift) return '';
  const s = String(m.shift || '').trim().toLowerCase();
  if (!s || s === 'none' || s === 'null' || s === 'undefined' || s === '-' || s === '—') {
    return '';
  }
  if (s === 'both' || s === 'both_shifts' || s === 'સ+બ' || s === 'all' || s === 'બંને' || s === 'સ/બ' || s === 'સ બ') {
    return 'both';
  }
  if (s === 'સ' || s === 'morning' || s === 'morn' || s === 'સવાર') {
    return 'સ';
  }
  if (s === 'બ' || s === 'evening' || s === 'eve' || s === 'સાંજ') {
    return 'બ';
  }
  return '';
}
```

### 2.2 Customer Page Configuration UI
- **Modal Entry Point:** [`openCustomerModal(memberId)`](file:///e:/Amrit/Amrit/frontend/public/app.js#L1932-L1955) in [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js).
- **Template Rendering:** [`renderCustomerModal()`](file:///e:/Amrit/Amrit/frontend/public/app.js#L2156-L2325).
- **UI Structure:** Section 2 (`"૨. ડિલિવરી સમય / શિફ્ટ"`), lines 2220–2250:
  - `cust-shift-btn-morning`: `app.setCustomerModalShift('સ')`
  - `cust-shift-btn-evening`: `app.setCustomerModalShift('બ')`
  - `cust-shift-btn-both`: `app.setCustomerModalShift('both')`
- **State Manipulation:** [`setCustomerModalShift(shift)`](file:///e:/Amrit/Amrit/frontend/public/app.js#L1956-L2000):
  - Clicking morning when evening was selected elevates to `'both'`.
  - Clicking an active single shift toggles it off to `''`.
  - Clicking morning when `'both'` was selected drops morning, leaving `'બ'`.
  - Clicking evening when `'both'` was selected drops evening, leaving `'સ'`.
  - Clicking `'both'` toggles between `'both'` and `''`.

### 2.3 Customer Shift Persistence Mechanism
When the user clicks "સાચવો / સેવ કરો" (Save):
1. [`saveCustomerModalChanges()`](file:///e:/Amrit/Amrit/frontend/public/app.js#L2087-L2154) assigns:
   `m.shift = this._editingCustomer.shift;`
2. **Local Storage:** `this.saveMembersToStorage()` persists `this.membersCache` to `localStorage` under keys `amrit_members_cache` and `amrit_members_user_${userKey}` (line 1119).
3. **Firestore Cloud Sync:** Lines 2106–2124 write to `users/{userUid}/members/{m.id}` with field `shift: m.shift`.
4. **Backend SQLite API:** Lines 2127–2145 execute `PUT /api/members/${m.id}` with payload `{ shift: m.shift }`.
   - In [`memberController.js`](file:///e:/Amrit/Amrit/backend/controllers/memberController.js#L227), line 227 executes:
     `UPDATE members SET ... shift = COALESCE(?, shift) ...`
   - *Failure Point:* SQLite table `members` in `data/swat_milk_report.sqlite` lacks the `shift` column. The SQL query throws `no such column: shift`, which is caught silently by line 2144 (`console.warn('API member update error:', apiErr)`). As a result, SQLite does not persist customer shifts across backend restarts if `localStorage` is cleared.

### 2.4 The Critical Midnight Erase Loop
Lines 834–850 in [`frontend/public/app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js):
```javascript
const todayDateStr = this.getBusinessDate();
const activeShiftsDate = localStorage.getItem('amrit_shifts_calendar_date');

if (!activeShiftsDate) {
  // First-time fresh install: start clean with no initial shifts
  (this.membersCache || []).forEach(m => { m.shift = ''; });
  localStorage.setItem('amrit_shifts_calendar_date', todayDateStr);
  this.saveMembersToStorage();
} else if (activeShiftsDate !== todayDateStr) {
  // MIDNIGHT 12:00 AM HAS PASSED!
  // New day started -> Automatically reset 's', 'b', and 's+b'
  (this.membersCache || []).forEach(m => { m.shift = ''; });
  localStorage.setItem('amrit_shifts_calendar_date', todayDateStr);
  this.saveMembersToStorage();
}
```
**Impact:** Customer shift registration is completely erased every 24 hours. Under the requested business rules, this would wipe out every customer's shift every night, disabling all orders the following day.

---

## 3. Home Page Order Navigation & Entry Points

### 3.1 Customer Card Structure on Home Page
Rendered by [`renderSingleHomeCustomerCardHtml(m)`](file:///e:/Amrit/Amrit/frontend/public/app.js#L1802-L1877):

```html
<!-- Line 1848: Card Container -->
<div id="home-cust-card-${m.id}" onclick="app.openCustomerOrder(${m.id})">

  <!-- Left: Customer Name -->
  <div class="flex-1" onclick="app.openCustomerOrder(${m.id})">
    <span>${m.full_name}</span>
  </div>

  <!-- Middle: Shift Badges (Displayed ONLY if shift is set) -->
  ${(showMorning || showEvening) ? `
  <div id="cust-shift-badges-${m.id}">
    ${showMorning ? `
      <button onclick="event.stopPropagation(); app.openCustomerOrder(${m.id}, 'morning')">સ</button>
    ` : ''}
    ${showEvening ? `
      <button onclick="event.stopPropagation(); app.openCustomerOrder(${m.id}, 'evening')">બ</button>
    ` : ''}
  </div>
  ` : ''}
</div>
```

### 3.2 How `openCustomerOrder(memberId, preferredShift)` Resolves Shifts
Located at lines 2443–2472 in [`frontend/public/app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js):

```javascript
openCustomerOrder(memberId, preferredShift = null) {
  const mem = (this.membersCache || []).find(m => String(m.id) === String(memberId));
  if (!mem) return;

  const pref = preferredShift ? preferredShift.toLowerCase() : null;
  const cShift = this.getCustomerShift ? this.getCustomerShift(mem) : null;
  let targetShift = null;

  if (pref === 'morning' || pref === 'સ') {
    targetShift = 'morning';
  } else if (pref === 'evening' || pref === 'સાંજ' || pref === 'બ') {
    targetShift = 'evening';
  } else if (pref === 'both' || pref === 'સ+બ') {
    targetShift = 'both';
  } else if (cShift === 'સ') {
    targetShift = 'morning';
  } else if (cShift === 'બ') {
    targetShift = 'evening';
  } else if (cShift === 'both') {
    targetShift = 'both';
  } else {
    targetShift = null;
  }

  this.orderState.selectedMemberId = String(memberId);
  this._orderDeliveryShift = targetShift;
  this._preferredOrderShift = targetShift;
  this.initOrderItems(true);
  this.navigate('new-order');
}
```

### 3.3 What Currently Happens When Opening Orders

1. **Clicking [ સ ] Button on Home Card:**
   - Calls `openCustomerOrder(m.id, 'morning')`.
   - `pref === 'morning'` -> sets `_orderDeliveryShift = 'morning'`.
   - Navigates to `new-order`.
   - *Current loophole:* On `new-order`, the evening button is still clickable.
2. **Clicking [ બ ] Button on Home Card:**
   - Calls `openCustomerOrder(m.id, 'evening')`.
   - `pref === 'evening'` -> sets `_orderDeliveryShift = 'evening'`.
   - Navigates to `new-order`.
   - *Current loophole:* On `new-order`, the morning button is still clickable.
3. **Clicking Customer Card Body (Customer with Shift configured):**
   - Calls `openCustomerOrder(m.id)` (`pref === null`).
   - If `cShift === 'સ'` -> sets `_orderDeliveryShift = 'morning'`.
   - If `cShift === 'બ'` -> sets `_orderDeliveryShift = 'evening'`.
   - If `cShift === 'both'` -> sets `_orderDeliveryShift = 'both'`.
   - Navigates to `new-order`.
4. **Clicking Customer Card Body (Customer with NO Shift configured):**
   - `cShift === ''` -> sets `_orderDeliveryShift = null`.
   - Navigates to `new-order`.
   - On `new-order`, the user is presented with the 3 shift buttons. Tapping any button sets `_orderDeliveryShift` AND assigns `member.shift`!
   - **This directly violates Rule 1.**

---

## 4. Order Page Shift Selection & Side Effect Analysis

### 4.1 Order Page Shift Selector Controls
Located in [`renderNewOrder`](file:///e:/Amrit/Amrit/frontend/public/app.js#L5970-L6282) (lines 6036–6081):
- Section title: `"૨. ડિલિવરી સમય / શિફ્ટ (કોઈપણ ૧ પસંદ કરો):"`
- Three buttons:
  1. `order-shift-btn-morning`: `onclick="app.setOrderDeliveryShift('morning')"`
  2. `order-shift-btn-evening`: `onclick="app.setOrderDeliveryShift('evening')"`
  3. `order-shift-btn-both`: `onclick="app.setOrderDeliveryShift('both')"`
- Live badge: `order-active-shift-badge` displaying `☀️ સવાર (સ) Active`, `🌙 સાંજ (બ) Active`, or `☀️🌙 બંને (સ+બ) Active`.

### 4.2 Mutating Customer Shifts from Order Page
In [`setOrderDeliveryShift(shift)`](file:///e:/Amrit/Amrit/frontend/public/app.js#L2343-L2421) (lines 2382–2388):
```javascript
if (member) {
  if (this._orderDeliveryShift === 'morning') member.shift = 'સ';
  else if (this._orderDeliveryShift === 'evening') member.shift = 'બ';
  else if (this._orderDeliveryShift === 'both') member.shift = 'both';
  else member.shift = '';
  this.saveMembersToStorage();
}
```
**Finding:** Every click on the Order Page shift selector immediately overwrites the customer's permanent registered shift.

### 4.3 All Functions Depending on Order Page Shift State
The active shift is retrieved via [`getOrderActiveShift(member)`](file:///e:/Amrit/Amrit/frontend/public/app.js#L2334-L2341):
```javascript
getOrderActiveShift(member) {
  if (this._orderDeliveryShift) return this._orderDeliveryShift;
  const custShift = this.getCustomerShift(member);
  if (custShift === 'સ') return 'morning';
  if (custShift === 'બ') return 'evening';
  if (custShift === 'both') return 'both';
  return null;
}
```

The following 10 functions directly depend on `getOrderActiveShift(member)`:

1. **[`renderNewOrder`](file:///e:/Amrit/Amrit/frontend/public/app.js#L5989)**:
   - Line 5989: Checks for `existingShiftOrder` matching current date and `activeShift`.
   - Line 6115: Determines whether `showMorningCol` or `showEveningCol` is active for quantity inputs.
   - Line 6185: Displays shift icon and label (`☀️ સવાર`, `🌙 સાંજ`, or `☀️🌙 બંને`) above quantity inputs.
2. **[`handleProductQtyChange(productId, val)`](file:///e:/Amrit/Amrit/frontend/public/app.js#L2423-L2437)**:
   - Line 2426: Validates `if (!activeShift)`. If null, prompts `કૃપા કરીને ડિલિવરી શિફ્ટ પસંદ કરો.` and scrolls to the shift buttons.
   - Line 2435: Directs input to either `morning` or `evening` sub-property of `this.orderState.items[productId]`.
3. **[`saveCurrentOrderLocally(member)`](file:///e:/Amrit/Amrit/frontend/public/app.js#L6284-L6425)**:
   - Line 6290: `const activeShift = this.getOrderActiveShift(member); if (!activeShift) return [];`
   - Line 6292: `orderSession = activeShift` (`'morning'`, `'evening'`, or `'both'`).
   - Line 6293: `orderShift = activeShift === 'morning' ? 'Morning' : (activeShift === 'evening' ? 'Evening' : 'Both')`.
   - Lines 6317–6318: Sets `morningMultiplier` and `eveningMultiplier` for invoice and item records.
   - Lines 6345–6346: Sets `session: orderSession, shift: orderShift` on `singleOrder`.
4. **[`handleDirectSaveOrder()`](file:///e:/Amrit/Amrit/frontend/public/app.js#L6658-L6675)**:
   - Line 6667: Checks `if (!activeShift)`, halts execution and scrolls to shift selection.
5. **[`handleDirectDownloadPdf()`](file:///e:/Amrit/Amrit/frontend/public/app.js#L6628-L6640)**:
   - Line 6630: Checks `if (!activeShift)`.
6. **[`handleDirectSharePdf()`](file:///e:/Amrit/Amrit/frontend/public/app.js#L6627-L6655)**:
   - Line 6632: Checks `if (!activeShift)`.
7. **[`handleDirectPrintThermalReceipt()`](file:///e:/Amrit/Amrit/frontend/public/app.js#L6656)**:
   - Validates `if (!activeShift)`.
8. **[`executeDirectDownloadPdf()`](file:///e:/Amrit/Amrit/frontend/public/app.js#L6724)**:
   - Validates `if (!activeShift)`.
9. **[`executeDirectSharePdf()`](file:///e:/Amrit/Amrit/frontend/public/app.js#L6776)**:
   - Validates `if (!activeShift)`.
10. **[`getCustomerDailyOrderStatus(memberId)`](file:///e:/Amrit/Amrit/frontend/public/app.js#L1740-L1801)**:
    - Checks order records for `ord.session` or item multipliers to determine whether Morning/Evening indicators turn green/blue.

### 4.4 Side Effects of Removing the Order Page Shift Selector

| Aspect | Potential Impact | Resolution Strategy |
| :--- | :--- | :--- |
| **Active Shift Identification** | If the 3 buttons are removed, what sets `_orderDeliveryShift`? | For Morning-only (`'સ'`) and Evening-only (`'બ'`) customers, `_orderDeliveryShift` is **strictly derived from `member.shift`**. For `'both'` customers, it is derived from the Home card badge clicked (`openCustomerOrder(id, 'morning' / 'evening')`). |
| **Shift Display on Order Screen** | Users need to know which shift they are booking. | Replace the interactive buttons with a **static, read-only status banner** (e.g. `☀️ સવાર (સ) ઓર્ડર` or `🌙 સાંજ (બ) ઓર્ડર`). |
| **Quantity Input Routing** | [`handleProductQtyChange`](file:///e:/Amrit/Amrit/frontend/public/app.js#L2423) maps inputs to `morning` or `evening` based on `activeShift`. | Continues to work transparently because `activeShift` remains `'morning'` or `'evening'`. |
| **Invoice & Pricing Calculations** | Calculations depend on `baseQuantity * orderMultiplier * unitPrice`. | Unaffected; multipliers and prices are independent of whether shift was set by button or customer configuration. |
| **Morning/Evening Home Status Badges** | Depends on order `session` being `'morning'`, `'evening'`, or `'both'`. | Unaffected; orders will continue to be tagged with the exact session. |
| **Customer Dropdown on Order Page** | If user switches customers in the Order Page dropdown ([line 6027](file:///e:/Amrit/Amrit/frontend/public/app.js#L6027)), the new customer may have no shift or a different shift. | Must re-validate: if new customer has no shift, block entry or alert; if new customer has a single shift, automatically re-scope `_orderDeliveryShift`. |

---

## 5. Order Creation & Validation Flow Tracing

```
[Home Page Card Click]
        │
        ├── Customer with NO Shift ──> openCustomerOrder(id) ──> targetShift = null
        │                                                                │
        │                                                                ▼
        │                                                      [Order Page Opens]
        │                                                                │
        │                                           User clicks Shift Button (Morning/Evening/Both)
        │                                                                │
        │                                                                ▼
        │                                               Mutates member.shift on the fly!
        │                                                                │
        │                                                                ▼
        │                                                    Order Created (BYPASS!)
        │
        ├── Customer with 'સ' (Morning) ──> openCustomerOrder(id, 'morning')
        │                                                  │
        │                                                  ▼
        │                                        [Order Page Opens]
        │                                                  │
        │                                   User can click [🌙 સાંજ (બ)] Button
        │                                                  │
        │                                                  ▼
        │                                       Mutates member.shift to 'બ'!
        │                                                  │
        │                                                  ▼
        │                                    Evening Order Created (BYPASS!)
        │
        └── Customer with 'both' ──> [ સ ] Click ──> openCustomerOrder(id, 'morning')
                                 └──> [ બ ] Click ──> openCustomerOrder(id, 'evening')
                                 └──> Row Click  ──> openCustomerOrder(id, null) ──> targetShift = 'both'
```

### Existing Validation Gaps

1. **Zero Validation on Missing Shift:**
   [`openCustomerOrder`](file:///e:/Amrit/Amrit/frontend/public/app.js#L2443) does not check `if (!cShift)`. It navigates to `new-order` unconditionally.
2. **Zero Validation on Shift Mismatch:**
   [`openCustomerOrder`](file:///e:/Amrit/Amrit/frontend/public/app.js#L2443) does not verify whether `preferredShift` is compatible with `cShift`. If a Morning customer is passed `preferredShift = 'evening'`, it sets `targetShift = 'evening'` without error.
3. **Zero Backend Shift Validation:**
   In [`orderController.js`](file:///e:/Amrit/Amrit/backend/controllers/orderController.js#L179-L380), `OrderController.create` accepts whatever `shift` or `session` string is passed in the JSON body. It does not look up the customer in SQLite or verify whether the customer is registered for that shift.

---

## 6. All Identified Bypass Paths

| # | Entry Point / File Path | Current Bypass Mechanism | Feasibility of Bypass |
| :--- | :--- | :--- | :--- |
| **1** | **Home Card Body Click**<br>[`app.js` line 1848](file:///e:/Amrit/Amrit/frontend/public/app.js#L1848) | Opens `openCustomerOrder(m.id)` with `null`. For unconfigured customers, opens `new-order` where user can pick any shift. | **High (Standard user flow)** |
| **2** | **Order Page Shift Toggles**<br>[`app.js` lines 6049–6078](file:///e:/Amrit/Amrit/frontend/public/app.js#L6049-L6078) | Clicking any button calls `setOrderDeliveryShift`, which overwrites `member.shift` to whatever button was clicked. | **Critical (Permits arbitrary shift reassignment)** |
| **3** | **Order Page Customer Dropdown**<br>[`app.js` line 6027](file:///e:/Amrit/Amrit/frontend/public/app.js#L6027) | User switches to another customer on `new-order`. If customer has no shift, Order Page remains open and allows shift selection. | **High** |
| **4** | **Floating Action Button (`+` FAB)**<br>[`app.js` line 5325](file:///e:/Amrit/Amrit/frontend/public/app.js#L5325) & [`index.html` line 157](file:///e:/Amrit/Amrit/frontend/public/index.html#L157) | Calls `navigate('new-order')` directly without customer or shift validation. | **High** |
| **5** | **Home Header "નવો ઓર્ડર" Button**<br>[`app.js` line 5716](file:///e:/Amrit/Amrit/frontend/public/app.js#L5716) | Calls `navigate('new-order')` directly without customer or shift validation. | **Medium** |
| **6** | **Empty Order List State Button**<br>[`app.js` line 5834](file:///e:/Amrit/Amrit/frontend/public/app.js#L5834) | Calls `navigate('new-order')` directly without customer or shift validation. | **Medium** |
| **7** | **URL Hash Navigation (`#new-order`)**<br>[`app.js` line 11004](file:///e:/Amrit/Amrit/frontend/public/app.js#L11004) | Browser back/forward or typing `#new-order` opens order form without checks. | **Low** |
| **8** | **Backend REST API (`POST /api/orders`)**<br>[`orderController.js` line 179](file:///e:/Amrit/Amrit/backend/controllers/orderController.js#L179) | Accepts any order payload without validating customer registered shift in SQLite. | **High (Direct API)** |

---

## 7. Android and Local Browser Compatibility

### 7.1 Asset Packaging
The Android application ([`MainActivity.kt`](file:///e:/Amrit/Amrit/android-app/app/src/main/java/com/swatmilk/report/MainActivity.kt)) is a lightweight WebView container that loads:
```kotlin
// MainActivity.kt (line 256)
loadUrl("file:///android_asset/index.html")
```
The asset directory `android-app/app/src/main/assets/` contains:
- `app.js` (651 KB) — identical copy of `frontend/public/app.js`
- `index.html` (14.8 KB) — identical copy of `frontend/public/index.html`
- `styles.css` (36.9 KB) — identical copy of `frontend/public/styles.css`
- Vendor libraries: `html2canvas.min.js`, `jspdf.umd.min.js`, `html2pdf.bundle.min.js`, `logo.png`, `whatsapp.svg`

### 7.2 Compatibility Verification
- **Shared Business Logic:** 100% of order navigation, shift validation, customer calculations, and DOM manipulation reside in `app.js`.
- **Zero Native Order Screens:** Android Kotlin code contains no native order activities, fragments, or models. It only exposes `window.AndroidPrint` hardware methods for printing, saving PDF to Downloads, and sharing to WhatsApp.
- **Identical Behavior:** Any shift restriction implemented in `frontend/public/app.js` and synchronized to `android-app/app/src/main/assets/app.js` behaves with 100% parity across Google Chrome on Windows and the Android APK WebView.

---

## 8. Current Behavior vs. Requested Behavior (Comparison Matrix)

| Requirement | Current Behavior | Requested Behavior |
| :--- | :--- | :--- |
| **Shift Configuration Origin** | Can be configured on Customer Page OR mutated on Order Page. | **Configured ONLY from the Customer Page.** |
| **Customer with No Shift Configured** | User can click customer card or FAB, open Order Page, pick a shift, and save order. | **Order creation strictly prohibited.** Warning displayed directing user to Customer Page. |
| **Morning-Only Customer (`'સ'`)** | User can open Order Page and click Evening button, creating an Evening order and changing customer to Evening/Both. | **Only Morning orders permitted.** Evening order creation strictly impossible. |
| **Evening-Only Customer (`'બ'`)** | User can open Order Page and click Morning button, creating a Morning order and changing customer to Morning/Both. | **Only Evening orders permitted.** Morning order creation strictly impossible. |
| **Both-Shifts Customer (`'both'`)** | Home Page displays both buttons, but Order Page allows altering customer registration. | **Both Morning and Evening orders permitted independently.** Customer registration protected from modification. |
| **Order Page Shift Selector** | 3 clickable buttons that overwrite `member.shift`. | **Interactive selector removed.** Replaced with read-only badge indicating active shift. |
| **Midnight Data Preservation** | All customer shifts are wiped (`m.shift = ''`) at 12:00 AM IST. | **Customer registered shifts are permanently preserved.** Only daily orders are archived. |
| **Backend API Validation** | `POST /api/orders` blindly accepts any shift for any customer. | Backend validates customer's registered shift before inserting order. |

---

## 9. Recommended Implementation Plan (Safe Step-by-Step Sequence)

*This is a design recommendation only; no changes have been applied during this investigation.*

```
┌────────────────────────────────────────────────────────┐
│ Phase 1: Fix Daily Shift Lifecycle (Lines 834-850)     │
│ Remove m.shift = '' midnight reset to protect shifts   │
└──────────────────────────┬─────────────────────────────┘
                           │
┌──────────────────────────▼─────────────────────────────┐
│ Phase 2: Align SQLite Schema (members.shift column)    │
│ Add shift column to members table in schema & controller│
└──────────────────────────┬─────────────────────────────┘
                           │
┌──────────────────────────▼─────────────────────────────┐
│ Phase 3: Enforce Navigation Guards in openCustomerOrder│
│ Block unconfigured customers & enforce shift bounds    │
└──────────────────────────┬─────────────────────────────┘
                           │
┌──────────────────────────▼─────────────────────────────┐
│ Phase 4: Replace Order Page Buttons with Read-Only UI   │
│ Remove interactive shift buttons; show read-only badge │
└──────────────────────────┬─────────────────────────────┘
                           │
┌──────────────────────────▼─────────────────────────────┐
│ Phase 5: Guard Alternative Entry Points (FAB / Dropdown│
│ Validate customer shift on dropdown change & FAB click │
└──────────────────────────┬─────────────────────────────┘
                           │
┌──────────────────────────▼─────────────────────────────┐
│ Phase 6: Add Backend Validation in orderController.js  │
│ Verify customer shift match before inserting orders    │
└──────────────────────────┬─────────────────────────────┘
                           │
┌──────────────────────────▼─────────────────────────────┐
│ Phase 7: Synchronize Android Assets & Run Test Suite   │
│ Sync app.js to android assets & verify test scenarios  │
└────────────────────────────────────────────────────────┘
```

### Detailed Sequence:

#### Step 1: Remove the Daily Midnight Shift Eraser
- **File:** `frontend/public/app.js` (lines 834–850)
- **Change:** Remove `(this.membersCache || []).forEach(m => { m.shift = ''; });` from `checkDailySession` and `checkMidnightReset`.
- **Reason:** Customer shift is a permanent customer registration, not a daily ephemeral state.

#### Step 2: Add `shift` Column to SQLite `members` Table
- **Files:** `backend/db/schema.sql` & `backend/controllers/memberController.js`
- **Change:** Add `shift TEXT DEFAULT ''` to `members` table definition and run safe migration `ALTER TABLE members ADD COLUMN shift TEXT DEFAULT ''`.
- **Reason:** Enables SQLite to persist customer shifts alongside `localStorage` and Firestore.

#### Step 3: Enforce Pre-Flight Shift Validation in `openCustomerOrder`
- **File:** `frontend/public/app.js` (lines 2443–2472)
- **Logic:**
  ```javascript
  const cShift = this.getCustomerShift(mem);
  if (!cShift) {
    this.showToast('⚠️ આ ગ્રાહક માટે કોઈ શિફ્ટ સેટ કરેલ નથી. કૃપા કરીને કસ્ટમર પેજ પરથી શિફ્ટ સેટ કરો.', 'warning');
    this.openCustomerModal(mem.id);
    return;
  }
  if (cShift === 'સ' && preferredShift === 'evening') {
    this.showToast('⚠️ આ ગ્રાહક માત્ર સવાર શિફ્ટ માટે નોંધાયેલ છે.', 'error');
    return;
  }
  if (cShift === 'બ' && preferredShift === 'morning') {
    this.showToast('⚠️ આ ગ્રાહક માત્ર સાંજ શિફ્ટ માટે નોંધાયેલ છે.', 'error');
    return;
  }
  ```

#### Step 4: Remove Interactive Shift Buttons from Order Page
- **File:** `frontend/public/app.js` (lines 6036–6081)
- **Change:** Replace the 3 buttons (`cust-shift-btn-morning/evening/both`) with a clean, read-only status badge showing the current order's active shift:
  - If `activeShift === 'morning'`: `☀️ સવાર (સ) શિફ્ટ ઓર્ડર`
  - If `activeShift === 'evening'`: `🌙 સાંજ (બ) શિફ્ટ ઓર્ડર`
  - If `activeShift === 'both'`: `☀️🌙 બંને (સ+બ) શિફ્ટ ઓર્ડર`
- Remove lines 2382–2388 in `setOrderDeliveryShift` that mutate `member.shift`.

#### Step 5: Protect Order Page Customer Dropdown & Alternative Triggers
- **File:** `frontend/public/app.js` (lines 6027, 5325, 5716, 5834)
- **Change:**
  - On customer dropdown change, if the newly selected customer has no shift configured, show toast and do not allow quantity inputs.
  - On FAB click or Header "નવો ઓર્ડર" button, verify selected customer has an active shift before opening.

#### Step 6: Backend Verification in `orderController.js`
- **File:** `backend/controllers/orderController.js` (lines 179–220)
- **Change:** Query customer in SQLite. If customer has a registered shift, verify that the order's shift matches. Return HTTP 400 if incompatible.

#### Step 7: Android Asset Synchronization
- Copy `frontend/public/app.js` to `android-app/app/src/main/assets/app.js` and verify SHA-256 hash match.

---

## 10. Required Test Scenarios After Implementation

| Test Case | Setup | Action | Expected Result |
| :--- | :--- | :--- | :--- |
| **TC-1** | Customer has NO shift configured (`m.shift = ''`) | Click customer card on Home Page | Navigation blocked. Toast displayed: *"આ ગ્રાહક માટે કોઈ શિફ્ટ સેટ કરેલ નથી..."* Customer modal opens. |
| **TC-2** | Customer has NO shift configured | Click FAB `+` or Header "નવો ઓર્ડર" button | Cannot create order for this customer; input disabled or guided to Customer Page. |
| **TC-3** | Customer has Morning shift (`m.shift = 'સ'`) | Click [ સ ] on Home Page card | Opens Order Page for Morning. Read-only badge displays `☀️ સવાર (સ)`. |
| **TC-4** | Customer has Morning shift (`m.shift = 'સ'`) | Inspect Order Page | No Evening button exists. User cannot switch order to Evening. Customer shift cannot be modified. |
| **TC-5** | Customer has Evening shift (`m.shift = 'બ'`) | Click [ બ ] on Home Page card | Opens Order Page for Evening. Read-only badge displays `🌙 સાંજ (બ)`. |
| **TC-6** | Customer has Evening shift (`m.shift = 'બ'`) | Inspect Order Page | No Morning button exists. User cannot switch order to Morning. Customer shift cannot be modified. |
| **TC-7** | Customer has Both shifts (`m.shift = 'both'`) | Click [ સ ] on Home Page card | Opens Morning order specifically. Morning order saved successfully. |
| **TC-8** | Customer has Both shifts (`m.shift = 'both'`) | Click [ બ ] on Home Page card | Opens Evening order specifically. Evening order saved successfully. |
| **TC-9** | Customer has Both shifts (`m.shift = 'both'`) | Check customer record after saving Morning order | `member.shift` remains `'both'`. Evening [ બ ] badge remains visible on Home Page. |
| **TC-10**| Customer Page shift change | Change customer shift from `'સ'` to `'both'` | Customer record updated in localStorage and SQLite. Home card immediately updates to show both badges. |
| **TC-11**| Midnight Date Rollover | Advance clock past 12:00 AM IST | Customer registered shifts remain intact (`'સ'`, `'બ'`, `'both'`). Only yesterday's orders are archived. |
| **TC-12**| Direct Backend API Request | Send `POST /api/orders` with `shift: 'Evening'` for Morning customer | Backend returns HTTP 400 rejection: *"Customer is only configured for Morning shift"*. |
| **TC-13**| Android WebView Parity | Perform TC-1 through TC-9 inside Android APK | Identical behavior, warnings, and restrictions as observed in Chrome browser. |
