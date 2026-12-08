@echo off
set "JAVA_HOME=C:\Users\Harshil Danidhariya\.jdks\jdk-21_extract\jdk-21.0.13.0.2+1"
set "PATH=%JAVA_HOME%\bin;%PATH%"
cd /d E:\Amrit\Amrit\android-app
call gradlew.bat assembleDebug

