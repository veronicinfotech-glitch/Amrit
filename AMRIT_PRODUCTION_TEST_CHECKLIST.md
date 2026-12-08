# AMRIT ERP — PRODUCTION TEST CHECKLIST
**Pre-Deployment Field Verification & Quality Assurance Protocol for Distributors**

---

## 1. PURPOSE & USAGE GUIDELINES

This checklist provides a structured, repeatable verification protocol to be executed by Quality Assurance engineers and distributors prior to rolling out Amrit ERP to commercial dairy operations.

- **Target App Version:** `v2.5.0` (Build `versionCode = 26`)
- **Package ID:** `com.swatmilk.report`
- **Application Label:** `Amrit`
- **Execution Rule:** Every test case must be explicitly marked **PASS**, **FAIL**, or **BLOCKED**. A single FAIL in Critical/High sections blocks distributor deployment.

---

## 2. COMPREHENSIVE VERIFICATION PHASES

---

### PHASE 1: INSTALLATION, AUTHENTICATION & SESSION LIFECYCLE

| Test ID | Test Scenario | Step-by-Step Procedure | Expected Result | Status |
|:---:|---|---|---|:---:|
| **TC-AUTH-01** | Clean APK Installation | Install `Amrit.apk` on a fresh Android 11+ physical phone. | App installs without Play Protect "Unsafe / Harmful App" warnings. Icon displays name **Amrit**. | [ ] |
| **TC-AUTH-02** | Valid Distributor Login | Enter valid distributor email and password; tap **Sign In**. | Login succeeds within 2s; user redirected to Home Dashboard; distributor UID bound. | [ ] |
| **TC-AUTH-03** | Invalid Password Handling | Enter valid email with incorrect password; tap **Sign In**. | Clear error toast displayed ("Invalid credentials"); app does not crash or freeze. | [ ] |
| **TC-AUTH-04** | Session Persistence | Log in, press Android Home button, kill app from Recent Apps, reopen. | App opens directly to Dashboard without asking for login again. | [ ] |
| **TC-AUTH-05** | Explicit Logout | Tap Profile icon -> **Logout**; confirm dialog. | Session cleared; redirected to Login screen; pressing Android back button does not return to dashboard. | [ ] |

---

### PHASE 2: MASTER DATA — CUSTOMERS & EXTRA PRICING

| Test ID | Test Scenario | Step-by-Step Procedure | Expected Result | Status |
|:---:|---|---|---|:---:|
| **TC-CUST-01** | Create New Customer | Navigate to Customers -> **+ Add Customer**. Enter Name, Phone, Delivery Shift (Morning). Save. | Customer created; appears immediately in customer list; balance initializes to ₹0.00. | [ ] |
| **TC-CUST-02** | Configure Extra Pricing | Open customer editor for "Customer B". In Extra Pricing table, set TAJA extra to `₹0.10`, GOLD extra to `₹0.20`. Save. | Extra amounts save successfully without Firestore permission errors. | [ ] |
| **TC-CUST-03** | Extra Pricing Persistence | Force-close the app and reopen. Open customer editor for "Customer B". | TAJA extra displays `₹0.10`, GOLD displays `₹0.20` intact. | [ ] |
| **TC-CUST-04** | Independent Customer Pricing | Create "Customer C". Check extra prices. | All extra prices for Customer C are `₹0.00`; Customer B's settings have zero effect on Customer C. | [ ] |

---

### PHASE 3: MASTER DATA — PRODUCTS & CRATE NORMALIZATION

| Test ID | Test Scenario | Step-by-Step Procedure | Expected Result | Status |
|:---:|---|---|---|:---:|
| **TC-PROD-01** | Distributor Product Rates | Navigate to Products. View Amrit TAJA (24 pkt/crate). | Purchase rate displays `₹27.645/pkt` (Crate ₹663.48), Selling rate displays `₹27.90/pkt`. | [ ] |
| **TC-PROD-02** | Custom Distributor Rate | Edit product selling rate to `₹28.10/pkt`. Save. | Rate updates in `/distributor_products/`. Other distributors' rates remain unaffected. | [ ] |
| **TC-PROD-03** | Crate Math Verification | Verify product list displays both per-packet and per-crate totals. | Crate price equals exact packet count multiplied by per-piece rate; no double multiplication. | [ ] |

---

### PHASE 4: DAILY ORDER ENTRY & CALCULATIONS

| Test ID | Test Scenario | Step-by-Step Procedure | Expected Result | Status |
|:---:|---|---|---|:---:|
| **TC-ORD-01** | Standard Order Entry | Orders -> **+ New Order**. Select Customer A (₹0 extra). Select TAJA 24 pkts (1 crate). Shift: Morning. | Line item shows Rate: ₹27.90, Total: ₹669.60. Order saves successfully. | [ ] |
| **TC-ORD-02** | Extra Price Auto-Apply | New Order for Customer B (TAJA extra ₹0.10). Select TAJA 24 pkts. | Effective rate automatically calculates to **₹28.00** (₹27.90 + ₹0.10). Total = ₹672.00. | [ ] |
| **TC-ORD-03** | Multiple Line Items | Add TAJA 24 pkts (₹28.00) + GOLD 12 pkts (₹32.00). | Grand Total = (24 × 28.00) + (12 × 32.00) = ₹672.00 + ₹384.00 = ₹1,056.00. | [ ] |
| **TC-ORD-04** | Atomic Ledger Commit | Check Customer B balance after TC-ORD-03. | Customer B balance increases by exact order total (₹1,056.00); ledger entry recorded. | [ ] |
| **TC-ORD-05** | Order In-Place Edit | Tap **Edit** on order TC-ORD-01. Increase quantity to 48 pkts. Save. *(Subject to CRIT-01 remediation)* | Order updates on Firestore; customer balance updates to reflect new total; changes persist across restarts. | [ ] |

---

### PHASE 5: TEMPO SHEET & CRATE LOADING

| Test ID | Test Scenario | Step-by-Step Procedure | Expected Result | Status |
|:---:|---|---|---|:---:|
| **TC-TMPO-01** | Morning Shift Filter | Open Tempo Sheet. Select **Morning**. Enter 3 crates TAJA, 2 crates GOLD across customers. | Morning column displays exactly 5 crates. Evening orders are completely excluded. | [ ] |
| **TC-TMPO-02** | Evening Shift Filter | Select **Evening**. Enter 5 crates TAJA, 1 crate GOLD. | Evening column displays exactly 6 crates. Morning orders are completely excluded. | [ ] |
| **TC-TMPO-03** | All Shifts (Combined) | Select **All Shifts (Both)**. | Displays total 11 crates (5 Morning + 6 Evening); no customer duplicate rows. | [ ] |
| **TC-TMPO-04** | Dynamic Crate Divisor | Include product with packet size 12 and product with packet size 24. | Each product's crates are calculated using its own specific packet size; no hardcoded 24. | [ ] |
| **TC-TMPO-05** | Date Selector | Use the date picker to select yesterday's date. | Displays yesterday's finalized tempo sheet without altering today's active orders. | [ ] |

---

### PHASE 6: BILLING, PAYMENTS & JAMA / BAKI ACCOUNTING

| Test ID | Test Scenario | Step-by-Step Procedure | Expected Result | Status |
|:---:|---|---|---|:---:|
| **TC-FIN-01** | Add Jama (Payment Received) | Bills -> Select Customer B (Due: ₹1,056.00). Tap **+ Add Jama**. Enter ₹500.00 cash. | Remaining balance updates to ₹556.00 (`1,056.00 - 500.00`); payment doc added. | [ ] |
| **TC-FIN-02** | Full Payment | Tap **+ Add Jama** on Customer B. Enter remaining ₹556.00. | Remaining balance displays exact ₹0.00; status changes to Paid. | [ ] |
| **TC-FIN-03** | Add Baki (Debit Adjustment) | Select customer, tap **+ Add Baki**. Enter ₹200.00 reason "Old balance carryover". | Customer balance increases by ₹200.00; ledger entry logged as Baki. | [ ] |
| **TC-FIN-04** | Balance Invariant Check | Calculate Customer Balance: $Opening + TotalBaki - TotalJama$. | Computed balance matches displayed customer balance to the exact rupee and paisa. | [ ] |

---

### PHASE 7: PDF INVOICE EXPORT & PRINTING

| Test ID | Test Scenario | Step-by-Step Procedure | Expected Result | Status |
|:---:|---|---|---|:---:|
| **TC-PDF-01** | Android Bill Download | On an order card, tap **Download Bill**. | PDF file downloads to `/Download/Amrit/` or native downloads directory. | [ ] |
| **TC-PDF-02** | Layout & Margins | Open downloaded PDF in Adobe Acrobat / Drive PDF Viewer. | A4 page portrait; left/right margins balanced; header and footer visible. | [ ] |
| **TC-PDF-03** | Column Visibility | Inspect rightmost columns (Rate, Amount, Total). | All columns 100% visible; zero column clipping or truncation on right margin. | [ ] |
| **TC-PDF-04** | Gujarati Typography | Inspect Gujarati product names and distributor business notes. | Text is crisp, sharp, non-blurry; characters render without distortion or tofu boxes. | [ ] |

---

### PHASE 8: MULTI-DISTRIBUTOR DATA ISOLATION

| Test ID | Test Scenario | Step-by-Step Procedure | Expected Result | Status |
|:---:|---|---|---|:---:|
| **TC-SEC-01** | Cross-Distributor Read Isolation | Log in as Distributor 2. Inspect Customer, Order, and Tempo Sheet lists. | Zero data from Distributor 1 is visible; strictly Distributor 2 records load. | [ ] |
| **TC-SEC-02** | Cross-Distributor Write Rejection | Attempt to execute direct Firestore write targeting Distributor 1's customer ID using Distributor 2 token. | Firestore rejects with `permission-denied`; write fails completely. | [ ] |
| **TC-SEC-03** | Private Product Price Isolation | Distributor 1 sets TAJA to ₹28.50. Distributor 2 checks TAJA. | Distributor 2 sees their own rate (e.g. ₹27.90); no pricing leakage across accounts. | [ ] |

---

### PHASE 9: ANDROID FIELD STABILITY & NETWORK RESILIENCE

| Test ID | Test Scenario | Step-by-Step Procedure | Expected Result | Status |
|:---:|---|---|---|:---:|
| **TC-MOB-01** | Touch Event Responsiveness | Tap all card action buttons (Edit, Delete, Add Baki, Print) repeatedly. | Modals open smoothly on single tap; no double-tap required; no touch event dead-zones. | [ ] |
| **TC-MOB-02** | Keyboard Viewport Handling | Open Customer Editor modal; tap inside Address input to open Android software keyboard. | Viewport scrolls smoothly; keyboard does not obscure input fields or Save button. | [ ] |
| **TC-MOB-03** | Offline Order Caching | Turn on Airplane Mode (disconnect Wi-Fi & cellular). Create an order. | Order saved to local `OfflineDraftStore`; pending sync indicator appears; app does not crash. | [ ] |
| **TC-MOB-04** | Reconnection Sync | Turn off Airplane Mode (reconnect to internet). | Pending drafts sync to Firestore; order appears on cloud backend; no duplicates created. | [ ] |

---

## 3. FINAL SIGN-OFF PROTOCOL

- **Lead QA Engineer:** ___________________________  Date: ____________
- **Distributor Operations Lead:** ________________  Date: ____________
- **Deployment Authorization:** [ ] APPROVED FOR PILOT    [ ] REJECTED (Pending Fixes)
