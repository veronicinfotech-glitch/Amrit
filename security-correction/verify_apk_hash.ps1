Add-Type -AssemblyName System.IO.Compression.FileSystem
$apkPath = "E:\Amrit\Amrit\android-app\app\build\outputs\apk\debug\app-debug.apk"
$zip = [System.IO.Compression.ZipFile]::OpenRead($apkPath)
$entry = $zip.GetEntry("assets/app.js")
$stream = $entry.Open()
$sha = [System.Security.Cryptography.SHA256]::Create()
$hashBytes = $sha.ComputeHash($stream)
$apkAssetHash = [System.BitConverter]::ToString($hashBytes).Replace("-", "")
$stream.Close()
$zip.Dispose()

$srcHash = (Get-FileHash -Path "E:\Amrit\Amrit\frontend\public\app.js" -Algorithm SHA256).Hash
$assetsSrcHash = (Get-FileHash -Path "E:\Amrit\Amrit\android-app\app\src\main\assets\app.js" -Algorithm SHA256).Hash

Write-Host "APK assets/app.js SHA-256:             $apkAssetHash"
Write-Host "frontend/public/app.js SHA-256:        $srcHash"
Write-Host "android-app/.../assets/app.js SHA-256: $assetsSrcHash"
Write-Host "Exact Byte Match (APK vs Frontend):    $($apkAssetHash -eq $srcHash)"
Write-Host "Exact Byte Match (APK vs Assets):      $($apkAssetHash -eq $assetsSrcHash)"

