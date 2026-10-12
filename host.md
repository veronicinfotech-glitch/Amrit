# ⚡ Free Hosting Guide

## 🌟 Method 1: Render.com (100% Free & Permanent)

### 1. Push code to GitHub:
```bash
git add .
git commit -m "deploy"
git push
```

### 2. Deploy on Render.com:
1. Open **[Render.com](https://render.com)** and sign in with GitHub.
2. Click **New +** ➜ **Web Service**.
3. Select your GitHub repository.
4. Set the following fields:
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`
5. Click **Create Web Service**.

🎉 **Your Live URL**: `https://your-app.onrender.com`

---

## ⚡ Method 2: Cloudflare Tunnel (Instant Live in 1 Minute)

Run your app live instantly from your computer:

```bash
# Terminal 1: Start Backend
cd backend && npm start

# Terminal 2: Get Free HTTPS Live URL
npx cloudflared tunnel --url http://localhost:5000
```

👉 You will get a free live URL: `https://xxxx.trycloudflare.com`

---

## 📱 Update URL in Android APK:

1. In `frontend/public/app.js` and `android-app/app/src/main/assets/app.js`, set:
```javascript
const API_BASE_URL = 'https://your-app.onrender.com/api';
```

2. Build APK:
```bash
cd android-app
./gradlew assembleDebug
```
👉 APK Location: `android-app/app/build/outputs/apk/debug/app-debug.apk`
