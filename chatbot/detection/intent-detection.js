import { INTENTS } from '../shared/constants/detection.constants.js';
import { normalizeText, extractMatchedPhrases } from '../shared/utils/text.js';

export const intentInstructions = `"intent": {
  "primary": one of ${JSON.stringify(INTENTS)},
  "secondary": up to 2 secondary intents from ${JSON.stringify(INTENTS)},
  "confidence": 0-1,
  "status": "detected" | "ambiguous" | "unknown" | "insufficient_evidence",
  "evidence": [short exact phrases]
}.
Definitions & negative rules:
- emotional_support: user is seeking comfort, empathy, or someone to talk to about active distress.
- share_experience: user is recounting an experience or update without asking for support or advice (e.g. "I used to feel depressed, but things are better now.").
- seek_advice: user asks what they should do or how to handle a situation ("What should I do about my exam anxiety?").
- ask_question: factual or conceptual question ("What causes panic attacks?").
- request_exercise: asks for breathing, grounding, mindfulness, or relaxation techniques.
- seek_information: asks about HiMind blogs, screening tests, or platform info.
- find_professional: asks about therapists, counselors, doctors, or booking a session.
- Do NOT assume every negative message is emotional_support.`;

const RULES = [
  ['greeting', ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening']],
  [
    'request_exercise',
    ['exercise*', 'breathing', 'relax*', 'meditat*', 'grounding', 'calm me', 'calm down', 'help me calm', 'mindfulness'],
  ],
  [
    'find_professional',
    [
      'therapist*', 'psycholog*', 'psychiatrist*', 'counsel*', 'doctor*',
      'appointment', 'book a session', 'book session', 'book a consultation',
      'book consultation', 'book an appointment', 'professional*',
    ],
  ],
  [
    'seek_information',
    [
      'blog*', 'article*', 'screening*', 'assessment*', 'mental health test*',
      'anxiety test*', 'depression test*', 'take a test', 'information',
      'info about', 'tell me about', 'himind',
    ],
  ],
  [
    'seek_advice',
    ['what should i do', 'how do i deal', 'how can i cope', 'any advice', 'suggest*', 'recommend*', 'should i'],
  ],
  [
    'emotional_support',
    [
      'i feel', "i'm feeling", 'i am feeling', 'overwhelmed', 'stressed',
      'sad', 'anxious', 'lonely', 'depressed', 'worried', 'scared',
      'angry', 'exhausted', 'struggling', 'need someone to talk', "can't handle", 'cannot handle',
    ],
  ],
  [
    'share_experience',
    ['used to', 'happened to me', 'today i', 'yesterday', 'things are better now', 'my life'],
  ],
];

const QUESTION_RE = /\?|^(what|how|why|when|where|who|which|can|could|would|should|do|does|did|is|are)\b/;

export function intentFallback(rawText) {
  const text = normalizeText(rawText);
  const wordCount = text ? text.split(' ').length : 0;
  const matchedIntents = [];

  for (const [intent, words] of RULES) {
    if (intent === 'greeting' && wordCount > 4) continue;
    if (
      intent === 'emotional_support' &&
      /\bused to\b/i.test(text) &&
      /\b(better now|doing better|things are better|over it)\b/i.test(text)
    ) {
      continue;
    }
    const hits = extractMatchedPhrases(text, words);
    if (hits.length > 0) {
      matchedIntents.push({ intent, hits });
    }
  }

  // If the message is an informational/conceptual question without personal distress cues, prefer ask_question.
  const isQuestion = QUESTION_RE.test(text);
  const hasPersonalPronoun = /\b(i|i'm|i've|my|me)\b/.test(text);
  if (isQuestion && !hasPersonalPronoun && matchedIntents.length === 0) {
    return {
      primary: 'ask_question',
      secondary: [],
      confidence: 0.72,
      status: 'detected',
      evidence: [text.slice(0, 80)],
    };
  }

  if (matchedIntents.length > 0) {
    const primary = matchedIntents[0].intent;
    const secondary = matchedIntents.slice(1, 3).map((m) => m.intent);
    if (isQuestion && primary !== 'ask_question' && !secondary.includes('ask_question')) {
      secondary.push('ask_question');
    }
    return {
      primary,
      secondary: secondary.slice(0, 2),
      confidence: matchedIntents[0].hits.length >= 2 ? 0.76 : 0.64,
      status: 'detected',
      evidence: matchedIntents[0].hits.slice(0, 3),
    };
  }

  if (isQuestion) {
    return {
      primary: 'ask_question',
      secondary: [],
      confidence: 0.65,
      status: 'detected',
      evidence: [text.slice(0, 80)],
    };
  }

  return {
    primary: 'unknown',
    secondary: [],
    confidence: 0.35,
    status: 'insufficient_evidence',
    evidence: [],
  };
}
