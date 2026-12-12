import { STRESS_LEVELS } from '../shared/constants/detection.constants.js';
import {
  normalizeText,
  extractMatchedPhrases,
  isNegatedMatch,
  detectTextContextFlags,
  intensityBoost,
} from '../shared/utils/text.js';

export const stressInstructions = `"stress": {
  "level": one of ${JSON.stringify(STRESS_LEVELS)},
  "score": 0-100 (language-based estimation ONLY, NOT clinical measurement),
  "confidence": 0-1 (certainty of the estimate, separate from score!),
  "status": "detected" | "ambiguous" | "unknown" | "insufficient_evidence",
  "indicators": [short exact phrases showing pressure, urgency, overwhelm, repeated worry, or difficulty coping],
  "isClinicalMeasurement": false
}.
Rules:
- Consider context, urgency ("tomorrow", "deadline"), overwhelm ("cannot handle"), repeated worry ("keep thinking"), and difficulty coping.
- Return "unknown" with status "insufficient_evidence" if the message has no stress-related signal.`;

const HIGH_DISTRESS_CUES = [
  "can't handle", 'cannot handle', "can't cope", 'cannot cope', 'breaking down',
  'falling apart', 'unbearable', 'all this pressure', 'too much pressure', 'burnout',
  'overwhelm*', 'drowning',
];

const MODERATE_STRESS_CUES = [
  'stress*', 'pressure', 'deadline*', 'exam*', 'tomorrow', 'panic*', 'anxious',
  'worried', 'keep thinking', "haven't slept", "can't sleep", 'exhausted', 'drained',
  'tense', 'swamped', 'failing',
];

export function stressFallback(rawText) {
  const text = normalizeText(rawText);
  const flags = detectTextContextFlags(rawText);

  if (flags.hasPastCue && !/\b(now|today|still|tomorrow|right now)\b/i.test(text)) {
    return {
      level: 'low',
      score: 12,
      confidence: 0.65,
      status: 'detected',
      indicators: [],
      isClinicalMeasurement: false,
    };
  }

  const highHits = extractMatchedPhrases(text, HIGH_DISTRESS_CUES).filter((p) => !isNegatedMatch(text, p));
  const modHits = extractMatchedPhrases(text, MODERATE_STRESS_CUES).filter((p) => !isNegatedMatch(text, p));
  const indicators = [...new Set([...highHits, ...modHits])].slice(0, 6);

  if (indicators.length === 0) {
    const isNeutralOrShort = text.split(' ').length <= 4;
    return {
      level: isNeutralOrShort ? 'unknown' : 'low',
      score: isNeutralOrShort ? 0 : 15,
      confidence: isNeutralOrShort ? 0.4 : 0.55,
      status: isNeutralOrShort ? 'insufficient_evidence' : 'detected',
      indicators: [],
      isClinicalMeasurement: false,
    };
  }

  const boost = intensityBoost(rawText);
  const rawScore = Math.min(98, Math.max(15, highHits.length * 36 + modHits.length * 20 + boost * 10));
  const level = rawScore >= 67 ? 'high' : rawScore >= 34 ? 'moderate' : 'low';
  const confidence = indicators.length >= 2 ? 0.78 : 0.64;

  return {
    level,
    score: rawScore,
    confidence,
    status: 'detected',
    indicators,
    isClinicalMeasurement: false,
  };
}
