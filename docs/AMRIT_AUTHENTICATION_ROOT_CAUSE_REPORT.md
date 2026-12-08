# AMRIT MILK — MASTER AUTHENTICATION, LICENSING & PRODUCT EDITING ROOT CAUSE AUDIT

**Project:** Amrit Milk Report  
**Company / Platform Owner:** Veronic  
**Firebase Project:** `amrit-c0ccf`  
**Android Package:** `com.swatmilk.report`  
**Date:** November 15, 2026  
**Auditor:** Antigravity DeepMind Agent  

---

## 1. Executive Summary

This source audit investigates the physical-device defects reported in the Amrit Milk distributor platform:
1. Repeated admin validation code screen during registration/login.
2. Missing Veronic licensing workflow & lack of Firestore-backed subscription enforcement.
3. Completely unresponsive Product Edit buttons in the Android application.
4. Firestore security rules gaps around subscription entitlements and licensing.

Every root cause has been traced to specific lines in the codebase without assumption or simulation.

---

## 2. Root Cause Tracing & Analysis

### 2.1 The Registration & Login State Machine Blocker
- **Relevant Files & Functions:**
  - `frontend/public/app.js` & `android-app/app/src/main/assets/app.js`:
    - `handleSignup()` (lines 4728–5048)
    - `handleLogin()` (lines 4483–4722)
    - `getUserSubscription()` (lines 6159–6272)
    - `hasActiveSubscription()` (line 6279)
    - `render()` (line 6040)
    - `renderActivationLockScreen()` (lines 5915–5985)
    - `verifyActivationCode()` (lines 3982–4040)
- **Detailed Findings:**
  1. **Two-Credential Disconnect:** The system requires two separate credentials:
     - *Distributor Activation Code:* Establishes distributor ownership (e.g., `DIST-01`).
     - *Veronic Subscription Validation Code:* Establishes account validity and licensing.
     Currently, `handleSignup()` only accepts the distributor activation code. The user profile is created with a distributor ID, but **no subscription entitlement is created in Cloud Firestore**.
  2. **LocalStorage Reliance for Subscription Guard:**
     In `render()`:
     ```javascript
     if (!this.hasActiveSubscription()) {
       this.renderActivationLockScreen(viewport, header);
       this.updateBottomNav();
       return;
     }
     ```
     `hasActiveSubscription()` calls `getUserSubscription()`, which queries **only browser `localStorage`** (`amrit_sub_...`, `amrit_subscription_expiry`). Cloud Firestore is never consulted for the user's authoritative subscription status.
  3. **The Repeated Validation Code Screen:**
     When a distributor logs in or opens the app on an Android device:
     - `localStorage` contains no active subscription key.
     - `render()` immediately intercepts the view and displays `renderActivationLockScreen()`.
     - When the user enters a validation code, `verifyActivationCode()` tries `fetch('/api/auth/verify-code')`, which fails on the serverless Spark plan, falls back to `verifyLocalCode()`, and writes keys to `localStorage`.
     - However, because this entitlement was never persisted to Cloud Firestore or synchronized with `this.user`, any app reload, tab switch, navigation, or re-render triggers `hasActiveSubscription()` which fails, reopening the validation modal repeatedly.

### 2.2 Product Edit Buttons Inoperative
- **Relevant Files & Functions:**
  - `frontend/public/app.js` & `android-app/app/src/main/assets/app.js`:
    - `openEditProductModal(id)` (lines 9193–9225)
    - `handleEditProductSubmit(id)` (lines 9227–9300)
  - `firestore.rules`: Line 591
- **Detailed Findings:**
  1. In `app.js` at line 9193:
     ```javascript
     openEditProductModal(id) {
       const p = this.products.find(x => x.id === id);
       if (!p) return;
       const availableImages = [ ... ];
       let imgOptionsHtml = availableImages.map(img => `
         ...
         </form>
       </div>
       `);
     }
     ```
     The function **never calls `this.openModal(...)`**. The entire opening HTML, container, form element, and all inputs (`edit-prod-name-gu`, `edit-prod-name-en`, `edit-prod-packet-size`, `edit-prod-purchase-price`, `edit-prod-selling-price`, `edit-prod-active`) were truncated and completely missing from the method!
     Tapping the "Edit" button executes this method, which calculates `imgOptionsHtml` and silently returns without doing anything.
  2. In `firestore.rules` line 591:
     `request.resource.data.product_id is string` rejects product records where `product_id` is an integer (`1`, `2`, `3`), causing Firestore write failures when saving.

### 2.3 Veronic Admin Licensing System Deficiencies
- **Relevant Files & Functions:**
  - `frontend/public/app.js`: `renderAdminPortal()` (lines 5503–5900)
  - `firestore.rules`
- **Detailed Findings:**
  1. The existing admin portal is an unauthenticated client mockup checking `user.username === 'VeronicByAmrit'`.
  2. Validation codes are generated with predictable `Math.random()` numbers and stored in `localStorage['amrit_local_codes']`.
  3. No Firestore collections exist for `validation_codes`, `subscriptions`, or `admin_audit_logs`.
  4. The required 8-tab administrative layout (Overview, Generate Code, All Codes, Active Subscriptions, Expired Subscriptions, Distributor Accounts, Account History, Settings) is not implemented.
  5. There is no cryptographic code generation (`crypto.getRandomValues()`) or secure hash storage.

---

## 3. Required Implementation Plan

### Phase 1: Authentication & Licensing State Machine
1. Unify the registration lifecycle to accept both Distributor Activation Code and Veronic Subscription Code.
2. Provision both the Firestore user profile and subscription entitlement atomically.
3. Implement orphan Auth account recovery for `auth/email-already-in-use` without duplicate accounts or distributor reassignment.
4. Establish single authoritative state machine:
   `UNAUTHENTICATED` -> `AUTHENTICATING` -> `PROFILE_LOADING` -> `VALIDATING_ENTITLEMENT` -> `AUTHORIZED` -> `DASHBOARD`.
5. Check Firestore `subscriptions/{distributor_id}` upon login. If active, grant access and permanently dismiss validation modals. If expired, show clear expiry notice.

### Phase 2: Veronic Admin Licensing Panel
1. Create `role: 'veronic_admin'` with Firestore-enforced permissions.
2. Build 8-tab Veronic Admin UI with Overview metrics, code generator, and subscription monitors.
3. Support plans: 1 Month (30d), 6 Months (180d), 1 Year (365d), and Custom duration.
4. Use `crypto.getRandomValues()` for unguessable validation codes.
5. Create Firestore collections: `validation_codes`, `subscriptions`, `admin_audit_logs`.
6. Enforce strict financial isolation: Veronic Admin cannot view distributor ledger, cash, or customer balances.

### Phase 3: Secure Activation & Subscription Redemption
1. Single-use enforcement in Firestore security rules.
2. Atomic redemption linking code to distributor and redeeming user UID.
3. Reject cross-distributor redemptions and expired codes.
4. Spark Free Plan compliance: 100% client-to-Firestore security rules with zero Cloud Functions or paid backends.

### Phase 4: Product Edit Buttons Restoration
1. Re-implement `openEditProductModal(id)` with complete form HTML, preloaded product values, and `this.openModal(...)`.
2. Allow editing Gujarati name, English name, packet size (> 0 integer), purchase price (>= 0), selling price (>= 0), and active status.
3. In `firestore.rules`, allow `product_id is string || product_id is int`.

### Phase 5: Testing & Verification
1. Comprehensive emulator test suites (Firestore emulator security tests, offline draft tests, client integration tests).
2. Real Firebase project tests on `amrit-c0ccf`.
3. Android APK rebuild with byte-for-byte SHA-256 asset verification.

---

## 4. Preservation of Existing Architecture & Data

The following critical modules and invariants **must and will remain completely untouched**:
1. Financial Accounting Invariant:
   `current_balance = (total_baki - total_jama) + opening_balance`
2. All customer ledger documents (`LED_B_...`, `LED_J_...`, `LED_PAY_...`, `LED_REV_...`, `LED_OPEN_...`).
3. Multi-distributor data isolation (`DIST-01` to `DIST-12`).
4. Shift management and permanent customer shifts.
5. OfflineDraftStore IndexedDB queue, corruption quarantine, and recovery.
6. Daily report and tempo sheet calculations.
7. Firebase Spark Free Tier ($0/month) infrastructure constraint.
