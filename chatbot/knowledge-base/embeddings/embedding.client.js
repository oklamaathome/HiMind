import { GoogleGenAI } from '@google/genai';

export const DEFAULT_EMBEDDING_MODEL = 'gemini-embedding-001';
export const DEFAULT_EMBEDDING_DIMENSIONS = 768;

let cachedClient;
let cachedApiKey;

export function getEmbeddingModel() {
  return process.env.GEMINI_EMBEDDING_MODEL?.trim() || DEFAULT_EMBEDDING_MODEL;
}

export function getEmbeddingDimensions() {
  const parsed = Number(process.env.GEMINI_EMBEDDING_DIMENSIONS);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : DEFAULT_EMBEDDING_DIMENSIONS;
}

export function isEmbeddingConfigured() {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({ apiKey });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

/**
 * Calls `@google/genai` `models.embedContent` with verified parameters:
 * - model: `gemini-embedding-001`
 * - config.taskType: `RETRIEVAL_DOCUMENT` | `RETRIEVAL_QUERY`
 * - config.outputDimensionality: 768
 * - config.abortSignal: timeout abort guard
 */
export async function embedTexts(
  texts,
  {
    taskType = 'RETRIEVAL_QUERY',
    title,
    model = getEmbeddingModel(),
    outputDimensionality = getEmbeddingDimensions(),
    timeoutMs = 15000,
    client: injectedClient,
  } = {}
) {
  const items = Array.isArray(texts) ? texts : [texts];
  if (items.length === 0) return [];

  const client = injectedClient ?? getClient();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('Embedding request timed out')), timeoutMs);

  const config = {
    taskType,
    outputDimensionality,
    abortSignal: controller.signal,
    ...(taskType === 'RETRIEVAL_DOCUMENT' && items.length === 1 && title ? { title } : {}),
  };

  try {
    const response = await client.models.embedContent({
      model,
      contents: items.length === 1 ? items[0] : items,
      config,
    });

    const embeddings = response?.embeddings ?? [];
    if (embeddings.length !== items.length) {
      throw new Error(`Expected ${items.length} embeddings, received ${embeddings.length}`);
    }

    return embeddings.map((item) => {
      if (!Array.isArray(item?.values) || item.values.length !== outputDimensionality) {
        throw new Error(
          `Invalid embedding vector length (expected ${outputDimensionality}, got ${item?.values?.length ?? 0})`
        );
      }
      return item.values;
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function embedQuery(text, options = {}) {
  const normalized = String(text ?? '').trim();
  if (!normalized) return null;
  const [vector] = await embedTexts([normalized], {
    ...options,
    taskType: 'RETRIEVAL_QUERY',
  });
  return vector ?? null;
}
