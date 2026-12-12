# Progress

Deadline: **02:00, Dec 13, 2026 (PKT)**. Plan: `ROADMAP.md`. Update this file after every finished step.
Status markers: `[x]` done · `[~]` in progress · `[ ]` to do · `[-]` cut

## State found on 2026-12-12, 23:25
- [x] Member 1 detection pipeline works: emotion (RoBERTa plus fallback), intensity, sentiment, intent, topics, triggers, stress, crisis, repeated concerns. `POST /api/chatbot/detect`.
- [x] Member 3 `retrieveKnowledge()` exists in `chatbot/knowledge-base/`, but nothing calls it.
- [ ] Member 2 reply generation does not exist. The chatbot prints raw detection text and never answers the user.
- [ ] Ten or more frontend calls are hardcoded to `http://localhost:5000`.
- [ ] Backend CORS only allows localhost:5173 and 5174.
- [ ] `.env` `EMOTION_SERVICE_URL` points at a Streamlit app that has no `/predict`.
- [ ] Nothing is deployed.

## Phase 0: Setup
- [x] CLAUDE.md, PROGRESS.md, DECISIONS.md, ROADMAP.md
- [x] VPS access: `hisaab@187.127.115.179` (root SSH off) through the Windows ssh-agent
- [x] MongoDB Atlas reachable from the VPS (`/api/health` says database connected)

## Phase 1: Chat that actually replies (23:45–00:35)
- [x] `frontend/src/services/api.js` with `API_BASE`, and every hardcoded localhost URL replaced (Vite dev proxy for /api)
- [x] Backend CORS from `CORS_ORIGINS`, trust proxy, `/api/health` reports DB, emotion service and Gemini. API no longer exits if Atlas is down; it retries.
- [x] `chatbot/response-generation/response.service.js` (Gemini reply, output guardrail regex, template fallback, report narrative)
- [x] `POST /api/chatbot/message` (detect, crisis gate, retrieve with professionals from Service, reply)
- [x] Chat UI: reply bubble, insight strip with the "HiMind RoBERTa model" badge, confidence, emotion chips, intensity and stress bars, intent and topic chips. "Recommended for you" cards (articles, screening tests, professionals) use in-app navigation. Suggested prompt chips.

## Phase 2: Psychological report PDF (00:35–01:00)
- [x] `POST /api/chatbot/report-summary` (Gemini narrative with a fallback)
- [x] "📄 Report" button gives `frontend/src/utils/report.js`, a 3-page A4 PDF (stat cards, emotion table with bars, stress chart, themes and triggers, message table, safety, recommendations, methodology, disclaimer footer)

## Notes from the build (2026-12-12, 23:40)
- `gemini-2.5-flash` is retired for this key, so we switched to `GEMINI_MODEL=gemini-3.5-flash-lite` (in `.env` and as the code default).
- Local run: `.claude/launch.json` has emotion (8000), backend (5000) and frontend (5173). The local `.env` `EMOTION_SERVICE_URL` is now `http://127.0.0.1:8000`.
- The trained model runs on CPU in about 0.1 s per message.
- Deploy bundle: `bash deploy/package.sh <out.tgz>`. On the VPS: extract to `/opt/himind`, then run `bash deploy/setup-vps.sh <ip-or-domain>`.

## Phase 3: Deploy ✅ LIVE at http://187.127.115.179:8080 (2026-12-13, 00:05)
- [x] Self-contained in `/opt/himind` on port 8080 (D16). systemd `himind-api` and `himind-emotion` with Nice, CPUWeight and MemoryMax caps. 2 GB swap added.
- [x] FBR POS relay untouched: `deploy-relay-1` and `deploy-caddy-1` still up after the deploy.
- [x] Emotion model loaded on the VPS (CPU), and `/api/health` is all green.

## Phase 3b: Member 2 extras (built after the first deploy, live)
- [x] Saved history for logged-in users (`ChatConversation`, restored on chat open, "＋ New" starts a fresh chat). Protected by an HMAC `chatToken` issued at login and register.
- [x] Long-term memory: a rolling 70-word note refreshed every 3 user messages and used in the prompt. No diagnoses are stored.
- [x] 👍/👎 on each reply (👎 asks for an optional comment), plus a one-time 1–5 star "How is Mindi helping?" card after 4 replies. Stored in `ChatFeedback`.
- [x] ↻ Regenerate on the latest reply (a different approach, replaces the stored reply).
- [x] Prompt: answer what is asked, don't over-interpret, ask one clarifying question if unclear, no medical advice or treatment.
- [x] After login or signup, the user goes to the homepage (`AuthForm.jsx`).

## Phase 4: End-to-end check on the public URL
- [x] Guest chat: reply, RoBERTa badge (99% confidence), recommendations, 👍/👎 and Regenerate in the UI
- [x] API on live: crisis gives the safety protocol with no LLM reply · history save and restore · memory used in a new session · regenerate · feedback · bad token gives 401
- [ ] Not checked on live, to avoid creating accounts in the real DB: the browser login → redirect → restored-history flow. Check it with your own account.
- [ ] Report download clicked on live (generation was checked locally: 3-page PDF)

## Phase 5: Submission polish (2026-12-13, about 00:40), all live
- [x] Dashboard activities ("games") suggested in chat as **Play →** cards with deep links (`/dashboard?activity=breathing|grounding|walking|sleep`) that auto-open the activity.
- [x] Chat survives page changes and reloads (sessionStorage per user, and the open state is kept). Topic chips have no "#".
- [x] New helpline **SafetyCard** (tappable call buttons, grounding and professional actions). **Two-tier self-harm detection**: the full card, or a gentle check-in card plus "are you safe?" in the reply (D19).
- [x] Blank grey hero fixed (a dead jooinn.com image). Hero images are now bundled in `frontend/public/hero/`.
- [x] Happy messages no longer show stress: positive-affect calibration plus a "😌 Calm" display (D20). Tested on 10 positive messages.
- [x] In-app notice: "Mindi is an AI and can make mistakes…" (SOP-8.2 / 9.4).
- [x] Bug fix: refreshing or deep-linking to /dashboard no longer logs the user out (AuthContext reads storage synchronously).
- [x] Gemini rate-limit retry. The crisis rule catches "wish I could just disappear". Crisis merge recalibrated.
- [x] Evaluation (`evaluation/run_eval.mjs`, results in `docs/evaluation/results.md`). RoBERTa scores 0.67 accuracy and 0.61 macro-F1, against 0.39/0.39 for the rule baseline and 0.08/0.01 for majority. The chatbot passed **24/24** on the live site, with a median of 2.8 s. The model takes about 70 ms on CPU.
- [x] Course documents: `README.md`, `docs/HiMind_Final_Report.pdf` (8 pages), `docs/HiMind_User_Guide.pdf` (2), `docs/HiMind_Proposal_D1.pdf` (2), `docs/llm/prompt_version_log.md`. Rebuild with `python docs/build_docs.py`.
- [~] Deck reduced to 10 slides as a PDF (other session). Real evaluation numbers sent to it.
- [ ] **The team must do:** names, IDs and course weeks (marked `[...]`); dataset licences; **a user test with at least 3 outside people** (report §9, never fabricate it); the D9 demo video; the weekly log; D8 written individually; giving the instructor repo access.

## Presentation (runs in parallel)
- [x] `presentation/HiMind_FYP_Presentation.pptx` (15 slides, speaker notes). **TODO: add team member names on the title slide.**

## Cut (D1, D11)
- [-] Urdu and Roman Urdu
- [-] Like/dislike feedback, response regeneration, saved chat history (only if there is spare time)
