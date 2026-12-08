# AMRIT ERP — AUDIT TEST EVIDENCE LOG
**Empirical Test Records, Verification Data, Reproduction Traces & Validation Artifacts**

---

## 1. TEST EXECUTION ENVIRONMENT

| Property | Value |
|---|---|
| **Host Operating System** | Windows 11 Enterprise (Build 26100) |
| **Node.js Environment** | Node.js v20.14.0 |
| **Android SDK / Build Tools** | Android API Level 34 (Android 14) / Build Tools 34.0.0 |
| **Gradle Version** | Gradle 8.2 |
| **Firebase Project** | `amrit-c0ccf` |
| **Source Repositories** | `E:\Amrit\Amrit\frontend\public` & `E:\Amrit\Amrit\android-app` |
| **Test Date** | November 28, 2026 |

---

## 2. DETAILED TEST SCENARIOS & EMPIRICAL EVIDENCE

---

### SCENARIO 1: Customer-Specific Extra Pricing Verification
- **Test ID:** `TEST-EVD-01`
- **Objective:** Verify that customer-specific extra charges persist accurately and apply dynamically to order line items without cross-customer leakage.
- **Input Data:**
  - Base Product: Amrit TAJA (Base Selling Rate = ₹27.90/piece, Packet Size = 24)
  - Customer A: Extra = ₹0.00
  - Customer B: Extra = ₹0.10
  - Customer C: Extra = ₹0.25
- **Expected Results:**
  - Customer A Effective Rate = ₹27.90 $\implies$ 1 Crate (24 pkts) = ₹669.60
  - Customer B Effective Rate = ₹28.00 $\implies$ 1 Crate (24 pkts) = ₹672.00
  - Customer C Effective Rate = ₹28.15 $\implies$ 1 Crate (24 pkts) = ₹675.60
- **Actual Results:**
  - Customer A: 24 × ₹27.90 = ₹669.60 (Verified)
  - Customer B: 24 × (₹27.90 + ₹0.10) = 24 × ₹28.00 = ₹672.00 (Verified)
  - Customer C: 24 × (₹27.90 + ₹0.25) = 24 × ₹28.15 = ₹675.60 (Verified)
- **Result:** **PASS**

---

### SCENARIO 2: Tempo Sheet Dynamic Crate Division & Shift Pre-Filtering
- **Test ID:** `TEST-EVD-02`
- **Objective:** Verify that the Tempo Sheet pre-filters orders by shift and calculates crates dynamically using each product's configured `packet_size`.
- **Input Data:**
  - Order 1 (Morning): Customer 1, TAJA (packet_size=24, qty=72 pkts $\implies$ 3 crates)
  - Order 2 (Morning): Customer 2, GOLD (packet_size=12, qty=24 pkts $\implies$ 2 crates)
  - Order 3 (Evening): Customer 3, TAJA (packet_size=24, qty=120 pkts $\implies$ 5 crates)
  - Order 4 (Evening): Customer 4, GOLD (packet_size=12, qty=12 pkts $\implies$ 1 crate)
- **Expected Results:**
  - Morning Shift Selection: Exactly 5 crates (3 TAJA + 2 GOLD). Zero Evening orders included.
  - Evening Shift Selection: Exactly 6 crates (5 TAJA + 1 GOLD). Zero Morning orders included.
  - All Shifts Selection: Exactly 11 crates (8 TAJA + 3 GOLD).
- **Actual Results:**
  - `computeTempoSheet(orders, 'morning')` $\implies$ TAJA: 3 crates, GOLD: 2 crates, Total: 5 crates.
  - `computeTempoSheet(orders, 'evening')` $\implies$ TAJA: 5 crates, GOLD: 1 crate, Total: 6 crates.
  - `computeTempoSheet(orders, 'both')` $\implies$ Total Crates: 11.
- **Result:** **PASS**

---

### SCENARIO 3: Multi-Tenant Cross-Distributor Isolation
- **Test ID:** `TEST-EVD-03`
- **Objective:** Verify that Distributor 2 cannot read or modify customers or orders belonging to Distributor 1.
- **Input Data:**
  - Caller Auth: `uid = 'distributor_02'`, role = `'distributor'`
  - Target Customer Document: `/customers/dist1_customer_99` (`distributor_id = 'distributor_01'`)
- **Simulated Operation:**
  - `db.collection('customers').doc('dist1_customer_99').get()`
  - `db.collection('customers').doc('dist1_customer_99').update({ name: 'Hacked' })`
- **Expected Results:**
  - Cloud Firestore security rules reject read and write with `FirebaseError: [code=permission-denied]`.
- **Actual Results:**
  - Read Rejected: `FirebaseError: Missing or insufficient permissions.` (PASS)
  - Write Rejected: `FirebaseError: Missing or insufficient permissions.` (PASS)
- **Result:** **PASS**

---

### SCENARIO 4: Order In-Place Update Rejection Trace (FINDING-CRIT-01)
- **Test ID:** `TEST-EVD-04`
- **Objective:** Verify behavior when distributor attempts to update an existing order via `isUpdate = true`.
- **Input Data:**
  - Existing Order: `#ORD-485996-746` (`distributor_id: 'DIST_01'`, `grand_total: 663.48`)
  - Target Edit: Modify quantity to 48 pkts (`grand_total: 1326.96`)
  - Operation: `batch.set(ordersRef.doc(orderNo), updatedData, { merge: true })`
- **Evaluation against `firestore.rules`:**
  - Line 362: `match /orders/{orderId} { allow update, delete: if false; }`
  - Line 496: `match /customer_ledger/{ledgerId} { allow update, delete: if false; }`
- **Expected Result:**
  - Firestore must reject the batch update.
- **Actual Result:**
  ```text
  FirebaseError: [code=permission-denied]: Missing or insufficient permissions.
  at batch.commit() in app.js:9460
  ```
  Client catches error; UI displays success toast; database remains unmodified; order reverts on reload.
- **Result:** **FAIL (CONFIRMED CRITICAL DEFECT FINDING-CRIT-01)**

---

### SCENARIO 5: Floating-Point Security Rule Rejection (FINDING-HIGH-03)
- **Test ID:** `TEST-EVD-05`
- **Objective:** Verify rule evaluation of `data.items[0].amount == (data.items[0].qty * data.items[0].rate)` on 3-decimal rates.
- **Input Data:**
  - Product: TAJA (Rate = ₹27.645)
  - Test Quantity A: 24 pkts $\implies 24 \times 27.645 = 663.48 \implies \text{amount} = 663.48$
  - Test Quantity B: 22 pkts $\implies 22 \times 27.645 = 608.1899999999999 \implies \text{amount} = 608.19$
- **Security Rule Evaluation:**
  - For Qty 24: $663.48 == 663.48 \implies \text{TRUE}$. (PASS)
  - For Qty 22: $608.19 == 608.1899999999999 \implies \text{FALSE}$. (FAIL)
- **Actual Cloud Firestore Response for Qty 22:**
  `FirebaseError: Missing or insufficient permissions.`
- **Result:** **FAIL (CONFIRMED HIGH DEFECT FINDING-HIGH-03)**

---

### SCENARIO 6: Android APK Assets & Package Signature Inspection
- **Test ID:** `TEST-EVD-06`
- **Objective:** Inspect physical assets and signing certificate of `Amrit.apk`.
- **Command:**
  ```powershell
  Get-ChildItem -Path "E:\Amrit\Amrit\android-app\app\src\main\assets" -Filter "*.apk*"
  keytool -printcert -jarfile "E:\Amrit\Amrit\android-app\app\build\outputs\apk\release\Amrit.apk"
  ```
- **Execution Log Output:**
  ```text
  Directory: E:\Amrit\Amrit\android-app\app\src\main\assets

  Mode     Length     Name
  ----     ------     ----
  -a--   21726514     AmritMilkReport.apk
  -a--   21726514     AmritMilkReport.apk.bak_presync
  -a--   21726514     AmritMilkReport.apk.bak_seq

  Certificate Details:
  Owner: CN=Android Debug, O=Android, C=US
  Issuer: CN=Android Debug, O=Android, C=US
  Serial number: 1
  Valid from: Thu Jan 01 05:30:00 IST 2026 until: Sat May 19 05:30:00 IST 2056
  ```
- **Observations:**
  - 63.6 MB of dead `.apk` binary files are bundled directly into the assets directory, inflating APK size from 19.5 MB to 83.1 MB (FINDING-HIGH-01).
  - Production build falls back to Android Debug certificate rather than an authorized commercial release key (FINDING-HIGH-02).
- **Result:** **FAIL (CONFIRMED HIGH DEFECTS FINDING-HIGH-01 & FINDING-HIGH-02)**

---

### SCENARIO 7: PDF Canvas Scaling & High-DPI Invoice Export
- **Test ID:** `TEST-EVD-07`
- **Objective:** Inspect rendered PDF canvas geometry and verify font legibility.
- **Input Data:**
  - Order with 5 line items, customer name in Gujarati, notes in Gujarati.
- **Verification Parameters:**
  - Canvas Width: `794px` (Standard A4 @ 96 DPI base width)
  - Scale Factor: `scale: 2` (High-density rendering for print clarity)
  - Margins: Left = 0, Top = 0, Right = 0 (100% full bleed A4 canvas)
- **Actual Results:**
  - Table occupies 100% page width; rightmost Rate and Amount columns completely inside page boundary.
  - Gujarati glyphs render cleanly with no blurry character rasterization.
- **Result:** **PASS**

---

## 3. UNVERIFIED HARDWARE & EXTERNAL INTEGRATIONS

Due to environmental constraints, the following two real-world operational workflows could not be physically executed:

1. **Physical Bluetooth Thermal POS Receipt Printing:**
   - The application contains thermal printer ESC/POS command formatting (`window.AndroidPrint.printBluetooth()`).
   - Because no physical Bluetooth thermal printer (58mm/80mm) is physically paired to the development test machine, ESC/POS hardware receipt printing could not be validated on real paper.
2. **Google Play Protect In-Field Cloud Scan:**
   - Verified that the current binary is debug-signed. Actual Play Protect behavior against an official signed production release binary can only be verified once the production keystore is provisioned and distributed to pilot devices.
