# AMRIT MILK — STAGED IMPLEMENTATION PLAN
**Project:** Amrit Milk App  
**Architecture:** Offline-First Android / Firebase Spark ($0/month)  
**Date:** 2026-11-16  
**Document:** `AMRIT_IMPLEMENTATION_PLAN.md`  

---

## 1. Execution Overview & Staged Roadmap

To ensure zero downtime, strict data preservation, and regression-free delivery, modifications will proceed through the following ordered stages:

```
[Stage A: Audit & Root Cause Analysis] (COMPLETED)
                     |
                     v
[Stage B: Core Application Repair]
- S/B indicator styling & live reactivity
- Order normalization & dual-schema compatibility
- Daily report customer names & quantity calculation
- Orders dashboard active vs history classification
- Baki/Jama financial invariant validation
                     |
                     v
[Stage C: Public Self-Registration & Default Data Provisioning]
- Login screen "Create New Account" button restoration
- Registration modal with validation (name, mobile, email, password, route)
- Collision-resistant unique distributor ID allocator on Spark plan
- Recoverable registration state machine
- Automatic idempotent provisioning of 29 default customers
                     |
                     v
[Stage D: Android Offline-First Architecture & Sync Queue]
- OfflineDraftStore IndexedDB integration
- Auto-sync on network reconnect & manual sync trigger
- Local-first cache rendering with background sync
                     |
                     v
[Stage E: Multi-Tenant Security & Master Admin Restrictions]
- Firestore rules audit for self-registration
- Strict distributor isolation & financial lockdown on master admin
                     |
                     v
[Stage F: Interface Hardening & Admin UI Removal]
- Removal of admin portal navigation for distributors
- Route protection for administrative screens
                     |
                     v
[Stage G: Verification & Automated Test Suite]
- Genuine Firestore emulator test execution (all 258+ tests)
                     |
                     v
[Stage H: Android Build & Release Preparation]
- Build debug APK (`app-debug.apk`)
- Verify SHA-256 and v2 signatures
```

---

## 2. File-by-File Change Plan

### 2.1 File 1: `frontend/public/app.js` (and synchronized `android-app/app/src/main/assets/app.js`)

#### Stage B Changes (Application Repair):
1. **`normalizeOrdersCache(rawOrders)` (line 1714):**
   - Remove premature return `if (o.items) { alreadyStructured.push(o); return; }`.
   - Iterate through every order (both single and multi-item) and guarantee:
     - `o.date = o.date || o.order_date || ...`
     - `o.order_date = o.date`
     - `o.member_name = o.member_name || o.customer_name || 'Customer'`
     - `o.customer_name = o.member_name`
     - `o.quantity = computedTotalQty`
     - `o.amount = computedTotalAmt`
     - `o.total_amount = computedTotalAmt`
     - `o.grand_total = computedTotalAmt`
     - `o.items.forEach(...)` normalized item fields.
2. **`getCustomerDailyOrderStatus(memberId)` (line 2338):**
   - Check both `o.date === today` and `o.order_date === today`.
   - Inspect item multipliers (`morningMultiplier`, `eveningMultiplier`) and session strings.
3. **`renderSingleHomeCustomerCardHtml(m)` & `renderCustomers(container, header)` (lines 2488 & 7379):**
   - Unify S/B indicator styling:
     - Morning (સ): Green `#16A34A` when ordered, White border-slate-300 when no order.
     - Evening (બ): Blue `#2563EB` when ordered, White border-slate-300 when no order.
   - Fix color inversion on customer list screen.
4. **`renderViewOrders(container, header)` (line 5772):**
   - Active orders filter checks normalized `(o.date === todayDate || o.order_date === todayDate)`.
   - Calculate totals using normalized `o.total_amount` and `o.quantity`.
5. **`renderReports(container, header)` (line 8622):**
   - Display customer name using `o.member_name || o.customer_name`.
   - Display quantities using `o.quantity || o.totalQuantity`.
   - Display product names and amounts from normalized `o.items`.

#### Stage C Changes (Self-Registration):
1. **Login View UI (`renderAuthModalHtml` / login page):**
   - Add "Create New Account (નવું એકાઉન્ટ બનાવો)" button.
   - Render registration modal with fields: Distributor Name, Mobile Number, Email, Password, Confirm Password, Delivery Route.
2. **Registration Handler (`handleDistributorRegisterSubmit`):**
   - Create Firebase Auth account via `firebase.auth().createUserWithEmailAndPassword(email, password)`.
   - Allocate unique collision-resistant distributor ID (e.g., `DIST-XX` for new accounts via atomic Firestore check).
   - Create user profile in `/users/{authUser.uid}` with role `distributor`, status `active`, and allocated ID.
   - Trigger idempotent provisioning of the 29 verified default customers.
   - Handle network interruptions via recoverable state machine.

#### Stage F Changes (Admin UI Removal):
1. Ensure distributor home header and bottom nav do NOT display any admin portal options.
2. If `this.user.role !== 'veronic_admin'`, restrict navigation to `admin-portal`.

---

### 2.2 File 2: `firestore.rules` (Security Boundary)

1. **Self-Registration Rule Update:**
   - Allow an authenticated user (`request.auth.uid == userId`) to create their initial profile document under `/users/{userId}` if:
     - `request.resource.data.role == 'distributor'`
     - `request.resource.data.status == 'active'`
     - `request.resource.data.distributor_id` is a valid format and does NOT collide with existing master IDs.
2. **Preserve Master Admin Financial Lockdown:**
   - Maintain absolute denial of platform admin reads/writes to `orders`, `payments`, `customer_ledger`, `distributor_customers` financial fields, and `invoices`.

---

### 2.3 File 3: `security-correction/genuine_emulator_tests.js` (Test Suite)

1. Add comprehensive test cases covering:
   - Self-registration with valid credentials.
   - Rejection of self-registration attempting admin role or duplicate distributor ID.
   - Normalization of cloud orders with items array.
   - S/B indicator color tests (Morning = Green, Evening = Blue).
   - Daily report customer name and quantity rendering tests.
   - Orders dashboard active count and total revenue tests.

---

## 3. Success Verification Gates

| Gate | Description | Criteria |
| :---: | :--- | :--- |
| **Gate 1** | Codebase Audit & Data Inventory | `AMRIT_COMPLETE_ARCHITECTURE_AUDIT.md` completed |
| **Gate 2** | Root Cause Documentation | `AMRIT_ROOT_CAUSE_ANALYSIS.md` completed |
| **Gate 3** | Data Preservation Strategy | `AMRIT_DATA_PRESERVATION_AND_MIGRATION_PLAN.md` completed |
| **Gate 4** | Implementation Plan Approval | `AMRIT_IMPLEMENTATION_PLAN.md` completed |
| **Gate 5** | Bug Fixes (S/B, Reports, Dashboard) | Code applied & unit verified |
| **Gate 6** | Self-Registration & Provisioning | Public registration works without server cost |
| **Gate 7** | Emulator Test Suite | 100% pass across 260+ tests |
| **Gate 8** | Android APK Rebuild | Build succeeds, SHA-256 verified |
