# 1. RUN BACKEND SERVER (Database + REST API + Web Mobile App)
# Note: Clears port 5000 first to avoid EADDRINUSE
fuser -k 5000/tcp 2>/dev/null; cd /home/vijay-odedra/Documents/vero-milk/backend && npm run seed && npm start

# 2. ACCEPT ANDROID SDK LICENSES (Run once)
mkdir -p $HOME/Android/Sdk/licenses && printf "24333f8a63b6825ea9c5514f83c2829b004d1fee\nd56f5187479451eabf01fb78af6dfcb131a6481e\n84831b9409646a53fe443e802029e7a7ac4d51f2\n601085b94cd77f6b5493eebd5127d46eb0f01ee0\n859f310343e4f2e16e6aa4063599232f75e40957\n" > $HOME/Android/Sdk/licenses/android-sdk-license

# 3. BUILD ANDROID APK (Generate APK file)
cd /home/vijay-odedra/Documents/vero-milk/android-app && gradle assembleDebug

# 4. DIRECT APK OUTPUT LOCATION (Copy to Mobile Phone)
# File: /home/vijay-odedra/Documents/vero-milk/android-app/app/build/outputs/apk/debug/app-debug.apk

# 5. DOWNLOAD DIRECTLY ON PHONE BROWSER:
# Open: http://<your-pc-ip>:5000/download-apk






