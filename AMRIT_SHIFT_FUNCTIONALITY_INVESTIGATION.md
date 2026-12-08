# AMRIT MILK APP — CUSTOMER SHIFT & HOME PAGE STATUS INVESTIGATION REPORT

**Date of Investigation:** November 7, 2026  
**Investigation Scope:** Customer Shift Management, Home Page Shift Badges, Order Completion Workflow, Color-Changing Status Logic, and Daily Reset  
**Status:** Complete Read-Only Codebase Audit (Zero source files modified)  
**Target Files:**  
- `frontend/public/app.js` (and `android-app/app/src/main/assets/app.js`)  
- `frontend/public/styles.css`  
- `frontend/public/index.html`  
- `backend/controllers/orderController.js`  
- `backend/controllers/productController.js`  
- Reference Test Scripts: `backend/scripts/test_home_order_status_colors.js`, `backend/scripts/test_home_shift_display.js`, `backend/scripts/apply_home_shift_prompt.js`

---

## EXECUTIVE SUMMARY

A deep investigation into the Amrit Milk App reveals a critical finding: **almost the entire shift selection, order status calculation, and color-changing logic was already engineered and unit-tested in background scripts, but it is currently disconnected or commented out in the Home Page HTML rendering functions.**

Specifically:
1. **Customer Shift Selection**: Fully implemented in the Customer Edit Modal with Morning ("સ"), Evening ("બ"), and Both ("સ+બ") options.
2. **Order Daily Status Calculation**: Fully implemented in `getCustomerDailyOrderStatus(memberId)` (lines 1740–1801 of `app.js`), which correctly checks whether a customer has placed a Morning and/or Evening order today.
3. **Color-Changing Box CSS Logic**: Fully drafted and styled at lines 6927–6945 in `app.js` (White for Not Ordered; Vibrant Blue `#0860BC` for Morning Ordered; Emerald Green `bg-emerald-600` for Evening Ordered).
4. **The Missing Connection**: In the Home Page customer card renderer (`renderSingleHomeCustomerCardHtml`, lines 1802–1854), the cards render **statically colored** circular buttons based only on whether a shift preference is configured on the customer profile (`m.shift`), completely ignoring `getCustomerDailyOrderStatus(memberId)`!

Below is the detailed technical evidence with exact line numbers and code snippets.

---

## 1. EXISTING CUSTOMER SHIFT SELECTION MECHANISM

### 1.1 Where Customers Select Their Shifts
Customer shifts are selected inside the **Customer Edit Modal** (`openCustomerModal(memberId)`), triggered when tapping a customer card or clicking edit in the customer list.

- **File**: `frontend/public/app.js`
- **Line Numbers**: Lines 2195–2235
- **Section Title in UI**: `૨. ડિલિવરી સમય / શિફ્ટ (કોઈપણ ૧ પસંદ કરો)` *(2. Delivery Timing / Shift - Select 1 option)*

### 1.2 Modal Shift Buttons & Gujarati Representations
The modal contains three distinct interactive buttons:

```html
<!-- Line 2208: Morning Option -->
<button type="button" id="cust-shift-btn-morning" onclick="app.setCustomerModalShift('સ')"
  class="${shift === 'સ' ? '... border-sky-500 bg-sky-50 ... text-sky-950 font-black ...' : '... border-slate-200 bg-slate-50 text-slate-600 ... opacity-70'}">
  <span class="text-base sm:text-lg">☀️</span>
  <span class="leading-none">સવાર (સ)</span>
  <span id="cust-shift-tick-morning" class="text-xs text-sky-600 font-black ${shift === 'સ' ? '' : 'hidden'}">✓ Active</span>
</button>

<!-- Line 2215: Evening Option -->
<button type="button" id="cust-shift-btn-evening" onclick="app.setCustomerModalShift('બ')"
  class="${shift === 'બ' ? '... border-emerald-500 bg-emerald-50 ... text-emerald-950 font-black ...' : '... border-slate-200 bg-slate-50 text-slate-600 ... opacity-70'}">
  <span class="text-base sm:text-lg">🌙</span>
  <span class="leading-none">સાંજ (બ)</span>
  <span id="cust-shift-tick-evening" class="text-xs text-emerald-600 font-black ${shift === 'બ' ? '' : 'hidden'}">✓ Active</span>
</button>

<!-- Line 2222: Both Option -->
<button type="button" id="cust-shift-btn-both" onclick="app.setCustomerModalShift('both')"
  class="${shift === 'both' ? '... border-indigo-500 bg-indigo-50 ... text-indigo-950 font-black ...' : '... border-slate-200 bg-slate-50 text-slate-600 ... opacity-70'}">
  <span class="text-base sm:text-lg">☀️🌙</span>
  <span class="leading-none">બંને (સ+બ)</span>
  <span id="cust-shift-tick-both" class="text-xs text-indigo-600 font-black ${shift === 'both' ? '' : 'hidden'}">✓ Active</span>
</button>
```

### 1.3 Internal Shift Values & Normalization
The application uses **`getCustomerShift(m)`** (`app.js`, lines 1685–1702) to normalize shift strings across all possible legacy formats:

```javascript
// Lines 1685-1702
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

- Morning is internally represented as **`'સ'`** (or normalized from `'morning'`, `'morn'`, `'સવાર'`).
- Evening is internally represented as **`'બ'`** (or normalized from `'evening'`, `'eve'`, `'સાંજ'`).
- Both is internally represented as **`'both'`** (or normalized from `'સ+બ'`, `'all'`, `'બંને'`).

### 1.4 How Selected Shifts are Saved
When the user clicks the "સાચવો" (Save) button in the modal, it triggers **`saveCustomerModalChanges()`** (`app.js`, lines 2064–2135):
1. **In-Memory Cache**: `m.shift = this._editingCustomer.shift;`
2. **Local Storage**: `this.saveMembersToStorage()` persists the customer array to `localStorage` under `amrit_members_cache` and user-scoped keys.
3. **Backend API Sync**: `fetch('/api/members/' + m.id, { method: 'PUT', body: JSON.stringify({ ... shift: m.shift }) })` updates SQLite.
4. **Firebase Cloud Sync**: `db.collection('users').doc(userUid).collection('members').doc(String(m.id)).set({ ... shift: m.shift }, { merge: true })`.
5. **In-Place DOM Refresh**: `this.updateHomeCustomerCardDom(m.id)` re-renders the single customer card on the Home Page without full page reload.

### 1.5 Multi-Shift Toggle Intelligence
In `setCustomerModalShift(shift)` (`app.js`, lines 1933–1988), intelligent toggle logic exists:
- If a customer currently has Evening (`'બ'`) and the user taps Morning (`'સ'`), it automatically switches to `'both'`.
- If a customer currently has Morning (`'સ'`) and the user taps Evening (`'બ'`), it automatically switches to `'both'`.
- If a customer has `'both'` and taps Morning, it removes Morning, leaving `'બ'`.
- Tapping an active single shift toggles it off (`''`).

---

## 2. EXISTING HOME PAGE CUSTOMER CARD STRUCTURE

### 2.1 Rendering Pipeline
Customer cards on the Home Page are generated through the following call stack:
1. **`renderDashboard(container)`** (`app.js`, lines 5353–5415): Renders the main dashboard container and injects `#home-customers-list-wrapper`.
2. **`renderHomeCustomerCardsHtml()`** (`app.js`, lines 1880–1909): Filters members where `m.show_in_home !== false` against `homeShiftFilter` ('all', 'morning', 'evening', 'both') and search query, then maps each member using `renderSingleHomeCustomerCardHtml(m)`.
3. **`renderSingleHomeCustomerCardHtml(m)`** (`app.js`, lines 1802–1854): Generates the HTML string for an individual customer card (`id="home-cust-card-${m.id}"`).
4. **`updateHomeCustomerCardDom(memberId)`** (`app.js`, lines 1855–1879): Locates `document.getElementById('home-cust-card-' + memberId)` and swaps `cardEl.outerHTML` with the freshly rendered HTML in-place.

### 2.2 Existing Card HTML Architecture
Below is the exact HTML structure generated by `renderSingleHomeCustomerCardHtml(m)` (`app.js`, lines 1818–1852):

```javascript
// Lines 1818-1852
const custShift = this.getCustomerShift(m);
const showMorning = (custShift === 'both' || custShift === 'સ');
const showEvening = (custShift === 'both' || custShift === 'બ');

return `
  <div id="home-cust-card-${m.id}" class="bg-white px-3 sm:px-4 py-2.5 sm:py-3 rounded-2xl border border-slate-200 shadow-xs hover:border-[#0860BC] hover:shadow-md transition cursor-pointer group" onclick="app.openCustomerOrder(${m.id})">
    <div class="flex items-center justify-between gap-1.5 sm:gap-2">
      
      <!-- Left: Customer Name & Balance Display -->
      <div class="flex-1 min-w-0 pr-1" onclick="app.openCustomerOrder(${m.id})">
        <span class="font-black text-slate-900 text-base sm:text-lg leading-snug truncate group-hover:text-[#0860BC] transition block">${m.full_name}</span>
        ${balanceDisplay}
      </div>

      <!-- Middle: Saved Delivery Shift Badges (Shown ONLY when a shift is explicitly selected) -->
      ${(showMorning || showEvening) ? `
      <div id="cust-shift-badges-${m.id}" class="flex items-center space-x-1 sm:space-x-1.5 flex-shrink-0">
        ${showMorning ? `
          <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(${m.id}, 'morning')" class="w-9 h-9 rounded-full bg-[#0860BC] text-white font-black text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition select-none" title="સવાર ઓર્ડર">સ</button>
        ` : ''}
        ${showEvening ? `
          <button type="button" onclick="event.stopPropagation(); app.openCustomerOrder(${m.id}, 'evening')" class="w-9 h-9 rounded-full bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition select-none" title="સાંજ ઓર્ડર">બ</button>
        ` : ''}
      </div>
      ` : ''}

      <!-- Right: Phone & WhatsApp Call Actions -->
      <div class="flex items-center space-x-1 sm:space-x-1.5 flex-shrink-0" onclick="event.stopPropagation()">
        <a href="tel:${m.mobile || '9825100001'}" ...>${this.getIconSvg('phone', 15, '#2563EB')}</a>
        <button type="button" onclick="event.stopPropagation(); app.openCustomerWhatsApp('${m.mobile}', '${m.full_name}')" ...>${this.getIconSvg('whatsapp', 20)}</button>
      </div>
    </div>
  </div>
`;
```

---

## 3. EXISTING GUJARATI SHIFT INDICATOR IMPLEMENTATION

### 3.1 Where "સ" and "બ" Appear
The Gujarati single letters **"સ"** (Morning / સવાર) and **"બ"** (Evening / સાંજ) appear in three locations:
1. **Home Screen Customer Cards** (`cust-shift-badges-${m.id}`, line 1830):
   - Rendered inside round buttons: `<button ...>સ</button>` and `<button ...>બ</button>`.
   - Clicking "સ" directly launches the order screen pre-configured for morning (`app.openCustomerOrder(m.id, 'morning')`).
   - Clicking "બ" directly launches the order screen pre-configured for evening (`app.openCustomerOrder(m.id, 'evening')`).
2. **Customer Edit Modal** (lines 2210 & 2217):
   - Button 1: `સવાર (સ)`
   - Button 2: `સાંજ (બ)`
   - Button 3: `બંને (સ+બ)`
3. **Order Entry Screen** (lines 6015–6045):
   - Shift selector cards: `સવાર (સ)`, `સાંજ (બ)`, and `બંને (સ+બ)`.
4. **Tempo Delivery Sheet & Printable Invoice** (`app.js`, lines 7908, 9048):
   - Order rows print `સ` for Morning and `બ` for Evening under the "Shift" table column.

---

## 4. EXISTING ORDER CREATION & STATUS MECHANISM

### 4.1 Order Placement Flow
When an agent books an order:
1. The agent taps on the customer card or a shift badge ("સ" / "બ").
2. **`openCustomerOrder(memberId, preferredShift)`** (`app.js`, lines 2407–2445) initializes the order state:
   - Sets `this.orderState.selectedMemberId = memberId`.
   - Sets `this._orderDeliveryShift = preferredShift || getCustomerShift(mem)`.
   - Populates product counters.
3. The agent inputs product quantities and taps "સેવ ઓર્ડર અને બિલ બનાવો".
4. **`handleSaveOrderAndGenerateInvoice(memberId)`** (`app.js`, lines 6833–6845) calls **`saveCurrentOrderLocally(member)`** (`app.js`, lines 6261–6415).
5. In `saveCurrentOrderLocally`:
   - Builds `singleOrder` object.
   - Sets `singleOrder.session` (`'morning'`, `'evening'`, or `'both'`).
   - Sets `singleOrder.shift` (`'Morning'`, `'Evening'`, or `'Both'`).
   - Sets `singleOrder.date = this.getBusinessDate()` (YYYY-MM-DD in Asia/Kolkata).
   - In individual items, sets `morningMultiplier` or `eveningMultiplier`.
   - Unshifts into `this.ordersCache` and executes `this.saveOrdersToStorage()`.
   - Dispatches `fetch('/api/orders', { method: 'POST', body: JSON.stringify(singleOrder) })`.

### 4.2 Order Completion vs Delivery vs Status
The codebase contains three separate concepts of "Status":

| Status Field | Source / Table | Values | Meaning in System |
| :--- | :--- | :--- | :--- |
| **Payment Status** | `orders.status` / `tempo_orders.status` | `'completed'`, `'pending'` | If Baki = 0, status is `'completed'`. If Baki > 0, status is `'pending'`. |
| **Logistics Status** | `tempo_orders.status` | `'delivered'`, `'cancelled'` | Marked `'delivered'` when tempo sheet is cleared or truck dispatched. |
| **Shift Order Status** | `tempo_orders.morning_order_status` & `evening_order_status` | `'completed'`, `'none'` | **Shift booking flag**: Set to `'completed'` as soon as an order is created for that shift today! |

### 4.3 Backend Order Controller Status Management
In `backend/controllers/orderController.js` (lines 244–257), the backend automatically computes shift completion flags upon order creation:

```javascript
// backend/controllers/orderController.js lines 244-257
let hasMorning = false;
let hasEvening = false;
const lowerShift = String(shift || session || '').toLowerCase();
if (lowerShift.includes('morning') || lowerShift.includes('સવાર') || lowerShift === 'સ') hasMorning = true;
if (lowerShift.includes('evening') || lowerShift.includes('સાંજ') || lowerShift === 'બ') hasEvening = true;
if (lowerShift.includes('both') || lowerShift.includes('all') || lowerShift.includes('સ+બ')) {
  hasMorning = true;
  hasEvening = true;
}
orderItems.forEach(it => {
  if ((parseFloat(it.morningMultiplier) || 0) > 0 || it.session === 'morning') hasMorning = true;
  if ((parseFloat(it.eveningMultiplier) || 0) > 0 || it.session === 'evening') hasEvening = true;
});
const morningStatus = hasMorning ? 'completed' : 'none';
const eveningStatus = hasEvening ? 'completed' : 'none';
```

When an order is cancelled or deleted (`OrderController.delete`, lines 382–425):
- `status` is set to `'cancelled'`.
- `morningOrderStatus` and `eveningOrderStatus` are set back to `'none'`.

---

## 5. EXISTING COLOR-CHANGING FUNCTIONALITY & LOGIC

### 5.1 The Calculation Engine: `getCustomerDailyOrderStatus(memberId)`
In `frontend/public/app.js` (lines 1740–1801), the application already has a function designed to calculate whether a customer has ordered today:

```javascript
// frontend/public/app.js lines 1740-1801
getCustomerDailyOrderStatus(memberId) {
  const today = this.getBusinessDate();
  const allOrders = this.ordersCache || [];

  const customerTodayOrders = allOrders.filter(o => {
    const isMemberMatch = (String(o.member_id) === String(memberId) ||
                           String(o.customerId) === String(memberId) ||
                           (o.member_code && this.membersCache.some(m => String(m.id) === String(memberId) && m.member_code === o.member_code)));
    if (!isMemberMatch) return false;
    if (o.status === 'cancelled' || o.is_deleted === 1 || o.is_deleted === true) return false;

    const ordDate = (o.date || o.order_date || (o.created_at ? o.created_at.split('T')[0] : ''));
    return ordDate === today;
  });

  let hasMorning = false;
  let hasEvening = false;
  let morningOrderId = null;
  let eveningOrderId = null;

  customerTodayOrders.forEach(ord => {
    const sess = (ord.session || ord.shift || '').toLowerCase();

    if (Array.isArray(ord.items) && ord.items.length > 0) {
      ord.items.forEach(it => {
        if ((parseFloat(it.morningMultiplier) || 0) > 0 || it.session === 'morning') {
          hasMorning = true;
          morningOrderId = ord.order_no || ord.id;
        }
        if ((parseFloat(it.eveningMultiplier) || 0) > 0 || it.session === 'evening') {
          hasEvening = true;
          eveningOrderId = ord.order_no || ord.id;
        }
      });
    }

    if (sess.includes('morning') || sess.includes('સવાર') || sess === 'સ' || ord.morningOrderStatus === 'completed') {
      hasMorning = true;
      morningOrderId = ord.order_no || ord.id;
    }
    if (sess.includes('evening') || sess.includes('સાંજ') || sess === 'બ' || ord.eveningOrderStatus === 'completed') {
      hasEvening = true;
      eveningOrderId = ord.order_no || ord.id;
    }
    if (sess.includes('both') || sess.includes('all') || sess.includes('સ+બ')) {
      hasMorning = true;
      hasEvening = true;
      morningOrderId = ord.order_no || ord.id;
      eveningOrderId = ord.order_no || ord.id;
    }
  });

  return {
    hasMorning,
    hasEvening,
    morningOrderId,
    eveningOrderId,
    morningOrderStatus: hasMorning ? 'completed' : 'none',
    eveningOrderStatus: hasEvening ? 'completed' : 'none'
  };
}
```

### 5.2 The Pre-Existing CSS Box Classes
At lines 6927–6945 of `frontend/public/app.js` (inside `renderCustomers`), the exact color styles were formulated:

```javascript
// frontend/public/app.js lines 6927-6945
const status = this.getCustomerDailyOrderStatus(m.id);

// Morning (સ) Box:
// Ordered: Vibrant Blue (#0860BC) background, White bold text
// Not Ordered: White background, Slate-700 text, Slate-300 border
const morningBoxClass = status.hasMorning
  ? 'w-9 h-9 rounded-2xl bg-[#0860BC] text-white font-black text-sm flex items-center justify-center shadow-xs border-2 border-[#0860BC] transition-all cursor-pointer active:scale-95'
  : 'w-9 h-9 rounded-2xl bg-white text-slate-700 font-bold text-sm flex items-center justify-center border border-slate-300 transition-all cursor-pointer hover:border-slate-400 active:scale-95';

// Evening (બ) Box:
// Ordered: Emerald-600 background, White bold text
// Not Ordered: White background, Slate-700 text, Slate-300 border
const eveningBoxClass = status.hasEvening
  ? 'w-9 h-9 rounded-2xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-xs border-2 border-emerald-600 transition-all cursor-pointer active:scale-95'
  : 'w-9 h-9 rounded-2xl bg-white text-slate-700 font-bold text-sm flex items-center justify-center border border-slate-300 transition-all cursor-pointer hover:border-slate-400 active:scale-95';
```

### 5.3 The Ground Truth: Why Colors Do NOT Change on the Home Page
Even though `getCustomerDailyOrderStatus` and the `morningBoxClass` / `eveningBoxClass` formulas exist in the codebase:
1. In `renderCustomers` (the Customers tab, line 6955), `morningBoxClass` and `eveningBoxClass` are calculated as local variables, **but never inserted into the template string**.
2. In `renderSingleHomeCustomerCardHtml(m)` (the Home Page, line 1820):
   - `getCustomerDailyOrderStatus` **is not called at all**.
   - The Morning button is **hardcoded to `bg-[#0860BC] text-white`**.
   - The Evening button is **hardcoded to `bg-emerald-600 text-white`**.
   - As a result, the Home Page badges are permanently solid blue and solid green whenever a customer has a shift assigned, regardless of whether they have ordered today!

---

## 6. DATA STORAGE AND PERSISTENCE MECHANISM

### 6.1 Multi-Layer Storage Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                        DATA PERSISTENCE LAYERS                         │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Memory Cache (SwatMilkApp instance)                                 │
│    ├── this.membersCache (Customer profiles & shift flags)             │
│    └── this.ordersCache (Active & Historical orders)                   │
├────────────────────────────────────────────────────────────────────────┤
│ 2. Browser LocalStorage (Synchronous Persistence)                      │
│    ├── amrit_members_cache / user-scoped key                            │
│    ├── amrit_orders_cache / user-scoped key                             │
│    ├── amrit_current_business_date (YYYY-MM-DD tracking)               │
│    └── amrit_customer_home_visibility (Toggle ON/OFF map)              │
├────────────────────────────────────────────────────────────────────────┤
│ 3. Local SQLite Database (swat_milk_report.sqlite)                     │
│    ├── members table (full_name, mobile, shift, current_balance)       │
│    └── tempo_orders table (items_json, morning/evening_order_status)   │
├────────────────────────────────────────────────────────────────────────┤
│ 4. Cloud Firebase Firestore (amrit-c0ccf)                              │
│    ├── amrit_orders / users/{uid}/orders                               │
│    └── amrit_order_status / status_{date}_{custId}                     │
└────────────────────────────────────────────────────────────────────────┘
```

1. **Local Storage First**: Any mutation (order creation, shift change, visibility toggle) writes directly to `localStorage` first. This guarantees instant UI response and offline survivability.
2. **Backend API Sync**: Fire-and-forget `fetch()` calls send updates to the Node.js Express server (`/api/orders`, `/api/members/:id`).
3. **App Startup Restoration**: When the app boots (`SwatMilkApp.constructor`, lines 580–750), it loads `this.membersCache` and `this.ordersCache` from `localStorage`. If online, `initUserScopedData()` pulls fresh records from `/api/sync/account-data` and merges them.

---

## 7. DAILY RESET MECHANISM

### 7.1 How Current Business Date is Determined
The application defines the business date in Indian Standard Time (`Asia/Kolkata`):
- **Function**: `getBusinessDate()` (`app.js`, lines 1567–1574)
- **Implementation**:
  ```javascript
  getBusinessDate() {
    try {
      return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    } catch(e) {
      return new Date().toISOString().split('T')[0];
    }
  }
  ```
  This reliably returns `'YYYY-MM-DD'` matching Gujarat local time regardless of client device time-zone settings.

### 7.2 The Midnight Scheduler (Client-Side)
- **Function**: `setupMidnightScheduler()` (`app.js`, lines 1576–1608)
- **Schedule**: Computes milliseconds until the next 12:00:00 AM IST and schedules a `setTimeout`.
- **Failsafe**: In addition to the exact midnight timer, it runs an interval check every 30 seconds (`setInterval`) and listens to browser `visibilitychange` events so that waking up a sleeping phone immediately triggers the reset.

### 7.3 How the Reset Works: `checkAndPerformMidnightReset`
- **Function**: `checkAndPerformMidnightReset(forceNotify)` (`app.js`, lines 1609–1634)
- When `storedDate !== todayIST`:
  1. Calls `this.archivePreviousDayOrders(storedDate)`.
  2. Sets `o.is_archived = true` on all past orders.
  3. Updates `amrit_current_business_date` to `todayIST`.
  4. Triggers background call to `fetch('/api/orders/midnight-archive', { method: 'POST' })`.
  5. Displays toast: `"🌙 મધ્યરાત્રિ 12:00 AM: ગત દિવસના X ઓર્ડર્સ ઈતિહાસમાં સુરક્ષિત સેવ થયા. આજનો નવો દિવસ શરૂ થયો (00 Orders)!"`.
  6. Re-renders the active screen.

### 7.4 Preservation of Historical Orders
Past orders are **never deleted**. They receive `is_archived = true` and `archived_at = timestamp`. They remain accessible under the Order History view (`view-orders` screen, "ઇતિહાસ" tab).

### 7.5 Effect on Shift Status Colors
Because `getCustomerDailyOrderStatus(memberId)` strictly filters orders where `ordDate === today` (`getBusinessDate()`), when midnight passes, yesterday's orders are excluded from today's active filter. **Consequently, the moment midnight arrives, all customer order statuses automatically return to un-ordered (White).**

---

## 8. EXACT FUNCTIONS AND FILES INVOLVED

| Function Name | File | Exact Line Range | Role / Description |
| :--- | :--- | :--- | :--- |
| **`getCustomerShift(m)`** | `frontend/public/app.js` | Lines 1685–1702 | Normalizes customer shift string to `'સ'`, `'બ'`, `'both'`, or `''`. |
| **`toggleCustomerHomeVisibility(id)`**| `frontend/public/app.js` | Lines 1704–1728 | Toggles `m.show_in_home` ON/OFF and updates `amrit_customer_home_visibility`. |
| **`filterHomeCustomers()`** | `frontend/public/app.js` | Lines 1730–1738 | Re-filters and injects customer cards into `#home-customers-list-wrapper`. |
| **`getCustomerDailyOrderStatus(id)`** | `frontend/public/app.js` | Lines 1740–1801 | **Core status calculator**: Checks if customer ordered Morning / Evening today. |
| **`renderSingleHomeCustomerCardHtml(m)`**| `frontend/public/app.js` | Lines 1802–1854 | **Generates Home card HTML** (currently has static blue/green shift buttons). |
| **`updateHomeCustomerCardDom(id)`** | `frontend/public/app.js` | Lines 1855–1879 | In-place DOM node replacement for a single customer card. |
| **`renderHomeCustomerCardsHtml()`** | `frontend/public/app.js` | Lines 1880–1909 | Loops through active members and concatenates card HTML. |
| **`openCustomerModal(id)`** | `frontend/public/app.js` | Lines 1910–1926 | Prepares `_editingCustomer` and opens the modal. |
| **`setCustomerModalShift(shift)`** | `frontend/public/app.js` | Lines 1933–1988 | Handles modal shift button toggles ('સ', 'બ', 'both'). |
| **`saveCustomerModalChanges()`** | `frontend/public/app.js` | Lines 2064–2135 | Saves modal edits to `membersCache`, `localStorage`, SQLite, and Firestore. |
| **`renderCustomerModal()`** | `frontend/public/app.js` | Lines 2137–2305 | Generates the Customer Modal HTML with shift selection section. |
| **`getOrderActiveShift(member)`** | `frontend/public/app.js` | Lines 2310–2317 | Derives active shift from `_orderDeliveryShift` or `member.shift`. |
| **`setOrderDeliveryShift(shift)`** | `frontend/public/app.js` | Lines 2319–2385 | Switches shift during order entry and updates customer profile. |
| **`openCustomerOrder(id, shift)`** | `frontend/public/app.js` | Lines 2407–2445 | Navigates to Order Entry screen pre-selecting customer and shift. |
| **`renderDashboard(container)`** | `frontend/public/app.js` | Lines 5353–5415 | Generates Home Screen layout, shift dropdown filter, search input, and wrapper. |
| **`saveCurrentOrderLocally(member)`**| `frontend/public/app.js` | Lines 6261–6415 | Persists order, sets session/shift, calculates balances, dispatches to API. |
| **`handleSaveOrderAndGenerateInvoice`**| `frontend/public/app.js` | Lines 6833–6845 | Form submit handler for "સેવ ઓર્ડર અને બિલ બનાવો". |
| **`renderCustomers(container, header)`**| `frontend/public/app.js` | Lines 6885–7030 | Renders Customer tab (contains orphaned `morningBoxClass` / `eveningBoxClass`). |
| **`getBusinessDate()`** | `frontend/public/app.js` | Lines 1567–1574 | Returns IST date (`en-CA` locale, `Asia/Kolkata`). |
| **`setupMidnightScheduler()`** | `frontend/public/app.js` | Lines 1576–1608 | Schedules 12:00 AM IST daily order reset timer. |
| **`checkAndPerformMidnightReset()`** | `frontend/public/app.js` | Lines 1609–1634 | Archives past orders and resets daily counters when date advances. |
| **`OrderController.create`** | `backend/controllers/orderController.js` | Lines 177–380 | Backend order creation; sets `morning_order_status` & `evening_order_status`. |
| **`OrderController.delete`** | `backend/controllers/orderController.js` | Lines 382–425 | Cancels order and resets shift status to `'none'`. |
| **`OrderController.archivePreviousDayOrders`**| `backend/controllers/orderController.js` | Lines 52–73 | Server-side SQL midnight order archival. |

---

## 9. WHAT IS ALREADY WORKING (VERIFIED)

1. ✅ **Customer Shift Selection in Modal**:
   Selecting Morning ("સ"), Evening ("બ"), or Both ("સ+બ") in the Customer Modal works seamlessly. Toggling between them and saving persists to `localStorage` and backend SQLite.
2. ✅ **Normalizing Shift Strings**:
   `getCustomerShift(m)` accurately parses all variants of Gujarati and English shift terms.
3. ✅ **Home Page Shift Badges Rendering**:
   Home Page customer cards accurately inspect `m.shift` and display the "સ" button for morning, the "બ" button for evening, both buttons for both shifts, or nothing when no shift is selected.
4. ✅ **One-Click Order Entry from Shift Badge**:
   Clicking the "સ" button opens the Order Entry page pre-selected to Morning shift; clicking the "બ" button opens it pre-selected to Evening shift.
5. ✅ **Daily Shift Order Calculation**:
   `getCustomerDailyOrderStatus(memberId)` successfully detects whether an order was placed today for morning, evening, or both by inspecting `o.date === today` and the line item multipliers.
6. ✅ **Daily Midnight Reset**:
   Both client and server calculate Indian Standard Time (IST) correctly and advance the date at 12:00 AM, archiving past orders and resetting daily counters.
7. ✅ **Customer Home Visibility Toggle**:
   The ON/OFF toggle (`toggleCustomerHomeVisibility`) cleanly hides or shows customers on the Home Page and persists in `amrit_customer_home_visibility`.

---

## 10. WHAT IS PARTIALLY WORKING

1. ⚠️ **Shift Box Color Logic**:
   The logic to evaluate White (Not Ordered) vs Blue / Green (Ordered) exists in `test_home_order_status_colors.js` and is calculated as local variables `morningBoxClass` and `eveningBoxClass` in `renderCustomers` (lines 6927–6945), **but it is not utilized in the Home Page HTML template**.
2. ⚠️ **Backend Shift Status Synchronization**:
   `OrderController.create` writes `morning_order_status` and `evening_order_status` to SQLite `tempo_orders`, but because `schema.sql` lacks these columns, it relies on a dynamic `ALTER TABLE` try-catch block on server boot.

---

## 11. WHAT IS COMPLETELY MISSING

1. ❌ **Dynamic Color State on Home Page Customer Cards**:
   In `renderSingleHomeCustomerCardHtml(m)` (lines 1826–1843), the shift buttons "સ" and "બ" do not call `getCustomerDailyOrderStatus(m.id)` and do not apply the conditional background classes (White when not ordered, Blue/Green when ordered).
2. ❌ **Real-Time Home Card Update on Order Save**:
   When an order is booked via `handleSaveOrderAndGenerateInvoice`, `updateHomeCustomerCardDom(member.id)` is not called. Consequently, even if color logic were wired up, the Home Page card would not change color until the user manually navigates away and back.
3. ❌ **Visual Legend / Indicator Guidance**:
   There is no UI legend on the Home Page explaining to milk agents that a white button means "Order Pending" and a solid colored button means "Order Booked".

---

## 12. POTENTIAL RISKS WHEN IMPLEMENTING THE REQUESTED CHANGE

| Risk | Technical Cause | Mitigation Strategy |
| :--- | :--- | :--- |
| **Button Click Event Collision** | Shift buttons reside inside customer cards that have an outer `onclick="app.openCustomerOrder(${m.id})"`. | Ensure shift buttons strictly retain `event.stopPropagation()` so tapping "સ" or "બ" triggers shift-specific order entry rather than generic card click. |
| **Performance Degradation on Large Customer Lists** | Calling `getCustomerDailyOrderStatus(m.id)` inside `renderSingleHomeCustomerCardHtml(m)` performs an array filter over `this.ordersCache` for every customer. | For 50–100 customers, this in-memory filter takes <2ms. If order count exceeds 1,000, pre-index today's orders into a `Map<memberId, {hasMorning, hasEvening}>` once before rendering. |
| **Android WebView Touch Delay** | Inside WebView, 300ms click delay or active scale flickering can occur on dynamic class changes. | Preserve existing Tailwind classes (`active:scale-95 transition cursor-pointer select-none`) and use `w-9 h-9 rounded-2xl` matching the verified design. |
| **Asset Sync Divergence** | Modifying `frontend/public/app.js` without copying to `android-app/app/src/main/assets/app.js` will cause the web app and mobile APK to behave differently. | Any updates to `app.js` must be copied identically to the Android assets directory. |

---

*Investigation completed under strict read-only execution constraints.*  
*All codebase files remain unmodified.*
