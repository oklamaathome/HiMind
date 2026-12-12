# HiMind — guide for Claude sessions

Read this file first, then `PROGRESS.md` (what is done and what is next) and `DECISIONS.md` (why things are the way they are).
`ROADMAP.md` is the plan for the 2 AM deadline (Dec 13, 2026, Pakistan time).

## What HiMind is
A mental-wellbeing web app (final year project) built by three team members. It has a React site with tests, a journal, blogs, professionals and bookings.
"Mindi" is its chatbot. It detects emotion, intensity, stress, intent, topics, triggers and crisis language in each message, then replies.
It gives guidance only. It never diagnoses or gives medication or treatment advice.

**Language: English only.** No Urdu or Roman Urdu, even though the team PDF lists them (the user decided this).

## Layout (the repo root is the source of truth)
| Folder | What it is | How it runs |
|---|---|---|
| `frontend/` | React 19 + Vite 8 + react-router 7, recharts, jsPDF | `npm run build` gives `dist/`, which Nginx serves |
| `backend/` | Express 5 + Mongoose (ESM). Entry is `server.js`, routes are in `routes/` | `node server.js` on port 5000 (PM2 in production) |
| `chatbot/` | Plain ESM modules that the backend imports through relative paths (`../../chatbot/...`) | No process of its own |
| `chatbot/detection/` | Member 1: the detection pipeline. Crisis rules run first, then the RoBERTa model and Gemini run together, with rule fallbacks | Called by `POST /api/chatbot/detect` |
| `chatbot/knowledge-base/` | Member 3: `retrieveKnowledge()` for blogs, screening tests, professionals and RAG | Called by `/api/chatbot/message` |
| `chatbot/response-generation/` | Member 2: `response.service.js` (Gemini reply with guardrails, report narrative, template fallbacks) | Called by `POST /api/chatbot/message` and `/report-summary` |
| `emotion-service/` | FastAPI + transformers. Fine-tuned RoBERTa, multi-label, 16 emotions, about 500 MB of `model.safetensors` | uvicorn on `127.0.0.1:8000`, `POST /predict` and `GET /health` |
| `hf-space/`, `ml-training/` | Old Hugging Face Space copy and the Colab training notebook | Not deployed |
| `himind-vercel/` | A duplicate clone of github.com/sizzlingish/himind | **Ignore it. Do not edit it.** |

The single env file is the root `.env`; `backend/server.js` loads `../.env`. Keys: `PORT, MONGO_URI (Atlas), JWT_SECRET, GEMINI_API_KEY, GEMINI_MODEL, EMOTION_SERVICE_URL, EMOTION_SERVICE_TIMEOUT_MS`.
Never print, commit or paste `.env` values.

## Production (Hostinger KVM 1, shared with the FBR POS relay. DO NOT DISTURB THE RELAY)
- VPS `srv2163034.hstgr.cloud` = **187.127.115.179**, Ubuntu 26.04, 1 vCPU, 4 GB. Hostinger VM id `2163034`.
- **Live URL: http://187.127.115.179:8080**
- SSH: `ssh hisaab@187.127.115.179`. Root login is off, and `hisaab` has passwordless sudo. The key has a passphrase, so use Windows `C:\Windows\System32\OpenSSH\ssh.exe`, which uses the unlocked Windows ssh-agent. Git Bash ssh cannot unlock it.
- **The relay owns** Docker, the Caddy container on ports **80 and 443**, `node server.mjs` and `/opt/hisaab-relay*`. Never touch these, the Caddyfile, Docker or apt packages.
- HiMind is self-contained in `/opt/himind`: a private Node in `/opt/himind/node`, uv in `/opt/himind/bin`, and the Python venv in `emotion-service/.venv` (CPU torch).
- systemd services:
  - `himind-api` runs Express on 0.0.0.0:8080, serving `frontend/dist` and `/api`.
  - `himind-emotion` runs uvicorn on 127.0.0.1:8000.
  - Both use Nice, CPUWeight and MemoryMax caps so the relay always wins.
- `.env` on the VPS: PORT=8080, EMOTION_SERVICE_URL=http://127.0.0.1:8000, SERVE_FRONTEND_DIR=../frontend/dist, CORS_ORIGINS.
- Redeploy: run `bash deploy/package.sh out.tgz` locally, scp it to `/tmp`, extract over `/opt/himind`, then `bash /opt/himind/deploy/setup-vps.sh 187.127.115.179` (idempotent).
- Logs: `journalctl -u himind-api -n 50` and `journalctl -u himind-emotion -n 50`.
- The frontend calls the API with a relative base (`/api/...`). Never hardcode `http://localhost:5000`; use `API_BASE` from `frontend/src/services/api.js`.

## Working rules
- Crisis detection must run in backend code **before** any LLM call. A flagged message skips the LLM and returns the safety protocol.
- Every Gemini call needs a timeout and a deterministic fallback. The chat must still answer if Gemini or the emotion service is down.
- Change only what the deadline needs. No refactors and no new frameworks.
- After each finished step, update `PROGRESS.md`. After each real choice, add a line to `DECISIONS.md`.
- Tests: `cd backend && npm test`, `cd chatbot && npm test`.
- Git: this repo belongs to another Windows user. Run `git config --global --add safe.directory "<repo path>"` once before using git here.
