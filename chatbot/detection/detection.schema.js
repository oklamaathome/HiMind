import { z } from 'zod';
import {
  EMOTIONS,
  INTENSITY_LEVELS,
  LEVELS,
  STRESS_LEVELS,
  SENTIMENT_LABELS,
  DETECTION_STATUSES,
  INTENTS,
  TOPICS,
  CRISIS_LEVELS,
  SUPPORTED_LANGUAGE,
  MAX_MESSAGE_LENGTH,
  MAX_EMOTIONS,
  MAX_TOPICS,
  MAX_TRIGGERS,
  getConfidenceBand,
  scoreToIntensityLevel,
  scoreToLegacyLevel,
} from '../shared/constants/detection.constants.js';

const confidence = z.number().min(0).max(1).catch(0.5);
const score0to100 = z.number().min(0).max(100).catch(0);
const evidenceList = z.array(z.string().trim().min(1).max(120)).max(5).default([]);

export const DetectedEmotionItemSchema = z
  .object({
    emotion: z.enum(EMOTIONS),
    intensityScore: score0to100,
    intensityLevel: z.enum(INTENSITY_LEVELS).optional(),
    confidence,
    confidenceBand: z.enum(['high', 'moderate', 'low']).optional(),
    evidence: evidenceList,
    sourceType: z.enum(['current', 'hypothetical', 'quoted', 'past']).default('current'),
  })
  .transform((item) => {
    const intensityScore = Math.round(item.intensityScore);
    return {
      ...item,
      intensityScore,
      intensityLevel: item.intensityLevel ?? scoreToIntensityLevel(intensityScore),
      confidenceBand: getConfidenceBand(item.confidence),
    };
  });

export const EmotionSchema = z
  .object({
    primary: z.enum(EMOTIONS),
    secondary: z.array(z.enum(EMOTIONS)).default([]),
    intensity: z.enum(LEVELS).optional(),
    confidence,
    confidenceBand: z.enum(['high', 'moderate', 'low']).optional(),
    mixed: z.boolean().default(false),
    status: z.enum(DETECTION_STATUSES).default('detected'),
    emotions: z.array(DetectedEmotionItemSchema).default([]),
    evidence: evidenceList,
  })
  .transform((val) => {
    const dedupedEmotions = [];
    const seen = new Set();
    for (const item of val.emotions) {
      if (!seen.has(item.emotion)) {
        seen.add(item.emotion);
        dedupedEmotions.push(item);
      }
    }

    const currentItems = dedupedEmotions.filter((e) => e.sourceType === 'current');
    const primaryItem =
      currentItems.find((e) => e.emotion === val.primary) ??
      currentItems[0] ??
      dedupedEmotions[0];

    const secondary = [
      ...new Set([
        ...val.secondary,
        ...currentItems.map((e) => e.emotion),
      ]),
    ]
      .filter((e) => e !== val.primary && e !== 'neutral' && e !== 'unknown')
      .slice(0, 3);

    const legacyIntensity =
      val.intensity ??
      (primaryItem ? scoreToLegacyLevel(primaryItem.intensityScore) : 'low');

    return {
      primary: val.primary,
      secondary,
      intensity: legacyIntensity,
      confidence: val.confidence,
      confidenceBand: getConfidenceBand(val.confidence),
      mixed: val.mixed || secondary.length > 0,
      status: val.status,
      emotions: dedupedEmotions.slice(0, MAX_EMOTIONS),
      evidence: val.evidence,
    };
  });

export const SentimentSchema = z
  .object({
    label: z.enum(SENTIMENT_LABELS),
    sarcasmDetected: z.boolean().default(false),
    contradictory: z.boolean().default(false),
    confidence,
    confidenceBand: z.enum(['high', 'moderate', 'low']).optional(),
    status: z.enum(DETECTION_STATUSES).default('detected'),
    evidence: evidenceList,
  })
  .transform((val) => ({
    ...val,
    confidenceBand: getConfidenceBand(val.confidence),
  }));

export const IntentSchema = z
  .object({
    primary: z.enum(INTENTS),
    secondary: z.array(z.enum(INTENTS)).default([]),
    confidence,
    confidenceBand: z.enum(['high', 'moderate', 'low']).optional(),
    status: z.enum(DETECTION_STATUSES).default('detected'),
    evidence: evidenceList,
  })
  .transform((val) => ({
    ...val,
    secondary: [...new Set(val.secondary)]
      .filter((i) => i !== val.primary && i !== 'other' && i !== 'unknown')
      .slice(0, 2),
    confidenceBand: getConfidenceBand(val.confidence),
  }));

export const TopicDetailSchema = z
  .object({
    topic: z.enum(TOPICS),
    salience: z.enum(['explicit', 'implied']).default('explicit'),
    fromContext: z.boolean().default(false),
    confidence,
    confidenceBand: z.enum(['high', 'moderate', 'low']).optional(),
    evidence: evidenceList,
  })
  .transform((item) => ({
    ...item,
    confidenceBand: getConfidenceBand(item.confidence),
  }));

export const TriggerDetailSchema = z.object({
  phrase: z.string().trim().min(1).max(80),
  category: z
    .enum([
      'academic_pressure',
      'relationships',
      'work',
      'loneliness',
      'family_conflict',
      'financial_problems',
      'fear_of_failure',
      'sleep_health',
      'other',
    ])
    .default('other'),
  evidence: z.string().trim().min(1).max(120).optional(),
});

export const TopicTriggerSchema = z
  .object({
    topics: z.array(z.enum(TOPICS)).default(['other']),
    topicDetails: z.array(TopicDetailSchema).default([]),
    triggers: z.array(z.string().trim().min(1).max(80)).default([]),
    triggerDetails: z.array(TriggerDetailSchema).default([]),
    confidence: confidence.optional(),
    confidenceBand: z.enum(['high', 'moderate', 'low']).optional(),
  })
  .transform((val) => {
    const mergedTopics = [
      ...new Set([
        ...val.topics,
        ...val.topicDetails.map((d) => d.topic),
      ]),
    ].slice(0, MAX_TOPICS);
    const topics = mergedTopics.length ? mergedTopics : ['other'];

    const mergedTriggers = [
      ...new Set([
        ...val.triggers,
        ...val.triggerDetails.map((d) => d.phrase),
      ]),
    ].slice(0, MAX_TRIGGERS);

    const conf =
      val.confidence ??
      (val.topicDetails[0]?.confidence ?? (topics[0] === 'other' ? 0.45 : 0.65));

    return {
      topics,
      topicDetails: val.topicDetails.slice(0, MAX_TOPICS),
      triggers: mergedTriggers,
      triggerDetails: val.triggerDetails.slice(0, MAX_TRIGGERS),
      confidence: conf,
      confidenceBand: getConfidenceBand(conf),
    };
  });

export const StressSchema = z
  .object({
    level: z.enum(STRESS_LEVELS),
    score: score0to100,
    confidence,
    confidenceBand: z.enum(['high', 'moderate', 'low']).optional(),
    status: z.enum(DETECTION_STATUSES).default('detected'),
    indicators: z.array(z.string().trim().min(1).max(100)).max(6).default([]),
    isClinicalMeasurement: z.literal(false).default(false),
  })
  .transform((val) => ({
    ...val,
    score: Math.round(val.score),
    confidenceBand: getConfidenceBand(val.confidence),
  }));

export const CrisisSchema = z.object({
  level: z.enum(CRISIS_LEVELS),
  flagged: z.boolean(),
  requiresSafetyProtocol: z.boolean(),
  uncertainRisk: z.boolean().default(false),
  contextModifier: z
    .enum(['active', 'negated', 'past', 'hypothetical', 'quoted', 'none'])
    .default('none'),
  categories: z.array(z.string()),
  source: z.enum(['rules', 'llm', 'rules+llm']),
  confidence: confidence.default(0.5),
});

export const RepeatedConcernSchema = z.object({
  enabled: z.boolean(),
  hasRecurring: z.boolean(),
  note: z.string().default('Non-clinical pattern summary across consented messages.'),
  concerns: z.array(
    z.object({
      topic: z.enum(TOPICS),
      count: z.number().int(),
      windowDays: z.number().int(),
      trend: z.enum(['increasing', 'stable', 'decreasing', 'new']).default('stable'),
    })
  ),
  emotionConcerns: z
    .array(
      z.object({
        emotion: z.enum(EMOTIONS),
        count: z.number().int(),
        windowDays: z.number().int(),
        trend: z.enum(['increasing', 'stable', 'decreasing', 'new']).default('stable'),
      })
    )
    .default([]),
});

// Structured JSON shape requested from Gemini in one call (emotion is handled by the custom model).
export const LlmAnalysisSchema = z.object({
  sentiment: z.unknown(),
  intent: z.unknown(),
  topicTrigger: z.unknown(),
  stress: z.unknown(),
  crisisReview: z
    .object({
      possibleRisk: z.boolean(),
      uncertainRisk: z.boolean().default(false),
      contextModifier: z
        .enum(['active', 'negated', 'past', 'hypothetical', 'quoted', 'none'])
        .default('none'),
      confidence: z.number().min(0).max(1).default(0.5),
      reason: z.string().optional(),
    })
    .catch({ possibleRisk: false, uncertainRisk: false, contextModifier: 'none', confidence: 0.5 }),
});

// Final detection output handed to Member 2 (response generation) and Member 3 (knowledge base).
export const DetectionResultSchema = z.object({
  emotion: EmotionSchema,
  sentiment: SentimentSchema,
  intent: IntentSchema,
  topicTrigger: TopicTriggerSchema,
  stress: StressSchema,
  crisis: CrisisSchema,
  repeatedConcern: RepeatedConcernSchema,
  meta: z.object({
    mode: z.enum(['llm', 'fallback', 'crisis-shortcut']),
    emotionModel: z.string().default('emotionFallback (rules)'),
    language: z.literal(SUPPORTED_LANGUAGE).default(SUPPORTED_LANGUAGE),
    contextUsed: z.boolean().default(false),
    degradedComponents: z.array(z.string()),
    latencyMs: z.number(),
  }),
});

export const DetectionInputSchema = z.object({
  message: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
  recentMessages: z.array(z.string()).max(10).default([]),
  history: z
    .array(
      z.object({
        topics: z.array(z.string()).default([]),
        emotions: z.array(z.string()).default([]),
        createdAt: z.union([z.string(), z.date()]),
      })
    )
    .default([]),
  consent: z
    .object({
      trackConcerns: z.boolean().default(false),
    })
    .default({ trackConcerns: false }),
});
