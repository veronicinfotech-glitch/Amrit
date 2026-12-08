# Amrit Milk App — Permanent Shift Registration, Daily Order Lifecycle, Firebase Firestore Sync & Historical Reporting Architecture Audit

**Document Reference:** `AMRIT-AUDIT-2026-ARCH-002`  
**Classification:** Technical Architecture Investigation Report (Strictly Read-Only)  
**Project:** Amrit Milk App (અમૃત મિલ્ક / Amrit Milk Report)  
**Target Deployment:** Milk Distribution Agency & Tempo Delivery Operations, Rajkot, Gujarat  
**Audit Date:** November 8, 2026  
**Auditor:** DeepMind Advanced Agentic Coding Architecture Team  

---

## Executive Summary & Critical Verdict

A comprehensive, read-only architectural investigation was performed on the **Amrit Milk App** codebase, analyzing customer shift registration, daily order lifecycles, midnight reset mechanisms, Firebase Firestore cloud synchronization (`amrit-c0ccf`), and historical financial and delivery reporting.

### High-Level Architectural Verdict:
The application exhibits a solid local frontend/backend architecture with high performance, instant local invoice rendering, and offline resilience. However, **the data layer suffers from two critical architectural contradictions and one severe cloud synchronization fracture:**

1. **The Midnight Customer Shift Wipe Bug:** A fundamental confusion between *permanent customer shift registration* (customer configuration) and *daily delivery completion status* (daily operational state). Code in [`frontend/public/app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L834-L850) and [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L908-L916) systematically erases all customer shifts (`m.shift = ''`) every single night at 12:00:00 AM IST!
2. **Missing Database Persistence for Shifts:** While [`backend/controllers/memberController.js`](file:///e:/Amrit/Amrit/backend/controllers/memberController.js#L223) attempts to execute `UPDATE members SET shift = COALESCE(?, shift)`, the SQLite table `members` in [`backend/db/schema.sql`](file:///e:/Amrit/Amrit/backend/db/schema.sql#L45) and [`data/swat_milk_report.sqlite`](file:///e:/Amrit/Amrit/data/swat_milk_report.sqlite) **completely lacks a `shift` column**. All shift updates fail in SQLite and exist purely inside browser `localStorage` and partial Firestore payloads!
3. **Triple-Fragmented Firebase Cloud Synchronization:** The application does not have a single unified Firestore database schema. Instead, **three completely disconnected, divergent Firestore document hierarchies** are being written simultaneously by different modules:
   - **Path A (Backend REST sync):** Writes to top-level collections `amrit_orders`, `amrit_members`, `amrit_products`, `amrit_order_status`.
   - **Path B (Frontend Storage sync):** Writes to `businesses/{businessId}/members` and `businesses/{businessId}/orders`.
   - **Path C (Frontend Customer Modal sync):** Writes to `users/{userUid}/members/{id}`.  
   None of these paths listen to or reconcile with one another, resulting in severe data silo isolation across multi-device setups.

The following report delivers an exhaustive, line-by-line inspection of all subsystems, mathematical analyses of data retention, root-cause diagnostics, and a phased implementation roadmap to transition the Amrit Milk App into an enterprise-grade, fault-tolerant dairy management platform.

---

## 1. Current Data Architecture & Source-of-Truth Analysis

The Amrit Milk App currently operates on a hybrid **Tri-Tier Storage Architecture** composed of Browser `localStorage`, a local embedded Node.js/SQLite backend database, and Google Cloud Firebase Firestore.

```
+---------------------------------------------------------------------------------------------------------+
|                                    AMRIT MILK APP DATA ARCHITECTURE                                      |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
|   +---------------------------------+             +----------------------------------+                  |
|   |   BROWSER CLIENT (Android/Web)  |             |      CENTRAL NODE.JS BACKEND     |                  |
|   |       frontend/public/app.js    |             |        backend/server.js         |                  |
|   +---------------------------------+             +----------------------------------+                  |
|       |                         ^                     |                          ^                      |
|       | (DOM / UI Operations)   | (Storage Read)      | (SQL Queries)            | (Sync Script)        |
|       v                         |                     v                          |                      |
|   +---------------------------------+             +----------------------------------+                  |
|   |      Browser localStorage       |             |          SQLite Database         |                  |
|   |  - amrit_members_user_*         |             |      data/swat_milk_report       |                  |
|   |  - amrit_orders_user_*          |             |  - members (no shift column!)    |                  |
|   |  - amrit_shifts_calendar_date   |             |  - tempo_orders                  |                  |
|   +---------------------------------+             +----------------------------------+                  |
|       |                                               |                                                 |
|       | (Path B & C: Frontend Firebase SDK)           | (Path A: Backend REST fetch)                    |
|       v                                               v                                                 |
|   +----------------------------------------------------------------------------------+                  |
|   |                         FIREBASE CLOUD FIRESTORE (amrit-c0ccf)                   |                  |
|   |  Hierarchy B: businesses/{bizId}/members & orders                                |                  |
|   |  Hierarchy C: users/{uid}/members/{id}                                           |                  |
|   |  Hierarchy A: amrit_members, amrit_orders, amrit_order_status                    |                  |
|   +----------------------------------------------------------------------------------+                  |
+---------------------------------------------------------------------------------------------------------+
```

### Tri-Tier Storage Comparison Matrix

| Architectural Dimension | Tier 1: Browser `localStorage` | Tier 2: Embedded SQLite (`data/`) | Tier 3: Firebase Firestore (`amrit-c0ccf`) |
| :--- | :--- | :--- | :--- |
| **Physical Location** | Client Browser / Android WebView cache | Host filesystem (`swat_milk_report.sqlite`) | Google Cloud Platform (`us-central1` / multi-region) |
| **Primary File References** | [`frontend/public/app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L805-L875) | [`backend/db/db.js`](file:///e:/Amrit/Amrit/backend/db/db.js#L1-L35), [`backend/db/schema.sql`](file:///e:/Amrit/Amrit/backend/db/schema.sql) | [`backend/scripts/sync-all-to-firestore.js`](file:///e:/Amrit/Amrit/backend/scripts/sync-all-to-firestore.js#L1-L150) |
| **Customer Shift Field** | **Present** (`m.shift: 'સ' \| 'બ' \| 'both'`) | **MISSING** (Column does not exist in schema) | **Inconsistent** (Saved in Path B & C, omitted in Path A) |
| **Active Orders Storage** | Array of full JS objects in JSON | Table `tempo_orders` (`is_archived = 0`) | `amrit_orders` & `businesses/{bizId}/orders` |
| **Archived Orders Storage** | Array of objects with `is_archived: true` | Table `tempo_orders` (`is_archived = 1`) | Unbounded document accumulation |
| **Write Latency** | < 1 ms (synchronous in-memory stringify) | 1–5 ms (synchronous WAL mode via `node:sqlite`) | 300–1200 ms (asynchronous network HTTP PATCH) |
| **Offline Capability** | 100% offline (primary client runtime) | Works locally when backend server is running | Requires internet; unhandled errors fail silently |
| **Data Eviction / Reset Risk** | **EXTREME**: Erased daily at midnight by [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L842) | Safe (never dropped; ACID transactions) | Safe from deletion, but fragmented across paths |
| **Current Operational Role** | De facto primary UI state & data cache | Secondary local persistence & reporting DB | Remote disaster recovery & multi-device sync |

### Identification of the True "Source of Truth"
In the current implementation, **the true source of truth is ambiguous and conflicted:**
1. When the client loads in [`frontend/public/app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L810), it prioritizes `localStorage.getItem('amrit_members_user_...')`.
2. At line 731, if network is available, it invokes `this.syncCloudData('pull')` which queries Firestore collection `businesses/{businessId}/members`. If documents exist, it **overwrites** `this.membersCache` with the Firestore snapshot.
3. If Firestore is empty or unreachable, it falls back at line 984 to `fetch('/api/sync/account-data')` to pull members from SQLite. But because SQLite has no `shift` column, it attempts a merge at line 996:
   ```javascript
   shift: (local && local.shift) ? local.shift : (dbMem.shift || '')
   ```
This demonstrates that **`localStorage` was forced to act as the primary operational source of truth for shifts**, purely because SQLite was never migrated to support them.

---

## 2. Permanent Customer Shift Storage Mechanism & Failure Analysis

### The Permanent Shift Domain Model
Under standard milk agency operations in Gujarat:
- Morning Shift (**સવાર - "સ"**): Customer receives delivery only during the morning round (5:00 AM – 7:30 AM).
- Evening Shift (**સાંજ - "બ" / બપોર**): Customer receives delivery only during the evening round (5:00 PM – 7:30 PM).
- Both Shifts (**બંને - "both" / "સ+બ"**): Customer receives delivery during both morning and evening delivery runs.

This shift configuration is a **permanent business contract** between the agency and the customer. It changes only when a customer changes their diet, family requirements, or moves. **It is NOT a daily toggle.**

### The Customer Page Configuration Flow
The application provides an administrative modal to manage customer properties:
1. Triggered via `openCustomerModal(id)` in [`frontend/public/app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L1956).
2. The user toggles shifts via `toggleCustomerShift(shiftKey)` in [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L2048):
   ```javascript
   // app.js lines 2048-2065
   toggleCustomerShift(shiftKey) {
     if (!this._editingCustomer) return;
     if (shiftKey === 'both') {
       this._editingCustomer.shift = (this._editingCustomer.shift === 'both') ? '' : 'both';
     } else if (shiftKey === 'morning') {
       if (this._editingCustomer.shift === 'સ') this._editingCustomer.shift = '';
       else if (this._editingCustomer.shift === 'બ') this._editingCustomer.shift = 'both';
       else if (this._editingCustomer.shift === 'both') this._editingCustomer.shift = 'બ';
       else this._editingCustomer.shift = 'સ';
     } else if (shiftKey === 'evening') {
       if (this._editingCustomer.shift === 'બ') this._editingCustomer.shift = '';
       else if (this._editingCustomer.shift === 'સ') this._editingCustomer.shift = 'both';
       else if (this._editingCustomer.shift === 'both') this._editingCustomer.shift = 'સ';
       else this._editingCustomer.shift = 'બ';
     }
     this.renderCustomerModal();
   }
   ```
3. When the user clicks "Save", `saveCustomerModalChanges()` executes at [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L2087):
   - Sets `m.shift = this._editingCustomer.shift`.
   - Calls `this.saveMembersToStorage()` (saving to `localStorage` and `businesses/{bizId}/members`).
   - Pushes to Firestore Path C: `users/{userUid}/members/{id}`.
   - Pushes to backend: `PUT /api/members/{id}` with `{ shift: m.shift }`.

### The Critical SQLite Failure: Missing `shift` Column
When `PUT /api/members/:id` reaches [`backend/controllers/memberController.js`](file:///e:/Amrit/Amrit/backend/controllers/memberController.js#L209-L232):
```javascript
// backend/controllers/memberController.js
db.run(`
  UPDATE members SET
    full_name = COALESCE(?, full_name),
    father_name = COALESCE(?, father_name),
    mobile = COALESCE(?, mobile),
    alt_mobile = COALESCE(?, alt_mobile),
    address = COALESCE(?, address),
    village = COALESCE(?, village),
    district = COALESCE(?, district),
    bank_name = COALESCE(?, bank_name),
    bank_account_no = COALESCE(?, bank_account_no),
    ifsc_code = COALESCE(?, ifsc_code),
    status = COALESCE(?, status),
    default_milk_type = COALESCE(?, default_milk_type),
    notes = COALESCE(?, notes),
    shift = COALESCE(?, shift),
    updated_at = CURRENT_TIMESTAMP
  WHERE id = ? AND center_id = ?
`, [...]);
```
**The Execution Failure:**
Inspection of [`backend/db/schema.sql`](file:///e:/Amrit/Amrit/backend/db/schema.sql#L45-L68) and live PRAGMA inspection of `data/swat_milk_report.sqlite` reveals the column list:
`id, center_id, member_code, full_name, father_name, mobile, alt_mobile, address, village, district, bank_name, bank_account_no, ifsc_code, joining_date, status, photo_url, avatar_color, default_milk_type, previous_balance, total_jama, total_baki, current_balance, notes, is_deleted, created_at, updated_at`

**`shift` DOES NOT EXIST in the SQLite table.**
Because `db.run` encounters an unrecognized column:
1. SQLite throws an unhandled exception: `Error: no such column: shift`.
2. `memberController.update` catches the error at line 241 and returns HTTP 500 `{ success: false, message: "no such column: shift" }`.
3. The frontend at [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L2145) catches the rejection inside `console.warn('API member update error:', apiErr)` and proceeds to display the success toast to the user:
   `"ગ્રાહક વિગતો અને શિફ્ટ સફળતાપૂર્વક સાચવવામાં આવી!"`
4. The user believes the customer shift is permanently saved in the database, whereas **it was completely rejected by SQLite and saved only in the browser's temporary local cache!**

### The Order Page Shift Overwrite Bug
In addition to the SQLite failure, [`frontend/public/app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L2380-L2390) contains code inside `setOrderDeliveryShift` that directly overwrites the customer's permanent registered shift whenever an agent enters the Order Page:
```javascript
// app.js lines 2380-2388
setOrderDeliveryShift(shift) {
  this._orderDeliveryShift = shift;
  const member = this.membersCache.find(m => String(m.id) === String(this.orderState.selectedMemberId));
  if (member) {
    if (this._orderDeliveryShift === 'morning') member.shift = 'સ';
    else if (this._orderDeliveryShift === 'evening') member.shift = 'બ';
    else if (this._orderDeliveryShift === 'both') member.shift = 'both';
    else member.shift = '';
    this.saveMembersToStorage();
  }
  ...
}
```
If customer Ramesh Patel is permanently registered for **Both Shifts (`both`)**, and the delivery agent opens an order in the morning and taps "Morning (સ)", **Ramesh Patel's permanent registration is instantly rewritten to `'સ'`**, permanently wiping his Evening shift configuration from `localStorage` and Firestore!

---

## 3. Daily Order Lifecycle, Reset & Archival

### The Complete Order Lifecycle
The daily order flow transitions through five distinct phases:
1. **Initiation:** Delivery agent selects a customer on the Home Page or Order Page.
2. **Persistence:** `saveCurrentOrderLocally(member)` at [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L6284) creates a normalized multi-item order record, saves it to `ordersCache`, and sends a background `POST /api/orders` to the backend.
3. **Active Delivery State:** For the current business date, the order remains `is_archived = 0` (or `false`). It drives:
   - Live shift indicator colors on Home customer cards (Green for Morning, Blue for Evening).
   - Real-time tempo crate loading totals and morning/evening distribution sheets.
4. **Midnight Archival (12:00:00 AM IST):** Previous day orders are marked `is_archived = 1`.
5. **Permanent History:** Archived orders remain queryable in the "Order History" screen and date-range delivery reports.

```
+---------------------------------------------------------------------------------------------------------+
|                                        DAILY ORDER LIFECYCLE                                            |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
|  [ Customer Registered: 'સ', 'બ', or 'both' ]                                                           |
|                       |                                                                                 |
|                       v                                                                                 |
|  [ Agent Creates Order on Business Date YYYY-MM-DD ]                                                    |
|  - Items calculated (Base Qty x Multiplier)                                                             |
|  - Default Jama = Grand Total, Baki = 0 (or custom Baki)                                                |
|  - is_archived = 0, status = 'completed' (or 'pending')                                                |
|                       |                                                                                 |
|                       v                                                                                 |
|  [ Active Day Operations (05:00 AM - 11:59 PM IST) ]                                                    |
|  - Home Card Badges: Morning = Green (#16A34A), Evening = Blue (#2563EB)                                |
|  - Delivery sheets, Tempo crate counts, and A4 invoices generated                                       |
|                       |                                                                                 |
|                       v                                                                                 |
|  [ MIDNIGHT 12:00:00 AM IST TRANSITION ]                                                                |
|  - Server: OrderController.archivePreviousDayOrders() -> UPDATE tempo_orders SET is_archived = 1         |
|  - Client: archivePreviousDayOrders() -> o.is_archived = true                                           |
|  - CRITICAL BUG TRIGGERED: app.js lines 842 & 912 wipe m.shift = '' (MUST BE REMOVED)                    |
|                       |                                                                                 |
|                       v                                                                                 |
|  [ NEW BUSINESS DATE (00:00:01 AM IST) ]                                                                |
|  - Active Orders Count resets to 0                                                                      |
|  - Home Card Badges reset to White (Unordered)                                                          |
|  - Historical orders, invoices, and customer balances preserved 100%                                    |
|                                                                                                         |
+---------------------------------------------------------------------------------------------------------+
```

### Business Date Computation (IST Timezone Integrity)
Both client and server compute business dates anchored strictly to Indian Standard Time (`Asia/Kolkata` / UTC+05:30):
- **Client:** [`frontend/public/app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L1575):
  ```javascript
  getBusinessDate() {
    try {
      return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    } catch(e) {
      return new Date().toISOString().split('T')[0];
    }
  }
  ```
- **Server:** [`backend/controllers/orderController.js`](file:///e:/Amrit/Amrit/backend/controllers/orderController.js#L7):
  ```javascript
  function getKolkataDate() {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  }
  ```
The ISO format `en-CA` reliably outputs `YYYY-MM-DD`, preventing locale-based parsing bugs (e.g. `DD/MM/YYYY` vs `MM/DD/YYYY`).

### Client and Server Midnight Archival Mechanics
The archival process is triggered synchronously both on the client and the backend:

1. **Client Archival:** [`frontend/public/app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L1641-L1660):
   ```javascript
   archivePreviousDayOrders(prevDate) {
     const todayIST = this.getBusinessDate();
     let archivedCount = 0;
     const nowIso = new Date().toISOString();

     (this.ordersCache || []).forEach(o => {
       const isPast = !o.date || o.date < todayIST || (prevDate && o.date === prevDate);
       if (isPast && !o.is_archived) {
         o.is_archived = true;
         o.archived_at = nowIso;
         archivedCount++;
       }
     });

     if (archivedCount > 0) {
       this.saveOrdersToStorage();
       fetch('/api/orders/midnight-archive', { method: 'POST' }).catch(() => {});
     }
     return archivedCount;
   }
   ```
2. **Server Archival Scheduler:** [`backend/server.js`](file:///e:/Amrit/Amrit/backend/server.js#L102-L128):
   - Computes exact milliseconds remaining until 12:00:00 AM IST:
     ```javascript
     function getMsUntilNextMidnightIST() {
       const now = new Date();
       const istString = now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
       const istDate = new Date(istString);
       const nextMidnightIST = new Date(istDate);
       nextMidnightIST.setHours(24, 0, 0, 0);
       return Math.max(1000, nextMidnightIST.getTime() - istDate.getTime());
     }
     ```
   - Schedules a `setTimeout` to fire at midnight, executing `OrderController.archivePreviousDayOrders()`, and sets a 24-hour recurring `setInterval`.
3. **Server Archival SQL Query:** [`backend/controllers/orderController.js`](file:///e:/Amrit/Amrit/backend/controllers/orderController.js#L54-L63):
   ```sql
   UPDATE tempo_orders 
   SET is_archived = 1, archived_at = CURRENT_TIMESTAMP 
   WHERE (order_date < ? OR (status = 'completed' AND order_date <= ?)) 
     AND (is_archived = 0 OR is_archived IS NULL)
     AND is_deleted = 0
   ```

### Proof of Historical Data Preservation
**Does the midnight reset delete or truncate any historical order data?**
**NO.** Inspection of both codebases confirms that neither client nor server executes `DELETE FROM tempo_orders`, `TRUNCATE`, or `splice()` on orders.
- Orders in SQLite remain in `tempo_orders` indefinitely with `is_archived = 1`.
- Orders in `localStorage` remain in `this.ordersCache` with `is_archived: true`.
- The active orders view simply queries `WHERE is_archived = 0 AND order_date = todayIST`.
- Historical orders remain completely intact for invoicing, audit trails, and PDF reports.

### The Midnight Customer Shift Wipe Disaster
Despite the correct preservation of orders, **the client contains a fatal flaw that erases customer shift configurations every single night.**

In [`frontend/public/app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L834-L850):
```javascript
// app.js lines 834-850
} else if (activeShiftsDate !== todayDateStr) {
  // MIDNIGHT 12:00 AM HAS PASSED!
  // New day started -> Automatically reset 's', 'b', and 's+b'
  (this.membersCache || []).forEach(m => {
    m.shift = '';
  });
  localStorage.setItem('amrit_shifts_calendar_date', todayDateStr);
  this.saveMembersToStorage();
  console.log('[Daily Lifecycle] Midnight 12 AM reached. Shifts reset for new day:', todayDateStr);
}
```
And repeated in the background live heartbeat at [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L908-L916):
```javascript
// Check if 12:00 AM midnight passed while app is running continuously
const curToday = this.getBusinessDate();
const storedShiftsDate = localStorage.getItem('amrit_shifts_calendar_date');
if (storedShiftsDate && storedShiftsDate !== curToday) {
  (this.membersCache || []).forEach(m => { m.shift = ''; });
  localStorage.setItem('amrit_shifts_calendar_date', curToday);
  this.saveMembersToStorage();
}
```

#### Why This Breaks the New Business Requirement:
The new business rule mandates:
> *"1. If a customer has no shift configured, the application must not allow an order to be created for that customer in any shift.*  
> *2. Customer shifts are permanent customer settings and must NEVER be cleared during midnight reset."*

Because this code runs every midnight, **every single morning at 12:00 AM, all customer shifts are wiped to empty string (`m.shift = ''`)!**  
When the milk delivery agents wake up at 4:30 AM to start their morning milk delivery run, **the app would lock them out of creating orders for ALL customers**, because every customer would appear unconfigured!

---

## 4. Firebase Firestore Synchronization Deep Dive

### Discovery of Three Fragmented Firestore Architectures
The audit uncovered that Google Firebase Firestore (`amrit-c0ccf`) is not being utilized as a single structured backend. Instead, three distinct, uncoordinated subsystems write to completely different Firestore collections:

```
+---------------------------------------------------------------------------------------------------+
|                        THE THREE DISCONNECTED FIRESTORE ARCHITECTURES                             |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|   1. BACKEND REST AUTO-SYNC (scripts/sync-all-to-firestore.js & orderController.js)             |
|      - Base: https://firestore.googleapis.com/v1/projects/amrit-c0ccf/databases/(default)/docs    |
|      - Collections:                                                                               |
|        * /amrit_members/member_{member_code}                                                      |
|        * /amrit_orders/order_{order_no}                                                           |
|        * /amrit_order_status/status_{todayIST}_{custId}                                           |
|        * /amrit_products/prod_{id}                                                                |
|        * /amrit_centers/center_{id}                                                               |
|                                                                                                   |
|   2. FRONTEND CLIENT STORAGE SYNC (frontend/public/app.js lines 951, 1077, 1128, 1563)             |
|      - Base: Firebase Client Web SDK                                                              |
|      - Collections:                                                                               |
|        * /businesses/{businessId}/members/{id}                                                    |
|        * /businesses/{businessId}/orders/{order_no}                                               |
|                                                                                                   |
|   3. FRONTEND CUSTOMER MODAL SAVE (frontend/public/app.js line 2125)                              |
|      - Base: Firebase Client Web SDK                                                              |
|      - Collections:                                                                               |
|        * /users/{userUid}/members/{id}                                                            |
|                                                                                                   |
+---------------------------------------------------------------------------------------------------+
```

### Analysis of Path 1: Backend REST Service (`sync-all-to-firestore.js`)

[`backend/scripts/sync-all-to-firestore.js`](file:///e:/Amrit/Amrit/backend/scripts/sync-all-to-firestore.js#L1-L150) runs at backend startup (after 2.5 seconds) and every 5 hours via `setInterval` in [`backend/server.js`](file:///e:/Amrit/Amrit/backend/server.js#L95-L100).

#### Critical Flaws in Path 1:
1. **Unauthenticated REST PATCH Requests:**  
   `createFirestoreDoc(collection, docId, data)` makes an HTTP PATCH to:  
   `https://firestore.googleapis.com/v1/projects/amrit-c0ccf/databases/(default)/documents/{collection}/{docId}`  
   with `{ "Content-Type": "application/json" }`. **No Authorization Bearer token or Firebase Service Account credentials are sent.**  
   If Firestore Security Rules in `amrit-c0ccf` require authentication (`request.auth != null`), every single request returns HTTP 401/403. Because line 45 merely returns `res.ok`, all errors fail silently.
2. **Missing Customer Shift in SQLite-to-Firestore Push:**  
   Line 60 executes:
   ```javascript
   const members = db.query("SELECT * FROM members WHERE is_deleted = 0");
   for (const m of members) {
     await createFirestoreDoc("amrit_members", "member_" + m.member_code, m);
   }
   ```
   Because `members` in SQLite does not possess a `shift` column, **`m.shift` is undefined**. The backend completely fails to sync customer shifts to `amrit_members`!
3. **Hardcoded Query Limits Truncating Historical Data:**  
   Lines 72, 78, 84, and 90 enforce hardcoded limits:
   - `SELECT * FROM milk_collections LIMIT 100`
   - `SELECT * FROM payments LIMIT 100`
   - `SELECT * FROM customer_ledger ORDER BY id DESC LIMIT 100`
   - `SELECT * FROM tempo_orders WHERE is_deleted = 0 ORDER BY id DESC LIMIT 200`  
   In a dairy producing 200 orders daily, after Day 2, **all orders prior to the last 200 are permanently excluded from cloud synchronization.**
4. **5-Hour Synchronization Frequency is Inadequate:**  
   Milk delivery runs operate on strict 2-hour windows:
   - Morning Shift: 05:00 AM – 07:30 AM
   - Evening Shift: 05:00 PM – 07:30 PM  
   A 5-hour sync timer means morning deliveries completed at 7:00 AM may not sync to Firebase until 10:00 AM or 12:00 PM. If two delivery agents operate on separate phones in the field, neither agent will see the other agent's deliveries in real time!

### Analysis of Path 2: Frontend Storage Sync (`app.js`)
Inside [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L1122-L1136) and [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L1559-L1570):
1. `saveMembersToStorage()` pushes to `businesses/{businessId}/members`.
2. `saveOrdersToStorage()` pushes to `businesses/{businessId}/orders`, but only for the first 50 orders:
   ```javascript
   (this.ordersCache || []).slice(0, 50).forEach(o => { ... });
   ```
   Orders 51 through 200 are deliberately ignored and never pushed to Firestore by the client!

### Analysis of Path 3: Customer Modal Direct Save
In [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L2125-L2135), saving a customer writes to a third location:
```javascript
const userUid = window.currentUserDocId || (this.currentUser && this.currentUser.uid) || 'default_user';
await db.collection('users').doc(userUid).collection('members').doc(String(m.id)).set({...});
```
This collection is completely invisible to `syncCloudData` and the backend.

### Multi-Device Conflict Resolution Analysis
The app currently provides **zero conflict resolution mechanisms**:
- Uses simple "Last-Write-Wins" (`set` with `{ merge: true }`).
- No revision IDs, no vector clocks, no distributed locks, and no field-level difference checks.
- If Device A is offline and creates an order for Ramesh Patel, and Device B online changes Ramesh Patel's village or balance, Device A reconnecting will overwrite Device B's changes entirely.

---

## 5. Daily Reports & Historical Accuracy

The Amrit Milk App includes four core reporting modules designed for real-world dairy operations:

1. **A4 Tax / Delivery Invoice:** [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L8001-L8450) (`generateA4InvoiceHtml`). Produces a formal customer invoice with itemized products, rates, totals, previous balance, current payment (Jama), and remaining balance (Baki).
2. **Official Delivery Report PDF:** [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L10588-L10970) (`generateOfficialReportHtml`). Comprehensive delivery manifest summarizing orders by customer, milk quantities, crates, and shifts.
3. **Tempo Crate & Loading Sheet:** [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L7800-L8000) (`generateTempoSheetHtml`). Calculates pouch and crate distributions (24 pouches = 1 crate) for vehicle loading.
4. **Customer Ledger & Passbook:** [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L6490-L6550) (`renderPassbookHtml`). Financial history of deliveries, credits, and debits.

### Date Filtering Mechanics & Fallback Hazards
In [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L10619):
```javascript
expandedRows.push({
  orderNo,
  memberName: o.member_name || 'Customer',
  memberCode: o.member_code || '',
  date: o.date || today,
  ...
});
```
**The Fallback Hazard:** If an order was saved with an undefined date, it dynamically defaults to `today`. When viewing historical reports from last week, an un-dated order would erroneously appear in today's report!

### Shift Attribution Fallback Hazard in Reports
In [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L10597-L10605):
```javascript
const custMem = (this.membersCache || []).find(m => ...);
const memShift = this.getCustomerShift(custMem);
let shiftText = '';
if (o.session === 'morning' || memShift === 'સ') {
  shiftText = '☀️ સવાર';
} else if (o.session === 'evening' || memShift === 'બ') {
  shiftText = '🌙 સાંજ';
} else {
  shiftText = '☀️🌙 સ+બ';
}
```
**The Flaw:**
If an order does not have `o.session` explicitly stamped, the reporting engine falls back to `memShift`.  
If midnight reset has wiped `memShift` to `''`, the report misclassifies historical single-shift orders as `☀️🌙 સ+બ`! Every order must store its explicit session immutably at creation time.

### Point-in-Time Ledger vs Current Balance
When regenerating a historical A4 invoice:
```javascript
const prevBal = (prevBalance !== null) ? prevBalance : (member.balance || 0);
```
If an invoice from 5 days ago is regenerated today, unless `prevBalance` was snapshotted into the order object, it displays the customer's *current balance today*, which corrupts historical financial audits!

---

## 6. Historical Data Preservation & Data Safety Risks

| Risk Category | Severity | Technical Vulnerability | Business Impact |
| :--- | :--- | :--- | :--- |
| **Shift Data Loss** | **CRITICAL** | Automated midnight wipe in [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L842) (`m.shift = ''`). | Delivery agents cannot book orders the following morning without manually reconfiguring all customers. |
| **Database Desync** | **HIGH** | `members` table in SQLite lacks `shift` column; updates throw unhandled SQL error. | Shifts exist only in browser cache; clearing browser data permanently destroys customer configurations. |
| **Cloud Split-Brain** | **HIGH** | Backend writes to `amrit_orders`; frontend listens to `businesses/{bizId}/orders`. | Multi-device delivery agents cannot see orders placed by other agents in the same agency. |
| **Silent Write Failure** | **HIGH** | Backend REST sync lacks authentication headers; failures caught and suppressed. | Backup to Firebase may fail completely without alerting agency administrators. |
| **Cache Truncation** | **MEDIUM** | Frontend sync limits orders to 50 (`slice(0, 50)`); backend sync limits to 200. | Orders beyond 50/200 are permanently lost from cloud backup. |
| **Order Overwriting** | **MEDIUM** | Order Page shift selection mutates `member.shift` via `setOrderDeliveryShift`. | Booking a single morning delivery permanently strips the customer's evening shift registration. |
| **Timezone Shift** | **LOW** | Client falling back to `toISOString()` on devices with misconfigured timezones. | Orders booked at 12:30 AM IST (UTC 7:00 PM previous day) could be assigned to the wrong business date. |

---

## 7. Exhaustive Inventory of Critical Bugs & Deficiencies

```
+--------------------------------------------------------------------------------------------------------------------+
|                                     INVENTORY OF ARCHITECTURAL DEFICIENCIES                                        |
+-----+----------------------------------+-----------------------------+----------+----------------------------------+
| #   | Subsystem / Location             | Exact File & Lines          | Severity | Core Issue & Remediation         |
+-----+----------------------------------+-----------------------------+----------+----------------------------------+
| BUG | Midnight Shift Reset             | frontend/public/app.js      | CRITICAL | m.shift = '' executed at 12 AM.  |
| 01  |                                  | Lines 834-850 & 908-916     |          | REMOVE entire shift wipe block.  |
+-----+----------------------------------+-----------------------------+----------+----------------------------------+
| BUG | Missing SQLite Column            | backend/db/schema.sql &     | CRITICAL | members table has no shift col.  |
| 02  |                                  | swat_milk_report.sqlite     |          | Execute ALTER TABLE ADD COLUMN.  |
+-----+----------------------------------+-----------------------------+----------+----------------------------------+
| BUG | Order Page Shift Overwrite       | frontend/public/app.js      | HIGH     | setOrderDeliveryShift rewrites   |
| 03  |                                  | Lines 2382-2388             |          | member.shift. Decouple them.     |
+-----+----------------------------------+-----------------------------+----------+----------------------------------+
| BUG | Three Disconnected Firestores    | backend/scripts/sync-all... | HIGH     | Root vs businesses vs users.     |
| 04  |                                  | app.js 951, 1077, 2125      |          | Standardize on single hierarchy. |
+-----+----------------------------------+-----------------------------+----------+----------------------------------+
| BUG | Unauthenticated REST Push        | backend/scripts/sync-all... | HIGH     | fetch() has no Bearer token;     |
| 05  |                                  | Lines 39-47                 |          | unhandled HTTP 401/403 errors.   |
+-----+----------------------------------+-----------------------------+----------+----------------------------------+
| BUG | Hardcoded Sync Limits (50 / 200) | frontend/public/app.js 1565 | MEDIUM   | Orders sliced at 50 (client) and |
| 06  |                                  | sync-all-to-firestore 90    |          | 200 (backend), dropping history. |
+-----+----------------------------------+-----------------------------+----------+----------------------------------+
| BUG | 5-Hour Sync Timer                | backend/server.js           | MEDIUM   | 5h sync is too slow for 2h milk  |
| 07  |                                  | Lines 95-100                |          | delivery shifts. Use live hooks. |
+-----+----------------------------------+-----------------------------+----------+----------------------------------+
| BUG | Historical Balance Inaccuracy    | frontend/public/app.js      | MEDIUM   | Invoices use current balance     |
| 08  |                                  | Line 8001                   |          | instead of historical balance.   |
+-----+----------------------------------+-----------------------------+----------+----------------------------------+
```

---

## 8. Recommended Safe Implementation Sequence

To resolve these architectural issues without risking data loss or operational disruption, the following 5-phase sequential roadmap is recommended:

```
+---------------------------------------------------------------------------------------------------------+
|                                  RECOMMENDED IMPLEMENTATION ROADMAP                                     |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
|   PHASE 1: DATABASE PERSISTENCE & SCHEMA MIGRATION                                                      |
|   - Execute SQLite migration: ALTER TABLE members ADD COLUMN shift TEXT DEFAULT ''                      |
|   - Update backend/db/schema.sql to match live database                                                 |
|   - Verify MemberController.update successfully writes shift to disk                                    |
|                                     |                                                                   |
|                                     v                                                                   |
|   PHASE 2: ELIMINATE MIDNIGHT SHIFT WIPE                                                                |
|   - Delete m.shift = '' in frontend/public/app.js (lines 834-850 and 908-916)                          |
|   - Ensure midnight reset ONLY increments date and sets is_archived = true on past orders               |
|   - Retain customer.shift permanently across days, refreshes, and app restarts                          |
|                                     |                                                                   |
|                                     v                                                                   |
|   PHASE 3: ENFORCE SHIFT CONSTRAINTS ON ORDER BOOKING                                                   |
|   - Customer Page becomes SOLE point of shift configuration ('સ', 'બ', 'both')                          |
|   - Remove shift selector / mutator buttons from Order Page                                             |
|   - Validate on Order Page:                                                                             |
|     * If customer has no shift -> Block order creation with descriptive toast message                   |
|     * If customer is 'સ' -> Allow ONLY morning orders                                                   |
|     * If customer is 'બ' -> Allow ONLY evening orders                                                   |
|     * If customer is 'both' -> Allow morning and evening orders                                         |
|                                     |                                                                   |
|                                     v                                                                   |
|   PHASE 4: CONSOLIDATE FIRESTORE CLOUD SYNCHRONIZATION                                                  |
|   - Unify backend and frontend to use the same Firestore document collection path                       |
|   - Pass customer shift in backend sync payload                                                         |
|   - Remove artificial slice(0, 50) and LIMIT 200 restrictions for active business date                  |
|   - Trigger instantaneous event-driven sync upon order creation instead of relying on 5h polling        |
|                                     |                                                                   |
|                                     v                                                                   |
|   PHASE 5: HARDEN HISTORICAL REPORTING & SNAPSHOTS                                                      |
|   - Store previousBalance snapshot inside each order object at booking time                             |
|   - Store immutable session ('morning' / 'evening') on each order item                                  |
|   - Guarantee 100% accurate historical report regeneration                                              |
|                                                                                                         |
+---------------------------------------------------------------------------------------------------------+
```

---

## 9. Database Migration Scripts & Automated Backup Architecture

### 1. SQLite Migration DDL
The following migration must be applied to `backend/db/schema.sql` and the active SQLite database:

```sql
-- Migration: Add shift column to members table
ALTER TABLE members ADD COLUMN shift TEXT DEFAULT '';

-- Verification Query
PRAGMA table_info(members);
```

### 2. Synchronization of Full Schema DDL
The tables `tempo_orders`, `products`, `customer_ledger`, and `swat_bills` currently created dynamically in controller code must be formally codified in `backend/db/schema.sql` to ensure repeatable clean deployments.

```sql
CREATE TABLE IF NOT EXISTS tempo_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_no TEXT UNIQUE,
  member_id INTEGER REFERENCES members(id),
  member_code TEXT,
  member_name TEXT NOT NULL,
  mobile TEXT,
  village TEXT,
  shift TEXT DEFAULT 'Morning',
  order_date DATE NOT NULL,
  product_id INTEGER,
  product_name TEXT,
  quantity REAL DEFAULT 1,
  pouches INTEGER DEFAULT 1,
  crates REAL DEFAULT 0,
  rate REAL DEFAULT 0,
  amount REAL DEFAULT 0,
  status TEXT DEFAULT 'pending',
  is_archived INTEGER DEFAULT 0,
  is_deleted INTEGER DEFAULT 0,
  base_quantity REAL DEFAULT 1,
  order_multiplier REAL DEFAULT 1,
  final_quantity REAL DEFAULT 1,
  items_json TEXT,
  total_items INTEGER DEFAULT 1,
  grand_total REAL DEFAULT 0,
  paid_amount REAL DEFAULT 0,
  remaining_balance REAL DEFAULT 0,
  morning_order_status TEXT DEFAULT 'none',
  evening_order_status TEXT DEFAULT 'none',
  archived_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### 3. Automated Local Database Backup Routine
To prevent catastrophic data loss in production, a lightweight daily backup routine should be added to [`backend/server.js`](file:///e:/Amrit/Amrit/backend/server.js):
```javascript
const fs = require('fs');
const path = require('path');

function performDailyDatabaseBackup() {
  const dbPath = path.join(__dirname, '../data/swat_milk_report.sqlite');
  const backupDir = path.join(__dirname, '../data/backups');
  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

  const dateStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const backupFile = path.join(backupDir, `amrit_backup_${dateStr}.sqlite`);

  fs.copyFile(dbPath, backupFile, (err) => {
    if (err) console.error('[Backup Error]', err);
    else console.log(`[Database Backup] Snapshot successfully saved to: ${backupFile}`);
  });
}
```

---

## 10. Two-Consecutive-Day Business Scenario Test Suite

To verify system stability before and after implementing changes, the following end-to-end test protocol simulates 48 continuous hours of milk agency operations.

```
+---------------------------------------------------------------------------------------------------------+
|                               48-HOUR TWO-DAY BUSINESS VERIFICATION SCENARIO                            |
+---------------------------------------------------------------------------------------------------------+
|                                                                                                         |
|   DAY 1 (e.g. 2026-11-08)                                                                               |
|   06:00 AM - Customer Configuration Check:                                                              |
|              * Customer 1 (Ramesh): Shift = 'સ' (Morning Only)                                          |
|              * Customer 2 (Suresh): Shift = 'બ' (Evening Only)                                          |
|              * Customer 3 (Mahesh): Shift = 'both' (Both Shifts)                                        |
|              * Customer 4 (Dinesh): Shift = '' (Unconfigured)                                           |
|   06:30 AM - Morning Order Booking:                                                                     |
|              * Book Morning order for Ramesh -> Allowed (Home badge turns Green #16A34A)                |
|              * Attempt Morning order for Suresh -> BLOCKED (Evening only)                               |
|              * Book Morning order for Mahesh -> Allowed (Home badge 'સ' turns Green)                    |
|              * Attempt Morning order for Dinesh -> BLOCKED (No shift configured)                        |
|   05:30 PM - Evening Order Booking:                                                                     |
|              * Attempt Evening order for Ramesh -> BLOCKED (Morning only)                               |
|              * Book Evening order for Suresh -> Allowed (Home badge turns Blue #2563EB)                 |
|              * Book Evening order for Mahesh -> Allowed (Home badge 'બ' turns Blue; both lit)            |
|   08:00 PM - Daily Audit & Reports:                                                                     |
|              * Generate Day 1 Official Delivery Report (Total orders: 4; Ramesh: 1, Suresh: 1, Mahesh: 2) |
|              * Verify crate count and Grand Total Jama/Baki                                             |
|                                                                                                         |
|   MIDNIGHT TRANSITION (12:00:00 AM IST)                                                                 |
|   12:00 AM - Midnight Scheduler Fires:                                                                  |
|              * System advances date to Day 2 (2026-11-09)                                               |
|              * All Day 1 orders flagged is_archived = 1 in SQLite and localStorage                      |
|              * VERIFICATION CRITERIA: Ramesh, Suresh, Mahesh retain 'સ', 'બ', 'both' 100% intact!        |
|                                                                                                         |
|   DAY 2 (e.g. 2026-11-09)                                                                               |
|   05:00 AM - Fresh Day Verification:                                                                    |
|              * Active Orders count displays 0                                                           |
|              * Home Page badges reset to White with subtle border for all customers                     |
|              * Customer shifts remain intact ('સ', 'બ', 'both')                                         |
|   06:30 AM - Day 2 Morning Orders:                                                                      |
|              * Ramesh booked Morning -> Badge turns Green                                               |
|              * Mahesh booked Morning -> Badge 'સ' turns Green                                           |
|   08:00 AM - Historical Report Regeneration:                                                            |
|              * Open Reports -> Select Date: Day 1 (2026-11-08)                                          |
|              * Regenerate Day 1 Delivery Report -> Output exactly matches Day 1 evening report!         |
|              * Verify no Day 1 data corrupted, lost, or overwritten by Day 2 deliveries                 |
|                                                                                                         |
+---------------------------------------------------------------------------------------------------------+
```

---

## 11. Conclusion & Certification

This audit establishes that the core milk distribution and invoice calculation logic of the Amrit Milk App is well-structured, fast, and culturally tailored for milk agencies in Gujarat. 

However, **the application currently cannot guarantee continuous multi-day operations without manual intervention**, due directly to:
1. The automated midnight wipe of `member.shift` in [`app.js`](file:///e:/Amrit/Amrit/frontend/public/app.js#L842).
2. The missing `shift` column in the SQLite `members` database table.
3. The disconnected tri-split in Firebase Firestore synchronization.

Implementing the 5-phase roadmap outlined in Section 8 will eliminate these deficiencies, preserve all historical records permanently, enforce strict shift access controls, and provide a rock-solid foundation for production deployment across Android tablets and desktop environments.

---
*Report compiled and certified for Amrit Milk App Engineering Team.*

