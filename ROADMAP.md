# HiMind: roadmap to 2 AM

Goal: type one link and everything works. The chatbot replies, shows emotion intensity, stress and intent, and lets the user download a professional psychological report. A university presentation is ready.
Time available: about 2.5 h (23:30 → 02:00). Status lives in `PROGRESS.md` and the reasons in `DECISIONS.md`.

---

## Phase 0: Setup (23:30–23:45) · the user's part
1. **SSH access:** VPS IP, and an SSH key that already works (`ssh root@IP` with no password prompt), so Claude can run deploy commands. Otherwise Claude hands over the commands to paste.
2. **Domain?** With a domain, point an A record at the VPS IP to get HTTPS. Without one, the link is `http://<VPS-IP>`.
3. **MongoDB Atlas:** Network Access → Add IP → the VPS IP.
4. **Gemini key:** confirm the key in `.env` still has quota. Every feature falls back if it doesn't, but replies are much better with it.

## Phase 1: The chat actually replies (23:45–00:35) · code
| Step | Files | What |
|---|---|---|
| 1.1 | `frontend/src/services/api.js` and the 8 files that call localhost | `export const API_BASE = import.meta.env.VITE_API_URL ?? ""`. Replace every `http://localhost:5000`. |
| 1.2 | `backend/server.js` | CORS origins from `CORS_ORIGINS` env (plus localhost for dev). `trust proxy`. Health check also reports the emotion-service status. |
| 1.3 | `chatbot/response-generation/response.service.js` | `generateReply({message, recentMessages, detection, retrieval})`. Gemini text call with a guardrail system prompt: empathetic, no diagnosis, no medication, adapts tone to stress and intensity, cites retrieved HiMind content. 10 s timeout. Template fallback keyed on intent and emotion. |
| 1.4 | `backend/routes/chatbotRoutes.js` | `POST /api/chatbot/message`: runs `runDetection`. If crisis, returns the safety protocol and does **not** call the LLM. Otherwise runs `retrieveKnowledge` and `generateReply`. Returns `{reply, detection, retrieval, safetyProtocol}` and logs as `/detect` does today. |
| 1.5 | `frontend/src/components/Chatbot.jsx` | The bot bubble is the real reply. Under each user message an **insight strip** shows the primary emotion with an intensity bar (0–100, mild, moderate or strong), a stress meter (low, moderate or high, colour-coded), an intent chip and topic chips. Blog and test suggestions show as links. 4 suggested prompt chips appear on an empty chat. |

## Phase 2: Psychological report (00:35–01:00) · code
- `POST /api/chatbot/report-summary` takes the session's detection list and returns a Gemini narrative: an overview, emotional patterns, stressors, coping suggestions. It has a fallback built from the numbers alone.
- A **Download Report** button in the chat header calls `frontend/src/utils/report.js` (jsPDF). It produces an A4 PDF:
  1. Branded header (HiMind, "Wellbeing Conversation Report"), name or "Guest", date, session ID, message count
  2. Summary (the narrative)
  3. Emotional profile: a table of the top emotions with average and peak intensity, and bars
  4. Stress assessment: average, peak, a trend across messages, the low, moderate and high distribution
  5. Intents and topics, and the identified triggers
  6. Message timeline table: time, short excerpt, emotion and intensity, stress, intent
  7. Safety notes: whether crisis language was flagged, with helpline information
  8. Recommendations: HiMind tests, blogs, professionals
  9. A footer disclaimer on every page: "not a clinical diagnosis", plus page numbers

## Phase 3: Deploy on the KVM 1 (01:00–01:35)
```bash
# base (Ubuntu 22.04/24.04)
fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile && echo '/swapfile none swap sw 0 0' >> /etc/fstab
curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt install -y nodejs nginx python3-venv python3-pip git
npm i -g pm2

# code → /opt/himind (git push/clone, or scp of the repo without node_modules, dist or model)
# .env → /opt/himind/.env  (EMOTION_SERVICE_URL=http://127.0.0.1:8000, EMOTION_SERVICE_TIMEOUT_MS=5000, CORS_ORIGINS=http://<IP or domain>)

# emotion service
cd /opt/himind/emotion-service && python3 -m venv .venv && . .venv/bin/activate
pip install torch --index-url https://download.pytorch.org/whl/cpu && pip install fastapi "uvicorn[standard]" transformers huggingface_hub pydantic
huggingface-cli download Alina07Amir/himind-emotion-roberta --local-dir ./model   # or scp the local model/ folder
pm2 start ".venv/bin/uvicorn app:app --host 127.0.0.1 --port 8000" --name himind-emotion
curl 127.0.0.1:8000/health

# backend + chatbot
cd /opt/himind/backend && npm ci --omit=dev && cd ../chatbot && npm ci --omit=dev
cd ../backend && pm2 start server.js --name himind-api && curl 127.0.0.1:5000/api/health

# frontend
cd /opt/himind/frontend && npm ci && npm run build
# nginx: root /opt/himind/frontend/dist; location / { try_files $uri /index.html; }
#        location /api/ { proxy_pass http://127.0.0.1:5000; }  client_max_body_size 10m;
nginx -t && systemctl reload nginx
pm2 save && pm2 startup
# domain only: apt install -y certbot python3-certbot-nginx && certbot --nginx -d <domain>
ufw allow OpenSSH && ufw allow 'Nginx Full' && ufw --force enable
```

## Phase 4: Check on the public URL (01:35–01:50)
Register and log in → send "I have exams next week and can't sleep, I'm so stressed". You should get a real reply plus an insight strip with emotion, intensity, high stress and intent. Next, send a crisis test phrase and confirm the safety protocol appears and no LLM reply. Then download the report, take a test quiz and check it saves, and load the dashboard. Restart the VPS if there is time and confirm everything comes back.

## Presentation (in parallel, ready by about 01:30)
About 14 slides, in a clean academic style: title and team → problem and motivation → objectives → system architecture → Member 1 detection (RoBERTa, 16 emotions, intensity, stress, crisis-first) → Member 3 knowledge base and RAG → Member 2 response generation and guardrails → psychological report → tech stack and deployment → demo flow → results and evaluation (model metrics from `ml-training/` and `emotion-service/model/README.md`) → ethics and safety → limitations and future work → Q&A.

## Buffer (01:50–02:00)
Fix whatever Phase 4 found. Nothing new goes in after 01:50.

## Risks and fallbacks
| Risk | Fallback |
|---|---|
| Out of Gemini quota | Template replies and rule-based detection still work (already built into the detection layer). |
| torch install or model download is slow | Start it **first** in Phase 3, in the background. The backend already falls back to rule emotion detection if `/predict` fails. |
| Atlas refuses the VPS | Check the Atlas IP whitelist. As a last resort, `apt install mongodb` on the VPS. |
| No domain or HTTPS | Serve on `http://IP`. `crypto.randomUUID` already has a non-HTTPS fallback in `Chatbot.jsx`. |
