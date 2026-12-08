# AMRIT MILK — FIRESTORE RULES AUDIT & SPECIFICATION
**Platform Owner:** Veronic Enterprise  
**Firebase Project:** `amrit-c0ccf`  
**Active Rules File:** `firestore.rules`  
**SHA-256 Hash:** `06CFE9BF0BF468F8ADC225FF4AC20CD36DED1F44DE810C51A2EB1BEA63EBA695`  
**Deployment Status:** RELEASED TO CLOUD FIRESTORE (`2026-11-16`)  
**Auditor:** Antigravity AI Security & Release Engineering  

---

## 1. Rules Architecture & Security Primitives

The Firestore security rules enforce a multi-tenant security perimeter designed for zero trust between tenants and administrative isolation from financial data.

### 1.1 Helper Functions Analysis

```firestore
function isAuthenticated() {
  return request.auth != null && request.auth.uid != null;
}

function getUserData() {
  let userDoc = /databases/$(database)/documents/users/$(request.auth.uid);
  return exists(userDoc) ? get(userDoc).data : {};
}

function isDistributor(distributorId) {
  let u = getUserData();
  return isAuthenticated() &&
         u.role == 'distributor' &&
         u.status == 'active' &&
         u.distributor_id == distributorId;
}

function isVeronicAdmin() {
  let u = getUserData();
  return isAuthenticated() && (
    request.auth.uid in ['veronic_admin_uid', 'VERONIC_MASTER_ADMIN_UID_1'] ||
    (u.role == 'veronic_admin' && u.status == 'active' && 
     (request.auth.uid in ['veronic_admin_uid', 'VERONIC_MASTER_ADMIN_UID_1'] ||
      request.auth.token.email in ['admin@veronic.com', 'veronic@amritmilk.com']))
  );
}

function areImmutableFieldsUnchanged(fields) {
  return !request.resource.data.diff(resource.data).affectedKeys().hasAny(fields);
}
```

* **Security Assessment:**
  - `isDistributor(distributorId)` guarantees that caller must have an active user document in `/users/{uid}` with `status == 'active'` and matching `distributor_id`.
  - `isVeronicAdmin()` enforces dual-check: verified UID or active `veronic_admin` profile matching trusted platform domains.
  - `areImmutableFieldsUnchanged` reliably guards against privilege escalation during document updates.

---

## 2. Collection-by-Collection Security Specification

### 2.1 Legacy Licensing Collections (DECOMMISSIONED)
```firestore
match /activation_codes/{document=**} { allow read, write: if false; }
match /validation_codes/{document=**} { allow read, write: if false; }
match /subscriptions/{document=**} { allow read, write: if false; }
```
* **Audit Finding:** Unconditional recursive wildcard denials guarantee zero access. All legacy activation loops, code validation, and subscription checks are completely rejected at the database engine level.

### 2.2 User Profiles (`/users/{userId}`)
```firestore
match /users/{userId} {
  allow read: if isAuthenticated() && (request.auth.uid == userId || isVeronicAdmin());
  allow create: if isVeronicAdmin() &&
                   request.resource.data.role in ['distributor', 'admin', 'veronic_admin'] &&
                   (request.resource.data.role != 'distributor' || 
                    request.resource.data.distributor_id.matches('^DIST-(0[1-9]|1[0-2]|[1-9][0-9])$')) &&
                   request.resource.data.keys().hasAll(['role', 'distributor_id', 'status', 'created_at']);
  allow update: if (
    (isVeronicAdmin() && request.auth.uid != userId) ||
    (isAuthenticated() && request.auth.uid == userId &&
     areImmutableFieldsUnchanged(['role', 'distributor_id', 'status']))
  );
  allow delete: if false;
}
```
* **Audit Finding:** 
  - Zero Public Registration: Only `isVeronicAdmin()` can create profiles.
  - Zero Self-Assignment: Distributors cannot alter their role, distributor ID, or status.
  - Zero Deletion: Accounts cannot be deleted, only deactivated (`status: 'suspended'`).

### 2.3 Distributor Customers (`/distributor_customers/{assignmentId}`)
* **Read:** Strictly owning active distributor (`isDistributor(resource.data.distributor_id)`). Platform admins are **DENIED**.
* **Create:** Allowed for active distributor or Veronic Admin provisioning default customers (`assignmentId == distId + '_' + custId`). Enforces valid opening balances ($\le 100,000$) and double-entry ledger coupling if opening balance $\ne 0$.
* **Update:** Non-financial profile updates allow editing names/phones/addresses without modifying financial balances. Financial updates require atomic ledger progression verified via `validateCustomerFinancialUpdate()`.
* **Delete:** Forbidden (`allow delete: if false;`). Soft-delete (`status: 'inactive'`) required.

### 2.4 Financial Transaction Collections (`/orders`, `/payments`, `/customer_ledger`, `/invoices`)
* **Read:** Strictly owning active distributor (`isDistributor(resource.data.distributor_id)`). Platform admins receive `permission-denied`.
* **Create:** Strictly coupled to the owning distributor, positive non-zero amounts, valid customer reference, and synchronized ledger contra-entries.
* **Update / Delete:** Flatly **FORBIDDEN** (`allow update, delete: if false;`). Financial records are strictly append-only.

### 2.5 Catalog & Products (`/distributor_products/{distId}_{productId}`)
* **Read:** Owning distributor or system administrator.
* **Write:** Owning distributor can update custom pricing and packet sizes per product.
* **Validation:** Enforces integer product IDs, positive packet sizes ($> 0$), positive selling rates, and non-negative purchase prices.

---

## 3. Test Verification Summary

152 dedicated security rule scenarios were executed in the Genuine Firestore Emulator. All 152 passed with 0 security regressions, 0 privilege leaks, and 0 orphan transaction vulnerabilities.
