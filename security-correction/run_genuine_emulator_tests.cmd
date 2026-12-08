@echo off
setlocal
set "JAVA_HOME=C:\Users\Harshil Danidhariya\.jdks\jdk-21_extract\jdk-21.0.13.0.2+1"
set "PATH=%JAVA_HOME%\bin;%PATH%"

cd /d E:\Amrit\Amrit
echo Starting Genuine Firebase Firestore Emulator and Test Suite...
call firebase emulators:exec --only firestore "node E:\Amrit\Amrit\security-correction\genuine_emulator_tests.js"
endlocal

