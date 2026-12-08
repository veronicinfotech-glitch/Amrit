# AMRIT MILK — KNOWN LIMITATIONS & RISK MANAGEMENT
**Platform Owner:** Veronic Enterprise  
**Project:** Amrit Milk Report  
**Firebase Project:** `amrit-c0ccf`  
**Infrastructure Plan:** Firebase Spark Free Plan ($0/month)  
**Master Administrator UID:** `oyXekYilVBeLS9dsLmNrXzqTIC12` (`amrit.veronic@gmail.com`)  
**Date:** 2026-11-16  
**Status:** Active Production Reference  

---

## 1. Firebase Spark Free Tier Quotas & Growth Thresholds

Amrit Milk is engineered strictly within the bounds of the **Firebase Spark Free Plan** (₹0/month). To maintain zero recurring expenses, operators must understand the daily quota ceilings:

### 1.1 Quota Thresholds
* **Firestore Document Reads:** 50,000 / day
* **Firestore Document Writes:** 20,000 / day
* **Firestore Document Deletes:** 20,000 / day
* **Simultaneous Connections:** 100 concurrent active connections
* **Cloud Storage / Bandwidth:** 10 GiB egress / month

### 1.2 Operational Sizing & Safety Margins
* With 12 distributors logging in twice daily (Morning and Evening delivery routes), background sync and customer caching require approximately **1,200 to 2,500 reads per day**.
* Daily order entry and cash payment collections average **400 to 1,000 writes per day**.
* **Safety Margin:** Current operational volume consumes **< 5%** of daily free tier quotas.
* **Risk & Mitigation:** If distributors expand beyond 50 active routes or hundreds of daily orders per route, Firebase will return quota-exceeded errors (`resource-exhausted`). In that event, Veronic Enterprise may choose to upgrade to the pay-as-you-go Blaze plan (which continues to offer the same free allowances before charging small fees per 100k operations).

---

## 2. Onboarding Workflow (Client-Side Worker Purged)

### 2.1 Limitation
The Firebase Spark Plan does not include Firebase Cloud Functions (which require the Blaze billing plan). Consequently, serverless admin APIs cannot execute privileged Firebase Admin SDK user creation without billing.

### 2.2 Purged Risk & Current Architecture
* In prior development iterations, an experimental secondary Firebase app client (`AdminWorker`) was used to call `createUserWithEmailAndPassword()` directly from the browser.
* **Security Action Taken:** The secondary client worker and client-side Auth creation logic have been **completely purged** from `frontend/public/app.js` and Android assets.
* **Enforced Production Workflow:** The Veronic Administrator creates the user account directly in the [Firebase Console](https://console.firebase.google.com/project/amrit-c0ccf/authentication/users) (or via Firebase CLI), copies the generated Auth UID, and registers it in the Veronic Master Admin Portal (`Tab 3: Register Profile`).
* This eliminates client-side credential exposure and prevents potential client-side Auth throttling.

---

## 3. Production Release APK Signing Prerequisite

### 3.1 Limitation
* The release build task `:app:assembleRelease` produces an unsigned APK (`app-release-unsigned.apk`, 14,830,905 bytes, SHA-256 `2943AA9B2F3F47058D2D221177D4EDFB8BDB62B91DF7E8D1C73C030D71E0F16F`).
* Android devices strictly reject installing unsigned release APKs.
* The repository does not contain Veronic's official release keystore (`.jks` / `.keystore`) or production signing secrets.

### 3.2 Mitigation & Release Gate
* The engineering agent strictly refuses to invent ad-hoc self-signed or fake production keys.
* **Controlled Pilot:** The debug APK (`frontend/public/AmritMilkReport.apk`, 20,963,795 bytes, SHA-256 `0CF3E2C478B49D733CF0368FF38F26245A7DA3A46456291C6521FAEA26DA4DB1`) is signed with the Android debug certificate and is approved for internal pilot testing.
* **Commercial Handover:** Veronic platform administrators must sign `app-release-unsigned.apk` with their official keystore via `apksigner` or Gradle prior to releasing to commercial distributors.

---

## 4. Live Production Database Onboarding State

### 4.1 State Audit
* A live audit of `amrit-c0ccf` reveals:
  - `amrit.veronic@gmail.com` (UID `oyXekYilVBeLS9dsLmNrXzqTIC12`) is registered in Auth and configured in Firestore security rules.
  - `distributor01@amritmilk.com` (UID `FfqrPvkoqHRfOp5yb2U6AN9MWVF2`) is registered in Auth.
  - `distributor02` through `distributor12` **have not yet been created in Firebase Auth**.
  - Firestore `/users` contains 6 test records from early development (all tied to `DIST-01`).

### 4.2 Mitigation & Action Plan
* Distributors `DIST-02` through `DIST-12` are marked as **PENDING ONBOARDING**.
* Veronic administrators must follow the 3-minute onboarding procedure in `FIREBASE_PROVISIONING_GUIDE.md` to create each distributor account in Firebase Console and bind their UID in the Admin Portal before handing out accounts.

---

## 5. Offline Synchronization & Device Boundaries

### 5.1 Single Active Device per Distributor
* **Limitation:** In offline mode, the client caches transactions locally in IndexedDB (`OfflineDraftStore`). If a single distributor account (`DIST-01`) logs in simultaneously on two physical Android phones and both submit conflicting orders for the same customer while offline, out-of-order ledger reconciliation can occur.
* **Mitigation:** Veronic operational policy must assign **one designated physical device per distributor route**. Account sharing across devices is strictly prohibited.

### 5.2 Offline Data Retention & Clearing App Data
* **Limitation:** If a distributor manually goes into Android OS Settings and clicks "Clear Data" while offline draft orders are pending synchronization, unsynced local drafts in IndexedDB will be erased.
* **Mitigation:** The application includes a persistent offline indicator warning the user when drafts are waiting for cloud synchronization. Distributors are instructed never to clear app data while unsynced drafts remain.

---

## 6. Financial Record Preservation (No Hard Deletions)

### 6.1 Immutability Policy
* To preserve auditability and prevent accounting fraud, hard deletion of orders, payments, customers, and ledger entries is strictly **forbidden** in `firestore.rules` (`allow delete: if false;`).
* Customers can only be soft-deleted (`status: 'inactive'`).
* Orders cannot be modified or deleted; cancellations must be executed as **Controlled Order Reversals** (`validateOrderReversal`), which create balanced contra-entries in `customer_ledger`.

---

## 7. Android Storage Permissions (Android 13 & 14)

* **Limitation:** Scoped storage restrictions in newer Android versions require specific runtime media permissions when saving PDF delivery slips directly to public external folders.
* **Mitigation:** The application generates PDF delivery challans within the application-private cache directory and shares them using standard Android `FileProvider` intents, allowing seamless sharing to WhatsApp, Gmail, or printing services without requiring broad storage permissions.
