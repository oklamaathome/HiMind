# HiMind – Member 1: Detection Layer (English)

Analyses each English user message and returns one structured JSON object for Member 2 (response generation) and Member 3 (knowledge base retrieval).

## Components

| File | Output | How |
|---|---|---|
| `crisis-detection.js` | `crisis` | Deterministic English regex/keyword rules (**no LLM**). Runs first in backend code. |
| `emotion-analysis.js` | `emotion` | Gemini + English rule-based fallback (`happiness`, `sadness`, `anger`, `fear`, `surprise`, `neutral`, plus intensity `low`/`moderate`/`high`). |
| `intent-detection.js` | `intent` | Gemini + English rule-based fallback (`emotional_support`, `ask_question`, `request_exercise`, `seek_information`, `find_professional`, `greeting`, `other`). |
| `topic-trigger-analysis.js` | `topicTrigger` | Gemini + English rule-based fallback (topics + trigger phrases). |
| `stress-estimation.js` | `stress` | Gemini + English rule-based fallback (`low`, `moderate`, `high`). |
| `repeated-concern-detection.js` | `repeatedConcern` | Pure code; runs only when user consent (`consent.trackConcerns === true`) is granted. |
| `detection.service.js` | Full result | Orchestrator; main entry point imported by `backend/` and Member 2/3. |
| `detection.schema.js` | – | Zod schemas for inputs, per-component outputs, and final detection payload. |

## Execution Flow

1. Validate input (`DetectionInputSchema`).
2. Run `detectCrisis(message)` in deterministic backend code.
   - If `high` or `imminent`, return immediately (`meta.mode = "crisis-shortcut"`) with no LLM call.
3. Otherwise make one Gemini JSON call for emotion, intent, topics/triggers, stress, and a crisis second opinion.
4. Validate each component with Zod; replace any invalid/missing component with its deterministic fallback. Gemini can only escalate crisis level, never lower it.
5. Compute `repeatedConcern` only if `consent.trackConcerns === true`.

## Usage from Backend

```js
import { runDetection } from '../../chatbot/detection/detection.service.js';

const detection = await runDetection({
  message,
  recentMessages,
  history, // [{ topics, createdAt }] from MongoDB when consented
  consent: { trackConcerns: true },
});
```

## Testing

```bash
cd chatbot
npm install
npm test
```

Tests run offline against the deterministic English rule-based fallbacks when `GEMINI_API_KEY` is unset.
