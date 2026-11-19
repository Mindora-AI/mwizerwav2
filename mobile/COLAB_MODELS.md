# Using Google Colab models with Mwizerwa (temporary)

The mobile app already calls a **stable path**:

```http
POST {AI_BASE_URL}/api/v1/conversation/messages
Content-Type: application/json

{
  "message": "I feel anxious",
  "language": "en",
  "session_id": "convo-..."
}
```

Expected JSON envelope (same as VPS FastAPI):

```json
{
  "data": {
    "reply_text": "...",
    "recommended_exercise": "grounding",
    "sentiment_placeholder": "negative",
    "is_placeholder": false,
    "model_version": "colab-afriqueqwen-v1",
    "session_id": "convo-...",
    "non_clinical_notice": "Supportive companion reply only. Not a diagnosis or treatment."
  }
}
```

While models run in Colab, expose that path via **ngrok** (or Cloudflare Tunnel). Keep the VPS for everything else (health, profile, journal ack, resources).

## App `.env` for Colab mode

```env
EXPO_PUBLIC_API_MODE=colab
EXPO_PUBLIC_API_BASE_URL=https://YOUR_VPS_HOST
EXPO_PUBLIC_AI_BASE_URL=https://YOUR_NGROK_SUBDOMAIN.ngrok-free.app
EXPO_PUBLIC_AI_TIMEOUT_MS=180000
```

Then restart Expo (`npx expo start -c`) or rebuild the APK.

## Minimal Colab notebook outline

1. Install FastAPI + uvicorn (+ your model deps) in the notebook.
2. Implement `POST /api/v1/conversation/messages` with the envelope above.
3. Optionally implement `GET /api/v1/health/live` → `{"status":"alive"}` so the app can probe AI separately.
4. Run:

```python
# Example only — adapt to your notebook
import uvicorn
from threading import Thread
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Literal

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class Msg(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    language: Literal["rw", "en", "fr"] = "en"
    session_id: str = "local-session"

@app.get("/api/v1/health/live")
def live():
    return {"status": "alive", "service": "mwizerwa-colab-ai"}

@app.post("/api/v1/conversation/messages")
def chat(payload: Msg):
    # TODO: call your Colab-loaded model here
    reply = "Urakoze kubisangiza. Ndumva ibyo uvuga."
    return {
        "data": {
            "reply_text": reply,
            "recommended_exercise": None,
            "sentiment_placeholder": "neutral",
            "is_placeholder": False,
            "model_version": "colab-afriqueqwen-v1",
            "session_id": payload.session_id,
            "non_clinical_notice": "Supportive companion reply only. Not a diagnosis or treatment.",
        }
    }

def run():
    uvicorn.run(app, host="0.0.0.0", port=8000)

Thread(target=run, daemon=True).start()
```

5. In another cell, start ngrok against port 8000:

```bash
# in Colab: install pyngrok or use the ngrok Colab snippet you prefer
ngrok http 8000
```

6. Copy the **HTTPS** forwarding URL into `EXPO_PUBLIC_AI_BASE_URL`.

## Where the app calls the model

| File | Role |
|---|---|
| `src/config/env.ts` | Resolves `apiBaseUrl` vs `aiBaseUrl` |
| `src/services/api/companionApiClient.ts` → `sendConversationMessage` | **MODEL ENDPOINT** POST |
| `src/store/appStore.ts` → `sendConversationMessage` | Orchestrates reply + offline fallback |

## Moving models to the VPS later

1. Deploy the same `/api/v1/conversation/messages` route on the VPS.
2. Set:

```env
EXPO_PUBLIC_API_MODE=vps
EXPO_PUBLIC_API_BASE_URL=https://YOUR_VPS_HOST
EXPO_PUBLIC_AI_BASE_URL=
```

3. Rebuild the APK (or restart Metro). No UI changes required.

## Colab pitfalls

- Free Colab VMs sleep — ngrok URL dies; update `.env` and rebuild/restart.
- Cold model load can exceed 60s — keep `EXPO_PUBLIC_AI_TIMEOUT_MS=180000`.
- Use HTTPS ngrok URLs on physical phones (cleartext HTTP often blocked off-LAN).
- CORS: allow `*` while testing from Expo.
