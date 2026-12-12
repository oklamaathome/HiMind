import { z } from 'zod';
import {
  EMOTIONS,
  INTENTS,
  TOPICS,
  STRESS_LEVELS,
  CRISIS_LEVELS,
} from '../shared/constants/detection.constants.js';

export const NON_DIAGNOSTIC_DISCLAIMER =
  'HiMind screening assessments are informational self-reflection tools only and do not provide a medical or clinical diagnosis. If you have concerns about your mental health, please consult a qualified mental health professional.';

/**
 * Permissive Member 1 detection normalizer so Member 3 safely handles partial
 * or missing detection sub-objects without crashing.
 */
export const PartialDetectionSchema = z
  .object({
    emotion: z
      .object({
        primary: z.enum(EMOTIONS).catch('unknown'),
        secondary: z.array(z.enum(EMOTIONS)).catch([]),
        intensity: z.enum(['low', 'moderate', 'high']).catch('low'),
        emotions: z
          .array(
            z.object({
              emotion: z.enum(EMOTIONS).catch('unknown'),
              intensityScore: z.number().catch(0),
              sourceType: z.enum(['current', 'hypothetical', 'quoted', 'past']).catch('current'),
            })
          )
          .catch([]),
      })
      .partial()
      .optional(),
    intent: z
      .object({
        primary: z.enum(INTENTS).catch('unknown'),
        secondary: z.array(z.enum(INTENTS)).catch([]),
      })
      .partial()
      .optional(),
    topicTrigger: z
      .object({
        topics: z.array(z.enum(TOPICS)).catch([]),
        triggers: z.array(z.string()).catch([]),
      })
      .partial()
      .optional(),
    stress: z
      .object({
        level: z.enum(STRESS_LEVELS).catch('unknown'),
        score: z.number().catch(0),
      })
      .partial()
      .optional(),
    crisis: z
      .object({
        level: z.enum(CRISIS_LEVELS).catch('none'),
        flagged: z.boolean().catch(false),
        requiresSafetyProtocol: z.boolean().catch(false),
      })
      .partial()
      .optional(),
    repeatedConcern: z
      .object({
        enabled: z.boolean().catch(false),
        hasRecurring: z.boolean().catch(false),
        concerns: z
          .array(
            z.object({
              topic: z.enum(TOPICS).catch('other'),
              count: z.number().catch(0),
            })
          )
          .catch([]),
        emotionConcerns: z
          .array(
            z.object({
              emotion: z.enum(EMOTIONS).catch('unknown'),
              count: z.number().catch(0),
            })
          )
          .catch([]),
      })
      .partial()
      .optional(),
  })
  .passthrough()
  .optional();

export const RetrievalOptionsSchema = z
  .object({
    topK: z.number().int().min(1).max(10).default(4),
    minScore: z.number().min(0).max(1).default(0.25),
    maxBlogs: z.number().int().min(1).max(8).default(3),
    maxTests: z.number().int().min(1).max(9).default(3),
    maxProfessionals: z.number().int().min(1).max(10).default(3),
    indexPath: z.string().optional(),
    professionals: z.array(z.record(z.unknown())).optional(),
    fetchApprovedProfessionals: z.any().optional(),
    embedQueryFn: z.any().optional(),
  })
  .default({});

export const RetrievalInputSchema = z.object({
  message: z.string().trim().default(''),
  recentMessages: z.array(z.string()).max(10).default([]),
  detection: PartialDetectionSchema,
  options: RetrievalOptionsSchema,
});

export const BlogRecommendationSchema = z.object({
  slug: z.string(),
  title: z.string(),
  category: z.string(),
  route: z.string(),
  excerpt: z.string(),
  matchReason: z.string(),
  score: z.number().min(0).max(1),
});

export const ScreeningGuidanceItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  questionCount: z.number().int().nonnegative(),
  route: z.string(),
  isDiagnostic: z.literal(false),
  disclaimer: z.string(),
  matchReason: z.string(),
  score: z.number().min(0).max(1),
});

export const ProfessionalInfoItemSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  speciality: z.string(),
  serviceName: z.string().optional(),
  description: z.string().optional(),
  price: z.number().nonnegative().optional(),
  approved: z.literal(true),
  matchReason: z.string(),
  score: z.number().min(0).max(1),
});

export const RagContextItemSchema = z.object({
  chunkId: z.string(),
  docId: z.string(),
  sourceType: z.enum(['blog', 'screening_test', 'platform_info']),
  title: z.string(),
  category: z.string(),
  sectionHeading: z.string().optional(),
  route: z.string(),
  text: z.string(),
  score: z.number().min(0).max(1),
  retrievalMode: z.enum(['hybrid', 'semantic', 'keyword']),
});

export const RetrievalResultSchema = z.object({
  implemented: z.literal(true),
  crisisSuppressed: z.boolean(),
  blogs: z.array(BlogRecommendationSchema),
  screeningGuidance: z.array(ScreeningGuidanceItemSchema),
  professionals: z.array(ProfessionalInfoItemSchema),
  ragContext: z.array(RagContextItemSchema),
  meta: z.object({
    ragMode: z.enum(['hybrid', 'keyword-fallback', 'suppressed', 'skipped']),
    indexStatus: z.enum(['ready', 'unbuilt', 'invalid']),
    embeddingUsed: z.boolean(),
    intentPrimary: z.string(),
    topicsUsed: z.array(z.string()),
    latencyMs: z.number().nonnegative(),
  }),
});
