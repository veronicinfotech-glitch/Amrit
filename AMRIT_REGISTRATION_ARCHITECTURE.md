# AMRIT MILK — PUBLIC SELF-REGISTRATION & RECOVERABLE ONBOARDING ARCHITECTURE

**Project:** Amrit Milk App (`com.swatmilk.report`)  
**Firebase Project:** `amrit-c0ccf`  
**Platform:** Android / Web / Firebase Spark ($0/month)  
**Date:** 2026-11-16  

---

## 1. ARCHITECTURAL OVERVIEW

The Amrit Milk Public Self-Registration system provides a secure, zero-server-cost onboarding pipeline for new milk distributors. The entire process runs under the Firebase Spark plan, combining Firebase Authentication, client-side state orchestration, atomic/batched Firestore provisioning, and automated failure recovery.

```mermaid
sequenceDiagram
    autonumber
    actor Distributor as New Distributor
    participant App as Amrit Mobile App
    participant Auth as Firebase Auth
    participant FS as Cloud Firestore
    participant Local as IndexedDB

    Distributor->>App: Clicks "Create New Account"
    App->>Distributor: Displays Registration Form
    Distributor->>App: Submits Business & Auth Info
    App->>Auth: createUserWithEmailAndPassword()
    Auth-->>App: authUser (UID)
    Note over App: Computes Tenant ID: TEN-{uid}
    App->>FS: Create /users/{uid} (status: 'provisioning')
    App->>FS: Batch Seed 29 Default Customers (Balance = 0)
    App->>FS: Batch Seed 30 Default Products
    App->>FS: Update /users/{uid} (status: 'active', provisioning: 'completed')
    App->>Local: Initialize Local Master Stores
    App->>Distributor: Directs to Customer Dashboard
```

---

## 2. REGISTRATION SCREEN & CLIENT VALIDATION

The registration form is rendered by `renderRegisterScreen(viewport, header)` in `app.js` with client-side validation:

| Field | Validation Rule | Error Message / Enforcement |
|---|---|---|
| **Business Name** | Non-empty, $\ge 3$ characters | "Please enter a valid distributor/business name" |
| **Mobile Number** | Exact 10-digit Indian pattern `^[6-9]\d{9}$` | "Please enter a valid 10-digit Indian mobile number" |
| **Email Address** | Standard RFC 5322 email regex | "Please enter a valid email address" |
| **Delivery Route** | Non-empty string | "Please enter your primary delivery route" |
| **Password** | $\ge 6$ characters (Firebase minimum) | "Password must be at least 6 characters" |
| **Confirm Password** | Must match Password exactly | "Passwords do not match" |

---

## 3. STATE MACHINE & STEP-BY-STEP PROVISIONING

The registration engine `handlePublicRegistration()` executes through 5 distinct states:

```
[UNAUTHENTICATED]
      │
      ▼  createUserWithEmailAndPassword()
[AUTHENTICATED_UNPROVISIONED]
      │
      ▼  Write /users/{uid} with status='provisioning'
[PROVISIONING_STARTED]
      │
      ├──▶ Seed 29 Gujarati Customers (₹0 Balance)
      │
      ├──▶ Seed 30 Canonical Products
      │
      ▼  Update /users/{uid} with status='active'
[ACTIVE_DISTRIBUTOR]
```

### Profile Document Specification (`/users/{uid}`)
```json
{
  "uid": "oyXekYilVBeLS9dsLmNrXzqTIC12",
  "email": "distributor@example.com",
  "business_name": "Shreeji Dairy",
  "mobile": "9825012345",
  "route": "Katargam Route A",
  "role": "distributor",
  "distributor_id": "TEN-oyXekYilVBeLS9dsLmNrXzqTIC12",
  "status": "active",
  "provisioning_status": "completed",
  "created_at": "2026-11-16T14:30:00.000Z",
  "updated_at": "2026-11-16T14:30:05.000Z"
}
```

---

## 4. AUTOMATIC FAILURE RECOVERY (IDEMPOTENT RESUME)

Network drops during customer or product batch writes can leave a profile partially provisioned. To guarantee fault tolerance without server intervention:

1. **Detection on Login:**
   In `handleLogin()`, immediately after Firebase Authentication succeeds:
   ```javascript
   if (uData.status === 'provisioning' || uData.provisioning_status !== 'completed') {
     console.warn('[Self-Registration] Account incomplete; resuming provisioning...');
     this.showNotification('Completing distributor setup, please wait...', 'info');
     await this.resumeDistributorProvisioning(authUser.uid, uData.distributor_id);
   }
   ```
2. **Idempotent Customer Seeding (`ensureDefaultCustomersForDistributor`):**
   Checks whether customers already exist in Firestore for that distributor. If records already exist, it skips duplication.
3. **Idempotent Product Seeding (`ensureDefaultProductsForDistributor`):**
   Queries the tenant's product catalogue. Missing canonical products are added; existing product customizations (such as custom rates or active flags) are strictly preserved.
4. **Final Activation:**
   Once both customer and product stores are verified, the profile status is atomically updated to `status: 'active'` and `provisioning_status: 'completed'`.

---

## 5. SPARK FREE PLAN COMPATIBILITY GUARANTEE

- **Zero Cloud Functions:** All state orchestration is handled within the client application.
- **Minimal Firestore Writes:** 1 user document + 29 customer documents + 30 product documents = 60 writes per registration.
- **Well within Free Quota:** Spark provides 20,000 document writes/day. Over 300 distributors can register in a single day at ₹0 cost.

---
*Certified by Principal Systems Architect.*
