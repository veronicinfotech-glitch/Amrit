# Amrit Milk — Genuine Firestore Emulator Security Test Suite Runner
$env:JAVA_HOME = "C:\Users\Harshil Danidhariya\.jdks\jdk-21_extract\jdk-21.0.13.0.2+1"
$env:PATH = "$env:JAVA_HOME\bin;" + $env:PATH

Set-Location -Path "E:\Amrit\Amrit"
$rulesPath = "E:\Amrit\Amrit\firestore.rules"
$testScriptPath = "E:\Amrit\Amrit\security-correction\genuine_emulator_tests.js"
$logPath = "E:\Amrit\Amrit\docs\security-final\FINAL_EMULATOR_EXECUTION.log"
$tmpPath = "E:\Amrit\Amrit\docs\security-final\execution.tmp"

$rulesHash = (Get-FileHash -Path $rulesPath -Algorithm SHA256).Hash
$testScriptHash = (Get-FileHash -Path $testScriptPath -Algorithm SHA256).Hash
$startTime = (Get-Date).ToString("yyyy-MM-ddTHH:mm:sszzz")

$header = @"
================================================================================
          AMRIT MILK — GENUINE FIRESTORE EMULATOR EXECUTION LOG
================================================================================
Timestamp: $startTime
Project: amrit-c0ccf
Rules File Path: $rulesPath
Rules File SHA-256: $rulesHash
Test Script Path: $testScriptPath
Test Script SHA-256: $testScriptHash
Target: Google Cloud Firestore Emulator (Port 8080)
================================================================================

"@

[System.IO.File]::WriteAllText($logPath, $header, [System.Text.Encoding]::UTF8)

Write-Host "Starting Google Cloud Firestore Emulator and executing genuine test suite..." -ForegroundColor Cyan

cmd /c "firebase emulators:exec --only firestore ""node E:\Amrit\Amrit\security-correction\genuine_emulator_tests.js"" > `"$tmpPath`" 2>&1"
$exitCode = $LASTEXITCODE

if (Test-Path $tmpPath) {
    $rawLog = [System.IO.File]::ReadAllText($tmpPath)
    [System.IO.File]::AppendAllText($logPath, $rawLog, [System.Text.Encoding]::UTF8)
    Remove-Item -Path $tmpPath -Force
}

$endTime = (Get-Date).ToString("yyyy-MM-ddTHH:mm:sszzz")
$footer = @"

================================================================================
EXECUTION SUMMARY:
Ended At: $endTime
Process Exit Code: $exitCode
================================================================================
"@

[System.IO.File]::AppendAllText($logPath, $footer, [System.Text.Encoding]::UTF8)
Write-Host "Execution log written to $logPath with exit code $exitCode" -ForegroundColor Green
exit $exitCode
