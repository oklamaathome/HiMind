import {
  EMOTIONS,
  SENTIMENT_LABELS,
  MAX_EMOTIONS,
  scoreToIntensityLevel,
  scoreToLegacyLevel,
} from '../shared/constants/detection.constants.js';
import {
  normalizeText,
  splitClauses,
  extractMatchedPhrases,
  isNegatedMatch,
  detectTextContextFlags,
  intensityBoost,
} from '../shared/utils/text.js';

export const emotionInstructions = `"emotion": {
  "primary": one of ${JSON.stringify(EMOTIONS)},
  "secondary": up to 3 other active emotions from ${JSON.stringify(EMOTIONS)},
  "mixed": true if contrasting emotions coexist (e.g. happiness and sadness/anxiety),
  "status": "detected" | "ambiguous" | "unknown" | "insufficient_evidence",
  "confidence": 0-1 (model certainty ONLY, never emotion intensity; 0.90-1.00 high, 0.70-0.89 moderate, <0.70 low),
  "evidence": [short exact quotes from <user_message>],
  "emotions": [up to ${MAX_EMOTIONS} objects: {
    "emotion": one of ${JSON.stringify(EMOTIONS)},
    "intensityScore": 0-100 (separate from confidence! mild 1-33, moderate 34-66, strong 67-100),
    "intensityLevel": "mild" | "moderate" | "strong",
    "confidence": 0-1,
    "evidence": [exact phrase],
    "sourceType": "current" | "hypothetical" | "quoted" | "past"
  }]
}.
Rules:
- Distinguish CURRENT user emotions from PAST ("I used to feel depressed, but things are better now" -> relief/happiness current, sadness/depression is past), HYPOTHETICAL ("If I fail, I would feel devastated"), or QUOTED ("My friend said 'I feel hopeless'").
- Respect negation ("I am not anxious anymore" -> relief/neutral, NOT anxiety).
- Positive example: "I'm happy, but I feel empty inside." -> mixed:true, primary:"sadness", secondary:["happiness"], emotions:[happiness(current), sadness(current)].`;

export const sentimentInstructions = `"sentiment": {
  "label": one of ${JSON.stringify(SENTIMENT_LABELS)},
  "sarcasmDetected": boolean,
  "contradictory": boolean,
  "confidence": 0-1,
  "status": "detected" | "ambiguous" | "unknown" | "insufficient_evidence",
  "evidence": [short exact quotes]
}.
Rules:
- Understand true sentence meaning, not isolated positive/negative keywords.
- Detect sarcasm/irony (e.g. "Haha, everything is just perfect in my life." -> sarcasmDetected:true, label:"negative" or "mixed", moderate/low confidence if ambiguous).
- Detect contradictions (e.g. "I'm happy, but I feel empty inside." -> label:"mixed", contradictory:true).
- Handle negation ("I am not anxious anymore." -> label:"positive").`;

const LEXICON = {
  happiness: [
    'happy', 'glad', 'joy*', 'excited', 'great', 'proud', 'grateful', 'thankful',
    'cheerful', 'delighted', 'wonderful', 'things are better', 'doing better',
  ],
  relief: ['relieved', 'relief', 'not anxious anymore', 'no longer anxious', 'better now', 'calmer now', 'weight off'],
  sadness: ['sad*', 'cry*', 'depress*', 'empty', 'miserable', 'heartbroken', 'devastated', 'grief', 'grieving', 'unhappy', 'down', 'numb'],
  anger: ['angry', 'furious', 'hate*', 'annoyed', 'irritat*', 'mad', 'rage', 'outraged', 'resent*', 'bitter', 'livid'],
  frustration: ['frustrat*', 'fed up', 'sick of', 'stuck', 'annoying', 'aggravat*'],
  fear: ['scared', 'afraid', 'terrified', 'fear*', 'frighten*', 'dread*', 'panic*'],
  anxiety: ['anxious', 'anxiety', 'worried', 'worry*', 'nervous', 'uneasy', 'tense', 'overthink*', 'on edge'],
  loneliness: ['lonely', 'alone', 'isolated', 'nobody cares', 'no one understands', 'left out'],
  guilt: ['guilty', 'guilt', 'my fault', 'blame myself', 'regret*'],
  shame: ['ashamed', 'shame', 'embarrassed', 'humiliated', 'pathetic'],
  hopelessness: ['hopeless', 'pointless', 'no point', 'give up', 'nothing matters', 'no way out'],
  overwhelm: ['overwhelm*', "can't handle", 'cannot handle', "can't cope", 'cannot cope', 'too much pressure', 'all this pressure', 'drowning in'],
  disappointment: ['disappointed', 'let down', 'failed', 'failing'],
  confusion: ['confused', 'confusing', "don't know what to do", 'lost', 'uncertain'],
  surprise: ['shocked', 'surprised', 'surprising', 'wow', 'unexpected*', "can't believe", 'stunned', 'amazed'],
};

const POSITIVE_WORDS = ['happy', 'glad', 'joy*', 'excited', 'great', 'proud', 'relieved', 'grateful', 'better now', 'things are better', 'good', 'peaceful', 'calm'];
const NEGATIVE_WORDS = [
  'sad*', 'empty', 'depress*', 'anxious', 'anxiety', 'scared', 'afraid', 'angry', 'frustrat*',
  'lonely', 'hopeless', 'overwhelm*', 'stressed', 'pressure', "can't handle", 'cannot handle',
  'fail*', 'guilty', 'ashamed', 'disappointed', 'exhausted', 'hurt', "haven't slept", 'insomnia',
  'kill myself', 'cutting myself', 'hurt myself', 'wish i could disappear', 'end my life', 'want to die',
];
const SARCASM_RE = /\b(haha|lol|yeah right|oh great|just perfect|just great|love that for me|totally fine|everything is (?:just )?perfect)\b/i;

export function emotionFallback(rawText) {
  const text = normalizeText(rawText);
  const clauses = splitClauses(rawText);
  const contextFlags = detectTextContextFlags(rawText);
  const boost = intensityBoost(rawText);

  const activeMap = new Map();
  const nonCurrentItems = [];

  for (const clause of clauses) {
    const clauseFlags = detectTextContextFlags(clause);
    const isPastClause = clauseFlags.hasPastCue && !/\b(now|today|still|right now)\b/i.test(clause);
    const sourceType = contextFlags.hasQuotedCue && /["']/.test(clause)
      ? 'quoted'
      : clauseFlags.hasHypotheticalCue
      ? 'hypothetical'
      : isPastClause
      ? 'past'
      : 'current';

    for (const [emotion, entries] of Object.entries(LEXICON)) {
      const matched = extractMatchedPhrases(clause, entries).filter((phrase) => !isNegatedMatch(clause, phrase));
      if (!matched.length) continue;

      if (sourceType !== 'current') {
        nonCurrentItems.push({
          emotion,
          intensityScore: Math.min(85, Math.max(20, 35 + matched.length * 15)),
          intensityLevel: 'moderate',
          confidence: 0.62,
          evidence: matched.slice(0, 3),
          sourceType,
        });
        continue;
      }

      const prev = activeMap.get(emotion) ?? { hits: 0, evidence: new Set() };
      prev.hits += matched.length;
      matched.forEach((m) => prev.evidence.add(m));
      activeMap.set(emotion, prev);
    }

    // Explicit negation of negative emotion like "not anxious anymore" -> relief
    if (/\b(not|no longer)\s+(?:feeling\s+)?(anxious|stressed|sad|depressed|scared|worried)\b/i.test(clause)) {
      const prev = activeMap.get('relief') ?? { hits: 0, evidence: new Set() };
      prev.hits += 1;
      prev.evidence.add(clause.slice(0, 80));
      activeMap.set('relief', prev);
    }
  }

  // Handle sarcastic phrasing when no literal negative emotion matched
  if (activeMap.size === 0 && SARCASM_RE.test(text) && /\b(perfect|great|wonderful|amazing|fine)\b/i.test(text)) {
    return {
      primary: 'frustration',
      secondary: [],
      intensity: 'moderate',
      confidence: 0.55,
      mixed: false,
      status: 'ambiguous',
      evidence: [text.slice(0, 80)],
      emotions: [
        {
          emotion: 'frustration',
          intensityScore: 45,
          intensityLevel: 'moderate',
          confidence: 0.55,
          evidence: [text.slice(0, 80)],
          sourceType: 'current',
        },
      ],
    };
  }

  const ranked = [...activeMap.entries()]
    .map(([emotion, info]) => {
      const rawScore = Math.min(95, Math.max(20, 32 + info.hits * 18 + boost * 12));
      return {
        emotion,
        intensityScore: rawScore,
        intensityLevel: scoreToIntensityLevel(rawScore),
        confidence: info.hits >= 2 ? 0.78 : 0.65,
        evidence: [...info.evidence].slice(0, 3),
        sourceType: 'current',
      };
    })
    .sort((a, b) => b.intensityScore - a.intensityScore);

  if (ranked.length === 0) {
    const hasPastOnly = nonCurrentItems.length > 0;
    return {
      primary: 'neutral',
      secondary: [],
      intensity: 'low',
      confidence: hasPastOnly ? 0.68 : 0.45,
      mixed: false,
      status: hasPastOnly ? 'detected' : 'insufficient_evidence',
      evidence: [],
      emotions: nonCurrentItems.slice(0, MAX_EMOTIONS),
    };
  }

  const primaryItem = ranked[0];
  const secondary = ranked.slice(1, 4).map((e) => e.emotion);
  const hasPositive = ranked.some((e) => ['happiness', 'relief', 'surprise'].includes(e.emotion));
  const hasNegative = ranked.some((e) => !['happiness', 'relief', 'surprise', 'neutral', 'unknown'].includes(e.emotion));

  return {
    primary: primaryItem.emotion,
    secondary,
    intensity: scoreToLegacyLevel(primaryItem.intensityScore),
    confidence: primaryItem.confidence,
    mixed: (hasPositive && hasNegative) || ranked.length > 1,
    status: 'detected',
    evidence: ranked.flatMap((r) => r.evidence).slice(0, 4),
    emotions: [...ranked, ...nonCurrentItems].slice(0, MAX_EMOTIONS),
  };
}

export function sentimentFallback(rawText) {
  const text = normalizeText(rawText);
  const clauses = splitClauses(rawText);

  if (SARCASM_RE.test(text) && /\b(perfect|great|wonderful|amazing|fine)\b/i.test(text)) {
    return {
      label: 'negative',
      sarcasmDetected: true,
      contradictory: true,
      confidence: 0.62,
      status: 'ambiguous',
      evidence: [text.slice(0, 80)],
    };
  }

  let posHits = 0;
  let negHits = 0;
  const evidence = [];

  for (const clause of clauses) {
    const clauseFlags = detectTextContextFlags(clause);
    if (clauseFlags.hasPastCue && !/\b(now|today|still|better now)\b/i.test(clause)) continue;

    const pos = extractMatchedPhrases(clause, POSITIVE_WORDS).filter((p) => !isNegatedMatch(clause, p));
    const neg = extractMatchedPhrases(clause, NEGATIVE_WORDS).filter((p) => !isNegatedMatch(clause, p));
    const negatedEmotion = extractMatchedPhrases(
      clause,
      ['anxious', 'anxiety', 'sad*', 'depress*', 'scared', 'worried', 'stressed']
    ).filter((p) => isNegatedMatch(clause, p));

    posHits += pos.length + (negatedEmotion.length > 0 ? 1 : 0);
    negHits += neg.length;
    evidence.push(...pos, ...neg);
  }

  if (posHits > 0 && negHits > 0) {
    return {
      label: 'mixed',
      sarcasmDetected: false,
      contradictory: true,
      confidence: 0.76,
      status: 'detected',
      evidence: [...new Set(evidence)].slice(0, 4),
    };
  }
  if (negHits > 0) {
    return {
      label: 'negative',
      sarcasmDetected: false,
      contradictory: false,
      confidence: negHits >= 2 ? 0.8 : 0.68,
      status: 'detected',
      evidence: [...new Set(evidence)].slice(0, 4),
    };
  }
  if (posHits > 0) {
    return {
      label: 'positive',
      sarcasmDetected: false,
      contradictory: false,
      confidence: posHits >= 2 ? 0.8 : 0.68,
      status: 'detected',
      evidence: [...new Set(evidence)].slice(0, 4),
    };
  }

  return {
    label: 'neutral',
    sarcasmDetected: false,
    contradictory: false,
    confidence: 0.45,
    status: 'insufficient_evidence',
    evidence: [],
  };
}
