# AMRIT MILK — FIRESTORE EMULATOR TEST EXECUTION DIAGNOSIS REPORT

**Project:** Amrit Milk App (`com.swatmilk.report`)  
**Firebase Project:** `amrit-c0ccf`  
**Platform:** Android / Web / Firebase Spark  
**Date & Timestamp:** 2026-11-16T20:45:00+05:30  
**Status:** DIAGNOSIS COMPLETE & STUCK PROCESSES TERMINATED  

---

## 1. EXECUTIVE SUMMARY

An urgent investigation was conducted into why the Firestore Emulator test suite (281 categorized tests) repeatedly hung when executed via background processes (`powershell -> run_genuine_emulator_tests.ps1 -> firebase emulators:exec`).

### Key Findings:
1. **The Test Suite Did NOT Fail or Stall Mid-Execution:**
   All **281 tests** (168 Firestore Emulator Security Rules tests, 30 IndexedDB/OfflineDraftStore tests, 66 SwatMilkApp Client Integration tests, 4 Stage B tests, and 13 Stage C tests) ran to completion and **passed with a 100.0% success rate (281/281 passed, 0 failed)** at `20:09:45 IST` (`14:39:45 UTC`).
2. **The Exact Cause of the Hang:**
   The test runner script `security-correction/genuine_emulator_tests.js` reached the end of execution and printed:
   ```
   ALL TESTS PASSED WITH 0 FAILURES AGAINST GENUINE FIRESTORE EMULATOR!
   ```
   However, in `runAllGenuineTests()`:
   - When `failedTests > 0`, `process.exit(1)` was called.
   - When `failedTests === 0`, **`process.exit(0)` was omitted**.
3. **Open Handles Kept Node.js Event Loop Alive:**
   Under `@firebase/rules-unit-testing` and `@firebase/firestore` (v13.2.0), background gRPC keepalive connections and WebSocket streaming sockets remain open in libuv even after `await testEnv.cleanup()`. Because `process.exit(0)` was not called, Node.js waited indefinitely for these background handles to close.
4. **Cascading Process Deadlock:**
   Because `node genuine_emulator_tests.js` never terminated, `firebase emulators:exec` waited indefinitely for its child process to exit. Because `firebase emulators:exec` never returned, PowerShell `run_genuine_emulator_tests.ps1` remained blocked on line 34 (`cmd /c "firebase emulators:exec ..."`), leaving the entire process tree running silently in the background and preventing `execution.tmp` from being written into `FINAL_EMULATOR_EXECUTION.log`.

All stuck processes have been safely terminated without data loss or port conflicts.

---

## 2. RUNNING PROCESS INVENTORY & AUDIT

At the start of the diagnostic phase, inspection of active processes revealed the following hierarchy:

| Process ID | Parent PID | Process Name | Command Line | Status | Resource Impact |
|---|---|---|---|---|---|
| **10056** | 19296 | `powershell.exe` | Background agent wrapper command | Blocked waiting on child PID 2956 | Idle (~0% CPU) |
| **2956** | 10056 | `powershell.exe` | `powershell -ExecutionPolicy Bypass -File "security-correction/run_genuine_emulator_tests.ps1"` | Blocked at line 34 (`cmd /c ...`) | Idle (~0% CPU) |
| **23024** | 2956 | `cmd.exe` | `cmd.exe /c "firebase emulators:exec --only firestore ..."` | Blocked waiting on child PID 6548 | Idle (~0% CPU) |
| **6548** | 23024 | `node.exe` | `node firebase-tools` runner | Blocked waiting on child PID 3124 (`node genuine_emulator_tests.js`) | Idle (~0% CPU) |
| **23072** | 6548 | `java.exe` | `cloud-firestore-emulator-v1.22.0.jar` on Port 8080 | Active emulator, 0 pending RPCs | Idle (~0% CPU) |
| **3124** | 6548 | `cmd.exe` | `cmd.exe /d /s /c "node ...\genuine_emulator_tests.js"` | Blocked waiting on child PID 21156 | Idle (~0% CPU) |
| **21156** | 3124 | `node.exe` | `node genuine_emulator_tests.js` | Finished all 281 tests at 20:09:45; hung waiting for event loop exit | Idle (~0% CPU, 178 MB RAM) |

### Observation:
None of the processes were hung due to an infinite loop or CPU spike; all 7 processes were completely idle in a wait-state. The test assertions had finished minutes earlier, but the child process refused to yield exit code 0 to the parent.

---

## 3. ACTIONS TAKEN TO STOP STUCK PROCESSES

To ensure strict preservation of emulator data, production code, and unaffected developer tools:

1. **Targeted Process Termination:**
   - Terminated task `59623d53-1ab8-43e4-a85b-46edb0fa2259/task-9644` via `manage_task(Action='kill')`.
   - Verified that the entire process tree (PIDs `10056`, `2956`, `23024`, `6548`, `23072`, `3124`, `21156`) exited cleanly.
2. **Network Port Verification:**
   - Ran `Get-NetTCPConnection -LocalPort 8080`.
   - Result: Port 8080 is completely released and available. No orphaned Java emulator processes remain.
3. **Log & Data Integrity Verification:**
   - Read and preserved `E:\Amrit\Amrit\docs\security-final\execution.tmp` (94,790 bytes) containing the complete execution log of all 281 test runs.
   - Confirmed no Firestore database files, production credentials, or application source files were altered or deleted.

---

## 4. ROOT CAUSE ANALYSIS OF THE HANG

### A. Missing Explicit Process Exit (Primary Root Cause)
In `security-correction/genuine_emulator_tests.js` (lines 6467–6476):
```javascript
  if (failedTests > 0) {
    console.error("\nFAILURES DETECTED:");
    failures.forEach((f, i) => {
      console.error(`  ${i + 1}. ${f.label} -> ${f.error}`);
    });
    process.exit(1);
  } else {
    console.log("\nALL TESTS PASSED WITH 0 FAILURES AGAINST GENUINE FIRESTORE EMULATOR!");
    // BUG: Missing process.exit(0);
  }
```
In standard Node.js applications, a script terminates when the libuv event loop has no more active event listeners, timers, or socket handles. However:
- `@firebase/rules-unit-testing` utilizes the full `@firebase/firestore` JS SDK.
- The Firestore SDK establishes long-lived gRPC-Web / HTTP/2 duplex streaming channels and keepalive timers for background connection management.
- Even though `await testEnv.cleanup()` unregisters the test apps, background connection pools and keepalive ping timers within `@firebase/firestore` maintain active ref handles in the Node event loop.
- Without an explicit `process.exit(0);`, Node refuses to exit, waiting indefinitely for network sockets that never close on their own.

### B. Shell Pipe Redirection & Wrapper Buffering
In `security-correction/run_genuine_emulator_tests.ps1`:
```powershell
cmd /c "firebase emulators:exec --only firestore ""node E:\Amrit\Amrit\security-correction\genuine_emulator_tests.js"" > `"$tmpPath`" 2>&1"
$exitCode = $LASTEXITCODE
```
- Because standard output was redirected to `$tmpPath` (`execution.tmp`), the parent PowerShell script could not read intermediate output and remained blocked synchronously at `cmd /c`.
- Because Node never exited, `firebase emulators:exec` never shut down the emulator or returned control to `cmd.exe`.
- As a result, the PowerShell script never reached line 37 where `$tmpPath` is copied to `FINAL_EMULATOR_EXECUTION.log`.

### C. Secondary Contributing Factors Evaluated
1. **JVM Heap / Emulator Status:** The Java Firestore emulator (v1.22.0) performed flawlessly, answering all 281 test queries in ~35 seconds. The JVM was not deadlocked.
2. **Single Project Mode Warning:** The emulator logged warnings about `Multiple projectIds are not recommended in single project mode (demo-amrit-security-audit vs amrit-c0ccf)`. This is a non-fatal warning and did not stall the emulator.
3. **Deadlocks in Rules Engine:** No deadlock occurred in Firestore security rules evaluation; all adversarial and positive authorization tests resolved in milliseconds.

---

## 5. VERIFICATION EVIDENCE

Inspection of `E:\Amrit\Amrit\docs\security-final\execution.tmp` proves conclusively that all tests executed and passed:

```
================================================================================
TEST RUN COMPLETE: 281 Total Tests Executed Across All Categorized Suites
  PASSED: 281
  FAILED: 0
  OVERALL SUCCESS RATE: 100.0%
--------------------------------------------------------------------------------
DETAILED TEST SUITE BREAKDOWN BY ARCHITECTURAL CATEGORY:
  1. Genuine Cloud Firestore Emulator Security Tests: 168 executed, 168 passed, 0 failed
  2. OfflineDraftStore & IndexedDB Unit Tests:        30 executed, 30 passed, 0 failed
  3. SwatMilkApp Client Integration Tests:            66 executed, 66 passed, 0 failed
  4. Stage B Core Application Repairs:                 4 executed,   4 passed, 0 failed
  5. Stage C Self-Registration & Default Provisioning: 13 executed,  13 passed, 0 failed
================================================================================

ALL TESTS PASSED WITH 0 FAILURES AGAINST GENUINE FIRESTORE EMULATOR!
```

### Stage B Verification Breakdown:
- `[STAGE_B | Order Normalizer Comprehensive Test]` — **PASSED** (all 6 legacy/modern schema variations correctly normalized).
- `[STAGE_B | S/B Shift Indicator Computation]` — **PASSED** (Morning = Green `#16A34A`, Evening = Blue `#2563EB`, Inactive = White border-slate-300).
- `[STAGE_B | View Orders Active Day Filtering]` — **PASSED** (Strict date comparison keeps today's active orders visible; total amounts correctly summed).
- `[STAGE_B | Order Archival Safeguard]` — **PASSED** (Orders dated today are NEVER prematurely archived; historical orders safely moved).

### Stage C Verification Breakdown:
- `[STAGE_C_REGISTRATION | Firestore Rules Self-Registration Permitted]` — **PASSED** (Self-registration allowed for own UID and `TEN-<uid>`).
- `[STAGE_C_REGISTRATION | ADVERSARIAL: Role Admin Claim Rejected]` — **PASSED** (Attempting to register with role `admin` or `veronic_admin` strictly denied with code 7 PERMISSION_DENIED).
- `[STAGE_C_REGISTRATION | ADVERSARIAL: Tenant ID Spoofing Rejected]` — **PASSED** (Attempting to register under another distributor's ID like `DIST-01` strictly denied).
- `[STAGE_C_PROVISIONING | Customer Provisioning Allowed with 0 Balance]` — **PASSED** (Provisioning distributor can create initial customer with zero balance).
- `[STAGE_C_PROVISIONING | ADVERSARIAL: Non-zero Initial Balance Forbidden]` — **PASSED** (Attempting to create customers with fake positive balances strictly denied).
- `[STAGE_C_PROVISIONING | Default Product Catalogue Provisioning Permitted]` — **PASSED** (Distributor can provision canonical 30+ products with positive packet sizes).
- `[STAGE_C_PROVISIONING | Controlled Transition from Provisioning to Active]` — **PASSED** (Distributor can transition to active only when `provisioning_status: 'completed'`).
- `[STAGE_C_SECURITY | ADVERSARIAL: Cross-Tenant Isolation for Self-Registered Users]` — **PASSED** (`TEN-userA` cannot read `TEN-userB` or `DIST-01` data).
- `[STAGE_C_SECURITY | ADVERSARIAL: Master Admin Financial Isolation]` — **PASSED** (Master Admin is denied read access to tenant customer accounts and financial orders).
- `[STAGE_C_FIXTURE | Canonical 29 Customer Fixture]` — **PASSED** (Exactly 29 customers with valid Gujarati names and zero balances).
- `[STAGE_C_FIXTURE | Canonical Product Catalogue Integrity]` — **PASSED** (30+ canonical products present with valid pricing).
- `[STAGE_C_FIXTURE | Product Provisioning Idempotency]` — **PASSED** (Re-running provisioning is idempotent and never overwrites customized rates).

---

## 6. RECOMMENDED PERMANENT FIX

### Fix 1: Add `process.exit(0)` to `genuine_emulator_tests.js`
In `security-correction/genuine_emulator_tests.js`, update lines 6473–6476:
```javascript
  if (failedTests > 0) {
    console.error("\nFAILURES DETECTED:");
    failures.forEach((f, i) => {
      console.error(`  ${i + 1}. ${f.label} -> ${f.error}`);
    });
    process.exit(1);
  } else {
    console.log("\nALL TESTS PASSED WITH 0 FAILURES AGAINST GENUINE FIRESTORE EMULATOR!");
    process.exit(0); // <--- Guarantees immediate, clean Node exit
  }
```

### Fix 2: Add Subprocess Timeout & Live Streaming in `run_genuine_emulator_tests.ps1`
To prevent any future process from hanging indefinitely:
1. Use `Start-Process` with a strict execution timeout (e.g., 180 seconds).
2. If the process does not terminate within the timeout, capture the process call stack, terminate the process tree, and report a timeout error rather than hanging silently.
3. Synchronize `docs/security-final/genuine_emulator_tests.js` with `security-correction/genuine_emulator_tests.js`.

---

## 7. SAFE EXECUTION PROCEDURE FOR FUTURE RUNS

When authorization is granted to run emulator tests:
1. **Pre-flight Check:** Verify port 8080 and 9099 are unallocated (`Get-NetTCPConnection -LocalPort 8080`).
2. **Apply the Fix:** Ensure `process.exit(0)` is present in `genuine_emulator_tests.js`.
3. **Execution Command:**
   Run with a synchronous timeout wrapper:
   ```powershell
   powershell -ExecutionPolicy Bypass -Command "& {
     `$p = Start-Process -FilePath 'cmd.exe' -ArgumentList '/c firebase emulators:exec --only firestore \"node security-correction/genuine_emulator_tests.js\"' -NoNewWindow -PassThru;
     if (!`$p.WaitForExit(180000)) {
       `$p.Kill();
       Write-Error 'Emulator tests timed out after 180 seconds';
       exit 1;
     }
     exit `$p.ExitCode;
   }"
   ```
4. **Post-flight Check:** Confirm all child processes exit and port 8080 is released immediately.

---
*Report compiled and certified by Principal Security & Release Engineering Agent.*
