import { HIMIND_SCREENING_TESTS } from './data/himind.knowledge.js';
import { NON_DIAGNOSTIC_DISCLAIMER } from './retrieval.schema.js';
import { computeLexicalAndMetadataScore, tokenizeQuery } from './rag/retriever.js';

const SCREENING_QUERY_RE = /\b(test|tests|self[- ]?assessment|assessment|assessments|screening|quiz|checkup)\b/i;

/**
 * Responsibility 2 — Screening Test Guidance
 * Retrieves suitable existing HiMind assessments (`/test/:id`) and always explains
 * via `isDiagnostic: false` and `disclaimer` that they are not clinical diagnoses.
 */
export function getScreeningGuidance({
  message = '',
  intentPrimary = 'unknown',
  intentSecondary = [],
  topics = [],
  emotions = [],
  triggers = [],
  repeatedTopics = [],
  maxTests = 3,
  minScore = 0.2,
} = {}) {
  const queryText = [message, ...triggers].filter(Boolean).join(' ').trim();
  const queryTokens = tokenizeQuery(queryText);
  const allTopics = [...new Set([...topics, ...repeatedTopics])];

  const explicitlySeekingTests =
    SCREENING_QUERY_RE.test(message) &&
    (intentPrimary === 'seek_information' ||
      intentSecondary.includes('seek_information') ||
      intentPrimary === 'ask_question' ||
      intentPrimary === 'unknown');

  const scored = HIMIND_SCREENING_TESTS.map((test) => {
    const fullText = `${test.description} ${test.questionTexts.join(' ')}`;
    let score = computeLexicalAndMetadataScore(
      {
        title: test.title,
        sectionHeading: test.category,
        text: fullText,
        topics: test.topics,
        emotions: test.emotions,
        keywords: test.keywords,
      },
      { queryTokens, topics: allTopics, emotions }
    );

    // Small boost for recurring consented concerns matching this test's topic
    const hasRecurringMatch = repeatedTopics.some((t) => test.topics.includes(t));
    if (hasRecurringMatch) {
      score = Number(Math.min(1, score + 0.12).toFixed(4));
    }

    const matchedTopics = allTopics.filter((t) => test.topics.includes(t));
    const matchedEmotions = emotions.filter((e) => test.emotions.includes(e));

    const reasons = [];
    if (matchedTopics.length) reasons.push(`related to ${matchedTopics.join(', ')}`);
    if (matchedEmotions.length) reasons.push(`mood signal: ${matchedEmotions.join(', ')}`);
    if (hasRecurringMatch) reasons.push('recurring consented concern');
    if (reasons.length === 0 && score > 0) reasons.push('matches query terms');

    return {
      id: test.id,
      title: test.title,
      description: test.description,
      questionCount: test.questionCount,
      route: test.route,
      isDiagnostic: false,
      disclaimer: NON_DIAGNOSTIC_DISCLAIMER,
      matchReason: reasons.join('; ') || 'HiMind self-assessment option',
      score,
    };
  });

  const filtered = scored.filter((item) => item.score >= minScore).sort((a, b) => b.score - a.score);

  if (filtered.length > 0) {
    return filtered.slice(0, maxTests);
  }

  // If the user explicitly asked what screening tests exist without naming a condition,
  // return top general HiMind screening options with the non-diagnostic disclaimer.
  if (explicitlySeekingTests) {
    return scored.slice(0, maxTests).map((item) => ({
      ...item,
      score: Math.max(item.score, 0.25),
      matchReason: 'general HiMind self-assessment requested',
    }));
  }

  return [];
}
