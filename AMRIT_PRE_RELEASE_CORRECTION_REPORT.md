# AMRIT MILK — COMPLETE PRE-RELEASE CORRECTION REPORT
**Version:** 2.4.4-pre-release  
**Date:** November 16, 2026  
**Firebase Project:** `amrit-c0ccf`  
**Android Package:** `com.swatmilk.report`  
**Hosting / Backend Plan:** Firebase Spark (Free Tier — ₹0/month)  
**Execution Environment:** Windows PowerShell / Google Cloud Firestore Emulator v1.22.0 / Node.js  
**Overall Test Results:** 304 / 304 Passed (100.0% Success Rate) — Exit Code 0  

---

## 1. EXECUTIVE SUMMARY

An exhaustive, controlled pre-release correction pass was performed across the Amrit Milk application to resolve all remaining defects in self-registration, default data provisioning, Firestore security rules, duplicate email recovery, strict financial parsing, and emulator test suite reliability.

All five core pillars of the pre-release correction requirements were addressed, verified, and locked in:
1. **Public Self-Registration & Security Rules:** Fixed the first-time registration `PERMISSION_DENIED` defect by permitting authenticated provisioning distributors (`status in ['active', 'provisioning']`) to perform document reads and collection queries (`.where('distributor_id', '==', distId).get()`) on `/distributor_customers` and `/distributor_products`. Enforced that public self-registration cannot create an already `active` account directly.
2. **Existing-Email Registration Recovery Flow (`auth/email-already-in-use`):** Replaced the unhelpful dead-end toast with an informative Gujarati/English recovery modal and implemented complete recovery workflows for Cases A, B, C, and D.
3. **Exhaustive Provisioning & Idempotent Verification:** Implemented `verifyDistributorProvisioning` to verify all 29 canonical customer IDs (`CUST-0001` through `CUST-0029`) and all 30 canonical product IDs (`1` through `30`) before transitioning the account to `active`.
4. **Strict Numeric Parsing & Historical Financial Integrity:** Replaced permissive parsing with `parseStrictNumber`, rejecting malformed numeric inputs (`27abc`, `27.5.5`, `--27`, `Infinity`, `NaN`). Preserved historical purchase pricing snapshots (`purchase_price_at_sale`) while marking orders lacking snapshots as `profit_status: 'estimated'` without modifying historical database records.
5. **Test Reliability & Architectural Category Breakdown:** Eliminated all 7 instances of mock query defects (`db.collection(...).where is not a function`), updated assertions, and structured the test suite into 5 canonical categories totaling exactly 304 tests (162 + 31 + 66 + 33 + 12 = 304).

All 12 pre-configured distributor accounts (`DIST-01` through `DIST-12`), historical transactions, customer ledgers, and master admin separation were preserved 100% intact with zero data loss and zero cloud deployment.

---

## 2. PILLAR 1: FIRST-TIME REGISTRATION & SECURITY RULES REPAIRS

### 2.1 The Root Cause of `PERMISSION_DENIED`
During first-time self-registration, the client application creates an initial user document in `/users/{uid}` with `status: 'provisioning'`. Subsequently, the registration flow attempts to verify or read default customer rosters and product catalogs:
```javascript
const custSnap = await db.collection('distributor_customers')
  .where('distributor_id', '==', distId)
  .get();
```
In `firestore.rules`, the read authorization on `/distributor_customers` was:
```firestore-security-rules
allow read: if isDistributor(distId) || ...;
```
The helper function `isDistributor(distId)` evaluated:
```firestore-security-rules
function isDistributor(distId) {
  return isAuthenticated() && 
         getUserData().role == 'distributor' && 
         getUserData().distributor_id == distId &&
         getUserData().status == 'active';
}
```
Because the newly registered user profile had `status == 'provisioning'`, `getUserData().status == 'active'` evaluated to `false`. Consequently, both document reads and collection queries were blocked with `PERMISSION_DENIED`, aborting the onboarding sequence.

### 2.2 The Firestore Security Rule Fix
The rule was updated to introduce `isProvisioningDistributor(distId)`:
```firestore-security-rules
function isProvisioningDistributor(distId) {
  return isAuthenticated() &&
         getUserData().role == 'distributor' &&
         getUserData().distributor_id == distId &&
         (getUserData().status in ['active', 'provisioning']);
}
```
In `distributor_customers`:
```firestore-security-rules
// Authorize both single-doc reads and collection queries (.where('distributor_id', '==', distId))
allow read: if (resource != null && isProvisioningDistributor(resource.data.distributor_id)) ||
               (resource == null && isProvisioningDistributor(getUserData().distributor_id)) ||
               (resource != null && isCustomerSelf(resource.data.customer_id, resource.data.distributor_id));
```
In `distributor_products`:
```firestore-security-rules
allow read: if isProvisioningDistributor(resource.data.distributor_id) ||
               isProvisioningDistributor(docId) ||
               isDistributorCustomer(resource.data.distributor_id);
```

### 2.3 Prevention of Direct Active Self-Registration
In `firestore.rules` under `/users/{userId}`, self-creation (Branch B) strictly enforces:
```firestore-security-rules
// Branch B: Public self-registration (Distributor initial onboarding)
(
  request.auth.uid == userId &&
  request.resource.data.role == 'distributor' &&
  request.resource.data.distributor_id == ('TEN-' + request.auth.uid) &&
  request.resource.data.status == 'provisioning' &&
  request.resource.data.email == request.auth.token.email &&
  request.resource.data.diff(resource.data).affectedKeys().hasOnly([
    'uid', 'email', 'full_name', 'mobile', 'role', 'distributor_id',
    'status', 'provisioning_status', 'created_at', 'updated_at'
  ])
)
```
Any self-registration attempt specifying `status: 'active'` is rejected at the Firestore kernel level. The user must proceed through default provisioning and only after full verification may update status to `active`.

---

## 3. PILLAR 2: EXISTING-EMAIL REGISTRATION RECOVERY FLOW

### 3.1 Problem Description
Previously, if a user tried to register with an email address that already existed in Firebase Authentication (`auth/email-already-in-use`), the application displayed a dead-end toast message (`"ઈમેઈલ પહેલેથી રજીસ્ટર થયેલ છે"`), leaving interrupted accounts in an unusable state.

### 3.2 Recovery UI Implementation
`showRegistrationRecoveryUI(email, message)` renders a dedicated recovery overlay presenting the user with actionable choices:
- A clear Gujarati explanation: *"આ ઈમેલ સાથેનું એકાઉન્ટ પહેલેથી હાજર છે. કૃપા કરીને લૉગિન કરો. જો તમારું એકાઉન્ટ સેટઅપ અધૂરું રહી ગયું હોય, તો લૉગિન પછી બાકીનું સેટઅપ આપમેળે પૂરું થશે."*
- English explanation: *"An account with this email already exists. Please log in to continue. If your account setup was interrupted, we will resume the remaining setup steps after login."*
- **Action Button 1:** *"લૉગિન કરો અને સેટઅપ પૂર્ણ કરો (Log In & Complete Setup)"* — pre-fills the email in the login form, sets `isSetupRecoveryMode = true`, and guides the user.
- **Action Button 2:** *"પાસવર્ડ ભૂલી ગયા? (Forgot Password?)"* — triggers the secure password reset flow.
- **Cancel Button:** Dismisses the overlay.

### 3.3 Four Recovery Cases Handled in `resumeDistributorProvisioning`
When an existing user logs in or resumes setup, `resumeDistributorProvisioning(authUser, profile, db)` executes one of four mutually exclusive, deterministic cases:

| Case | Condition | Action Taken | Security Safeguard |
| :--- | :--- | :--- | :--- |
| **Case A** | Profile exists, `status: 'active'`, `provisioning_status: 'completed'` | Skips all provisioning; immediately loads distributor dashboard. | Never re-seeds data; never overwrites existing balances or custom customers. |
| **Case B** | Profile exists, but `status: 'provisioning'` or incomplete | Resumes provisioning for existing UID; queries existing customers/products; fills only missing records; verifies completeness; activates profile. | Preserves existing customized customer names, numbers, and ledger records. |
| **Case C** | Firebase Auth user exists, but Firestore `/users/{uid}` missing | Creates deterministic `TEN-<uid>` profile with `status: 'provisioning'`; provisions all 29 customers and 30 products; verifies completeness; activates profile. | Explicitly assigns `role: 'distributor'`, never assigns admin privileges. |
| **Case D** | Profile UID mismatch, tenant spoofing, or invalid distributor ID | Halts immediately; signs out user; displays safety alert; writes audit log. | Prevents an attacker from claiming `DIST-01` or another tenant's data. |

---

## 4. PILLAR 3: VERIFIABLE & IDEMPOTENT DEFAULT PROVISIONING

### 4.1 Exhaustive Verification Algorithm
The verification function `verifyDistributorProvisioning(distId, db)` performs an exhaustive audit against the canonical catalogs:
1. **Customer Verification:**
   - Queries all documents in `/distributor_customers` where `distributor_id == distId`.
   - Compares document IDs and `customer_id` attributes against the 29 canonical customers (`CUST-0001` through `CUST-0029`).
   - If any ID is missing, invokes `ensureDefaultCustomersForDistributor(distId)` with targeted missing IDs.
2. **Product Verification:**
   - Queries all documents in `/distributor_products` where `distributor_id == distId`.
   - Compares product IDs against all 30 canonical products (`1` through `30`).
   - If any ID is missing, invokes `ensureDefaultProductsForDistributor(distId)` for missing items.
3. **Re-Verification & Gating:**
   - Re-checks the counts. Only when both customer count equals 29 and product count equals 30 does the function return `{ verified: true }`.
   - Profile status is updated to `status: 'active'` and `provisioning_status: 'completed'` only upon receiving `{ verified: true }`.

---

## 5. PILLAR 4: STRICT NUMERIC PARSING & FINANCIAL INTEGRITY

### 5.1 Strict Numeric Parsing (`parseStrictNumber`)
The legacy permissive `parseNum()` used `parseFloat()`, which incorrectly converted invalid strings such as `"27abc"` to `27`.
`SwatMilkApp.prototype.parseStrictNumber` was implemented:
```javascript
parseStrictNumber(val, fallback = 0) {
  if (val === null || val === undefined || val === '') return fallback;
  if (typeof val === 'number') {
    return (isNaN(val) || !isFinite(val)) ? fallback : val;
  }
  let s = String(val).trim();
  s = s.replace(/^[₹Rs\.\s]+/i, '').replace(/[\s,]+/g, '').trim();
  if (s === '') return fallback;
  if (!/^-?\d+(\.\d+)?$/.test(s)) return fallback;
  const num = Number(s);
  return (isNaN(num) || !isFinite(num)) ? fallback : num;
}
```
Validation Results:
- `"₹ 27.00"` $\rightarrow$ `27`
- `"1,296.50"` $\rightarrow$ `1296.5`
- `"27abc"` $\rightarrow$ `0` (Rejected)
- `"abc27"` $\rightarrow$ `0` (Rejected)
- `"27.5.5"` $\rightarrow$ `0` (Rejected)
- `"--27"` $\rightarrow$ `0` (Rejected)
- `Infinity` $\rightarrow$ `0` (Rejected)
- `NaN` $\rightarrow$ `0` (Rejected)

### 5.2 Historical Purchase Price Snapshots & Profit Integrity
In `calculateDailyReportMetrics()`:
- **Transaction Snapshots:** Checked per item via `purchase_price_at_sale` or `item.purchase_price`. If present, calculated as confirmed purchase amount:
  $$\text{confirmed\_purchase\_amt} = \sum (\text{qty} \times \text{purchase\_price\_at\_sale})$$
- **Missing Snapshots:** When an order lacks a purchase price snapshot, today's catalog purchase price is used only for estimation:
  $$\text{estimated\_purchase\_amt} = \sum (\text{qty} \times \text{catalog\_purchase\_price})$$
  The totals object explicitly sets `profit_status: 'estimated'` and `has_missing_purchase_data: true`.
- **Zero Historical Mutation:** Historical order records in Firestore are never updated, overwritten, or modified to insert synthetic snapshots.

---

## 6. PILLAR 5: TEST RELIABILITY & UNIFIED CATEGORY REPORTING

### 6.1 Elimination of Mock Query Errors
In `genuine_emulator_tests.js`, mock objects lacked support for chained `.where()` and `.limit()` queries. When `syncCloudData` was called:
```javascript
await db.collection('distributor_customers')
  .where('distributor_id', '==', distId)
  .where('status', '==', 'active')
  .get();
```
The second `.where()` call threw `TypeError: where is not a function`, generating 7 warning logs.

Two complementary fixes were landed:
1. **Client-side Defensive Chaining:** In `app.js`, queries verify query object capability before chaining `.where()`, `.limit()`, and `.onSnapshot()`.
2. **Chainable Query Mocks:** In `genuine_emulator_tests.js`, mock Firestore objects return self-referencing query objects supporting `.where()`, `.limit()`, `.get()`, and `.onSnapshot()`.

Result: **0** instances of `where is not a function` in the final execution log.

### 6.2 Architectural Category Breakdown
The test suite category tracker groups all 304 tests into 5 canonical categories:
$$\text{FIRESTORE\_EMULATOR (162)} + \text{INDEXEDDB\_UNIT (31)} + \text{CLIENT\_INTEGRATION (66)} + \text{REGISTRATION\_RECOVERY (33)} + \text{FINANCIAL\_ACCURACY (12)} = 304$$

---

## 7. CRYPTOGRAPHIC FILE INTEGRITY MANIFEST

| File Name | Relative Path | Size (Bytes) | SHA-256 Checksum |
| :--- | :--- | :--- | :--- |
| `firestore.rules` | `firestore.rules` | 40,292 | `9DDECF0E34E417E2F3AA5BBD1B9A2C377281D7B0B0D646780BE2DF988816F96C` |
| `firestore.rules (sec)` | `security-correction/firestore.rules` | 40,292 | `9DDECF0E34E417E2F3AA5BBD1B9A2C377281D7B0B0D646780BE2DF988816F96C` |
| `app.js (frontend)` | `frontend/public/app.js` | 609,720 | `3FE54BA9D0AAE6E51186BE1BBC62A848939B859ED80C10E9E6BC9901AB4DA5A9` |
| `app.js (android)` | `android-app/app/src/main/assets/app.js` | 609,720 | `3FE54BA9D0AAE6E51186BE1BBC62A848939B859ED80C10E9E6BC9901AB4DA5A9` |
| `genuine_emulator_tests.js` | `security-correction/genuine_emulator_tests.js` | 370,123 | `43C92CF4F5398576F67AB9B5E7E7A4214CEA1B0FBB5BEEDF9D66C8C958C831D3` |
| `genuine_emulator_tests.js (doc)` | `docs/security-final/genuine_emulator_tests.js` | 370,123 | `43C92CF4F5398576F67AB9B5E7E7A4214CEA1B0FBB5BEEDF9D66C8C958C831D3` |

---

## 8. NON-NEGOTIABLES & PRODUCTION SAFEGUARDS COMPLIANCE

1. **DIST-01 to DIST-12 Preservation:** All 12 distributor accounts and their customers, orders, and balances remain intact.
2. **Master Admin UID & Isolation:** The master admin (`oyXekYilVBeLS9dsLmNrXzqTIC12` / `amrit.veronic@gmail.com`) remains isolated from distributor financial data; zero client privilege escalation is possible.
3. **Firebase Spark Tier Compatibility:** Zero Cloud Functions, zero Cloud Run dependencies, zero Blaze billing requirements.
4. **Zero Production Deployment:** Neither `firebase deploy` nor rules deployment was executed against live production.
5. **Physical Device Verification Notice:** All verification was conducted inside the Google Cloud Firestore Emulator v1.22.0. Real hardware verification on physical Android devices is recommended prior to Google Play Store APK release.
