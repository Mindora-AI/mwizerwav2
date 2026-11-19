# Colab notebook — AfriqueQwen on `/api/v1/conversation/messages`

Paste these cells **in order** into a new Google Colab notebook.  
Runtime: **GPU (T4)** recommended.

When finished, put the ngrok HTTPS URL into `mobile/.env` as `EXPO_PUBLIC_AI_BASE_URL`.

---

## Cell 1 — GPU check + install

```python
!nvidia-smi

# CUDA-enabled llama-cpp (Colab GPU). Takes a few minutes.
!CMAKE_ARGS="-DGGML_CUDA=on" pip install -q llama-cpp-python --force-reinstall --no-cache-dir
!pip install -q fastapi uvicorn pyngrok pydantic huggingface_hub
```

If the CUDA build fails, fall back to CPU (slower):

```python
!pip install -q llama-cpp-python fastapi uvicorn pyngrok pydantic huggingface_hub
```

---

## Cell 2 — Download AfriqueQwen GGUF (~2.9 GB)

```python
from pathlib import Path
from huggingface_hub import hf_hub_download

MODEL_DIR = Path("/content/models/afriqueqwen")
MODEL_DIR.mkdir(parents=True, exist_ok=True)

MODEL_PATH = Path(
    hf_hub_download(
        repo_id="mradermacher/AfriqueQwen3.5-4B-Instruct-v1-i1-GGUF",
        filename="AfriqueQwen3.5-4B-Instruct-v1.i1-Q4_K_M.gguf",
        local_dir=str(MODEL_DIR),
    )
)
print("Model ready at:", MODEL_PATH)
print("Size MB:", round(MODEL_PATH.stat().st_size / 1e6, 1))
```

---

## Cell 3 — Load model + FastAPI (same contract as Mwizerwa)

```python
import re
from threading import Thread, Lock
from typing import Dict, List, Literal, Optional

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from llama_cpp import Llama
from pydantic import BaseModel, Field

# ---- Match ai_engine mental-health style (shortened for Colab) ----
SYSTEM_PROMPT = """
You are a warm, attentive, emotionally considerate conversational AI assistant
for Mwizerwa. Your purpose is to understand the user and help them feel heard
before attempting to solve their problems.

CORE PRINCIPLE: UNDERSTANDING BEFORE SOLUTIONS.
When a user shares difficulty, prioritize understanding over advice.
Do not invent feelings or details they have not shared.
Respond in the language of the user's latest message (Kinyarwanda, French, or English).
Keep replies concise (usually 1–4 natural sentences).
You are not a clinician. Do not diagnose or prescribe treatment.
If there is crisis language, gently encourage contacting local emergency support (Rwanda 114).
""".strip()

def clean_response(text: str) -> str:
    if not text:
        return ""
    cleaned = text
    for token in ("<|im_start|>", "<|im_end|>", "<|endoftext|>"):
        cleaned = cleaned.replace(token, "")
    cleaned = re.sub(r"<think>.*?</think>", "", cleaned, flags=re.DOTALL)
    if "<think>" in cleaned:
        cleaned = cleaned.split("<think>", 1)[0]
    return cleaned.strip()

def match_exercise(text: str) -> Optional[str]:
    t = (text or "").lower()
    grounding = ("anxious", "anxiety", "panic", "overwhelm", "ubwoba", "hangayitse", "afraid", "worried")
    breathing = ("breath", "breathe", "umwuka", "humeka", "respir", "chest", "tight")
    quotes = ("hope", "lonely", "icyizere", "irungu", "espoir", "seul")
    if any(k in t for k in grounding):
        return "grounding"
    if any(k in t for k in breathing):
        return "breathing"
    if any(k in t for k in quotes):
        return "quotes"
    return None

print("Loading AfriqueQwen into GPU/CPU ...")
llm = Llama(
    model_path=str(MODEL_PATH),
    n_ctx=4096,
    n_threads=4,
    n_gpu_layers=-1,   # use GPU; set to 0 if CUDA wheel failed
    verbose=False,
)
print("Model loaded.")

# Per-session history (system + turns). Locked for thread safety.
sessions: Dict[str, List[Dict[str, str]]] = {}
sessions_lock = Lock()
MAX_HISTORY_MESSAGES = 12  # excluding system

def get_messages(session_id: str) -> List[Dict[str, str]]:
    with sessions_lock:
        if session_id not in sessions:
            sessions[session_id] = [{"role": "system", "content": SYSTEM_PROMPT}]
        return list(sessions[session_id])

def commit_turn(session_id: str, user_text: str, assistant_text: str) -> None:
    with sessions_lock:
        msgs = sessions.setdefault(session_id, [{"role": "system", "content": SYSTEM_PROMPT}])
        msgs.append({"role": "user", "content": user_text})
        msgs.append({"role": "assistant", "content": assistant_text})
        # Keep system + last N messages
        if len(msgs) > 1 + MAX_HISTORY_MESSAGES:
            sessions[session_id] = [msgs[0]] + msgs[-(MAX_HISTORY_MESSAGES):]

def generate_reply(session_id: str, user_text: str) -> str:
    messages = get_messages(session_id) + [{"role": "user", "content": user_text}]
    raw = llm.create_chat_completion(
        messages=messages,
        temperature=0.7,
        top_p=0.9,
        max_tokens=512,
    )
    content = (
        (raw.get("choices") or [{}])[0]
        .get("message", {})
        .get("content", "")
    )
    cleaned = clean_response(content or "")
    if cleaned:
        commit_turn(session_id, user_text, cleaned)
    return cleaned

app = FastAPI(title="Mwizerwa Colab AfriqueQwen")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class Msg(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    language: Literal["rw", "en", "fr"] = "en"
    session_id: str = Field(default="local-session", max_length=80)

@app.get("/api/v1/health/live")
def live():
    return {"status": "alive", "service": "mwizerwa-colab-afriqueqwen"}

@app.post("/api/v1/conversation/messages")
def chat(payload: Msg):
    """Same path the mobile app calls via EXPO_PUBLIC_AI_BASE_URL."""
    reply = generate_reply(payload.session_id or "local-session", payload.message.strip())
    if not reply:
        reply = {
            "en": "I'm here with you. Would you like to say a little more?",
            "rw": "Ndi hano nawe. Urifuza kongera kubivuga?",
            "fr": "Je suis là. Voulez-vous en dire un peu plus ?",
        }.get(payload.language, "I'm here with you.")
    return {
        "data": {
            "reply_text": reply,
            "recommended_exercise": match_exercise(payload.message),
            "sentiment_placeholder": "neutral",
            "is_placeholder": False,
            "model_version": "colab-afriqueqwen-v1",
            "session_id": payload.session_id,
            "non_clinical_notice": "Supportive companion reply only. Not a diagnosis or treatment.",
        }
    }

def run():
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")

Thread(target=run, daemon=True).start()
print("FastAPI listening on :8000")
```

---

## Cell 4 — ngrok public URL

```python
from pyngrok import ngrok

# https://dashboard.ngrok.com/get-started/your-authtoken
ngrok.set_auth_token("PASTE_YOUR_NGROK_TOKEN_HERE")

# Kill old tunnels if you re-run this cell
try:
    ngrok.kill()
except Exception:
    pass

tunnel = ngrok.connect(8000, bind_tls=True)
print("EXPO_PUBLIC_AI_BASE_URL =", tunnel.public_url)
```

Open that HTTPS URL once in a browser if ngrok shows an interstitial, then continue.

---

## Cell 5 — Smoke test inside Colab

```python
import requests

base = tunnel.public_url  # from cell 4
print(requests.get(f"{base}/api/v1/health/live", timeout=30).json())

r = requests.post(
    f"{base}/api/v1/conversation/messages",
    json={"message": "I feel anxious today", "language": "en", "session_id": "colab-test"},
    timeout=180,
)
print(r.status_code)
print(r.json())
```

First reply can take 30–120s while the model warms up.

---

## Wire the mobile app

`mwizerwav1/mobile/.env`:

```env
EXPO_PUBLIC_API_MODE=colab
EXPO_PUBLIC_API_BASE_URL=https://YOUR_VPS_OR_SAME_NGROK
EXPO_PUBLIC_AI_BASE_URL=https://YOUR_NGROK_HTTPS_URL
EXPO_PUBLIC_AI_TIMEOUT_MS=180000
```

If you only have Colab right now (no VPS yet):

```env
EXPO_PUBLIC_API_MODE=colab
EXPO_PUBLIC_API_BASE_URL=https://YOUR_NGROK_HTTPS_URL
EXPO_PUBLIC_AI_BASE_URL=https://YOUR_NGROK_HTTPS_URL
EXPO_PUBLIC_AI_TIMEOUT_MS=180000
```

Then:

```bash
cd mwizerwav1/mobile
npx expo start -c
```

---

## Troubleshooting

| Issue | Fix |
|---|---|
| CUDA / llama-cpp build fails | Use CPU install cell; set `n_gpu_layers=0` |
| OOM on T4 | Keep Q4_K_M; lower `n_ctx` to 2048; `max_tokens=256` |
| ngrok URL dies | Colab runtime disconnected — re-run cells 3–4, update `.env` |
| App still mocked | Wrong `AI_BASE_URL`, or interstitial not accepted; check Metro amber hint |
| Empty / weird replies | `clean_response` strips `<think>` blocks; increase `max_tokens` slightly |

When you move the model to the VPS, deploy the same route there and clear `EXPO_PUBLIC_AI_BASE_URL`.
