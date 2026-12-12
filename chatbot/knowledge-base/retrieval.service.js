import {
  CRISIS_FLAGGED_LEVELS,
  INTENTS,
} from '../shared/constants/detection.constants.js';
import {
  RetrievalInputSchema,
  RetrievalResultSchema,
} from './retrieval.schema.js';
import { retrieveRagContext } from './rag/retriever.js';
import { recommendBlogs } from './blog-recommender.js';
import { getScreeningGuidance } from './screening-guidance.js';
import { retrieveApprovedProfessionals } from './professional-retriever.js';

const HEALTH_OR_PLATFORM_HINT_RE =
  /\b(anxi\w*|depress\w*|stress\w*|sad\w*|panic\w*|ocd|ptsd|adhd|autism|burnout|sleep\w*|insomnia|trauma|therap\w*|psycholog\w*|counsel\w*|blog\w*|test\w*|assessment\w*|screening|book|session|consultation|exercise|breath\w*|grounding|himind)\b/i;

function extractDetectionSignals(detection = {}) {
  const emotionPrimary = detection?.emotion?.primary ?? 'unknown';
  const emotionSecondary = Array.isArray(detection?.emotion?.secondary)
    ? detection.emotion.secondary
    : [];
  const activeFromList = Array.isArray(detection?.emotion?.emotions)
    ? detection.emotion.emotions
        .filter((e) => e?.sourceType === 'current' && e?.emotion)
        .map((e) => e.emotion)
    : [];
  const emotions = [...new Set([emotionPrimary, ...emotionSecondary, ...activeFromList])].filter(
    (e) => e && e !== 'neutral' && e !== 'unknown'
  );

  const intentPrimary = INTENTS.includes(detection?.intent?.primary)
    ? detection.intent.primary
    : 'unknown';
  const intentSecondary = Array.isArray(detection?.intent?.secondary)
    ? detection.intent.secondary
    : [];

  const topics = Array.isArray(detection?.topicTrigger?.topics)
    ? detection.topicTrigger.topics
    : [];
  const triggers = Array.isArray(detection?.topicTrigger?.triggers)
    ? detection.topicTrigger.triggers
    : [];

  const crisisLevel = detection?.crisis?.level ?? 'none';
  const isCrisis = Boolean(
    detection?.crisis?.requiresSafetyProtocol === true ||
      detection?.crisis?.flagged === true ||
      CRISIS_FLAGGED_LEVELS.includes(crisisLevel)
  );

  const repeatedTopics =
    detection?.repeatedConcern?.enabled && Array.isArray(detection?.repeatedConcern?.concerns)
      ? detection.repeatedConcern.concerns.map((c) => c?.topic).filter(Boolean)
      : [];

  return {
    emotions,
    intentPrimary,
    intentSecondary,
    topics,
    triggers,
    isCrisis,
    repeatedTopics,
  };
}

/**
 * Member 3 – Knowledge Base & Retrieval Service
 *
 * Orchestrates RAG retrieval, HiMind blog recommendations, non-diagnostic
 * screening test guidance, and strictly approved public professional info
 * using Member 1's structured detection output.
 */
export async function retrieveKnowledge(input = {}) {
  const started = Date.now();
  const parsedInput = RetrievalInputSchema.parse(input);
  const { message, recentMessages, detection, options } = parsedInput;

  const signals = extractDetectionSignals(detection);
  const meaningfulTopics = signals.topics.filter((t) => t !== 'other' && t !== 'unknown');

  // 1) Strict Crisis Safety Gate: suppress all ordinary recommendations when crisis is flagged.
  if (signals.isCrisis) {
    return RetrievalResultSchema.parse({
      implemented: true,
      crisisSuppressed: true,
      blogs: [],
      screeningGuidance: [],
      professionals: [],
      ragContext: [],
      meta: {
        ragMode: 'suppressed',
        indexStatus: 'unbuilt',
        embeddingUsed: false,
        intentPrimary: signals.intentPrimary,
        topicsUsed: meaningfulTopics,
        latencyMs: Date.now() - started,
      },
    });
  }

  // 2) Skip retrieval on pure greetings with no mental health topic or query cues.
  const wordCount = message ? message.split(/\s+/).length : 0;
  const isPureGreeting =
    signals.intentPrimary === 'greeting' &&
    meaningfulTopics.length === 0 &&
    signals.emotions.length === 0 &&
    wordCount <= 5 &&
    !HEALTH_OR_PLATFORM_HINT_RE.test(message);

  if (isPureGreeting) {
    return RetrievalResultSchema.parse({
      implemented: true,
      crisisSuppressed: false,
      blogs: [],
      screeningGuidance: [],
      professionals: [],
      ragContext: [],
      meta: {
        ragMode: 'skipped',
        indexStatus: 'unbuilt',
        embeddingUsed: false,
        intentPrimary: signals.intentPrimary,
        topicsUsed: [],
        latencyMs: Date.now() - started,
      },
    });
  }

  // 3) Run RAG retrieval first so blog recommender can also leverage semantic matches.
  const queryContext = [message, ...recentMessages.slice(-2)].filter(Boolean).join(' ').trim();
  const rag = await retrieveRagContext({
    message: queryContext,
    topics: signals.topics,
    emotions: signals.emotions,
    triggers: signals.triggers,
    topK: options.topK,
    minScore: options.minScore,
    indexPath: options.indexPath,
    embedQueryFn: options.embedQueryFn,
  });

  // 4) Run blog recommendations, screening guidance, and strict-approved professionals.
  const [blogs, screeningGuidance, professionals] = await Promise.all([
    recommendBlogs({
      message,
      topics: signals.topics,
      emotions: signals.emotions,
      triggers: signals.triggers,
      ragItems: rag.items,
      maxBlogs: options.maxBlogs,
    }),
    getScreeningGuidance({
      message,
      intentPrimary: signals.intentPrimary,
      intentSecondary: signals.intentSecondary,
      topics: signals.topics,
      emotions: signals.emotions,
      triggers: signals.triggers,
      repeatedTopics: signals.repeatedTopics,
      maxTests: options.maxTests,
    }),
    retrieveApprovedProfessionals({
      message,
      intentPrimary: signals.intentPrimary,
      intentSecondary: signals.intentSecondary,
      topics: signals.topics,
      triggers: signals.triggers,
      maxProfessionals: options.maxProfessionals,
      professionals: options.professionals,
      fetchApprovedProfessionals: options.fetchApprovedProfessionals,
    }),
  ]);

  return RetrievalResultSchema.parse({
    implemented: true,
    crisisSuppressed: false,
    blogs,
    screeningGuidance,
    professionals,
    ragContext: rag.items,
    meta: {
      ragMode: rag.ragMode,
      indexStatus: rag.indexStatus,
      embeddingUsed: rag.embeddingUsed,
      intentPrimary: signals.intentPrimary,
      topicsUsed: meaningfulTopics,
      latencyMs: Date.now() - started,
    },
  });
}
