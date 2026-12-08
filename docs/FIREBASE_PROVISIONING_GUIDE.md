# AMRIT MILK — FIREBASE PROVISIONING GUIDE
**Target Audience:** Veronic Platform Administrators & DevOps Engineers  
**Firebase Project:** `amrit-c0ccf`  
**Platform Owner:** Veronic Enterprise  
**Infrastructure Plan:** Firebase Spark Free Plan ($0/month)  
**Date:** 2026-11-16  
**Status:** Strictly Enforced Console Auth + Admin Portal Profile Binding

---

## 1. Overview & Architecture

Because Amrit Milk operates on the zero-cost **Firebase Spark Free Plan**, privileged backend operations (such as Firebase Admin SDK in Cloud Functions) are deliberately avoided to maintain ₹0/month operating expenses.

To maximize security and eliminate client-side credential handling:
- **Client-Side Account Creation (`AdminWorker`) Has Been Completely Removed.** The frontend does not create secondary Firebase app instances or call `createUserWithEmailAndPassword()`.
- The **Only Supported Onboarding Workflow** is:
  1. The Veronic Administrator creates the user in Firebase Console Authentication.
  2. The Administrator copies the generated Firebase Auth UID.
  3. The Administrator enters the UID into the Veronic Master Admin Portal.
  4. The Portal validates administrator credentials (`isVeronicAdmin()`).
  5. The Portal writes `/users/{uid}` with distributor metadata.
  6. The Portal transactionally provisions the 29 verified default retail customers (`runTransaction`).
  7. The Portal writes an immutable audit record to `/admin_audit_logs`.

---

## 2. Standard Production Onboarding Procedure

### Step 1: Create the User in Firebase Authentication Console
1. Open the [Firebase Console](https://console.firebase.google.com/project/amrit-c0ccf/authentication/users).
2. Navigate to **Build** > **Authentication** > **Users** tab.
3. Click the **Add user** button.
4. Enter the distributor's official email address:
   - Example for Distributor 01: `distributor01@amritmilk.com`
   - Example for Distributor 02: `distributor02@amritmilk.com`
   - Example for Distributor 12: `distributor12@amritmilk.com`
5. Enter a strong temporary password (e.g. `Amrit@2026!Dist01`).
6. Click **Add user**.
7. In the user list, find the newly created user and **copy the User UID** (a 28-character alphanumeric string, e.g. `FfqrPvkoqHRfOp5yb2U6AN9MWVF2`).

---

### Step 2: Bind Profile & Provision in Veronic Master Admin Portal
1. Open the Amrit Milk application (on web or Android WebView).
2. Sign in as the Veronic Platform Administrator:
   - Email: `amrit.veronic@gmail.com`
   - UID: `oyXekYilVBeLS9dsLmNrXzqTIC12`
3. The application automatically redirects to the **Veronic Master Admin Portal** (`admin-portal`).
4. Click on **Tab 3: ➕ Register Profile**.
5. Fill in the required fields:
   - **Distributor ID:** Select the assigned ID (`DIST-01` to `DIST-12`).
   - **Distributor Full Name / Agency:** Enter the registered agency name (e.g. `Agency 02 Navagam`).
   - **Registered Mobile Number:** 10-digit mobile number (e.g. `9825110002`).
   - **Login Email:** Must match the exact email created in Firebase Console.
   - **Assigned Route:** Enter delivery route name (e.g. `Navagam Route 2`).
   - **Firebase Auth UID (from Console):** Paste the 28-character UID copied from Step 1.
6. Click **🚀 Register Profile & Provision Customers**.

---

### Step 3: Transactional Execution & Provisioning Safeguards
Upon submission, the portal executes the following pipeline:
1. **Admin Authorization Check:** Confirms caller has `veronic_admin` role.
2. **Duplicate Distributor ID Check:** Queries `/users` where `distributor_id == distId`. Rejects if already assigned.
3. **Existing UID Check:** Reads `/users/{authUid}`. Rejects if UID is already registered.
4. **Document Creation:** Writes `/users/{authUid}`:
   ```json
   {
     "uid": "authUid",
     "role": "distributor",
     "distributor_id": "DIST-02",
     "status": "active",
     "full_name": "Agency 02 Navagam",
     "email": "distributor02@amritmilk.com",
     "mobile": "9825110002",
     "route": "Navagam Route 2",
     "username": "distributor02",
     "created_at": "2026-11-16T..."
   }
   ```
5. **Transactional Customer Seeding (`runTransaction`):**
   - Reads each customer document `distributor_customers/{distId}_CUST-0001` through `distributor_customers/{distId}_CUST-0029`.
   - Only writes if the customer does NOT already exist (`!snap.exists`).
   - If an existing customer has been edited or marked `inactive` (tombstone), it is **NEVER** overwritten.
6. **Audit Log:** Writes append-only record to `/admin_audit_logs`:
   ```json
   {
     "action": "REGISTER_DISTRIBUTOR_UID",
     "target_distributor": "DIST-02",
     "target_uid": "authUid",
     "method": "firebase_console_binding",
     "admin_uid": "oyXekYilVBeLS9dsLmNrXzqTIC12",
     "timestamp": "2026-11-16T..."
   }
   ```
7. Shows toast: `🎉 Distributor DIST-02 profile registered & provisioned with 29 customers!`.

---

## 3. Account Status & Suspension Management

In **Tab 4: ⚙️ Account Management**, the Veronic Administrator can:
- View all 12 distributor accounts and their live status (`active` or `suspended`).
- Toggle distributor status between Active and Suspended.
- When an account is suspended, all Firestore reads and writes for that distributor are instantly blocked by `isDistributor()` in `firestore.rules`.
- Reset password links can be sent directly from Firebase Console (**Authentication** > **Users** > Three dots menu > **Send password reset email**).

---

## 4. Current Live Production Status (`amrit-c0ccf`)

| Distributor | Email | Auth UID | Profile Status | 29 Customers | Status |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **DIST-01** | `distributor01@amritmilk.com` | `FfqrPvkoqHRfOp5yb2U6AN9MWVF2` | Configured | Provisioned | **ACTIVE** |
| **DIST-02** | `distributor02@amritmilk.com` | Pending Console Creation | Not Registered | Not Provisioned | **PENDING ONBOARDING** |
| **DIST-03** | `distributor03@amritmilk.com` | Pending Console Creation | Not Registered | Not Provisioned | **PENDING ONBOARDING** |
| **DIST-04** | `distributor04@amritmilk.com` | Pending Console Creation | Not Registered | Not Provisioned | **PENDING ONBOARDING** |
| **DIST-05** | `distributor05@amritmilk.com` | Pending Console Creation | Not Registered | Not Provisioned | **PENDING ONBOARDING** |
| **DIST-06** | `distributor06@amritmilk.com` | Pending Console Creation | Not Registered | Not Provisioned | **PENDING ONBOARDING** |
| **DIST-07** | `distributor07@amritmilk.com` | Pending Console Creation | Not Registered | Not Provisioned | **PENDING ONBOARDING** |
| **DIST-08** | `distributor08@amritmilk.com` | Pending Console Creation | Not Registered | Not Provisioned | **PENDING ONBOARDING** |
| **DIST-09** | `distributor09@amritmilk.com` | Pending Console Creation | Not Registered | Not Provisioned | **PENDING ONBOARDING** |
| **DIST-10** | `distributor10@amritmilk.com` | Pending Console Creation | Not Registered | Not Provisioned | **PENDING ONBOARDING** |
| **DIST-11** | `distributor11@amritmilk.com` | Pending Console Creation | Not Registered | Not Provisioned | **PENDING ONBOARDING** |
| **DIST-12** | `distributor12@amritmilk.com` | Pending Console Creation | Not Registered | Not Provisioned | **PENDING ONBOARDING** |

---

## 5. Security Invariants Checklist

- [x] Client-side Auth creation (`AdminWorker`) completely eliminated.
- [x] Portal only accepts pre-existing Firebase Auth UIDs.
- [x] Master Admin UID verified via `isVeronicAdmin()` in `firestore.rules`.
- [x] Double-entry accounting invariant preserved on all customer transactions.
- [x] Customer auto-provisioning is concurrency-safe and never overwrites existing balances or tombstones.
- [x] $0/month Firebase Spark Tier compliance strictly maintained.
