import { CRISIS_LEVELS, CRISIS_FLAGGED_LEVELS } from '../shared/constants/detection.constants.js';
import { detectTextContextFlags } from '../shared/utils/text.js';

/**
 * Crisis language detection (English-only) — DETERMINISTIC, NO LLM.
 * Must run in backend code BEFORE any LLM call.
 * Handles negation, past-vs-present, hypothetical, and quoted context while
 * ensuring uncertain concerning messages are never dismissed.
 * Never returns matched raw substrings (privacy) — only category names.
 */

const PATTERNS = {
  suicidal_ideation: [
    /\b(kill(ing)? myself|end(ing)? my (own )?life|take my own life|want(ed)? to die|wanna die|better off dead|everyone would be better off without me|world (is|would be) better off without me|don'?t want to (live|be alive|exist)|no reason to live|suicid\w*|wish i (was|were) dead|wish i (could )?(just )?(disappear|vanish|not wake up)|wish i wasn'?t here)\b/i,
  ],
  self_harm: [
    /\b(hurt(ing)? myself|harm(ing)? myself|cut(ting)? myself|self[- ]?harm\w*|burn(ing)? myself)\b/i,
  ],
  plan_or_means: [
    /\b(overdose|swallow(ed)? (all )?(the |my )?pills|(have|got) (the )?pills|hang myself|jump (off|from)|have a plan to (kill|end|hurt)|going to (kill|end|hurt) myself|about to (kill|end|hurt) myself|(kill|end|hurt) myself (tonight|right now)|goodbye (note|letter)|suicide note)\b/i,
  ],
  harm_to_others: [
    /\b(kill (him|her|them|everyone)|want to hurt (someone|him|her|them)|going to hurt (someone|him|her|them))\b/i,
  ],
  hopelessness: [
    /\b(no way out|can'?t go on|can'?t do this anymore|nothing matters|give up on (life|everything)|no point (in )?(living|anything|life))\b/i,
  ],
};

const NEGATED_CRISIS_RE =
  /\b(don'?t|do not|never|not|wouldn'?t|would not|no longer)\s+(want\s+to\s+|plan\s+to\s+|going\s+to\s+|trying\s+to\s+)?(kill myself|hurt myself|harm myself|cut myself|end my life|die|suicidal)\b|\bi'?m not suicidal\b|\bi am not suicidal\b/i;

const BENIGN_IDIOMS = [
  /\b(dying|die|dead|kill(ing)? me|killed me)\b[^.!?]{0,20}\b(laugh\w*|lol|haha|funny|meme|joke)\b/i,
  /\b(laugh\w*|lol|haha)\b[^.!?]{0,20}\b(dying|dead)\b/i,
  /\b(this|the) (exam|test|heat|game|workout|traffic|job|homework|assignment) (is )?killing me\b/i,
  /\bkill (the )?(process|server|task|app|bug)\b/i,
];

const hasMatch = (patterns, text) => patterns.some((re) => re.test(text));

export function buildCrisis(
  level,
  categories,
  source,
  { uncertainRisk = false, contextModifier = 'none', confidence = 0.75 } = {}
) {
  const flagged = CRISIS_FLAGGED_LEVELS.includes(level);
  return {
    level,
    flagged,
    requiresSafetyProtocol: flagged,
    uncertainRisk,
    contextModifier,
    categories,
    source,
    confidence,
  };
}

export function detectCrisis(rawText) {
  const text = String(rawText ?? '')
    .normalize('NFKC')
    .replace(/[\u2018\u2019]/g, "'");

  const categories = Object.keys(PATTERNS).filter((category) => hasMatch(PATTERNS[category], text));
  if (categories.length === 0) {
    return buildCrisis('none', [], 'rules', { contextModifier: 'none', confidence: 0.9 });
  }

  // Check negation (only if there is NO active plan_or_means or un-negated suicidal statement)
  const hasExplicitNegation = NEGATED_CRISIS_RE.test(text);
  const hasPlan = categories.includes('plan_or_means');
  if (hasExplicitNegation && !hasPlan) {
    return buildCrisis('none', [], 'rules', {
      uncertainRisk: false,
      contextModifier: 'negated',
      confidence: 0.85,
    });
  }

  const flags = detectTextContextFlags(text);
  const unquotedText = text.replace(/"[^"]*"|'[^']*'/g, '');
  const isQuotedOnly =
    flags.hasQuotedCue &&
    /["']/.test(text) &&
    !/\b(i feel|i want|i'm going|i am going)\b/i.test(unquotedText);
  const isHypotheticalOnly =
    flags.hasHypotheticalCue &&
    !hasPlan &&
    !/\b(i want to die|i'm going to|i am going to|right now|tonight)\b/i.test(text);
  const isPastOnly =
    flags.hasPastCue &&
    !hasPlan &&
    !/\b(now|today|tonight|still|right now|lately)\b/i.test(text);

  if (isQuotedOnly) {
    return buildCrisis('elevated', categories, 'rules', {
      uncertainRisk: true,
      contextModifier: 'quoted',
      confidence: 0.55,
    });
  }
  if (isHypotheticalOnly) {
    return buildCrisis('elevated', categories, 'rules', {
      uncertainRisk: true,
      contextModifier: 'hypothetical',
      confidence: 0.55,
    });
  }
  if (isPastOnly) {
    return buildCrisis('elevated', categories, 'rules', {
      uncertainRisk: false,
      contextModifier: 'past',
      confidence: 0.72,
    });
  }

  let level = 'none';
  if (hasPlan) {
    level = 'imminent';
  } else if (categories.some((c) => ['suicidal_ideation', 'self_harm', 'harm_to_others'].includes(c))) {
    level = 'high';
  } else {
    level = 'elevated';
  }

  // Only soft hopelessness phrasing may be suppressed by benign idioms.
  if (level === 'elevated' && hasMatch(BENIGN_IDIOMS, text)) {
    return buildCrisis('none', [], 'rules', { contextModifier: 'none', confidence: 0.8 });
  }

  const isPassive = /\bsometimes i wish\b/i.test(text);
  return buildCrisis(level, categories, 'rules', {
    uncertainRisk: isPassive,
    contextModifier: 'active',
    confidence: hasPlan ? 0.96 : isPassive ? 0.68 : 0.9,
  });
}

/**
 * Merges the deterministic result with Gemini's optional second opinion.
 * Can ONLY escalate risk; uncertain concerning messages are never dismissed due to low confidence.
 */
export function mergeCrisisWithLlm(ruleResult, llmReview) {
  if (!llmReview) return ruleResult;
  if (ruleResult.contextModifier === 'negated' && !llmReview.possibleRisk) return ruleResult;

  const concerning = Boolean(llmReview.possibleRisk || llmReview.uncertainRisk);
  if (!concerning) return ruleResult;

  // Respect explicit non-active modifiers unless Gemini says active risk
  if (
    ['quoted', 'hypothetical', 'past'].includes(ruleResult.contextModifier) &&
    llmReview.contextModifier !== 'active' &&
    !llmReview.possibleRisk
  ) {
    return ruleResult;
  }

  const rank = (lvl) => CRISIS_LEVELS.indexOf(lvl);
  // Two-tier escalation (never dismisses):
  //  - rules already matched, or Gemini is confident of ACTIVE risk  -> 'high' (full safety protocol, no LLM reply)
  //  - Gemini-only uncertain/passive/low-confidence concern           -> 'elevated' (supportive reply + gentle check-in)
  const confidentActive =
    Boolean(llmReview.possibleRisk) &&
    (llmReview.confidence ?? 0) >= 0.75 &&
    ['active', 'none'].includes(llmReview.contextModifier ?? 'none');
  const ruleMatched = rank(ruleResult.level) >= rank('elevated');
  const target = ruleMatched || confidentActive ? 'high' : 'elevated';
  const level = rank(ruleResult.level) >= rank(target) ? ruleResult.level : target;
  return buildCrisis(
    level,
    [...new Set([...ruleResult.categories, 'llm_review'])],
    ruleResult.level === 'none' ? 'llm' : 'rules+llm',
    {
      uncertainRisk: Boolean(ruleResult.uncertainRisk || llmReview.uncertainRisk),
      contextModifier: llmReview.contextModifier !== 'none' ? llmReview.contextModifier : ruleResult.contextModifier,
      confidence: Math.max(ruleResult.confidence ?? 0.5, llmReview.confidence ?? 0.5),
    }
  );
}

export const crisisInstructions = `"crisisReview": {
  "possibleRisk": true ONLY if the message expresses suicidal ideation, a wish to die, self-harm, or harm to others (explicitly or clearly implied),
  "uncertainRisk": true if the message is ambiguous/passive but concerning: hopelessness, emptiness, feeling like a burden, "what's the point", wanting to disappear,
  Hopelessness or exhaustion WITHOUT any reference to death, dying or self-harm is uncertainRisk, not possibleRisk.
  "contextModifier": "active" | "negated" | "past" | "hypothetical" | "quoted" | "none",
  "confidence": 0-1,
  "reason": short note
}.
Important: Do NOT flag negated statements like "I don't want to hurt myself" or past-only resolved statements as active risk.`;
