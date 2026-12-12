// Single source of truth for every label the Member 1 detection layer can output.
// Member 2 (response generation) and Member 3 (knowledge base) import these instead of hard-coding strings.

export const SUPPORTED_LANGUAGE = 'en';

export const EMOTIONS = [
  'happiness',
  'sadness',
  'anger',
  'fear',
  'anxiety',
  'loneliness',
  'frustration',
  'guilt',
  'shame',
  'hopelessness',
  'overwhelm',
  'disappointment',
  'relief',
  'confusion',
  'surprise',
  'neutral',
  'unknown',
];

export const INTENSITY_LEVELS = ['mild', 'moderate', 'strong'];
export const LEVELS = ['low', 'moderate', 'high'];
export const STRESS_LEVELS = ['low', 'moderate', 'high', 'unknown'];

export const SENTIMENT_LABELS = ['positive', 'negative', 'neutral', 'mixed', 'unknown'];

export const DETECTION_STATUSES = [
  'detected',
  'ambiguous',
  'unknown',
  'insufficient_evidence',
];

export const CONFIDENCE_BANDS = {
  HIGH_MIN: 0.9,
  MODERATE_MIN: 0.7,
};

export function getConfidenceBand(score) {
  if (score >= CONFIDENCE_BANDS.HIGH_MIN) return 'high';
  if (score >= CONFIDENCE_BANDS.MODERATE_MIN) return 'moderate';
  return 'low';
}

export function scoreToIntensityLevel(score) {
  if (score >= 67) return 'strong';
  if (score >= 34) return 'moderate';
  return 'mild';
}

export function scoreToLegacyLevel(score) {
  if (score >= 67) return 'high';
  if (score >= 34) return 'moderate';
  return 'low';
}

export const INTENTS = [
  'emotional_support',   // seeking comfort, empathy, or someone to listen
  'ask_question',        // general mental-wellbeing or factual question
  'seek_advice',         // asking what to do or how to handle a situation
  'request_exercise',    // breathing, grounding, relaxation request
  'share_experience',    // recounting an event or feeling without asking for support
  'seek_information',    // blogs, screening tests, or info about HiMind
  'find_professional',   // therapist, counselor, or booking inquiry
  'greeting',
  'other',
  'unknown',
];

export const TOPICS = [
  'anxiety',
  'depression_related',
  'sleep',
  'relationships',
  'academic_stress',
  'work_stress',
  'self_esteem',
  'loneliness',
  'grief',
  'family_problems',
  'financial_stress',
  'other',
  'unknown',
];

export const CRISIS_LEVELS = ['none', 'elevated', 'high', 'imminent'];
// Levels that must trigger the backend safety process before any normal LLM reply.
export const CRISIS_FLAGGED_LEVELS = ['high', 'imminent'];

export const MAX_MESSAGE_LENGTH = 4000;
export const MAX_EMOTIONS = 4;
export const MAX_TOPICS = 4;
export const MAX_TRIGGERS = 6;

// Repeated concern defaults
export const REPEATED_WINDOW_DAYS = 14;
export const REPEATED_MIN_OCCURRENCES = 3;

// Fixed non-LLM safety guidance returned when crisis language is flagged.
export const CRISIS_SAFETY_NOTICE = {
  title: 'Immediate Support Is Available',
  message:
    "It sounds like you may be going through a very difficult or unsafe moment. You don't have to carry this alone. Please reach out right away to a trusted person, a licensed mental health professional, or your local emergency / crisis helpline.",
  guidance: [
    'If you are in immediate physical danger, please call your local emergency number right now.',
    'In Pakistan, you can call Rescue 1122 (emergency) or contact Umang Mental Health Helpline at 0311-7786264.',
    'Outside Pakistan, contact your local crisis line (such as 988 in the US/Canada, 111/999 in the UK, or findahelpline.com worldwide).',
  ],
};
