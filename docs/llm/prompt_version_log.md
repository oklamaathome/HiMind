# Prompt and LLM version log (SOP-8.2 / SOP-9.4)

Model: Google Gemini, `gemini-3.5-flash-lite` (set with `GEMINI_MODEL`). Every call has a timeout (10–15 s), one retry on rate-limit or overload errors, and a deterministic fallback.

| Version | Date | Component | Change | Why |
|---|---|---|---|---|
| P1 | 2026-12 (earlier) | Detection analysis prompt (`chatbot/detection/detection.service.js`) | Structured JSON schema for sentiment, intent, topics and triggers, stress, and crisis review. User text is wrapped in `<user_message>` tags and treated as data. | Member 1 analysis layer |
| P2 | 2026-12-12 | Model switch | `gemini-2.5-flash` → `gemini-3.5-flash-lite` | The old model returned 404 ("no longer available to new users") |
| R1 | 2026-12-12 | Reply prompt (`chatbot/response-generation/response.service.js`) | Mindi persona, hard rules (no diagnosis, medication or treatment), intent-specific reply style, 2–5 sentences, at most one HiMind resource | First reply generation. Before this the bot returned raw detection output |
| R2 | 2026-12-13 | Reply prompt | Added "answer what was actually asked, don't over-interpret, ask one clarifying question if unclear", `<memory>` block, and regenerate instruction with `<previous_reply>` | Feedback: over-analysis of simple questions; memory and regenerate features |
| R3 | 2026-12-13 | Output guardrail | Unsafe reply → one stricter retry → category templates for medication and diagnosis questions | Refusals echoed drug names and fell to a generic template |
| R4 | 2026-12-13 | Reply prompt | `<safety_note>` tells the model to gently ask whether the user is safe when the early check-in tier fires | Two-tier self-harm detection |
| C1 | 2026-12-13 | Crisis review instructions | `possibleRisk` only for ideation, self-harm or a wish to die. Hopelessness without death or harm references counts as `uncertainRisk`. The merge sends LLM-only uncertain signals to the check-in tier and confident active risk to the full protocol | Over-escalation of hopeless but non-suicidal messages (failure Q07) |
| M1 | 2026-12-13 | Memory prompt | A note of 70 words or fewer about stressors, what helps and preferences. No diagnoses, labels or medication | Long-term memory |
| S1 | 2026-12-12 | Report narrative prompt | JSON with overview, emotional patterns, stress analysis and recommendations, written in third person, never diagnostic | PDF report |

## Cost
- Per chat message: 2 Gemini calls (analysis and reply), plus occasional embedding and memory calls (memory refreshes every 3 user messages). The report summary adds 1 call per download.
- The development and demo run on the Gemini API free tier, so there is no monetary cost. The binding constraint is the **requests-per-minute limit**: a burst of 24 messages in about 40 s triggered rate-limit fallbacks (see Failures). For paid usage, cost scales as (messages × 2 calls × tokens), with about 1.5–2.5k input and 150–250 output tokens per call. Check Google's current price list before estimating money.
- The emotion model runs on our own CPU (Hostinger KVM 1), so it adds no per-request cost.

## Latency (measured, see `docs/evaluation/results.md`)
- Emotion model alone: about 66–77 ms mean, about 106–119 ms p95 (CPU).
- Full chatbot turn (analysis, retrieval and reply over the internet): see section B of the results file.

## Observed failures and mitigations
| # | Failure | Mitigation |
|---|---|---|
| F1 | Gemini 404 after the model was retired | Moved to a supported model. Fallbacks kept the chat working |
| F2 | Burst requests hit rate limits, so detection fell back to rules (intent "unknown") and replies became templates | One retry with back-off. Evaluation paced like a real user |
| F3 | Refusals mentioning a drug name tripped the output filter and produced a generic reply | Stricter retry and dedicated refusal templates (R3) |
| F4 | "Sometimes I wish I could **just** disappear" missed by the crisis rule | Rule widened. Passive-ideation check-in rule added |
| F5 | LLM crisis review escalated plain hopelessness and workload stress to the full crisis card | Two-tier calibration (C1) |
| F6 | Happy messages mentioning "exam" were given some stress | Positive-affect calibration: strong positive emotion with no negative emotion caps stress at low |
| F7 | Emotion model labels some passive-risk text as "neutral" with high confidence | The crisis rules and the LLM review do not depend on the emotion model |

**Notice:** LLM outputs can be wrong. The app shows "Mindi is an AI and can make mistakes. It's not a diagnosis or a substitute for professional help." under the chat input.
