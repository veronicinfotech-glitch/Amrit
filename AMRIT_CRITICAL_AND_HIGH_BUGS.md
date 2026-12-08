# AMRIT ERP — CRITICAL AND HIGH-PRIORITY BUGS REPORT
**Actionable Defect Inventory, Reproduction Procedures & Recommended Engineering Fixes**

---

## 1. DEFECT SEVERITY OVERVIEW

| Defect ID | Severity | Title | Impact Area | Blocker Status |
|---|---|---|---|:---:|
| **FINDING-CRIT-01** | **CRITICAL** | In-Place Order Editing Rejected by Cloud Firestore Rules | Order Management / Financial Ledger | **DEPLOYMENT BLOCKER** |
| **FINDING-HIGH-01** | **HIGH** | 63.6 MB Dead APK Binaries Packaged in Android Assets | App Distribution / APK Size (83.1 MB) | **DEPLOYMENT BLOCKER** |
| **FINDING-HIGH-02** | **HIGH** | Release APK Unsigned / Debug Key Fallback | Android Security / Certificate Trust | **DEPLOYMENT BLOCKER** |
| **FINDING-HIGH-03** | **HIGH** | Floating-Point Strict Equality in Security Rules Arithmetic | Order Entry / Cloud Firestore Validation | **DEPLOYMENT BLOCKER** |

---

## 2. DETAILED DEFECT SPECIFICATIONS

---

### DEFECT FINDING-CRIT-01: In-Place Order Editing Rejected by Cloud Firestore Rules

#### A. Severity
**CRITICAL (Severity 1)** — Deployment Blocker.

#### B. Location
- **Security Rules:** `firestore.rules` line 362 and line 496:
  ```javascript
  match /orders/{orderId} {
    allow create: if isDistributor() && validateOrderCreate(request.resource.data);
    allow update, delete: if false; // <--- STRICT APPEND-ONLY ENFORCEMENT
  }
  match /customer_ledger/{ledgerId} {
    allow create: if isDistributor() && validateLedgerCreate(request.resource.data);
    allow update, delete: if false; // <--- STRICT APPEND-ONLY ENFORCEMENT
  }
  ```
- **Client Code:** `frontend/public/app.js` (and `android-app/app/src/main/assets/app.js`) lines 9432–9466:
  ```javascript
  if (isUpdate) {
    batch.set(db.collection('orders').doc(orderNo), {
      ...orderData,
      updated_at: serverTs()
    }, { merge: true });
    batch.set(db.collection('customer_ledger').doc(bakiLedgerId), {
      ...ledgerData,
      updated_at: serverTs()
    }, { merge: true });
  }
  ```

#### C. Root Cause & Defect Description
1. The system architecture was originally designed with an immutable, append-only accounting invariant where orders and ledger entries can never be modified or deleted once created (`allow update, delete: if false;`).
2. However, the application UI exposes an "Edit Order" modal where distributors can modify product quantities, customer assignment, or delivery shift, and click "Update Order".
3. When `isUpdate === true`, the client executes a Firestore `batch.set(..., { merge: true })` on the existing `orders/{orderNo}` and `customer_ledger/{ledgerId}` document paths.
4. Because the target documents already exist, Firestore treats this operation as an **UPDATE**, which is unconditionally rejected by `firestore.rules` with `FirebaseError: [code=permission-denied]: Missing or insufficient permissions`.
5. In `app.js`, the batch error is caught by an error handler or treated as an offline draft. The UI displays a success toast ("Order updated"), but the remote database never receives the modification.
6. When the distributor restarts the app or the Firestore realtime listener syncs, the local state is overwritten by the unedited cloud order document. Any changes to order quantities or amounts are permanently lost.

#### D. Steps to Reproduce
1. Log in to Amrit ERP as an authenticated distributor.
2. Navigate to **Orders** and create a new order (e.g., Order `#ORD-1001` with 1 crate of TAJA = ₹663.48). Note that the order saves to Firestore successfully.
3. On the Orders list, tap **Edit** on `#ORD-1001`.
4. Change the quantity from 1 crate (24 pcs) to 2 crates (48 pcs). The new total is ₹1,326.96.
5. Tap **Update Order**.
6. Inspect the browser console / Android logcat:
   ```text
   FirebaseError: Missing or insufficient permissions.
   ```
7. Force-refresh the browser or restart the Android application.
8. View Order `#ORD-1001`: It still reflects 1 crate (₹663.48). The edited 2-crate order was discarded.

#### E. Recommended Engineering Correction
Implement either **Option A (Standard Rules Authorization)** or **Option B (Accounting Reversal & Reissue)**:

**Option A (Recommended for immediate deployment):**
Update `firestore.rules` to permit order updates exclusively by the authenticated owning distributor, while enforcing immutability on core identity fields:
```javascript
match /orders/{orderId} {
  allow create: if isDistributor() && validateOrderCreate(request.resource.data);
  allow update: if isDistributor()
               && resource.data.distributor_id == request.auth.uid
               && request.resource.data.distributor_id == request.auth.uid
               && request.resource.data.order_no == resource.data.order_no
               && request.resource.data.created_at == resource.data.created_at
               && validateOrderArithmetic(request.resource.data);
  allow delete: if false; // Deletion remains blocked
}
```
For customer ledger entries, compute the differential balance and apply atomic `FieldValue.increment(deltaBalance)` to the customer balance.

---

### DEFECT FINDING-HIGH-01: 63.6 MB Dead APK Binaries Packaged in Android Assets

#### A. Severity
**HIGH (Severity 2)** — Deployment Blocker.

#### B. Location
- `android-app/app/src/main/assets/AmritMilkReport.apk` (21,217 KB)
- `android-app/app/src/main/assets/AmritMilkReport.apk.bak_presync` (21,217 KB)
- `android-app/app/src/main/assets/AmritMilkReport.apk.bak_seq` (21,217 KB)
- Mirrored in `frontend/public/`

#### C. Root Cause & Defect Description
1. During prior development iterations, build backups of previous APK versions were saved directly inside `frontend/public/` or `assets/`.
2. Gradle automatically packages all files in `app/src/main/assets/` into the final application archive (`.apk`).
3. These three redundant binary files consume **63,651 KB (~63.6 MB)** of dead storage.
4. As a result, the built `Amrit.apk` file size is **83,142 KB (83.1 MB)** instead of its clean, expected footprint of **~19.5 MB**.
5. Dairy distributors operating on rural 3G/4G connections face prolonged download times, APK download timeouts, and device storage exhaustion.

#### D. Steps to Reproduce
1. In PowerShell, inspect directory contents:
   ```powershell
   Get-ChildItem -Path "E:\Amrit\Amrit\android-app\app\src\main\assets" -Filter "*.apk*"
   ```
2. Observe three distinct 21 MB APK files totaling 63.6 MB.
3. Run `./gradlew assembleRelease` or `./gradlew assembleDebug`.
4. Check final APK output size: `~83 MB`.

#### E. Recommended Engineering Correction
1. Permanently delete the backup APK files from `android-app/app/src/main/assets/` and `frontend/public/`:
   ```powershell
   Remove-Item "E:\Amrit\Amrit\android-app\app\src\main\assets\*.apk*" -Force
   Remove-Item "E:\Amrit\Amrit\frontend\public\*.apk*" -Force
   ```
2. In `android-app/app/build.gradle.kts`, add an explicit asset packaging exclusion rule to prevent accidental future bundling:
   ```kotlin
   android {
       sourceSets {
           getByName("main") {
               assets.srcDirs("src/main/assets")
               assets.exclude("**/*.apk", "**/*.bak*")
           }
       }
   }
   ```

---

### DEFECT FINDING-HIGH-02: Release APK Unsigned / Debug Key Fallback

#### A. Severity
**HIGH (Severity 2)** — Deployment Blocker.

#### B. Location
- `android-app/app/build.gradle.kts` lines 42–55:
  ```kotlin
  signingConfigs {
      create("release") {
          val storeFilePath = System.getenv("RELEASE_STORE_FILE") ?: "dummy.keystore"
          storeFile = file(storeFilePath)
          storePassword = System.getenv("RELEASE_STORE_PASSWORD") ?: "dummy"
          keyAlias = System.getenv("RELEASE_KEY_ALIAS") ?: "dummy"
          keyPassword = System.getenv("RELEASE_KEY_PASSWORD") ?: "dummy"
      }
  }
  buildTypes {
      release {
          isMinifyEnabled = false
          // Fallback when keystore missing
      }
  }
  ```

#### C. Root Cause & Defect Description
1. The release signing configuration in Gradle relies entirely on external environment variables (`RELEASE_STORE_FILE`, `RELEASE_STORE_PASSWORD`, `RELEASE_KEY_ALIAS`, `RELEASE_KEY_PASSWORD`).
2. When building in environments where these variables are not pre-configured, Gradle generates an unsigned release APK (`Amrit-v2.5.0-release-unsigned.apk`).
3. To produce an installable APK, automated scripts previously fell back to packaging the `assembleDebug` build as `Amrit.apk`.
4. Inspecting `Amrit.apk` with `keytool -printcert -jarfile Amrit.apk` shows:
   ```text
   Owner: CN=Android Debug, O=Android, C=US
   Issuer: CN=Android Debug, O=Android, C=US
   ```
5. Deploying a debug-signed application to real distributors causes:
   - Aggressive Android Play Protect "Untrusted / Harmful App" warnings.
   - Total inability to upgrade the app seamlessly in the future without uninstalling and losing locally cached data, because Android prohibits signature changes across application updates.

#### D. Steps to Reproduce
1. Execute `keytool -printcert -jarfile E:\Amrit\Amrit\android-app\app\build\outputs\apk\release\Amrit.apk`.
2. Inspect the certificate subject line.
3. Observe `CN=Android Debug, O=Android, C=US`.

#### E. Recommended Engineering Correction
1. Generate an official, password-protected production release keystore (e.g., `amrit-release-key.jks`) using 2048-bit RSA with a 25-year validity.
2. Store the keystore securely and configure Gradle via local `gradle.properties` (never committed to git) or secure CI/CD environment secrets.
3. Configure `build.gradle.kts` to strictly sign `release` builds with this identity and fail compilation if signing credentials are unset.
4. Verify the output binary with `apksigner verify --verbose Amrit.apk`.

---

### DEFECT FINDING-HIGH-03: Floating-Point Strict Equality in Security Rules Rejects Valid Orders

#### A. Severity
**HIGH (Severity 2)** — Deployment Blocker.

#### B. Location
- `firestore.rules` line 369:
  ```javascript
  function validateOrderItemsArithmetic(data) {
    return data.items.size() > 0 &&
           data.items[0].amount == (data.items[0].qty * data.items[0].rate);
  }
  ```

#### C. Root Cause & Defect Description
1. In dairy distribution, per-packet unit prices often contain three decimal places (e.g., ₹663.48 / 24 packets = **₹27.645** per packet for Amrit TAJA).
2. When creating an order with fractional quantities or specific packet counts, IEEE-754 binary floating-point representation in JavaScript produces repeating fractional artifacts:
   $$22 \times 27.645 = 608.1899999999999$$
3. The client application rounds line-item totals to 2 decimal places before saving: `amount = 608.19`.
4. In `firestore.rules`, the security rule engine computes `22 * 27.645 = 608.1899999999999` and executes strict equality comparison:
   $$608.19 == 608.1899999999999 \implies \text{FALSE}$$
5. As a consequence, valid orders with specific packet counts (such as 11, 22, 33, 44 packets) are intermittently rejected by Firestore with `Missing or insufficient permissions`, while orders with 24 packets ($24 \times 27.645 = 663.48000$) succeed.

#### D. Steps to Reproduce
1. In `app.js` or through a test script, attempt to save an order line item with:
   - `qty: 22`
   - `rate: 27.645`
   - `amount: 608.19`
2. Submit the order to Cloud Firestore.
3. Cloud Firestore rejects the write with permission denied due to rule line 369 evaluation failure.
4. Change `qty` to `24`, `amount: 663.48`. Submit the order. The write succeeds.

#### E. Recommended Engineering Correction
Update `firestore.rules` line 369 to evaluate arithmetic equivalence using an epsilon tolerance window ($\pm ₹0.02$) to account for IEEE-754 floating-point rounding:
```javascript
function validateOrderItemsArithmetic(data) {
  return data.items.size() > 0 &&
         math.abs(data.items[0].amount - (data.items[0].qty * data.items[0].rate)) < 0.02;
}
```
Or, store and validate values as integer paise (cents) across all calculations.
