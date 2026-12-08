# AMRIT MILK — FINAL PRODUCTION RELEASE CHECKLIST
**Project:** Amrit Milk Report  
**Platform Owner:** Veronic Enterprise  
**Firebase Project ID:** `amrit-c0ccf`  
**Master Administrator Email:** `amrit.veronic@gmail.com`  
**Master Administrator UID:** `oyXekYilVBeLS9dsLmNrXzqTIC12`  
**Target Release:** v2.4.4 (Android Build: VersionCode 20)  
**Date:** 2026-11-16  
**Status:** **READY FOR CONTROLLED PILOT** (Internal Devices) | **BLOCKED FOR DISTRIBUTOR HANDOVER** (Official Release Keystore Required from Veronic)  

---

## Pre-Flight Engineering & Release Gates

| No. | Verification Gate | Target Specification | Status | Notes |
| :---: | :--- | :--- | :---: | :--- |
| **1** | **Firestore Security Rules** | Authorize strictly by UID `oyXekYilVBeLS9dsLmNrXzqTIC12`; purge placeholder and obsolete UIDs | **PASSED** | SHA-256: `A146338BB16E8573AEDAD71962022229791C4DCAE50B63BB60D6F0E88870BA37` |
| **2** | **Live Cloud Deployment** | Deployed to project `amrit-c0ccf` | **PENDING** | Verified 100% in emulator; awaiting explicit user approval to run `firebase deploy` |
| **3** | **Zero Public Registration** | Public signup view completely removed from frontend | **PASSED** | Frontend routes strictly to login or admin portal |
| **4** | **Insecure Worker Removal** | Purge secondary app client (`AdminWorker`) | **PASSED** | Client-side `createUserWithEmailAndPassword()` eliminated |
| **5** | **Veronic Master Admin** | 7-tab portal with secure UID registration | **PASSED** | Tab 3 binds pre-created Firebase Auth UID to distributor |
| **6** | **Zero Self-Assignment** | Users cannot modify role, distributor ID, or status | **PASSED** | Enforced by `areImmutableFieldsUnchanged` in Firestore rules |
| **7** | **Admin Financial Lockdown** | Platform admins cannot read distributor financial data | **PASSED** | Orders, payments, ledgers, and balances return `permission-denied` |
| **8** | **Distributor Isolation** | Complete tenant isolation across DIST-01 to DIST-12 | **PASSED** | Verified across 12-Distributor Matrix in emulator |
| **9** | **Customer Provisioning** | 29 verified default retail customers per distributor | **PASSED** | Hardened with `db.runTransaction`; reads before writes; never overwrites edits/tombstones |
| **10** | **Double-Entry Accounting** | `current_balance = opening_balance + total_baki - total_jama` | **PASSED** | Verified across Baki, Jama, cash down-payment, and reversals |
| **11** | **Offline Draft Store** | Atomic sync queue via IndexedDB | **PASSED** | All 30 unit & transaction tests passed in emulator |
| **12** | **Android Version Bump** | VersionCode 20, VersionName "2.4.4" | **PASSED** | Updated in `android-app/app/build.gradle.kts` |
| **13** | **Release APK Compilation**| Gradle build `:app:assembleRelease` | **PASSED** | Output: `app-release-unsigned.apk` (14,830,905 bytes, SHA-256: `2943AA9B2F3F47058D2D221177D4EDFB8BDB62B91DF7E8D1C73C030D71E0F16F`) |
| **14** | **Debug APK Compilation**  | Gradle build `:app:assembleDebug` | **PASSED** | Output: `app-debug.apk` / `AmritMilkReport.apk` (20,963,795 bytes, SHA-256: `0CF3E2C478B49D733CF0368FF38F26245A7DA3A46456291C6521FAEA26DA4DB1`) |
| **15** | **Asset Byte Parity** | Embedded `assets/app.js` matches `frontend/public/app.js` | **PASSED** | Exact SHA-256 byte match: `4FD12B227BC5982C8F7A788F47AD11FDE55552E61C2946EA633E29AF8D00BC8D` |
| **16** | **QTY Terminology** | QTY displayed on product cards and Daily Reports | **PASSED** | Verified across Gujarati and English views |
| **17** | **Test Suite Success Rate**| 100% pass rate in Google Cloud Firestore Emulator | **PASSED** | 256 executed, 256 passed, 0 failed across 38 suites (Exit Code 0) |
| **18** | **Spark Plan Cost Compliance**| ₹0/month operating cost | **PASSED** | Zero paid cloud functions or external servers |
| **19** | **Production APK Signing** | Signed with official Veronic production release keystore | **BLOCKED** | Keystore `.jks` not provided by platform owner; unsigned APK cannot be installed on end-user commercial devices |
| **20** | **Live Distributor Accounts** | Auth accounts created in Firebase Console for DIST-02 to 12 | **PENDING** | Only DIST-01 exists in live Auth; DIST-02 to DIST-12 pending Console onboarding |

---

## Final Release Determination

* **Controlled Internal Pilot:** **READY FOR CONTROLLED PILOT**. The signed debug APK `frontend/public/AmritMilkReport.apk` is verified and available for internal QA testing on enrolled pilot devices.
* **Public Distributor Handover:** **BLOCKED FOR DISTRIBUTOR HANDOVER**. Requires platform owner action:
  1. Authorize production rules deployment to `amrit-c0ccf`.
  2. Provision official release keystore and sign `android-app/app/build/outputs/apk/release/app-release-unsigned.apk`.
  3. Create Firebase Auth accounts in Firebase Console for `distributor02@amritmilk.com` through `distributor12@amritmilk.com`.
  4. Log into the Veronic Master Admin Portal as `amrit.veronic@gmail.com` and submit each Auth UID to provision profiles and seed 29 default customers.
