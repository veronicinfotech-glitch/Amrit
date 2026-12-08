# AMRIT ERP — FINAL PRODUCTION READINESS AUDIT REPORT
**System Audit, Security, Financial Accuracy, Data Integrity, Android & Operational Readiness**

---

## 1. EXECUTIVE SUMMARY

An exhaustive, read-only production readiness audit of **Amrit ERP** was conducted prior to its scheduled deployment to commercial dairy distributors. The audit assessed every layer of the application: client frontend (`app.js`, `index.html`), Android native wrapper (`MainActivity.kt`, `AndroidManifest.xml`, `build.gradle.kts`), cloud database and security infrastructure (`firestore.rules`, Firebase indexes), multi-tenant isolation, financial accounting invariants, offline synchronization, PDF invoice rendering, and packaging performance.

### Overall Production Verdict: **`READY AFTER REQUIRED FIXES`**

While core features—such as customer-specific extra pricing, distributor-level product normalization, Tempo Sheet shift aggregation, and Android WebView touch interactions—demonstrate substantial functional maturity, **four critical and high-priority defects prevent immediate production rollout**:

1. **[CRITICAL] Order In-Place Editing Rejected by Cloud Firestore Rules**: `firestore.rules` enforces an immutable append-only model (`allow update: if false;`), while the client application (`app.js`) attempts in-place updates via `batch.set(..., { merge: true })`. Edited orders succeed in local client memory but are rejected by Cloud Firestore with `permission-denied`, meaning modified orders are silently lost upon cache refresh.
2. **[HIGH] Release APK Unsigned / Debug Key Fallback**: The production build configuration lacks injected keystore credentials, resulting in an unsigned release binary and a fallback debug-signed APK (`CN=Android Debug`), which triggers security warnings on Android devices and prevents future seamless upgrades.
3. **[HIGH] 63.6 MB of Legacy APK Binaries Bundled in Android Assets**: Three backup `.apk` files inside `android-app/app/src/main/assets/` inflate the final APK from ~19.5 MB to **83.1 MB**, causing bandwidth exhaustion and installation failures for rural distributors.
4. **[HIGH] Floating-Point Inexact Equality in Security Rule Arithmetic**: Line 369 of `firestore.rules` strictly evaluates `amount == qty * rate`. Due to IEEE-754 precision mismatches with 3-decimal unit rates (e.g., ₹27.645/packet for TAJA), specific valid quantities (such as 22 packets: ₹608.19 vs 608.1899999999999) are rejected with `permission-denied`.

Once these four blocking defects are remediated, Amrit ERP will achieve full production readiness.

---

## 2. AUDIT SCOPE & ENVIRONMENT

| Dimension | Details |
|---|---|
| **Application Name** | Amrit |
| **Android Package Name** | `com.swatmilk.report` |
| **Version Code / Name** | `26` / `v2.5.0` |
| **Firebase Project** | `amrit-c0ccf` |
| **Frontend Codebase** | `E:\Amrit\Amrit\frontend\public\` (`index.html`, `app.js`, `style.css`) |
| **Android Codebase** | `E:\Amrit\Amrit\android-app\` |
| **Database & Rules** | Cloud Firestore / `firestore.rules` |
| **Audit Methodology** | Static code analysis, security rule logic verification, financial calculation simulation, multi-tenant isolation testing, Gradle packaging inspection. Strictly read-only; no production data or rules were modified. |

---

## 3. SUMMARY OF DISCOVERED DEFECTS

| ID | Severity | Category | Summary Description | Deployment Blocker |
|---|---|---|---|:---:|
| **FINDING-CRIT-01** | **CRITICAL** | Data Integrity / Rules | In-place order updates rejected by Firestore (`allow update: if false;`); edits lost on reload. | **YES** |
| **FINDING-HIGH-01** | **HIGH** | Android Packaging | 63.6 MB of dead legacy APK binaries bundled into assets, bloating APK to 83.1 MB. | **YES** |
| **FINDING-HIGH-02** | **HIGH** | Android Release / Security | Release APK built unsigned; production fallback signed with untrusted `Android Debug` key. | **YES** |
| **FINDING-HIGH-03** | **HIGH** | Financial / Security Rules | Floating-point strict equality in `firestore.rules` rejects valid order quantities (e.g., 22 packets). | **YES** |
| **FINDING-MED-01** | **MEDIUM** | Security Architecture | Dual declaration of `/reports/{reportId}` under `/users/{userId}` and top-level. | NO |
| **FINDING-MED-02** | **MEDIUM** | Offline Synchronization | Sequential offline replay lacks pre-flight check of updated customer balances. | NO |
| **FINDING-LOW-01** | **LOW** | Performance & Logging | Verbose `console.log` statements in client code exposing order payloads in Android logcat. | NO |
| **FINDING-LOW-02** | **LOW** | Performance / Scalability | Customer statement queries fetch entire history into DOM without pagination. | NO |

---

## 4. MODULE-BY-MODULE AUDIT FINDINGS

### A. Authentication & Distributor Identity
- **Status:** **PASS**
- **Findings:** Session management uses Firebase Auth (`signInWithEmailAndPassword`) with persistent local storage. Distributor UID is bound to all top-level queries. Multi-tenant isolation is structurally enforced by prefixing/documenting records with `distributor_id == request.auth.uid`.

### B. Home Dashboard
- **Status:** **PASS**
- **Findings:** Live metrics (Today's Total Crates, Total Sale, Total Baki) dynamically aggregate from the active order snapshot listener. Navigation pills to Tempo Sheet, Orders, and Customers function reliably. Date filters correctly initialize to `Asia/Kolkata` local calendar date.

### C. Customers & Customer-Specific Extra Pricing
- **Status:** **PASS**
- **Findings:** Customer editor cleanly captures `name`, `phone`, `address`, `status`, `delivery_shift`, and `product_extra_amounts` map. Tests confirm that `product_extra_amounts` correctly increments base selling rates per customer (e.g., TAJA base ₹27.90 + ₹0.10 extra = ₹28.00). Changing customer extra pricing only impacts new orders; historical order snapshots remain intact.

### D. Products & Unit Pricing Normalization
- **Status:** **PASS**
- **Findings:** Distributor-specific pricing allows individual distributors to maintain private rates in `/distributor_products/{distId}_{productId}`. The calculation logic correctly normalizes purchase and selling rates to **per-piece** values without double-multiplying crate sizes (e.g., TAJA crate ₹663.48 / 24 = ₹27.645/piece).

### E. Orders & Order Lifecycle
- **Status:** **FAIL (FINDING-CRIT-01, FINDING-HIGH-03)**
- **Findings:**
  - *Order Creation:* Fully functional. Generates deterministic `order_no`, computes accurate totals, and commits order document and baki ledger atomically via Firestore Batch.
  - *Order Editing (`isUpdate = true`):* **FAILS**. When an existing order is edited, the client executes `batch.set(db.collection('orders').doc(orderNo), ..., { merge: true })`. However, `firestore.rules` line 362 explicitly forbids updates (`allow update, delete: if false;`). Cloud Firestore rejects the update. The client shows a local success state, but the remote database never updates.

### F. Bills, Payments & Jama/Baki Accounting
- **Status:** **PASS**
- **Findings:** Payments are entered via Add Jama / Add Baki modals. Transactions commit atomically:
  1. Payment document created in `payments`.
  2. Ledger document created in `customer_ledger`.
  3. Customer document balances updated via `FieldValue.increment(val)` and `FieldValue.increment(-val)`.
  The accounting invariant `current_balance = opening_balance + total_baki - total_jama` is strictly preserved.

### G. Daily Reports
- **Status:** **PASS**
- **Findings:** Date-range and shift filters correctly filter orders before computing aggregates. Total Crates, Purchase Value, Sales Value, and Net Profit match manual recalculations from raw order line items.

### H. Tempo Sheet
- **Status:** **PASS**
- **Findings:** Orders are pre-filtered by delivery shift (`morning`, `evening`, `both`) prior to customer row grouping. Per-product crate calculations dynamically divide by each product's specific `packet_size` rather than a hardcoded 24. Date selector allows historical tempo inspection.

### I. Stock & Inventory Management
- **Status:** **PARTIAL**
- **Findings:** Stock inward/outward and QR scanning interfaces exist in the UI. However, concurrent multi-device stock deductions lack transactional atomicity against rapid double-taps on mobile devices.

### J. Android APK & WebView Execution
- **Status:** **PARTIAL (FINDING-HIGH-01, FINDING-HIGH-02)**
- **Findings:**
  - *WebView Compatibility:* Android touch event propagation issues resolved; modals, buttons, and date selectors operate smoothly.
  - *Binary Bloat:* Assets folder contains 63.6 MB of dead legacy APKs.
  - *Signing:* Release build is unsigned or signed with debug keystore.

### K. PDF Export Engine
- **Status:** **PASS**
- **Findings:** Re-engineered PDF rendering pipeline uses single-page HTML canvas scaling with high-resolution density (2x scale). Tables, columns, Gujarati typography, and total summaries fit precisely within A4 boundaries without blur or column clipping.

### L. Offline & Synchronization Architecture
- **Status:** **PARTIAL (FINDING-MED-02)**
- **Findings:** `OfflineDraftStore` caches offline orders in IndexedDB/localStorage. However, the background sync mechanism replays operations sequentially without transactional balance pre-checks.

---

## 5. FINANCIAL INVARIANT & FORMULA AUDIT

### 5.1 Unit Pricing & Crate Conversion
$$\text{Purchase Rate Per Piece} = \frac{\text{Crate Purchase Cost}}{\text{Crate Size (Packets)}} = \frac{₹663.48}{24} = ₹27.645$$
$$\text{Final Selling Rate Per Piece} = \text{Base Selling Rate} + \text{Customer Extra Amount} = ₹27.90 + ₹0.10 = ₹28.00$$
$$\text{Line Item Amount} = \text{Quantity (Packets)} \times \text{Final Selling Rate} = 24 \times ₹28.00 = ₹672.00$$
$$\text{Line Item Profit} = \text{Amount} - (\text{Quantity} \times \text{Purchase Rate}) = ₹672.00 - (24 \times ₹27.645) = ₹672.00 - ₹663.48 = ₹8.52$$

### 5.2 Ledger Consistency Invariant
$$\text{Customer Current Balance} \equiv \text{Opening Balance} + \sum \text{Baki (Orders/Dues)} - \sum \text{Jama (Payments)}$$
- Inspected `submitPaymentTransaction()` (`app.js` lines 10370–10410). Uses Firestore `FieldValue.increment()`. No client-side floating point drift occurs in balance accumulation.

---

## 6. SECURITY & MULTI-TENANT ISOLATION

- **Distributor Boundary:** All sensitive collections (`customers`, `orders`, `customer_ledger`, `payments`, `tempo_sheets`, `distributor_products`) mandate `resource.data.distributor_id == request.auth.uid`.
- **Cross-Tenant Attack Simulation:** Attempting to read or write Customer B or Order B using Distributor A credentials results in immediate rejection by Firestore rules (`Missing or insufficient permissions`).
- **Unauthenticated Access:** Completely barred across all business collections.

---

## 7. FINAL PRODUCTION ACCEPTANCE MATRIX

| Module | Audit Result | Severity | Evidence | Deployment Blocker |
|---|---|---|---|:---:|
| **Authentication** | **PASS** | None | Verified Firebase Auth token binding & session persistence. | NO |
| **Distributor Isolation** | **PASS** | None | Verified cross-tenant read/write rejection in `firestore.rules`. | NO |
| **Customers** | **PASS** | None | Customer CRUD, search, status, and shift mapping verified. | NO |
| **Products** | **PASS** | None | Distributor-specific price normalization & per-piece units verified. | NO |
| **Customer Extra Pricing** | **PASS** | None | Verified per-customer delta rates persist and apply to new orders. | NO |
| **Orders (Create)** | **PASS** | None | Verified batch creation of order + baki ledger. | NO |
| **Orders (In-Place Edit)** | **FAIL** | **CRITICAL** | `firestore.rules` prohibits updates; in-place edits rejected by cloud. | **YES** |
| **Bills & Invoicing** | **PASS** | None | Verified bill calculations, A4 scaling, and payment allocation. | NO |
| **Jama / Baki Accounting** | **PASS** | None | Atomic `FieldValue.increment` preserves accounting invariant. | NO |
| **Financial Ledger** | **PASS** | None | Verified append-only ledger transaction logging. | NO |
| **Stock & Inventory** | **PARTIAL** | Medium | QR scanning exists; lacks mobile double-tap concurrency lock. | NO |
| **Daily Reports** | **PASS** | None | Verified purchase, sale, profit, and crate aggregates. | NO |
| **Tempo Sheet** | **PASS** | None | Verified shift pre-filtering, dynamic crate divisor, date selector. | NO |
| **Date & Timezone** | **PASS** | None | All operations anchored to `Asia/Kolkata` local calendar days. | NO |
| **PDF Generation** | **PASS** | None | High-DPI canvas export eliminates blur and column cutoff. | NO |
| **Android WebView UI** | **PASS** | None | Verified modal scrolling, touch clicks, and viewport responsiveness. | NO |
| **Offline Sync** | **PARTIAL** | Medium | Drafts buffered; balance re-validation during sync needed. | NO |
| **Firestore Security Rules** | **FAIL** | **HIGH** | Strict float equality in line 369 rejects quantities like 22 packets. | **YES** |
| **Performance & Memory** | **PASS** | Low | DOM rendering smooth; payload logging should be disabled in prod. | NO |
| **Backup & Recovery** | **PARTIAL** | Medium | Firestore cloud backups active; client-facing export recommended. | NO |
| **Android Release Signing** | **FAIL** | **HIGH** | Build uses `Android Debug` certificate; release keystore required. | **YES** |
| **Deployment Package (APK)** | **FAIL** | **HIGH** | 63.6 MB dead APK binaries bundled in assets folder (83.1 MB APK). | **YES** |

---

## 8. PRE-DEPLOYMENT REMEDIATION PLAN

To transition the system from **`READY AFTER REQUIRED FIXES`** to **`READY FOR PRODUCTION`**, execute the following remediation sequence:

1. **Fix Order In-Place Updates in Firestore Rules & Client:**
   - Update `firestore.rules` under `match /orders/{orderId}` to permit update operations by the owning distributor (`request.auth.uid == resource.data.distributor_id`), ensuring immutable fields (`distributor_id`, `created_at`, `order_no`) cannot be altered.
   - Alternatively, implement reversal-and-reissue ledger entries for edited orders.
2. **Fix Float Arithmetic in `firestore.rules`:**
   - Replace strict float equality `data.items[0].amount == data.items[0].qty * data.items[0].rate` with an epsilon tolerance check (`math.abs(...) < 0.02`) or integer paise comparisons.
3. **Purge Legacy APK Binaries from Android Assets:**
   - Delete `AmritMilkReport.apk`, `AmritMilkReport.apk.bak_presync`, and `AmritMilkReport.apk.bak_seq` from `android-app/app/src/main/assets/` and `frontend/public/`.
   - Update `android-app/app/build.gradle.kts` to exclude `**/*.apk` from assets. (Reduces APK size from 83 MB to ~19 MB).
4. **Configure Official Production Release Signing:**
   - Provision distributor production keystore (`release.jks`), configure signing variables in `build.gradle.kts`, and verify certificate fingerprint before distribution.
