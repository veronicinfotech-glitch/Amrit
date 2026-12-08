# AMRIT MILK — PRODUCTION RELEASE RUNBOOK

**Target Project:** Amrit Milk / Amrit Milk Report  
**Firebase Project:** `amrit-c0ccf`  
**Android Application Package:** `com.swatmilk.report`  
**Target Architecture:** Firebase Spark Free Plan ($0/month)  
**Distributors:** 12 Active Dairy Distributors (`DIST-01` through `DIST-12`)  

---

## 1. PRE-RELEASE BLOCKER RESOLUTION

As documented in `FINAL_RELEASE_READINESS_REPORT.md`, the platform is currently at release gate verdict:
**`NOT READY — BLOCKERS REMAIN`**

**The single blocker:** The production signing certificate/keystore is not present in the local development environment. Never distribute a debug-signed APK (`android-app/app/build/outputs/apk/debug/app-debug.apk`) to end-users or distributors.

Once the official Amrit Milk production keystore is supplied, execute the sequential procedures below to achieve full production deployment.

---

## 2. PRODUCTION SIGNING & BUILD PROCEDURES

### Step 1: Provision Keystore & Credentials
Place the production keystore file in a secure location (e.g. `android-app/keystore/amrit-release.jks`).

Set environment variables in your deployment terminal:
```powershell
$env:KEYSTORE_FILE = "E:\Amrit\Amrit\android-app\keystore\amrit-release.jks"
$env:KEYSTORE_PASSWORD = "<YOUR_SECURE_KEYSTORE_PASSWORD>"
$env:KEY_ALIAS = "<YOUR_KEY_ALIAS>"
$env:KEY_PASSWORD = "<YOUR_SECURE_KEY_PASSWORD>"
```

### Step 2: Configure `android-app/app/build.gradle.kts`
Add the release signing block inside the `android { ... }` configuration:

```kotlin
android {
    ...
    signingConfigs {
        create("release") {
            storeFile = file(System.getenv("KEYSTORE_FILE") ?: "../keystore/amrit-release.jks")
            storePassword = System.getenv("KEYSTORE_PASSWORD")
            keyAlias = System.getenv("KEY_ALIAS")
            keyPassword = System.getenv("KEY_PASSWORD")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            signingConfig = signingConfigs.getByName("release")
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
}
```

### Step 3: Compile Production Release APK
Ensure Java 21 LTS is active in the environment and execute the Gradle release task:

```powershell
$env:JAVA_HOME = "C:\Users\Harshil Danidhariya\.jdks\jdk-21_extract\jdk-21.0.13.0.2+1"
$env:PATH = "$env:JAVA_HOME\bin;" + $env:PATH
cd E:\Amrit\Amrit\android-app
.\gradlew.bat assembleRelease --no-daemon
```

### Step 4: Verify APK Signature with `apksigner`
Verify cryptographic signing and Android v1/v2/v3 signature schemes:

```powershell
$apksigner = "$env:LOCALAPPDATA\Android\Sdk\build-tools\34.0.0\apksigner.bat"
& $apksigner verify --verbose --print-certs E:\Amrit\Amrit\android-app\app\build\outputs\apk\release\app-release.apk
```
*Expected Output:* `Verifies: true`, with verified SHA-256 certificate fingerprint matching the Google Play or distributor distribution key.

### Step 5: Publish Release Artifact to Frontend Distribution Directory
Copy the signed release APK to the web distribution root:

```powershell
Copy-Item E:\Amrit\Amrit\android-app\app\build\outputs\apk\release\app-release.apk E:\Amrit\Amrit\frontend\public\AmritMilkReport.apk -Force
```

---

## 3. FIRESTORE SECURITY RULES DEPLOYMENT

Deploy the authoritative `firestore.rules` (SHA-256: `13735F5599F05EE485DBE523980D6017CD46309AA32D881BB8D2212F372B7F70`) to Firebase production:

```powershell
cd E:\Amrit\Amrit
firebase deploy --only firestore:rules --project amrit-c0ccf
```

### Pre-Deployment Verification
Confirm that:
1. No Cloud Functions or paid extensions are being deployed.
2. Spark Plan billing remains strictly at ₹0/month.
3. Historical retail records (CUST-0001 through CUST-0033) and the CUST-0005 balance variance remain untouched.

---

## 4. CONTROLLED 12-DISTRIBUTOR ROLLOUT SCHEDULE

Roll out the update in 3 controlled stages to observe synchronization fidelity:

| Phase | Target Distributors | Scope & Shift Verification |
|---|---|---|
| **Pilot (Day 1)** | `DIST-01`, `DIST-02` | Morning & evening delivery shift execution. Verify offline entry, sync reconciliation, and PDF invoice generation. |
| **Expansion (Day 2)** | `DIST-03` through `DIST-06` | Multi-device concurrent delivery runs across separate routes. Confirm partition isolation and double-entry checkpoints. |
| **General Availability (Day 3)** | `DIST-07` through `DIST-12` | Full network cutover. Legacy IndexedDB drafts automatically migrated upon first login. |

---

## 5. INCIDENT & ROLLBACK PROTOCOL

1. **Client Rollback:**
   - The verified baseline APK backup is retained at:
     `E:\Amrit\Amrit\android-app\app\build\outputs\apk\debug\app-debug-baseline-2.4.3-vc19.apk`
2. **Offline Draft Safety:**
   - Under no circumstances clear application cache or browser IndexedDB storage on distributor devices. The 8-step loss-safe migration ensures all offline records remain safe in `AmritMilkOfflineDB` or `amrit_offline_db`.
3. **Escalation Support:**
   - For accounting discrepancies, verify the mathematical invariant:
     $$\text{Current Balance} = (\text{Total Baki} - \text{Total Jama}) + \text{Opening Balance}$$

