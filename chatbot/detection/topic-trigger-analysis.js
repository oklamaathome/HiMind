import { TOPICS, MAX_TOPICS, MAX_TRIGGERS } from '../shared/constants/detection.constants.js';
import { normalizeText, extractMatchedPhrases, isNegatedMatch } from '../shared/utils/text.js';

export const topicTriggerInstructions = `"topicTrigger": {
  "topics": up to ${MAX_TOPICS} from ${JSON.stringify(TOPICS)} (most relevant first; ["other"] or ["unknown"] if unclear),
  "topicDetails": [{
    "topic": one of ${JSON.stringify(TOPICS)},
    "salience": "explicit" | "implied",
    "fromContext": true if inferred from <recent_messages> + current message,
    "confidence": 0-1,
    "evidence": [short exact quotes]
  }],
  "triggers": up to ${MAX_TRIGGERS} meaningful English phrases naming distress sources (e.g. "exams tomorrow", "haven't slept properly", "all this pressure", "fear of failure"),
  "triggerDetails": [{
    "phrase": string,
    "category": "academic_pressure" | "relationships" | "work" | "loneliness" | "family_conflict" | "financial_problems" | "fear_of_failure" | "sleep_health" | "other",
    "evidence": short exact quote
  }],
  "confidence": 0-1
}.
Context rule: If <recent_messages> mentions exams/sleep and current message mentions failing, connect to academic_stress with fromContext:true, while prioritizing the current message.`;

const TOPIC_WORDS = {
  academic_stress: ['exam*', 'study*', 'studies', 'assignment*', 'homework', 'grade*', 'gpa', 'fail* exam*', 'fail* class*', 'fail* course*', 'fail* test*', 'university', 'college', 'school', 'semester', 'thesis', 'results', 'midterm*', 'finals'],
  anxiety: ['anxi*', 'panic*', 'nervous', 'worr*', 'overthink*', 'restless', 'on edge', 'dread*'],
  depression_related: ['depress*', 'hopeless', 'worthless', 'empty', 'numb', 'no motivation', 'unmotivated', 'low mood', 'helpless'],
  sleep: ['sleep*', 'slept', 'insomnia', 'nightmare*', 'tired', 'exhausted', 'fatigue', 'awake all night', "can't sleep", "haven't slept"],
  relationships: ['relationship*', 'breakup', 'break up', 'boyfriend', 'girlfriend', 'partner', 'spouse', 'husband', 'wife', 'friend*', 'divorce'],
  family_problems: ['family', 'parents', 'mom', 'dad', 'mother', 'father', 'sibling*', 'family conflict', 'family pressure'],
  loneliness: ['lonely', 'loneliness', 'alone', 'isolated', 'no friends', 'nobody cares'],
  grief: ['grief', 'grieving', 'loss of', 'passed away', 'died', 'mourning', 'bereaved'],
  work_stress: ['work', 'workplace', 'workload', 'work pressure', 'job', 'boss', 'deadline*', 'manager', 'office', 'burnout', 'coworker*', 'layoff*'],
  financial_stress: ['money', 'debt', 'financial', 'rent', 'bills', 'broke', 'tuition', 'afford', 'salary'],
  self_esteem: ['worthless', 'useless', 'ugly', 'not good enough', 'hate myself', 'confidence', 'insecure', 'insecurity', 'loser', 'failure', 'ashamed', 'self-esteem', 'self esteem', 'imposter'],
};

const TRIGGER_PATTERNS = [
  { re: /\b(?:upcoming\s+)?exams?(?:\s+tomorrow|\s+next\s+week)?\b/i, category: 'academic_pressure' },
  { re: /\b(?:thinking\s+about\s+)?fail(?:ing|ure)\b/i, category: 'fear_of_failure' },
  { re: /\bhaven'?t\s+slept(?:\s+properly)?\b|\bcan'?t\s+sleep\b|\binsomnia\b/i, category: 'sleep_health' },
  { re: /\b(?:all\s+this\s+)?(?:work\s+)?pressure\b|\bworkload\b|\bdeadlines?\b/i, category: 'work' },
  { re: /\bfamily\s+(?:conflict|pressure|issues|problems)\b|\bparents\b/i, category: 'family_conflict' },
  { re: /\bfinancial\s+(?:problems|stress|trouble)\b|\bdebt\b|\bbills\b|\brent\b/i, category: 'financial_problems' },
  { re: /\bloneliness\b|\bfeeling\s+alone\b|\bisolated\b/i, category: 'loneliness' },
  { re: /\bbreakup\b|\bbreak\s+up\b|\brelationship\s+(?:issues|problems)\b/i, category: 'relationships' },
];

export function topicTriggerFallback(rawText, recentMessages = []) {
  const text = normalizeText(rawText);
  const recentText = normalizeText(recentMessages.slice(-3).join(' '));
  const topicDetails = [];

  for (const [topic, words] of Object.entries(TOPIC_WORDS)) {
    const currentHits = extractMatchedPhrases(text, words).filter((p) => !isNegatedMatch(text, p));
    if (currentHits.length > 0) {
      topicDetails.push({
        topic,
        salience: 'explicit',
        fromContext: false,
        confidence: currentHits.length >= 2 ? 0.82 : 0.7,
        evidence: [...new Set(currentHits)].slice(0, 3),
      });
      continue;
    }

    if (recentText) {
      const ctxHits = extractMatchedPhrases(recentText, words);
      if (ctxHits.length > 0 && /\b(failing|fail|pressure|tired|handle|cope|worried|anxious|stressed)\b/i.test(text)) {
        topicDetails.push({
          topic,
          salience: 'implied',
          fromContext: true,
          confidence: 0.62,
          evidence: [`context: ${ctxHits[0]}`],
        });
      }
    }
  }

  topicDetails.sort((a, b) => Number(a.fromContext) - Number(b.fromContext) || b.confidence - a.confidence);
  const selectedDetails = topicDetails.slice(0, MAX_TOPICS);
  const topics = selectedDetails.length ? selectedDetails.map((d) => d.topic) : ['other'];

  const triggerDetails = [];
  for (const { re, category } of TRIGGER_PATTERNS) {
    const m = text.match(re);
    if (m && !isNegatedMatch(text, m[0])) {
      triggerDetails.push({
        phrase: m[0],
        category,
        evidence: m[0],
      });
    }
  }

  const dedupedTriggers = triggerDetails.slice(0, MAX_TRIGGERS);
  return {
    topics,
    topicDetails: selectedDetails,
    triggers: dedupedTriggers.map((t) => t.phrase),
    triggerDetails: dedupedTriggers,
    confidence: selectedDetails[0]?.confidence ?? 0.45,
  };
}
