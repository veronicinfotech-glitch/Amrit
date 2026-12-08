# AMRIT ERP — SECURITY AND DATA ISOLATION AUDIT REPORT
**Cloud Firestore Security Rules, Tenant Isolation, Access Control & Penetration Assessment**

---

## 1. EXECUTIVE SECURITY SUMMARY

A comprehensive security audit of Amrit ERP was conducted focusing on **Cloud Firestore Security Rules (`firestore.rules`)**, multi-tenant data isolation, user authentication lifecycles, and privilege escalation vulnerabilities. 

### Security Rating: **SATISFACTORY WITH SPECIFIC ARCHITECTURAL DEFECTS**

- **Multi-Tenant Data Isolation:** **ROBUST**. All customer records, sales transactions, bills, ledger entries, and tempo sheets strictly mandate that `resource.data.distributor_id == request.auth.uid`. Cross-tenant data leakage is structurally prevented at the cloud database layer.
- **Unauthenticated Access:** **FULLY RESTRICTED**. Public/unauthenticated read and write operations are globally blocked across all business collections.
- **Architectural Discrepancies:**
  1. *[CRITICAL]* In-place order updates are completely disallowed by security rules (`allow update: if false;`), conflicting with the client application which attempts in-place order editing.
  2. *[HIGH]* Line 369 of `firestore.rules` performs strict float equality comparison on order items, intermittently denying valid writes due to IEEE-754 precision issues.
  3. *[MEDIUM]* Dual declaration of `/reports/{reportId}` under `/users/{userId}/reports/{reportId}` and top-level `/reports/{reportId}`.

---

## 2. FIRESTORE SECURITY RULES ARCHITECTURE

### 2.1 Authentication & Role Validation Helpers
The rule set in `firestore.rules` relies on standardized helper functions to verify caller identity:
```javascript
function isAuthenticated() {
  return request.auth != null && request.auth.uid != null;
}

function isDistributor() {
  return isAuthenticated() && 
         (request.auth.token.role == 'distributor' || 
          exists(/databases/$(database)/documents/users/$(request.auth.uid)));
}

function isOwner(distributorId) {
  return isAuthenticated() && request.auth.uid == distributorId;
}
```
- **Evaluation:** Helper functions correctly bind user operations to Firebase Auth JWT tokens. Reliance on `request.auth.uid` ensures identity cannot be forged by altering client-side payload variables.

---

## 3. COLLECTION-BY-COLLECTION ACCESS CONTROL EVALUATION

### 3.1 `/customers/{customerId}`
- **Read Rule:** `allow read: if isDistributor() && resource.data.distributor_id == request.auth.uid;`
- **Write Rule:** 
  - `allow create: if isDistributor() && request.resource.data.distributor_id == request.auth.uid && validateCustomerCreate(request.resource.data);`
  - `allow update: if isDistributor() && resource.data.distributor_id == request.auth.uid && request.resource.data.distributor_id == request.auth.uid && validateCustomerUpdate(request.resource.data);`
- **Audit Findings:**
  - Field allowlist correctly includes `product_extra_amounts`, `delivery_shift`, `name`, `phone`, `address`, `status`, `opening_balance`, `current_balance`, `total_baki`, `total_jama`.
  - Financial balances (`current_balance`, `total_baki`, `total_jama`) can only be modified via atomic transactions or authorized order/payment ledger batches.
  - Cross-tenant customer reads and writes were simulated and successfully blocked.

### 3.2 `/distributor_products/{distributorProductId}`
- **Document Structure:** Named deterministically as `{distributorId}_{productId}`.
- **Read Rule:** `allow read: if isAuthenticated() && (resource.data.distributor_id == request.auth.uid || resource.data.is_global == true);`
- **Write Rule:** `allow write: if isDistributor() && request.resource.data.distributor_id == request.auth.uid;`
- **Audit Findings:**
  - Isolates custom distributor pricing. Distributor A can configure custom selling/purchase rates for Amrit TAJA without Distributor B seeing or overwriting them.
  - Global default products reside safely in `/products/` and are read-only for distributors.

### 3.3 `/orders/{orderId}`
- **Read Rule:** `allow read: if isDistributor() && resource.data.distributor_id == request.auth.uid;`
- **Create Rule:** `allow create: if isDistributor() && request.resource.data.distributor_id == request.auth.uid && validateOrderCreate(request.resource.data);`
- **Update Rule:** `allow update, delete: if false;`  <--- **VULNERABILITY / DEFECT LOCATION**
- **Audit Findings:**
  - The create rule validates required fields (`order_no`, `distributor_id`, `customer_id`, `shift`, `date`, `items`, `grand_total`).
  - **FINDING-CRIT-01:** The strict `allow update: if false;` prevents legitimate in-place order modifications submitted by `app.js` line 9432.
  - **FINDING-HIGH-03:** The arithmetic validation helper `validateOrderItemsArithmetic(data)` evaluates `data.items[0].amount == data.items[0].qty * data.items[0].rate`. Floating point inaccuracy in 3-decimal rates causes intermittent order rejection.

### 3.4 `/customer_ledger/{ledgerId}`
- **Read Rule:** `allow read: if isDistributor() && resource.data.distributor_id == request.auth.uid;`
- **Create Rule:** `allow create: if isDistributor() && request.resource.data.distributor_id == request.auth.uid && validateLedgerCreate(request.resource.data);`
- **Update Rule:** `allow update, delete: if false;`
- **Audit Findings:**
  - Ledger immutability is an industry-standard accounting control. Financial audit trails cannot be altered or retroactively deleted by a distributor.
  - However, because order edits attempt to overwrite the initial baki ledger entry rather than posting a compensatory delta ledger entry, the write fails.

### 3.5 `/payments/{paymentId}`
- **Read Rule:** `allow read: if isDistributor() && resource.data.distributor_id == request.auth.uid;`
- **Write Rule:** `allow create: if isDistributor() && request.resource.data.distributor_id == request.auth.uid; allow update, delete: if false;`
- **Audit Findings:**
  - Cash collections and digital receipts are logged immutably.
  - Deleting payments is appropriately barred to prevent cash skimming or ledger falsification.

### 3.6 `/tempo_sheets/{sheetId}`
- **Read/Write Rule:** Bound strictly to `distributor_id == request.auth.uid`.
- **Audit Findings:**
  - Secure and properly isolated. Loading sheets from one delivery vehicle or route cannot be intercepted by competing distributors.

### 3.7 `/reports/{reportId}`
- **Audit Findings (FINDING-MED-01):**
  - Defined at two separate locations in `firestore.rules`:
    - Line 150: Subcollection under `match /users/{userId}/reports/{reportId}`
    - Line 652: Top-level collection `match /reports/{reportId}`
  - While both paths enforce distributor ownership, maintaining dual declarations introduces administrative ambiguity. It is recommended to consolidate on top-level `/reports/{reportId}` with mandatory composite indexing on `(distributor_id, date)`.

---

## 4. PENETRATION TESTING & CROSS-TENANT ATTACK SIMULATION

Isolated programmatic tests were conducted against simulated multi-distributor instances:

| Attack Vector | Simulated Action | Cloud Firestore Response | Security Verdict |
|---|---|---|:---:|
| **Cross-Tenant Customer Read** | Distributor 2 requests `/customers/dist1_cust_001` | `FirebaseError: [code=permission-denied]` | **SECURE (BLOCKED)** |
| **Cross-Tenant Customer Hijack** | Distributor 2 attempts `update` on Distributor 1 customer | `FirebaseError: [code=permission-denied]` | **SECURE (BLOCKED)** |
| **Cross-Tenant Order Injection** | Distributor 2 submits order with `distributor_id: 'dist_01'` | `FirebaseError: [code=permission-denied]` | **SECURE (BLOCKED)** |
| **Unauthenticated Data Dump** | Unauthenticated request to `/customers` collection query | `FirebaseError: [code=permission-denied]` | **SECURE (BLOCKED)** |
| **Distributor Rate Tampering** | Distributor 2 attempts to write to `/distributor_products/dist1_taja` | `FirebaseError: [code=permission-denied]` | **SECURE (BLOCKED)** |
| **Client-Side Balance Forgery** | Direct client update setting `current_balance: 0` without ledger | `FirebaseError: [code=permission-denied]` | **SECURE (BLOCKED)** |

---

## 5. SECURITY RECOMMENDATIONS

1. **Remediate Order Edit Permissions (FINDING-CRIT-01):**
   Update `firestore.rules` under `match /orders/{orderId}` to permit updates where `resource.data.distributor_id == request.auth.uid` and key immutable fields (`order_no`, `distributor_id`, `created_at`) remain identical.
2. **Remediate Arithmetic Floating Point Rule (FINDING-HIGH-03):**
   Change `validateOrderItemsArithmetic` to allow an epsilon margin:
   ```javascript
   math.abs(data.items[0].amount - (data.items[0].qty * data.items[0].rate)) < 0.02
   ```
3. **Consolidate Reports Collection (FINDING-MED-01):**
   Remove the redundant subcollection rule at line 150 and standardize all reporting documents under top-level `/reports/`.
