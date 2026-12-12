// Shared English text normalization and contextual rule-matching helpers for Member 1 fallbacks.
// Lexicon entries: "word" matches the exact word/phrase, "stem*" matches words starting with stem.

const escapeRe = (s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
const cache = new Map();

export function toRegex(entry) {
  if (cache.has(entry)) return cache.get(entry);
  const isStem = entry.endsWith('*');
  const core = escapeRe(isStem ? entry.slice(0, -1) : entry);
  const re = new RegExp(`(?<![A-Za-z0-9])${core}${isStem ? '[a-z]*' : '(?![A-Za-z0-9])'}`, 'i');
  cache.set(entry, re);
  return re;
}

export const normalizeText = (t) =>
  String(t ?? '')
    .normalize('NFKC')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

export const findHits = (text, entries) => entries.filter((e) => toRegex(e).test(text));
export const countHits = (text, entries) => findHits(text, entries).length;

export function extractMatchedPhrases(text, entries) {
  const matches = [];
  for (const entry of entries) {
    const m = text.match(toRegex(entry));
    if (m) matches.push(m[0]);
  }
  return matches;
}

const NEGATION_CUES = [
  'not',
  'never',
  'no longer',
  "don't",
  'do not',
  "didn't",
  'did not',
  "won't",
  'will not',
  "wouldn't",
  'would not',
  "can't",
  'cannot',
  'hardly',
  'no',
  'anymore',
];

const PAST_TENSE_CUES =
  /\b(used to|years ago|months ago|last year|in the past|back then|previously|before i got better|not anymore|things are better now|i'?m better now|feeling better now|overcome|moved past)\b/i;

const HYPOTHETICAL_CUES =
  /\b(if i|what if|suppose|hypothetically|imagine if|in case|would feel)\b/i;

const QUOTED_TEXT_RE = /"[^"]+"|'[^']+'|\b(?:my friend|someone|he|she|they|the article|the book|the movie)\s+(?:said|wrote|asked|told me)\b/i;

/**
 * Checks whether a matched term appears immediately preceded by a negation cue
 * (e.g., "not anxious", "don't want to hurt myself", "no longer depressed").
 */
export function isNegatedMatch(text, term) {
  const escaped = escapeRe(term.replace(/\*$/, ''));
  const negPattern = NEGATION_CUES.map(escapeRe).join('|');
  const re = new RegExp(
    `\\b(?:${negPattern})\\s+(?:really\\s+|at all\\s+|feeling\\s+|feel\\s+|being\\s+)?${escaped}[a-z]*\\b`,
    'i'
  );
  if (re.test(text)) return true;
  // Also catch trailing "anymore" (e.g. "not anxious anymore")
  const trailingRe = new RegExp(`\\b(?:not|no longer)\\s+[\\w\\s]{0,20}${escaped}[a-z]*\\s+anymore\\b`, 'i');
  return trailingRe.test(text);
}

export function detectTextContextFlags(rawText) {
  const text = normalizeText(rawText);
  return {
    hasPastCue: PAST_TENSE_CUES.test(text),
    hasHypotheticalCue: HYPOTHETICAL_CUES.test(text),
    hasQuotedCue: QUOTED_TEXT_RE.test(String(rawText ?? '')),
  };
}

/** Splits an English message into clauses on contrast conjunctions ("but", "however", "yet", "though", ";"). */
export function splitClauses(rawText) {
  return normalizeText(rawText)
    .split(/\s*(?:,\s*(?:but|however|yet|though|although)\s+|;\s*|\.\s+)\s*/i)
    .map((c) => c.trim())
    .filter(Boolean);
}

const BOOSTERS = [
  'very',
  'so',
  'extremely',
  'really',
  'totally',
  'completely',
  'constantly',
  'always',
  'unbearable',
  'deeply',
  'severely',
  'incredibly',
  'super',
  'so much',
  'too much',
  'barely',
];

const MILD_MODIFIERS = ['a little', 'slightly', 'kind of', 'sort of', 'somewhat', 'mildly', 'a bit'];

// Estimates emphasis intensity from boosters, mild modifiers, repeated exclamation marks, and ALL CAPS.
export function intensityBoost(rawText) {
  const t = normalizeText(rawText);
  let score = countHits(t, BOOSTERS);
  if (countHits(t, MILD_MODIFIERS) > 0) score -= 1;
  if (/!{2,}/.test(rawText)) score += 1;
  const letters = String(rawText).replace(/[^A-Za-z]/g, '');
  const upper = letters.replace(/[^A-Z]/g, '');
  if (letters.length >= 8 && upper.length / letters.length > 0.6) score += 1;
  return score;
}

export const toLevel = (score, { moderateAt = 2, highAt = 4 } = {}) =>
  score >= highAt ? 'high' : score >= moderateAt ? 'moderate' : 'low';
