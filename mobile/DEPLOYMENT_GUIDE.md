# Mwizerwa — Deployment guide (APK + VPS + Colab)

This guide assumes:

- FastAPI is already running on your **VPS**
- Models may run temporarily on **Google Colab** (ngrok)
- You want a **working Android APK** that talks to those backends

Related docs: [BUILD_APK.md](BUILD_APK.md) · [COLAB_MODELS.md](COLAB_MODELS.md) · [.env.example](.env.example)

---

## 1) Set your backend URLs

Edit `mwizerwav1/mobile/.env` (create from `.env.example` if needed).

### VPS only (API + AI on the same host)

```env
EXPO_PUBLIC_API_MODE=vps
EXPO_PUBLIC_API_BASE_URL=https://YOUR_VPS_HOST
EXPO_PUBLIC_AI_BASE_URL=
EXPO_PUBLIC_AI_TIMEOUT_MS=180000
```

Use your real host, e.g. `https://api.mwizerwa.rw` or `http://203.0.113.10:8000` (HTTPS preferred).

### VPS + Colab models

```env
EXPO_PUBLIC_API_MODE=colab
EXPO_PUBLIC_API_BASE_URL=https://YOUR_VPS_HOST
EXPO_PUBLIC_AI_BASE_URL=https://xxxx.ngrok-free.app
EXPO_PUBLIC_AI_TIMEOUT_MS=180000
```

### Local PC API (dev)

```env
EXPO_PUBLIC_API_MODE=local
EXPO_PUBLIC_API_BASE_URL=http://10.100.20.57:8000
EXPO_PUBLIC_AI_BASE_URL=
```

Phone and PC must share Wi‑Fi; use the IP Expo shows in `Metro: exp://IP:8081`.

**Important:** `.env` is baked at Metro/start or APK build time. After changing it, restart with cache clear or rebuild the APK.

---

## 2) Test the connection before building an APK

### A. Browser / curl (from your PC)

```bash
curl -s https://YOUR_VPS_HOST/api/v1/health/live
```

Expect JSON with `"status":"alive"` (or equivalent).

Conversation probe:

```bash
curl -s -X POST https://YOUR_VPS_HOST/api/v1/conversation/messages \
  -H "Content-Type: application/json" \
  -d "{\"message\":\"hello\",\"language\":\"en\",\"session_id\":\"test-1\"}"
```

If using Colab for AI, run the same POST against `EXPO_PUBLIC_AI_BASE_URL`.

### B. Expo Go / Dev Client

```bash
cd mwizerwav1/mobile
npm install
npx expo start -c
```

Open the app → Conversation → send a message.

| Result | Meaning |
|---|---|
| Natural / long reply, no amber hint | AI host OK |
| Short canned reply + amber “AI server unreachable” | App fell back offline — fix URL / firewall / Colab |
| Crash | See Metro redbox — report stack |

---

## 3) Build the APK (exact commands)

```bash
cd mwizerwav1/mobile
npm install

# Put final VPS/Colab URLs in .env FIRST

npx expo prebuild --platform android --clean
npm run apk:debug
# or
npm run apk:release
```

APK paths (typical):

- Debug: `android/app/build/outputs/apk/debug/app-debug.apk`
- Release: `android/app/build/outputs/apk/release/app-release.apk`

Cloud APK:

```bash
npm run eas:apk
```

Full notes: [BUILD_APK.md](BUILD_APK.md).

Install on a phone:

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 4) Temporarily connect chat to Google Colab

1. Follow [COLAB_MODELS.md](COLAB_MODELS.md) to run FastAPI + model in Colab.
2. Expose with ngrok → copy HTTPS URL.
3. Set `EXPO_PUBLIC_API_MODE=colab` and `EXPO_PUBLIC_AI_BASE_URL=https://…ngrok…`.
4. Keep `EXPO_PUBLIC_API_BASE_URL` on the VPS.
5. Rebuild APK **or** `npx expo start -c` for a Dev Client / Expo session.

Chat uses:

`POST {AI_BASE_URL}/api/v1/conversation/messages`  
(implemented in `companionApiClient.sendConversationMessage`)

Other routes (health, journal ack, resources, profile) stay on the VPS.

---

## 5) Common errors

| Symptom | Fix |
|---|---|
| Mock / placeholder replies after a long wait | AI URL wrong, Colab asleep, or timeout — check Metro warning with `aiBaseUrl` |
| `COMPANION_API_OFFLINE` / network failed | Phone cannot reach host; firewall, wrong IP, HTTP blocked |
| Cleartext / “cleartext communication not permitted” | Rebuild with `usesCleartextTraffic: true` (already set) or use HTTPS |
| Health OK but chat fails | You pointed AI to Colab but forgot ngrok / path mismatch |
| APK still hits old URL | `.env` changed after build — rebuild |
| `expo prebuild` / Gradle SDK errors | Install Android SDK, set `ANDROID_HOME`, JDK 17 |
| Git Bash `$env:FOO=` errors | That’s PowerShell — in bash use `export FOO=bar` or edit `.env` |

---

## 6) Architecture reminder

```text
Mobile APK
  ├─ apiBaseUrl  → VPS FastAPI   (health, profile, journal ack, resources, …)
  └─ aiBaseUrl   → VPS or Colab  (conversation LLM only)
```

Switching Colab → full VPS later = clear `EXPO_PUBLIC_AI_BASE_URL` and rebuild. No UI rewrite.
