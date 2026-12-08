# AMRIT MILK — ANDROID RELEASE REPORT
**Platform Owner:** Veronic Enterprise  
**Application Name:** Amrit Milk Report  
**Android Package ID:** `com.swatmilk.report`  
**Version Code:** `20`  
**Version Name:** `2.4.4`  
**Master Administrator UID:** `oyXekYilVBeLS9dsLmNrXzqTIC12` (`amrit.veronic@gmail.com`)  
**Build Toolchain:** Gradle 8.7, Kotlin 2.0.0, OpenJDK 21 LTS, Android SDK Build-Tools 34.0.0  
**Target Architecture:** Android 7.0+ (API Level 24 to 34)  
**Release Date:** 2026-11-16  
**Status:** **READY FOR CONTROLLED PILOT** (Debug APK) | **BLOCKED FOR DISTRIBUTOR HANDOVER** (Official Release Keystore Required from Veronic)  

---

## 1. Build Verification & Artifact Locations

Two Android build artifacts were produced using Gradle:

### A. Release Build (`:app:assembleRelease`)
* **Gradle Command:** `./gradlew.bat :app:assembleRelease --no-daemon`
* **Build Status:** `BUILD SUCCESSFUL`
* **Output Path:** `android-app/app/build/outputs/apk/release/app-release-unsigned.apk`
* **File Size:** 14,830,905 bytes
* **SHA-256 Hash:** `2943AA9B2F3F47058D2D221177D4EDFB8BDB62B91DF7E8D1C73C030D71E0F16F`
* **Signing Status:** Unsigned. `apksigner.bat verify --verbose` reports:
  ```
  DOES NOT VERIFY
  ERROR: Missing META-INF/MANIFEST.MF
  ```
* **Signing Configuration:** Configured in `android-app/app/build.gradle.kts` to conditionally sign release builds only when official keystore environment variables (`RELEASE_STORE_FILE`, `RELEASE_STORE_PASSWORD`, `RELEASE_KEY_ALIAS`, `RELEASE_KEY_PASSWORD`) or properties are provided. In their absence, the artifact remains safely unsigned.

### B. Debug Build (`:app:assembleDebug`)
* **Gradle Command:** `./gradlew.bat :app:assembleDebug --no-daemon`
* **Build Status:** `BUILD SUCCESSFUL`
* **Output Paths:**
  1. `android-app/app/build/outputs/apk/debug/app-debug.apk`
  2. `frontend/public/AmritMilkReport.apk` (Synchronized for internal pilot testing)
* **File Size:** 20,963,795 bytes
* **SHA-256 Hash:** `0CF3E2C478B49D733CF0368FF38F26245A7DA3A46456291C6521FAEA26DA4DB1`
* **Signing Status:** Signed with Android debug certificate. `apksigner.bat verify --verbose` reports:
  ```
  Verifies
  Verified using v1 scheme (JAR signing): false
  Verified using v2 scheme (APK Signature Scheme v2): true
  Signer #1 certificate DN: C=US, O=Android, CN=Android Debug
  Signer #1 certificate SHA-256 digest: b2a9de4f5e4c1d10d72875e3ac02b8dc9a5b6931fd69fb98bcb750e1d9f83819
  ```
* **Pilot Suitability:** Approved for controlled internal QA and pilot testing on enrolled devices.

---

## 2. Bit-for-Bit Cryptographic Asset Parity Verification (SHA-256)

To guarantee that the compiled Android applications execute the exact, uncompromised JavaScript logic verified against the Cloud Firestore Emulator, the embedded `assets/app.js` file was extracted from the compiled release APK and evaluated against the frontend source:

```
================================================================================
ANDROID ASSET CRYPTOGRAPHIC PARITY VERIFICATION
================================================================================
Release APK (assets/app.js) SHA-256:   4FD12B227BC5982C8F7A788F47AD11FDE55552E61C2946EA633E29AF8D00BC8D
frontend/public/app.js SHA-256:        4FD12B227BC5982C8F7A788F47AD11FDE55552E61C2946EA633E29AF8D00BC8D
android-app/.../assets/app.js SHA-256: 4FD12B227BC5982C8F7A788F47AD11FDE55552E61C2946EA633E29AF8D00BC8D

Parity Match (Release APK vs Frontend): TRUE (Bit-for-Bit Identical)
================================================================================
```

---

## 3. Release Signing Assessment & Commercial Handover Blocker

### Release Signing Assessment:
- The release build task produces an unsigned APK (`app-release-unsigned.apk`).
- Android operating systems enforce strict signature verification; an unsigned APK cannot be installed on end-user physical devices without being signed.
- No production keystore (`.jks` / `.keystore`) exists within the repository, git history, or environment variables.
- In accordance with engineering guidelines, the automated engineering agent will **not** generate a fake, ad-hoc, self-signed production key.

### Production Release Sign-Off Requirement:
To distribute Amrit Milk to external commercial distributors (`DIST-01` to `DIST-12`):
1. Veronic platform owners must provide their official release keystore (e.g. `veronic-amrit-release.jks`).
2. Configure environment variables:
   - `RELEASE_STORE_FILE`
   - `RELEASE_STORE_PASSWORD`
   - `RELEASE_KEY_ALIAS`
   - `RELEASE_KEY_PASSWORD`
3. Re-run `./gradlew.bat :app:assembleRelease` or execute `apksigner sign --ks veronic-amrit-release.jks --out app-release-signed.apk app-release-unsigned.apk`.

---

## 4. WebView Architecture & Performance

* **Engine:** Android WebKit WebView with hardware acceleration enabled.
* **Offline Asset Protocol:** Loads all runtime resources locally via `file:///android_asset/index.html`.
* **Storage Engine:** Native Android SQLite + Chromium IndexedDB container, guaranteeing persistence across device reboots and battery outages.
* **Hardware & Runtime Permissions:**
  - `android.permission.INTERNET`: Required for background Firestore cloud synchronization.
  - `android.permission.ACCESS_NETWORK_STATE`: Monitors online/offline network transitions.
  - `android.permission.READ_EXTERNAL_STORAGE` / `WRITE_EXTERNAL_STORAGE`: Used for exporting PDF delivery reports and customer invoices.

---

## 5. Summary of Enhancements in v2.4.4 (VersionCode 20)

1. **Master Admin Identity Anchored:** Exclusively anchored to production Auth UID `oyXekYilVBeLS9dsLmNrXzqTIC12` (`amrit.veronic@gmail.com`). All placeholder identities, email-only bypasses, and profile role-based bypasses are completely eliminated.
2. **Purged Insecure Client Account Creation:** Completely eliminated secondary Firebase app creation (`AdminWorker`) and client-side Auth account creation.
3. **Master Admin Portal:** 7-tab portal dedicated to Veronic platform administrators for secure distributor onboarding via Firebase Auth UID.
4. **Transactional Customer Provisioning:** Concurrency-safe customer seeding using Firestore transactions (`db.runTransaction` with read-before-write), strictly preserving customized names, phone numbers, and soft-deleted states.
5. **Verified Admin Rules Anchoring:** Genuine Veronic Admin UID (`oyXekYilVBeLS9dsLmNrXzqTIC12`) permanently embedded in `firestore.rules`.
6. **Zero Licensing Remnants:** Complete eradication of subscription expirations, trial banners, and algorithmic activation codes.
7. **Consistent QTY Terminology:** All product cards and Daily Reports display **QTY** consistently across all packaging sizes.
8. **Double-Entry Accounting:** Full support for pure credit, cash collections, partial down-payments, and capped order reversals.
