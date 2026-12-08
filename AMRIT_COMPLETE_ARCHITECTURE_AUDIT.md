# AMRIT MILK — COMPLETE SYSTEM ARCHITECTURE AUDIT
**Project:** Amrit Milk App  
**Firebase Project ID:** `amrit-c0ccf`  
**Android Package:** `com.swatmilk.report`  
**Current Version:** 2.4.4 (Android Build VersionCode: 20)  
**Infrastructure Target:** Firebase Spark Plan ($0/month Free Tier)  
**Date of Audit:** 2026-11-16  
**Auditor:** Senior Android, Firebase & Security Engineering Team  

---

## 1. Executive Summary

This architecture audit evaluates the entire Amrit Milk order, delivery, and accounting platform. Amrit Milk serves dairy distributors (initially DIST-01 through DIST-12) who manage daily morning and evening retail milk and product deliveries across multiple routes.

The platform consists of:
1. An **Android Native Shell** (`MainActivity.kt`) managing WebView lifecycle, hardware acceleration, Android print services, PDF export, and WhatsApp sharing.
2. An **Offline-First SPA Client** (`app.js` and `OfflineDraftStore.js`) running inside the Android WebView, executing complete local business workflows (order booking, payment collections, ledger entries, daily reports, customer management).
3. A **Multi-Tenant Cloud Firestore Backend** (`amrit-c0ccf`) enforcing strict distributor isolation via declarative security rules (`firestore.rules`) and zero paid backend infrastructure.
4. An **Authenticated Identity Layer** backed by Firebase Authentication with strict UID-to-tenant authorization and a financial lockdown on the master platform administrator (`amrit.veronic@gmail.com` / `oyXekYilVBeLS9dsLmNrXzqTIC12`).

---

## 2. Technology Stack & Environment Specifications

| Component | Technology | Version / Specification | Location |
| :--- | :--- | :--- | :--- |
| **Android SDK** | Android SDK / Gradle | compileSdk: 34, targetSdk: 34, minSdk: 24 | `android-app/app/build.gradle.kts` |
| **Build Toolchain** | Gradle Wrapper | Gradle 8.7 (Kotlin DSL) | `android-app/gradle/wrapper/` |
| **Java / JVM** | OpenJDK 17 | JVM Target: 17 | `build.gradle.kts` |
| **Android Host** | Kotlin | Activity-Compose 1.9.1, AndroidX Core 1.13.1 | `MainActivity.kt` |
| **Client Frontend** | Vanilla JavaScript (ES2022) | SPA Architecture (~12,000 LOC) | `frontend/public/app.js` |
| **Offline Storage** | IndexedDB & LocalStorage | `amrit_offline_db` (v2), store: `draft_transactions` | `OfflineDraftStore.js` |
| **CSS Framework** | Tailwind CSS CDN | Utility-first, responsive viewport layout | `index.html` |
| **Cloud Database** | Cloud Firestore | Spark Plan Free Tier ($0/month) | `amrit-c0ccf` |
| **Authentication** | Firebase Auth Web SDK | Compat v10.12.0 (Email/Password) | `index.html`, `app.js` |
| **Security Rules** | Firestore Rules v2 | Declarative isolation (620 lines) | `firestore.rules` |
| **Test Runner** | Node.js + Firebase Emulator | `@firebase/rules-unit-testing`, `fake-indexeddb` | `security-correction/` |

---

## 3. Application Architecture & Entry Points

```
+-----------------------------------------------------------------------------------+
|                           Android Device (Physical / AVD)                         |
|                                                                                   |
|  +-----------------------------------------------------------------------------+  |
|  |             MainActivity.kt (ComponentActivity / Hardware Accelerated)      |  |
|  |  - WebAppInterface (@JavascriptInterface): print, sharePdf, openWhatsApp   |  |
|  |  - WebView: file:///android_asset/index.html                                |  |
|  +-----------------------------------------------------------------------------+  |
|                                         |                                         |
|  +-----------------------------------------------------------------------------+  |
|  |                    Single-Page Application (SPA in WebView)                 |  |
|  |                                                                             |  |
|  |   [OfflineDraftStore.js] <----------> [app.js (SwatMilkApp)]                |  |
|  |   - IndexedDB (amrit_offline_db v2)   - Router (navigate: 8 screens)        |  |
|  |   - draft_transactions store          - Memory Caches (members, orders)     |  |
|  |   - Idempotent drain & reconciliation - Accounting Invariant Engine         |  |
|  |                                       - S/B Shift Lifecycle                 |  |
|  |                                       - PDF/Report Generation               |  |
|  +-----------------------------------------------------------------------------+  |
+-----------------------------------------|-----------------------------------------+
                                          | HTTPS / WebSockets
                                          v
+-----------------------------------------------------------------------------------+
|                         Google Cloud / Firebase (amrit-c0ccf)                     |
|                                                                                   |
|  +---------------------------+  +----------------------------------------------+  |
|  |   Firebase Authentication |  |            Cloud Firestore (Database)        |  |
|  | - Email/Password Provider |  | - users/{uid}                                |  |
|  | - 12 Distributor UIDs     |  | - distributor_customers/{distId_custId}      |  |
|  | - Master Admin UID        |  | - orders/{order_no}                          |  |
|  |   oyXekYilVBeLS9dsLmNrX   |  | - payments/{payment_id}                      |  |
|  +---------------------------+  | - customer_ledger/{ledger_id}                |  |
|                                 | - products & distributor_meta                |  |
|                                 +----------------------------------------------+  |
|                                                        ^                          |
|                                                        |                          |
|                                 +----------------------------------------------+  |
|                                 |         firestore.rules (Security Boundary)  |  |
|                                 | - Strict Distributor Tenant Scoping          |  |
|                                 | - Master Admin Financial Lockdown            |  |
|                                 | - Invariant Check: Balance == Baki - Jama    |  |
|                                 +----------------------------------------------+  |
+-----------------------------------------------------------------------------------+
```

### 3.1 Android Host Layer
- `MainActivity.kt` sets a full-screen `WebView` loading `file:///android_asset/index.html`.
- Enables DOM Storage, JavaScript execution, hardware acceleration, file access, and content access.
- Exposes `AndroidPrint` JavascriptInterface to allow web-rendered reports and invoices to invoke the native Android `PrintManager` and generate native PDF files in Android `cacheDir` / `Download` directories.
- Intercepts native Android Back Button dispatching `window.app.handleAndroidBack()` for smooth in-app navigation before closing the activity.

### 3.2 Legacy Room Database Prototype
- Found in `android-app/app/src/main/java/com/swatmilk/report/data/local/`:
  - `AppDatabase.kt` defines Room DB `swat_milk_room.db`.
  - Entities: `MemberEntity.kt`, `CollectionEntity.kt`, `SyncQueueEntity.kt`.
  - Daos: `MemberDao.kt`, `CollectionDao.kt`, `SyncQueueDao.kt`.
- **Finding:** This code was part of an earlier standalone dairy collection prototype (handling FAT/SNF collection center metrics). It is **not wired** to the WebView runtime. The authoritative operational database for the production application is **IndexedDB (`OfflineDraftStore.js`)** coupled with Cloud Firestore.

---

## 4. Firestore Collection Structure & Security Boundaries

| Collection | Key Structure | Content | Read Rule | Write Rule | Financial Lockdown |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `/users/{uid}` | Firebase Auth UID | User account profile (`role`, `distributor_id`, `status`) | Auth user itself OR Veronic Admin | Veronic Admin (or self-profile create for master) | N/A |
| `/distributor_customers/{id}` | `{distId}_{custId}` | Customer roster & balance checkpoint | Owning active distributor ONLY | Owning active distributor (or Admin seed) | **YES** (Admin Denied) |
| `/orders/{orderNo}` | `ORD-XXXXXX-XXX` | Order header, items array, totals | Owning active distributor ONLY | Owning active distributor ONLY | **YES** (Admin Denied) |
| `/payments/{paymentId}` | `PAY_XXXXXX` | Cash/online payment transaction | Owning active distributor ONLY | Owning active distributor ONLY | **YES** (Admin Denied) |
| `/customer_ledger/{ledgerId}` | `LED_[B\|J]_XXXXXX` | Append-only debit/credit accounting entries | Owning active distributor ONLY | Owning active distributor ONLY | **YES** (Admin Denied) |
| `/products/{productId}` | `PROD_XX` or numeric ID | Default product catalog (Amul Milk, Dahi, Buttermilk) | All authenticated users | Admin only | Public catalog |
| `/distributor_meta/{distId}` | `DIST-XX` | Route metadata, business details | Owning distributor OR Admin | Admin only | Non-financial |
| `/admin_audit_logs/{logId}` | Auto-ID | Append-only security audit trail | Veronic Master Admin ONLY | Veronic Master Admin ONLY | Platform ops |
| `/activation_codes`, `/subscriptions` | Any | Legacy decommissioned collections | **FALSE** (Strictly Denied) | **FALSE** (Strictly Denied) | Decommissioned |

---

## 5. End-to-End Component Dependency & Data Flow Map

### 5.1 Order Creation Flow
```
[User taps customer on Home / Order Screen]
       |
       v
[SwatMilkApp.openCustomerOrder(memberId, shift)]
       |
       v
[User enters quantities for products (e.g., 2 Crates Amul Gold, 1 Crate Taaza)]
       |
       v
[SwatMilkApp.saveCurrentOrderLocallyAsync(member)]
       |
       +---> 1. Calculates gross sales: totalOrderAmt = SUM(qty * selling_price)
       +---> 2. Evaluates Baki vs Jama: finalJama = grandAmt - bakiToAdd
       +---> 3. Builds atomic order record: orderData { items: selectedItems, total_amount, paid_amount }
       +---> 4. Builds financial ledger records:
       |        - bakiLedgerData (LED_B_...: DEBIT_ORDER for totalOrderAmt)
       |        - jamaLedgerData (LED_J_...: CREDIT_PAYMENT for finalJama, if > 0)
       |
       +---> 5. Online Attempt (Firestore batch):
       |        batch.set(orders/orderNo, orderData)
       |        batch.set(customer_ledger/bakiLedgerId, bakiLedgerData)
       |        batch.set(customer_ledger/jamaLedgerId, jamaLedgerData) [if paid]
       |        batch.update(distributor_customers/assignmentId, { total_baki += totalOrderAmt, total_jama += finalJama, current_balance += bakiToAdd })
       |        await batch.commit()
       |
       +---> 6. Offline Fallback (if Firestore unavailable / network offline):
                offlineStore.createDraft({ type: 'order', payload: orderPayload, deterministicId: orderNo })
                App updates local memory caches (membersCache, ordersCache, ledgerCache)
                Status set to PENDING_SYNC
```

### 5.2 Financial Accounting Invariant
All customer financial mutations must uphold:
$$\text{current\_balance} = \text{opening\_balance} + \text{total\_baki} - \text{total\_jama}$$
Where:
- $\text{total\_baki}$ = cumulative sum of all gross sales orders billed to the customer.
- $\text{total\_jama}$ = cumulative sum of all payments collected from the customer.
- $\text{current\_balance} > 0$ indicates money owed by customer (Baki).
- $\text{current\_balance} < 0$ indicates advance money deposited by customer (Jama).
- $\text{current\_balance} = 0$ indicates fully settled account.

---

## 6. Audit Findings & Root Cause Analysis

### 6.1 Finding 1: S/B Shift Indicator Color Inversion & Failure
- **Location:** `app.js` line 2488 vs line 7379.
- **Defect:** In `renderSingleHomeCustomerCardHtml`, Morning (સ) uses `#16A34A` (Green) and Evening (બ) uses `#2563EB` (Blue). But in `renderCustomers`, Morning (સ) was inverted to Blue (`#0860BC`) and Evening (બ) was inverted to Emerald (`bg-emerald-600`).
- **Indicator Update Failure:** `getCustomerDailyOrderStatus` checked `o.date === todayDate`. When orders were synced from Firestore, the date was stored as `o.order_date`. Because `o.date` was undefined, `o.date === todayDate` evaluated to `false`, causing the indicator to revert to white after sync/reload.

### 6.2 Finding 2: Daily Reports Missing Customer Names & Quantities
- **Location:** `app.js` lines 8831-8842 (`renderReports`).
- **Defect:** The report table read `o.member_name`, `o.quantity`, and `o.amount`.
- In Firestore, orders store `customer_name`, `items` (with quantities), and `total_amount`. Because top-level `member_name`, `quantity`, and `amount` were missing on cloud-synced orders, the report rendered `"Customer"`, `0 QTY`, and `₹0.00`.

### 6.3 Finding 3: Order Dashboard Zero Orders & ₹0 Total
- **Location:** `app.js` lines 5800-5830 (`renderViewOrders`).
- **Defect:** Active orders filter checked `(o.date === todayDate)`. Totals calculated `o.grandTotal || o.amount`. In cloud orders, fields are `order_date` and `total_amount`. Consequently, all orders were excluded from `activeList`, rendering "00 Orders" and "₹0.00".

### 6.4 Finding 4: Incomplete Orders Cache Normalization
- **Location:** `app.js` line 1722 (`normalizeOrdersCache`).
- **Defect:** `if (o.items && Array.isArray(o.items) && o.items.length > 0) { alreadyStructured.push(o); return; }`
- Structured multi-item orders were returned **without field normalization**.

---

## 7. Audit Conclusion
The core business models and security architecture are sound, but field-naming mismatches between Firestore schemas and client renderers cause display bugs. Normalizing order schemas, synchronizing S/B indicator styling, restoring public self-registration with atomic tenant allocation, and ensuring 29-customer provisioning will resolve all identified discrepancies.
