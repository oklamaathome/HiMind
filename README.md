# HiMind: AI mental-wellbeing companion for university students

**Live app:** http://187.127.115.179:8080 · **Repo:** https://github.com/oklamaathome/HiMind · CS-451 Final Project · **Track B (Product)**

HiMind is a mental-wellbeing web platform with self-check screening tests, articles, a mood journal, guided activities and verified professionals. Its chatbot **Mindi** reads each message with a **fine-tuned RoBERTa emotion model** and an LLM analysis layer. It shows the user their emotions, intensity, stress level and intent, replies with safe and supportive guidance, recommends relevant HiMind content, and can produce a downloadable **psychological wellbeing report (PDF)**.

> ⚠️ HiMind gives guidance only. It does **not** diagnose, prescribe or replace professional or emergency care. AI outputs can be wrong. In an emergency, call **1122** (Pakistan) or your local emergency number.

---

## Features
| Area | What it does |
|---|---|
| Emotion detection | Fine-tuned `roberta-base` with 16 emotion labels (multi-label, sigmoid, per-label thresholds). Each emotion gets an intensity from 0 to 100 (mild, moderate or strong) and a confidence. |
| Message analysis | Sentiment, intent (support, advice, exercise, information, find a professional…), topics, trigger phrases and stress level (low, moderate or high). Uses Gemini structured output with deterministic fallbacks. |
| Safety | Deterministic crisis rules run **before** any LLM call. Two tiers: **full safety card** (helplines, no AI reply) and a **gentle check-in** for passive or hopeless language. Output guardrail blocks medication and diagnosis. |
| Replies | Context-aware, guard-railed Gemini replies with a template fallback. ↻ Regenerate. 👍/👎 and optional 1–5★ experience rating. |
| Recommendations | HiMind articles, screening tests (non-diagnostic), Dashboard activities (Breathing Reset, Grounding, Mindful Walking, Sleep Relaxation) and approved professionals, chosen from the analysis. |
| Memory | Logged-in users get saved chat history and a short long-term memory note (no diagnoses stored). Repeated-concern tracking only with consent. |
| Report | A 3-page A4 PDF with an emotional profile, stress trend chart, triggers, a message-level table, safety review, recommendations and a disclaimer. |

## Architecture
```
Browser (React 19 + Vite SPA)
   │  same origin, port 8080
   ▼
Express 5 API (backend/)  ── serves frontend/dist and /api
   ├── chatbot/detection        Member 1: crisis rules → RoBERTa + Gemini analysis → calibration
   ├── chatbot/knowledge-base   Member 3: RAG and recommendations (blogs, tests, professionals)
   ├── chatbot/response-generation  Member 2: guard-railed reply, memory, report narrative
   ├── MongoDB Atlas            users, chat history, feedback, consented detection logs
   └── FastAPI emotion-service (127.0.0.1:8000)  fine-tuned RoBERTa on CPU
```

## Model summary
- **Base:** `roberta-base`, fine-tuned for multi-label emotion classification (BCE with capped positive weights, seed 42). Training is in `ml-training/himind_emotion_training_colab.ipynb`.
- **Data:** GoEmotions (simplified) and EmpatheticDialogues, mapped to HiMind's 16 labels, plus domain seed examples.
- **Weights:** [`Alina07Amir/himind-emotion-roberta`](https://huggingface.co/Alina07Amir/himind-emotion-roberta) on Hugging Face (about 500 MB, not stored in git).
- **Labels:** happiness, sadness, anger, fear, anxiety, loneliness, frustration, guilt, shame, hopelessness, overwhelm, disappointment, relief, confusion, surprise, neutral.
- **Evaluation:** `evaluation/run_eval.mjs` compares the model with a rule-based baseline and a majority-class baseline, and runs a 24-question chatbot test set. Results are in [`docs/evaluation/results.md`](docs/evaluation/results.md).

## Run it locally
Requirements: Node 20+, Python 3.10–3.12, a MongoDB URI and a Gemini API key.

```bash
# 1. secrets
cp .env.example .env          # fill MONGO_URI, JWT_SECRET, GEMINI_API_KEY (never commit .env)

# 2. emotion model service
cd emotion-service
python -m venv .venv && . .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt
python -c "from huggingface_hub import snapshot_download; snapshot_download('Alina07Amir/himind-emotion-roberta', local_dir='model')"
uvicorn app:app --host 127.0.0.1 --port 8000

# 3. API (new terminal)
cd chatbot && npm ci && cd ../backend && npm ci && node server.js     # http://localhost:5000

# 4. Frontend (new terminal)
cd frontend && npm ci && npm run dev                                  # http://localhost:5173 (proxies /api)
```
Set `EMOTION_SERVICE_URL=http://127.0.0.1:8000` in `.env`. The app still works without the emotion service or Gemini, through rule-based fallbacks.

**Tests:** `cd chatbot && npm test` (15 tests) · `cd backend && npm test` (4 tests) · evaluation: `node evaluation/run_eval.mjs <apiBase> <emotionBase>`

## Deployment
A self-contained deploy to an Ubuntu VPS (systemd, low CPU priority, memory caps, port 8080):
`bash deploy/package.sh out.tgz` → copy it to the server → `bash deploy/setup-vps.sh <public-ip>`. See `deploy/setup-vps.sh`.

## Documents
- Final report (D6): `docs/HiMind_Final_Report.pdf`
- User guide (D6a): `docs/HiMind_User_Guide.pdf`
- Proposal (D1): `docs/HiMind_Proposal_D1.pdf`
- Slides (D7): `presentation/HiMind_FYP_Presentation.pdf`
- LLM test set, prompt version log, cost, latency and failures: `docs/llm/`
- Demo script: `DEMO_SCRIPT.md`

## Responsible AI
- Crisis-first deterministic gate, helplines and a two-tier check-in.
- No diagnosis, medication or treatment, enforced in the prompt and by an output filter.
- An in-app notice that outputs can be wrong.
- Consent-gated concern tracking, deletable history, and no personal data in logs.

## AI-use statement
AI coding assistants were used during development (implementation, debugging, deployment scripts and drafting documentation). The team reviewed and tested all generated work and can explain every component. Details are in the final report.

## Team
| Member | Role |
|---|---|
| [Name, ID] | Emotion detection & safety (Member 1) |
| [Name, ID] | Chatbot & response generation (Member 2) |
| [Name, ID] | Knowledge base & recommendations (Member 3) |
